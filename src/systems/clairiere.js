// 04/12 (demande de l'utilisateur) : la grande clairière, zone FIXE entre la ferme et la forêt-labyrinthe : une prairie fleurie.
// Les fleurs sont toujours aux mêmes places (graine fixe) ; elles changent de couleur avec la saison. Décor seulement (pas d'obstacle).
import { LAYOUTS } from '../world/scenes.js';
const SAISON = [['🌸', '🌷', '🌼'], ['🌻', '🌼', '🌺'], ['🍂', '🌾', '🍁'], ['❄️', '🌨️', '❄️']];
let FL = null;
export function fleursClairiere(S) {
  if (S.scene !== 'clairiere') return [];
  if (!FL) { const L = LAYOUTS.clairiere, out = []; let s = 4242; const r = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let y = 2; y < L.length - 2; y++) for (let x = 2; x < L[0].length - 2; x++) if (L[y][x] === 'g' && r() < .22) out.push({ x, y, k: (r() * 3) | 0 }); FL = out; }
  const E = SAISON[S.season || 0]; return FL.map(f => ({ x: f.x, y: f.y, e: E[f.k], petit: true }));
}
