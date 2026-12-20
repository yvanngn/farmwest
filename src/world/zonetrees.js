// 25/11 (demande de l'utilisateur) : les arbres isolés du centre-ville et du ranch, et les palmiers de la plage, se coupent
// à la hache et repoussent une fois par saison. (Les masses d'arbres des bords, qui ferment les zones, ne bougent pas.)
// Ici : seulement OÙ ils sont (d'après le plan). L'état (coupés, coups) est dans src/systems/zonetrees.js.
import { LAYOUTS } from './scenes.js';
export const ZT_SCENES = ['town', 'ranch', 'plage',
  'quartier', 'place', 'rondpoint', 'route_est', 'sentier', 'cimetiere', 'montagne', 'mont_sentier', 'mont_prairie', 'mont_grottes', 'mont_cache'];   // 20/12 : aussi les chemins, la zone résidentielle, la montagne et le cimetière
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], N8 = [...N4, [2, 0], [-2, 0], [0, 2], [0, -2]];
const CACHE = {};
export function zoneTrees(sc) {
  if (CACHE[sc]) return CACHE[sc];
  const L = LAYOUTS[sc], out = new Set(); if (!L || !ZT_SCENES.includes(sc)) return (CACHE[sc] = out);
  const at = (x, y) => (L[y] || '')[x];
  for (let y = 1; y < L.length - 1; y++) for (let x = 1; x < L[0].length - 1; x++)
    if (at(x, y) === 'T' && N4.filter(([a, b]) => at(x + a, y + b) === 'T').length < 2 && !N8.some(([a, b]) => at(x + a, y + b) === 'D')) out.add(x + ',' + y);
  return (CACHE[sc] = out);
}
export const zoneTreeAt = (sc, x, y) => zoneTrees(sc).has(x + ',' + y);
