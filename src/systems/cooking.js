// Recettes connues (fabriquées n'importe où), feux de camp, cuisson et buissons à baies. Logique pure.
import { HAND_RECIPES, COOK, COOK_MS, BUSHES, BERRY_DAYS, BERRY_PICK, MAX_FIRES } from '../data/recipes.js';
import { bump } from './stats.js';
import { isSolid, isPath, key } from '../world/map.js';
import { add, has, canAdd, scatter } from './inventory.js';
import { gainJob } from './jobs.js';
import { gainPxp, XP, recipeOpen } from './level.js';
import { CFG } from '../config.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

const dayNo = S => (S.year - 1) * 120 + S.season * 30 + S.day;
export const knows = (S, id) => (S.recipes || []).includes(id);
export const canCraftHand = (S, id) => knows(S, id) && !(HAND_RECIPES[id].once && S.bagToile) && recipeOpen(S, HAND_RECIPES[id]) && Object.entries(HAND_RECIPES[id].in).every(([k, n]) => has(S, k, n));

export function craftHand(g, id) {
  const S = g.S, r = HAND_RECIPES[id];
  if (!r || !canCraftHand(S, id)) { g.bus.emit('sfx', 'denied'); return false; }
  for (const [k, n] of Object.entries(r.in)) add(g, k, -n);
  if (r.out === 'sac_toile') { S.bagToile = true; S.invSlots = (S.invSlots || CFG.INV_SLOTS) + 2; bump(g, 'crafted', 1, r.out); if (r.job) gainJob(g, r.job); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(MSG.cooking.sacToile, { n: S.invSlots })); g.bus.emit('inv'); return true; }   // 04/12 : +2 places, une fois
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
export const bushAt = (S, x, y) => (S.scene || 'farm') === 'farm' && BUSHES.some(([a, b]) => a === x && b === y);
const bushKind = (x, y) => (BUSHES.find(([a, b]) => a === x && b === y) || [])[2] === 'mure' ? 'mure' : 'berry';
export const bushRipe = (S, x, y) => { const d = (S.bushes || {})[key(x, y)]; return d == null || dayNo(S) - d >= BERRY_DAYS; };
export function pickBush(g, x, y) {
  const S = g.S;
  if (!bushAt(S, x, y)) return null;
  if (!bushRipe(S, x, y)) { g.bus.emit('toast', MSG.cooking.plusBaiesElles); return 0; }
  const n = BERRY_PICK[0] + (g.rnd() * (BERRY_PICK[1] - BERRY_PICK[0] + 1) | 0);
  const kind = bushKind(x, y);
  scatter(g, kind, n, x, y); (S.bushes ||= {})[key(x, y)] = dayNo(S);
  g.bus.emit('sfx', 'collect'); g.bus.emit('pop', { t: fill(MSG.divers.gain, { n, icone: kind === 'mure' ? '🍇' : '🫐' }), x, y });

  // 29/11 : plus de conseil sur les baies : le joueur devine seul
  return n;
}
