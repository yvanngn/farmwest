// 17/12 : la batée (or de la rivière) et les virevoltants. Logique pure : hasard par g.rnd(), dessin dans renderer.js.
import { OR_ZONES, OR_PAILLETTES, OR_PERDU, OR_OBJETS, VIRE, RIV_TXT } from '../data/riviere.js';
import { LAYOUTS, SCENES, SOLID_TILES } from '../world/scenes.js';
import { rng, key } from '../world/map.js';
import { ITEMS } from '../data/items.js';
import { add } from './inventory.js';
import { gainPxp, XP } from './level.js';
import { fill } from '../data/messages.js';
import { isWet } from './weather.js';

const dayNum = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
export const aBatee = S => !!(S.quests && S.quests.ghost && S.quests.ghost.malle);
// Cases d'eau au bord, qu'on atteint depuis la berge.
const BORDS = {};
export function bords(sc) {
  return (BORDS[sc] ||= (() => { const L = LAYOUTS[sc], out = [], sol = (x, y) => { const t = (L[y] || '')[x]; return t && t !== 'D' && !SOLID_TILES.includes(t); };
    for (let y = 3; y < L.length - 3; y++) for (let x = 2; x < L[0].length - 2; x++) if (L[y][x] === 'w' && (sol(x - 1, y) && sol(x - 2, y) || sol(x + 1, y) && sol(x + 2, y) || sol(x, y - 1) && sol(x, y - 2))) out.push([x, y]); return out; })());
}
export function eclats(S, sc = S.scene) {
  const n = OR_ZONES[sc]; if (!n || !aBatee(S)) return [];
  const d = dayNum(S), B = bords(sc), r = rng(d * 7919 + sc.length * 104729 + 17), pris = S.or && S.or.jour === d ? S.or.pris : [], out = [];
  for (let t = 0; t < 200 && out.length < n; t++) { const [x, y] = B[(r() * B.length) | 0]; if (!out.some(o => Math.hypot(o.x - x, o.y - y) < 3)) out.push({ x, y }); }
  return out.filter(o => !pris.includes(sc + ':' + key(o.x, o.y)));
}
export const eclatPres = (S, tx, ty) => eclats(S).find(o => Math.abs(o.x - tx) <= 1 && Math.abs(o.y - ty) <= 1) || null;
export function oraction(g, tx, ty) {
  const S = g.S, o = eclatPres(S, tx, ty); if (!o) return null;
  g.bus.emit('minijeu', { jeu: 'batee', titre: RIV_TXT.titre, onFin: ok => finBatee(g, o, ok) }); return 'batee';
}
export function finBatee(g, o, ok) {
  const S = g.S, d = dayNum(S); if (!S.or || S.or.jour !== d) S.or = { jour: d, pris: [] };
  const k = S.scene + ':' + key(o.x, o.y); if (S.or.pris.includes(k)) return 0; S.or.pris.push(k);
  if (!ok) { g.bus.emit('toast', RIV_TXT.rien); return 0; }
  const [a, b] = OR_PAILLETTES, n = a + (g.rnd() * (b - a + 1) | 0); add(g, 'paillettes', n); gainPxp(g, XP.small, 'or');
  g.bus.emit('sfx', 'getOre'); g.bus.emit('toast', fill(RIV_TXT.gain, { n }));
  if (g.rnd() < OR_PERDU) { const id = OR_OBJETS[g.rnd() * OR_OBJETS.length | 0]; add(g, id, 1); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(RIV_TXT.perdu, { n: ITEMS[id].n })); }
  return n;
}
// Première fois qu'on a la batée : le héros dit où chercher (une fois).
export function bateeTick(g) { const S = g.S; if (!aBatee(S) || (S.tips && S.tips.batee)) return false; (S.tips ||= {}).batee = true; g.bus.emit('say', { name: S.name, color: '#ffdf8a', lines: RIV_TXT.premiere }); return true; }

/* ---------- Virevoltants ---------- */
// Un à la fois, dehors, par temps sec : il arrive du côté du vent et traverse l'écran en roulant. Éphémère (g.vire, hors de S).
export const vireZone = S => { const Z = SCENES[(S.scene || 'farm') === 'farm' ? 'farm' : S.scene]; return (S.scene || 'farm') === 'farm' || !!(Z && Z.outdoor && S.scene !== 'voyage'); };
const prochain = g => VIRE.tous[0] + g.rnd() * (VIRE.tous[1] - VIRE.tous[0]);
export function vireTick(g, dt) {
  const S = g.S;
  /* 23/12 (demande de l'utilisateur) : un virevoltant reste dans sa zone quand on en sort ; on le retrouve en revenant (même écart avec le héros) */
  if (g.vire && g.vire.scene !== S.scene) { (g.vireMem ||= {})[g.vire.scene] = { ...g.vire, dx: g.vire.x - (g.vireX ?? S.x), dy: g.vire.y - (g.vireY ?? S.y) }; g.vire = null; }
  if (!g.vire && g.vireMem && g.vireMem[S.scene]) { const M = g.vireMem[S.scene]; delete g.vireMem[S.scene]; g.vire = { scene: S.scene, x: S.x + M.dx, y: S.y + M.dy, vx: M.vx, t: M.t }; }
  g.vireX = S.x; g.vireY = S.y;
  if (!vireZone(S) || isWet(S.weather) || S.season === 3) { g.vire = null; if (g.vireMem && isWet(S.weather)) g.vireMem = {}; return null; }
  const V = g.vire;
  if (!V) { g.vireT = (g.vireT ?? prochain(g)) - dt; if (g.vireT > 0) return null; g.vireT = prochain(g); const sens = g.rnd() < .5 ? 1 : -1;
    g.vire = { scene: S.scene, x: S.x - sens * 16, y: S.y + (g.rnd() - .5) * 8, vx: sens * VIRE.vitesse, t: 0 }; return 'arrive'; }
  V.t += dt; V.x += V.vx * dt; V.y += Math.sin(V.t * 1.3) * .5 * dt;
  if (Math.hypot(V.x - S.x, V.y - S.y) < VIRE.rayon) { g.vire = null; attrape(g); return 'attrape'; }
  if (Math.abs(V.x - S.x) > 22) g.vire = null;
  return null;
}
function attrape(g) {
  const S = g.S, [a, b] = VIRE.fibres, n = a + (g.rnd() * (b - a + 1) | 0); add(g, 'fibre', n); g.bus.emit('sfx', 'collect'); g.bus.emit('pop', { t: fill(RIV_TXT.vire, { n }), x: S.x, y: S.y - 1 });
  // 24/12 (décision de l'utilisateur) : la recette du tissu s'apprend au niveau 5 (PLANS_OFFERTS, level.js) ; au début, les fibres se vendent
  if (g.rnd() < VIRE.rare) { const id = OR_OBJETS[g.rnd() * OR_OBJETS.length | 0]; add(g, id, 1); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(RIV_TXT.vireRare, { n: ITEMS[id].n })); }
}
