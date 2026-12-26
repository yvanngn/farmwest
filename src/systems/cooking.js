// Recettes connues (fabriquées n'importe où), feux de camp, cuisson et buissons à baies. Logique pure.
import { HAND_RECIPES, COOK, COOK_MS, BUSHES, BERRY_DAYS, BERRY_PICK, MAX_FIRES } from '../data/recipes.js';
import { bump } from './stats.js';
import { isSolid, isPath, key } from '../world/map.js';
import { add, has, canAdd, scatter } from './inventory.js';
import { gainJob } from './jobs.js';
import { gainPxp, XP, recipeOpen } from './level.js';
import { CFG } from '../config.js';
import { ITEMS } from '../data/items.js';
import { LAYOUTS, SCENES } from '../world/scenes.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

const dayNo = S => (S.year - 1) * 120 + S.season * 30 + S.day;
export const knows = (S, id) => (S.recipes || []).includes(id) || !!(HAND_RECIPES[id] && HAND_RECIPES[id].libre);   // 26/12 : recettes sans plan (elles s'ouvrent au niveau, avec les ingrédients)
export const canCraftHand = (S, id) => knows(S, id) && recipeOpen(S, HAND_RECIPES[id]) && Object.entries(HAND_RECIPES[id].in).every(([k, n]) => has(S, k, n));

export function craftHand(g, id) {
  const S = g.S, r = HAND_RECIPES[id];
  if (!r || !canCraftHand(S, id)) { g.bus.emit('sfx', 'denied'); return false; }
  for (const [k, n] of Object.entries(r.in)) add(g, k, -n);
  add(g, r.out, r.q); bump(g, 'crafted', 1, r.out);   // 27/11 : statistiques
  if (r.job) gainJob(g, r.job);
  gainPxp(g, XP.craft, 'craft');   // lot 8 : 5 XP par objet fabriqué
  g.bus.emit('sfx', 'craft'); g.bus.emit('toast', fill(MSG.cooking.fabrique, { objet: r.out === 'campfire' ? MSG.cooking.objetFeu : r.out === 'chest' ? MSG.cooking.objetCoffre : r.out }));
  return true;
}

// Feux de camp posés sur la ferme.
export const fireAt = (S, x, y) => (S.scene || 'farm') === 'farm' && (S.fires || []).find(f => f.x === x && f.y === y) || null;
export function placeFire(g, x, y) {
  const S = g.S;
  if ((S.scene || 'farm') !== 'farm' || !(S.inv.campfire > 0)) return false;
  if ((S.fires || []).length >= MAX_FIRES || isSolid(S, x, y) || isPath(x, y) || (S.plots && S.plots[key(x, y)]) || Math.hypot(x + .5 - S.x, y + .5 - S.y) > 2.5) {
    g.bus.emit('sfx', 'denied'); g.bus.emit('toast', (S.fires || []).length >= MAX_FIRES ? `Pas plus de ${MAX_FIRES} feux à la fois.` : 'Pose le feu sur l’herbe, tout près de toi.'); return false;
  }
  add(g, 'campfire', -1); (S.fires ||= []).push({ x, y });
  if (S.sel === 'campfire' && !(S.inv.campfire > 0)) S.sel = 'hand';
  g.bus.emit('sfx', 'craft'); g.bus.emit('toast', MSG.cooking.feuAllumeTiens);
  return true;
}

// Cuisson : on touche le feu avec l'aliment en main, puis on reste à côté 5 secondes.
export function startCook(g, x, y) {
  const S = g.S, out = COOK[S.sel];
  if (!out) { g.bus.emit('toast', MSG.cooking.bonFeuPrends); return false; }
  if (!has(S, S.sel, 1)) return false;
  g.cooking = { x, y, item: S.sel, t0: g.now() };
  g.bus.emit('sfx', 'ui'); g.bus.emit('toast', MSG.cooking.grilleRestePres);
  return true;
}
export function cookTick(g) {
  const S = g.S, c = g.cooking;
  if (!c) return null;
  const near = (S.scene || 'farm') === 'farm' && Math.hypot(c.x + .5 - S.x, c.y + .5 - S.y) < 2.2 && fireAt(S, c.x, c.y);
  if (!near || S.sel !== c.item || !has(S, c.item, 1)) { g.cooking = null; g.bus.emit('toast', MSG.cooking.cuissonInterrompue); return 'stop'; }
  if (g.now() - c.t0 < COOK_MS) return 'cooking';
  add(g, c.item, -1); add(g, COOK[c.item], 1);
  g.bus.emit('sfx', 'collect'); g.bus.emit('pop', { t: '+1 🍒', x: c.x, y: c.y });
  g.cooking = has(S, c.item, 1) ? { ...c, t0: g.now() } : null;   // continue avec la suivante tant qu'on reste
  return 'done';
}
export const cookProgress = g => g.cooking ? Math.min(1, (g.now() - g.cooking.t0) / COOK_MS) : 0;

