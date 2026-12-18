// 17/12 : chariots cassés à démonter et agrandissement du sac avec leurs pièces. Logique pure.
import { CHARIOT_PERDU, CHARIOT_POIDS, CHARIOT_MAX, CHARIOT_CHANCE, CHARIOT_DAYS, CHARIOT_FROM, CHARIOT_W, CHARIOT_HP, CHARIOT_STEPS, PARTS, SAC_STEP, SAC_PALIERS } from '../data/chariots.js';
import { LAYOUTS } from '../world/scenes.js';
import { isSolid } from '../world/map.js';
import { add, has, scatter, slots } from './inventory.js';
import { useEnergy } from './player.js';
import { hasTool, toolTier } from './skills.js';
import { hitReady, energyCost } from '../data/tools.js';
import { gainPxp, XP } from './level.js';
import { bump } from './stats.js';
import { rollCoupure } from './gazette.js';
import { GAZETTE_CHARIOT } from '../data/gazette.js';
import { MSG, fill } from '../data/messages.js';
import { PERDUS, PERDU_ARGENT } from '../data/debut.js';
import { ITEMS } from '../data/items.js';

const dayNum = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
// Place libre : le chariot et une case tout autour, loin des sorties (il ne bouche jamais un passage).
export function chariotSpot(S, sc, x, y) {
  const L = LAYOUTS[sc]; if (!L) return false;
  if (x < 4 || y < 3 || x + CHARIOT_W > L[0].length - 4 || y > L.length - 4) return false;
  for (let b = y - 1; b <= y + 1; b++) for (let a = x - 1; a <= x + CHARIOT_W; a++) {
    if ('D=wF'.includes((L[b] || '')[a] || 'D') || isSolid({ ...S, scene: sc, chariots: [] }, a, b)) return false;
    const N = S.nature && S.nature[sc]; if (N && N.flowers && N.flowers[a + ',' + b]) return false;
  }
  return true;
}
export function placeChariot(g, sc) {
  const S = g.S, spots = [], L = LAYOUTS[sc];
  for (let y = 0; y < L.length; y++) for (let x = 0; x < L[0].length; x++) if (chariotSpot(S, sc, x, y)) spots.push([x, y]);
  if (!spots.length) return null;
  const [x, y] = spots[Math.min(spots.length - 1, g.rnd() * spots.length | 0)];
  const C = { scene: sc, x, y, step: 0, hp: CHARIOT_HP, day: dayNum(S) };
  { const id = perduLibre(S); if (id && g.rnd() < CHARIOT_PERDU) C.perdu = id; }   // 18/12 : chariot spécial
  (S.chariots ||= []).push(C); return C;
}
// Chaque matin : les vieux chariots s'en vont ; de temps en temps un nouveau arrive, dans une zone qui n'en a pas et qui n'est
// pas celle du dernier. Les zones isolées sortent plus souvent.
export function chariotNewDay(g) {
  const S = g.S, d = dayNum(S), L = (S.chariots = (S.chariots || []).filter(c => d - c.day < CHARIOT_DAYS));
  if (d < CHARIOT_FROM || L.length >= CHARIOT_MAX || (S.chariotVu && g.rnd() >= CHARIOT_CHANCE)) return false;
  const zones = Object.entries(CHARIOT_POIDS).filter(([z]) => z !== S.chariotVu && z !== S.scene && !L.some(c => c.scene === z));
  let t = g.rnd() * zones.reduce((a, [, p]) => a + p, 0), sc = zones[zones.length - 1][0];
  for (const [z, p] of zones) if ((t -= p) < 0) { sc = z; break; }
  if (!placeChariot(g, sc)) return false;
  S.chariotVu = sc; return true;
}
export const chariotAt = (S, x, y) => (S.chariots || []).find(C => C.scene === (S.scene || 'farm') && y === C.y && x >= C.x && x < C.x + CHARIOT_W) || null;
// Un coup de marteau : roues, puis bâche, puis caisse ; chaque étape donne sa pièce.
export function hitChariot(g, x, y) {
  const S = g.S, C = chariotAt(S, x, y); if (!C) return false;
  if (!hasTool(S, 'hammer')) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.chariots.fautMarteau); return 'need'; }
  if (!hitReady(g)) return 'wait';
  const tier = Math.max(1, toolTier(S, 'hammer') || 1);
  if (!useEnergy(g, energyCost(tier))) return 'tired';
  C.hp -= tier; g.bus.emit('swing', 'hammer'); g.bus.emit('sfx', C.hp > 0 ? 'pick' : 'break');
  if (C.hp > 0) return 'hit';
  const st = CHARIOT_STEPS[C.step], cx = C.x + 1, cy = C.y;
  C.step++; C.hp = CHARIOT_HP;
  const fini = C.step >= CHARIOT_STEPS.length; if (fini) S.chariots = S.chariots.filter(c => c !== C);
  scatter(g, st.part, 1, cx, cy); if (st.wood) scatter(g, 'wood', st.wood, cx, cy);
  g.bus.emit('toast', MSG.chariots[st.id]); g.bus.emit('sfx', 'levelup');
  gainPxp(g, XP.small, 'chariot');
  if (fini) { bump(g, 'chariots'); rollCoupure(g, GAZETTE_CHARIOT); }
  if (fini && C.perdu) { scatter(g, C.perdu, 1, cx, cy); g.bus.emit('pop', { t: ITEMS[C.perdu].i, x: cx, y: cy }); g.bus.emit('toast', fill(MSG.perdu.trouve, { objet: ITEMS[C.perdu].n, nom: PERDUS[C.perdu].nom })); }
  return 'hit';
}

