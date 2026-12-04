// 27/11 (lot 7 du patch 0.3.0, [19], demande de l'utilisateur) : on place soi-même poulailler, porcherie, chenil, bergerie sur sa
// ferme (mode placement, comme les meubles). Le menuisier les construit contre du bois et de la pierre ; on choisit ensuite
// l'endroit sur la ferme. Logique pure.
import { BUILDINGS, BUILD_Y0 } from '../data/buildings.js';
import { CFG } from '../config.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)
// Emplacement d'un bâtiment construit : { x0, y0, x1, y1, door: { x, y } } ou null. (Anciennes parties : true = place d'origine.)
export function bpos(built, id) {
  const v = built && built[id], B = BUILDINGS[id]; if (!v || !B) return null;
  const w = B.x1 - B.x0 + 1, x0 = v === true ? B.x0 : v.x, y0 = v === true ? BUILD_Y0 : v.y;
  return { x0, y0, x1: x0 + w - 1, y1: y0 + 1, door: B.door ? { x: x0 + Math.floor((w - 1) / 2), y: y0 + 1 } : null };
}
// Rectangle proposé quand on regarde la case (tx, ty) : la porte du bâtiment devant soi.
export function ghostRect(id, tx, ty) {
  const B = BUILDINGS[id], w = B.x1 - B.x0 + 1, x0 = tx - Math.floor((w - 1) / 2);
  return { x0, y0: ty - 1, x1: x0 + w - 1, y1: ty };
}
// Peut-on bâtir ici ? free(x, y) : case libre de la ferme (herbe, sans obstacle). On garde aussi une rangée libre devant la porte.
export function canPlace(rect, free) {
  if (rect.x0 < 1 || rect.y0 < 1 || rect.x1 > CFG.W - 2 || rect.y1 > CFG.H - 3) return false;
  for (let y = rect.y0; y <= rect.y1 + 1; y++) for (let x = rect.x0; x <= rect.x1; x++) if (!free(x, y)) return false;
  return true;
}
// Pose le bâtiment en attente (S.toPlace). Renvoie true si posé.
export function placeBuilding(g, tx, ty, free) {
  const S = g.S, id = S.toPlace; if (!id || !BUILDINGS[id]) return false;
  const r = ghostRect(id, tx, ty);
  if (!canPlace(r, free)) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', fill(MSG.placement.pasPlaceIci, { un: BUILDINGS[id].un })); return false; }
  S.built = { ...S.built, [id]: { x: r.x0, y: r.y0 } }; S.toPlace = null;
  g.bus.emit('sfx', 'craft'); g.bus.emit('toast', fill(MSG.placement.construitIci, { id: BUILDINGS[id].i, id2: BUILDINGS[id].n })); g.bus.emit('built', id); return true;
}
// Les animaux d'un bâtiment se promènent devant lui.
export function roamOf(built, id) { const p = bpos(built, id); return p && { x0: p.x0 - .5, y0: p.y1 + 1.3, w: p.x1 - p.x0 + 2, h: 2.4 }; }
