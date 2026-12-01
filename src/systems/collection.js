// 01/12 (demande de l'utilisateur) : collection façon Stardew — objets déjà trouvés (S.seen), ventes par objet (S.sold :
// { id: { n, v } } → nombre vendu et prix moyen), catégories pour les onglets. Logique pure.
import { ITEMS } from '../data/items.js';
export const CATS = ['ressources', 'graines', 'recoltes', 'cueillette', 'poissons', 'cuisine', 'musee', 'equipement', 'objets'];
const CROPS0 = new Set(['wheat', 'corn', 'carrot', 'hay', 'straw']);
export function catOf(id) {
  const it = ITEMS[id] || {};
  if (it.seed) return 'graines';
  if (it.fishItem) return 'poissons';
  if (it.relic) return 'musee';
  if (it.equip || it.atk) return 'equipement';
  if (it.veg || CROPS0.has(id)) return 'recoltes';
  if (it.mush || it.flower || id === 'berry' || id === 'mure') return 'cueillette';
  if (it.eat || it.potion || it.boost || it.force) return 'cuisine';
  if (it.keep || it.furni || it.tent) return 'objets';
  return 'ressources';
}
export const seenItem = (S, id) => !!((S.seen && S.seen[id]) || (S.inv && S.inv[id] > 0));
export function noteSeen(S, id) { if (ITEMS[id]) (S.seen ||= {})[id] = 1; }
export function noteSold(S, id, n, v) { if (!ITEMS[id] || !(n > 0)) return; const e = ((S.sold ||= {})[id] ||= { n: 0, v: 0 }); e.n += n; e.v += v; noteSeen(S, id); }
export const avgPrice = (S, id) => { const e = S.sold && S.sold[id]; return e && e.n ? Math.round(e.v / e.n) : null; };
export const collectionCount = S => Object.keys(ITEMS).filter(id => seenItem(S, id)).length;
