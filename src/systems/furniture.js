// 27/11 (soir, chantier « la maison », choix de l'utilisateur) : les meubles. Ils se fabriquent seulement (à l'établi), puis on
// les pose librement, case par case, dans les pièces de sa maison : un cadre vert / rouge devant le héros, ✋ pour poser,
// ↻ pour tourner, ✋ sur un meuble posé pour le reprendre. Valeurs 💡 (formes, coûts, niveaux). Logique pure.
import { LAYOUTS } from '../world/scenes.js';
import { add, has } from './inventory.js';

import { FURN } from '../data/furniture_data.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)
export { FURN };
export const HOMES = new Set(['house', 'maison', 'maison_etage', 'maison_cave']);
const F = S => (S.furni ||= {});
export const furniIn = (S, sc) => (S.furni && S.furni[sc]) || [];
export const size = (id, r) => { const f = FURN[id]; return r % 2 ? [f.h, f.w] : [f.w, f.h]; };
export const cells = p => { const [w, h] = size(p.id, p.r || 0), out = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out.push([p.x + x, p.y + y]); return out; };
export const furniAt = (S, sc, x, y) => { const L = furniIn(S, sc).filter(p => cells(p).some(([a, b]) => a === x && b === y)); return L.find(p => !FURN[p.id].walk) || L[0] || null; };   // le meuble avant le tapis
export const blocksAt = (S, sc, x, y) => { const p = furniAt(S, sc, x, y); return !!p && !FURN[p.id].walk; };
// Rectangle visé : devant le héros (la case regardée est le coin le plus proche)
export function ghostAt(S, tx, ty, id, r) { const [w, h] = size(id, r), dir = S.dir || 0; return { x: dir === 2 ? tx - w + 1 : tx, y: dir === 1 ? ty - h + 1 : ty, w, h }; }
export function canPlaceF(S, sc, G, id) {
  const L = LAYOUTS[sc]; if (!L || !HOMES.has(sc)) return false;
  const walk = FURN[id].walk, px = Math.floor(S.x), py = Math.floor(S.y);
  for (let y = G.y; y < G.y + G.h; y++) for (let x = G.x; x < G.x + G.w; x++) {
    if (!L[y] || L[y][x] !== '.') return false;   // sur le plancher seulement (pas les murs, portes, escaliers, meubles d'origine)
    if (L[y + 1] && L[y + 1][x] === 'D') return false;   // jamais devant une porte
    const o = furniAt(S, sc, x, y); if (o && !(walk && !FURN[o.id].walk) && !(!walk && FURN[o.id].walk)) return false;   // un meuble peut aller sur un tapis
    if (!walk && x === px && y === py) return false;
  }
  return true;
}
export function startPlace(g, id) {
  const S = g.S; if (!FURN[id] || !has(S, id)) return false;
  if (!HOMES.has(S.scene)) { g.bus.emit('toast', MSG.furniture.lesMeublesPosent); return false; }
  S.placingF = { id, r: 0 }; g.bus.emit('toast', MSG.furniture.metsToiFace); return true;
}
export const rotatePlace = S => { if (S.placingF) S.placingF.r = (S.placingF.r + 1) % 4; };
export const cancelPlace = S => { S.placingF = null; };
export function placeF(g, tx, ty) {
  const S = g.S, P = S.placingF, sc = S.scene; if (!P) return null;
  if (!has(S, P.id)) { S.placingF = null; return null; }
  const G = ghostAt(S, tx, ty, P.id, P.r);
  if (!canPlaceF(S, sc, G, P.id)) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.furniture.pasIciFaut); return 'blocked'; }
  (F(S)[sc] ||= []).push({ id: P.id, x: G.x, y: G.y, r: P.r }); add(g, P.id, -1); g.bus.emit('sfx', 'craft');
  if (!has(S, P.id)) S.placingF = null;
  return 'placed';
}
export function pickF(g, tx, ty) {
  const S = g.S, sc = S.scene, p = furniAt(S, sc, tx, ty); if (!p) return false;
  F(S)[sc] = furniIn(S, sc).filter(o => o !== p); add(g, p.id, 1); g.bus.emit('sfx', 'pick'); g.bus.emit('toast', fill(MSG.furniture.retourDansSac, { id: FURN[p.id].i, id2: FURN[p.id].n }));
  return true;
}