/* ---------- 18/12 (décision de l'utilisateur) : chariot spécial, objet perdu à rendre à un habitant ---------- */
// Un objet ni rendu, ni dans le sac, ni déjà dans un chariot ou au sol.
export function perduLibre(S) {
  const pris = new Set([...Object.keys(S.perdus || {}), ...(S.chariots || []).map(c => c.perdu), ...(S.drops || []).map(d => d.id)].filter(Boolean));
  return Object.keys(PERDUS).find(id => !pris.has(id) && !((S.inv || {})[id] > 0)) || null;
}
// En parlant au propriétaire avec son objet dans le sac : il le reprend, et l'amitié monte (une fois par objet).
export function perduTalk(g, id, say) {
  const S = g.S, obj = Object.keys(PERDUS).find(k => PERDUS[k].to === id && (S.inv || {})[k] > 0); if (!obj) return false;
  add(g, obj, -1); (S.perdus ||= {})[obj] = 1;
  S.money = (S.money || 0) + PERDU_ARGENT;   // 18/12 (13 h 41) : 75 $, plus d'amitié
  say([PERDUS[obj].merci], { onEnd: () => { g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(MSG.perdu.rendu, { objet: ITEMS[obj].n, nom: PERDUS[obj].nom, argent: PERDU_ARGENT })); } });
  g.bus.emit('inv'); return true;
}

/* ---------- Agrandir le sac ---------- */
export const sacPalier = S => S.sacUp || 0;
// Pièces du prochain palier : [{ id, need, have }], ou null quand le sac est au maximum.
export function sacCost(S) {
  const n = sacPalier(S); if (n >= SAC_PALIERS) return null;
  return PARTS.map(id => ({ id, need: n + 1, have: (S.inv && S.inv[id]) || 0 }));
}
export const canGrowSac = S => { const c = sacCost(S); return !!c && c.every(p => p.have >= p.need); };
// La ligne du sac n'apparaît qu'une fois une première pièce trouvée (ou un palier déjà fait).
export const sacConnu = S => sacPalier(S) > 0 || PARTS.some(id => has(S, id) || (S.seen && S.seen[id]));
export function growSac(g) {
  const S = g.S; if (!canGrowSac(S)) { g.bus.emit('sfx', 'denied'); return false; }
  for (const p of sacCost(S)) add(g, p.id, -p.need);
  S.sacUp = sacPalier(S) + 1; S.invSlots = slots(S) + SAC_STEP;
  g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(MSG.chariots.sacAgrandi, { n: S.invSlots })); g.bus.emit('inv');
  return true;
}
