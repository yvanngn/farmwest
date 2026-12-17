// Lot 12 : petits tas de terre à creuser à la pelle. Une vingtaine par zone extérieure (sauf la gare et le centre-ville),
// à de nouvelles places chaque jour ; on peut marcher dessus. Butin au hasard (répartition à faire évoluer). Logique pure.
import { LAYOUTS, SOLID_TILES } from '../world/scenes.js';
import { key, rng, freeForObj, isSolid, isPlot } from '../world/map.js';
import { CFG } from '../config.js';
import { MUSHROOMS } from '../data/items.js';
import { add, scatter } from './inventory.js';
import { useEnergy } from './player.js';
import { hasTool } from './skills.js';
import { gainPxp, XP } from './level.js';
import { rollRelic } from './museum.js';
import { rollCoupure } from './gazette.js';
import { MSG } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const MOUND_ZONES = ['farm', 'foret', 'carriere', 'dedale'];   // 25/11 (l'utilisateur) : la ferme, la forêt, la carrière et la caverne profonde (dédale) ; plus ailleurs
export const MOUNDS_PER_ZONE = 20;
// Butin (décision du 18/11) : rien 10 %, pierres 30 %, bois 25 %, champignons 20 %, os 15 %.
// 14/12 (l'utilisateur) : plus d'os au hasard ; l'os de Rox est caché dans UN tas de la ferme, seulement pendant la quête de Rouky (osCache)
export const MOUND_LOOT = [['rien', .12], ['stone', .38], ['wood', .27], ['champignon', .20], ['pepite', .03]];   // 27/11 (nuit) : pépite rare 💡 3 %
export const MOUND_QTY = { stone: [1, 3], wood: [1, 3], champignon: [1, 1], bone: [1, 1], pepite: [1, 1] };   // 💡 quantités

const dayNum = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
const size = sc => sc === 'farm' ? [CFG.W, CFG.H] : [LAYOUTS[sc][0].length, LAYOUTS[sc].length];
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

// Case où un tas peut apparaître : sol praticable, hors portes, ponts, eau et objets.
export function moundSpot(S, sc, x, y) {
  const k = key(x, y), N = S.nature && S.nature[sc];
  if (N && (N.rocks[k] || N.flowers[k])) return false;
  if (sc === 'farm') return freeForObj(x, y) && !isPlot(x, y) && !(S.objs && S.objs[k]) && !(S.plots && S.plots[k]) && !(S.tilled && S.tilled[k]) && !isSolid({ ...S, scene: 'farm' }, x, y);
  const t = LAYOUTS[sc] && LAYOUTS[sc][y] && LAYOUTS[sc][y][x];
  if (!t || SOLID_TILES.includes(t) || 'D=w'.includes(t)) return false;
  if (sc === 'foret' && S.foret && S.foret.shrooms && S.foret.shrooms[k]) return false;
  return !isSolid({ ...S, scene: sc }, x, y);
}

// Les tas du jour dans une zone (tirés une fois par jour, mêmes places pour une même partie et un même jour).
export function ensureMounds(S, sc) {
  if (!MOUND_ZONES.includes(sc)) return null;
  S.mounds ||= {};
  const d = dayNum(S), M = S.mounds[sc];
  if (M && M.day === d) return M;
  const r = rng(hash(`${S.gameSeed || 'farmwest'}:${sc}:${d}`)), [w, h] = size(sc), at = {};
  for (let i = 0, n = 0; i < 2000 && n < MOUNDS_PER_ZONE; i++) {
    const x = 1 + (r() * (w - 2) | 0), y = 1 + (r() * (h - 2) | 0), k = key(x, y);
    if (!at[k] && moundSpot(S, sc, x, y)) { at[k] = 1; n++; }
  }
  return (S.mounds[sc] = { day: d, at });
}
export const moundAt = (S, sc, x, y) => { if (!MOUND_ZONES.includes(sc)) return false; const M = S.mounds && S.mounds[sc]; return !!(M && M.day === dayNum(S) && M.at[key(x, y)]); };