// Buissons à baies.
// 20/12 : buissons à fruits le long des chemins de la zone résidentielle, du centre-ville, de la place et de la route de l'est
// (posés d'office, sur l'herbe qui borde un chemin, loin des portes ; on passe à travers 💡)
export const MT_BUSHES = { airelle: 'mt_airelle', genievre: 'mt_genevrier', cynorrhodon: 'mt_eglantier', sureau: 'mt_sureau' };   // 20/12 : buissons de la montagne (dessins Gemini)
const MT_K = Object.keys(MT_BUSHES), MONT = ['montagne', 'mont_sentier', 'mont_prairie', 'mont_grottes', 'mont_cache'];
export const BUSH_ZONES = { town: ['g', '.'], quartier: ['g', '.'], place: ['g', '.'], route_est: ['.', 's'], ...Object.fromEntries(MONT.map(z => [z, ['n', '.']])) };   // [herbe, chemin]
const ZB = {};
export function zoneBushes(sc) {
  if (ZB[sc] || !BUSH_ZONES[sc]) return ZB[sc] || [];
  const L = LAYOUTS[sc], [herbe, chemin] = BUSH_ZONES[sc], doors = (SCENES[sc].doors || []), out = [];
  for (let y = 1; y < L.length - 1; y++) for (let x = 1; x < L[0].length - 1; x++) {
    if (L[y][x] !== herbe || ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => L[y + b][x + a] === chemin)) continue;
    if (((x * 73856093) ^ (y * 19349663)) >>> 0 & 15) continue;   // un sur seize environ
    if (doors.some(d => Math.abs(d.x - x) + Math.abs(d.y - y) < 4) || out.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 6)) continue;
    out.push([x, y, MONT.includes(sc) ? MT_K[(((x * 2654435761) ^ (y * 40503)) >>> 5) % 4] : (x + y) % 3 ? 'berry' : 'mure']);
  }
  return (ZB[sc] = out);
}
const bushList = S => (S.scene || 'farm') === 'farm' ? BUSHES : zoneBushes(S.scene);
const bkey = (S, x, y) => (S.scene || 'farm') === 'farm' ? key(x, y) : S.scene + ':' + key(x, y);
export const bushAt = (S, x, y) => bushList(S).some(([a, b]) => a === x && b === y);
const bushKindS = (S, x, y) => (bushList(S).find(([a, b]) => a === x && b === y) || [])[2] || 'berry';
export const bushRipe = (S, x, y) => { const d = (S.bushes || {})[bkey(S, x, y)]; return d == null || dayNo(S) - d >= BERRY_DAYS; };
/* 22/12 : buisson visé par le bouton d'action : celui devant soi, sinon un buisson mûr collé au héros */
export function bushNear(S, ft) {
  if (bushAt(S, ft.tx, ft.ty)) return ft;
  let best = null, bd = 1.6;
  for (const [x, y] of bushList(S)) { const d = Math.hypot(x + .5 - S.x, y + .5 - S.y); if (d < bd && bushRipe(S, x, y)) { bd = d; best = { tx: x, ty: y }; } }
  return best;
}
export function pickBush(g, x, y) {
  const S = g.S;
  if (!bushAt(S, x, y)) return null;
  if (!bushRipe(S, x, y)) { g.bus.emit('toast', MSG.cooking.plusBaiesElles); return 0; }
  const n = BERRY_PICK[0] + (g.rnd() * (BERRY_PICK[1] - BERRY_PICK[0] + 1) | 0);
  const kind = bushKindS(S, x, y);
  scatter(g, kind, n, x, y); (S.bushes ||= {})[bkey(S, x, y)] = dayNo(S); bump(g, 'baies', n);
  g.bus.emit('sfx', 'collect'); g.bus.emit('pop', { t: fill(MSG.divers.gain, { n, icone: kind === 'mure' ? '🍇' : kind === 'berry' ? '🫐' : (ITEMS[kind] && ITEMS[kind].i) || '🫐' }), x, y });

  // 29/11 : plus de conseil sur les baies : le joueur devine seul
  return n;
}