export const OS_TAS_EN_PLUS = 10;
const chercheOs = S => { const q = S.quests && S.quests.rouky; return !!(q && q.met && !(S.tools && S.tools.rod) && !((S.inv || {}).bone > 0)); };
// Pendant la quête : un des tas de la ferme cache l'os ; s'il n'y a plus de tas aujourd'hui, on en ajoute OS_TAS_EN_PLUS.
export function osCache(S) {
  if (!chercheOs(S)) return null;
  const M = ensureMounds(S, 'farm'), q = S.quests.rouky;
  if (q.osTas && q.osJour === M.day && M.at[q.osTas]) return q.osTas;
  if (!Object.keys(M.at).length) {
    const r = rng(hash(`${S.gameSeed || 'farmwest'}:os:${M.day}`)), [w, h] = size('farm');
    for (let i = 0, n = 0; i < 3000 && n < OS_TAS_EN_PLUS; i++) { const x = 1 + (r() * (w - 2) | 0), y = 1 + (r() * (h - 2) | 0), k = key(x, y); if (!M.at[k] && moundSpot(S, 'farm', x, y)) { M.at[k] = 1; n++; } }
  }
  const ks = Object.keys(M.at); if (!ks.length) return null;
  q.osTas = ks[hash(`${S.gameSeed || 'farmwest'}:${M.day}:${ks.length}`) % ks.length]; q.osJour = M.day;
  return q.osTas;
}
export function pickLoot(r) {
  let t = r;
  for (const [id, p] of MOUND_LOOT) if ((t -= p) < 0) return id;
  return MOUND_LOOT[MOUND_LOOT.length - 1][0];
}

// Creuser un tas : il faut la pelle en main ; le tas disparaît jusqu'au lendemain.
export function digMound(g, x, y) {
  const S = g.S, sc = S.scene || 'farm';
  ensureMounds(S, sc);
  if (!moundAt(S, sc, x, y)) return null;
  if (!hasTool(S, 'shovel')) { g.bus.emit('toast', MSG.mounds.petitTasTerre); return 'noshovel'; }
  if (S.sel !== 'shovel') { g.bus.emit('toast', MSG.mounds.prendsPellePour); return 'noshovel'; }
  if (!useEnergy(g, 1)) return 'tired';
  const os = sc === 'farm' && osCache(S) === key(x, y);
  delete S.mounds[sc].at[key(x, y)];
  if (os) { scatter(g, 'bone', 1, x, y); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.mounds.chienSeraitRavi); g.bus.emit('pop', { t: '🦴', x, y }); delete S.quests.rouky.osTas; return 'bone'; }
  g.bus.emit('swing', 'shovel'); g.bus.emit('sfx', 'plant');
  const relic = rollRelic(g); if (relic) { g.bus.emit('pop', { t: '🏛️', x, y }); return relic; }   // niveau 8 : musée
  const pg = rollCoupure(g); if (pg >= 0) { g.bus.emit('pop', { t: '📰', x, y }); return 'page'; }   // 29/11 : le livre de la cabane
  const id = pickLoot(g.rnd());
  if (id === 'rien') { g.bus.emit('pop', { t: '…', x, y }); g.bus.emit('toast', MSG.mounds.rienDansTas); return 'rien'; }
  const [a, b] = MOUND_QTY[id], n = a + (g.rnd() * (b - a + 1) | 0);
  const item = id === 'champignon' ? `${MUSHROOMS[S.season || 0][0].id}_s` : id;
  scatter(g, item, n, x, y); gainPxp(g, XP.small, 'dig');   // 27/11 (lot 2, [23]) : les objets sortent du trou en sautant, comme le bois et la pierre
  if (id === 'bone') g.bus.emit('toast', MSG.mounds.chienSeraitRavi);
  if (id === 'pepite') { g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.mounds.unePepiteVend); }
  g.bus.emit('pop', { t: `+${n}`, x, y });
  return item;
}
