// 20/11 (demande de l'utilisateur) : avec un outil en main, on vise la cible la plus proche devant soi (pas seulement la case
// pile en face) ; sans cible, l'outil donne quand même un coup dans le vide. Logique pure.
import { TOOL_FOR } from './resources.js';
import { natureAt } from './nature.js';
import { forestTreeAt } from './foret.js';
import { forestOpen } from './blockers.js';
import { doorAt } from '../world/scenes.js';
import { inForestBlock, inGforetBlock } from '../world/map.js';
const DIRS = [[0, 1], [0, -1], [-1, 0], [1, 0]];
// Y a-t-il quelque chose à frapper avec cet outil sur cette case ?
export function hittable(S, x, y, tool) {
  const sc = S.scene || 'farm', k = x + ',' + y;
  if (sc === 'farm' && S.objs && S.objs[k] && TOOL_FOR[S.objs[k].t] === tool) return true;
  if (tool === 'pick') { const N = natureAt(S, sc); if (N && N.rocks && N.rocks[k]) return true; if (sc === 'wild' && S.wild && S.wild.rocks && S.wild.rocks[k]) return true; }
  if (tool === 'axe') { if (forestTreeAt(S, x, y)) return true; const d = doorAt(sc, x, y); if (d && !forestOpen(S) && (d.to === 'edge:E' || d.to === 'foret')) return true; if (inForestBlock(S, x, y) || inGforetBlock(S, x, y)) return true; if (sc === 'gforet' && S.gforet && S.gforet.trees && S.gforet.trees[k]) return true; if (sc === 'wild' && S.wild && ((S.wild.trees && S.wild.trees[k]) || (S.wild.big && S.wild.big.kind === 'tree'))) return true; }
  return false;
}
// 27/11 (lot 2, [23], demande de l'utilisateur) : on vise l'élément DEVANT le personnage, dans sa direction, plus celui d'à côté.
// Cases devant soi, de la plus proche à la plus loin (≤ 2 cases devant, à moins de 0,75 case de l'axe du regard), puis la case
// sous les pieds (un trou, une fleur qu'on enjambe).
export function frontTiles(S, wide) {
  const [dx, dy] = DIRS[S.dir || 0], px = S.x, py = S.y - .2, out = [];
  for (let y = Math.floor(py) - 2; y <= Math.floor(py) + 2; y++) for (let x = Math.floor(px) - 2; x <= Math.floor(px) + 2; x++) {
    const cx = x + .5 - px, cy = y + .5 - py, fwd = cx * dx + cy * dy, lat = Math.abs(cx * dy - cy * dx);
    if (fwd > .2 && fwd <= (wide ? 2.7 : 2.1) && lat < (wide ? 1.1 : .75)) out.push({ tx: x, ty: y, d: fwd + lat * .5 });
  }
  out.sort((a, b) => a.d - b.d); out.push({ tx: Math.floor(px), ty: Math.floor(py), d: 9 });
  return out;
}
// Première case devant soi qui convient (ok(x, y)) : d'abord celle d'en face (ft), puis les autres.
export function frontTarget(S, ft, ok) {
  if (ok(ft.tx, ft.ty)) return ft;
  return frontTiles(S).find(t => ok(t.tx, t.ty)) || frontTiles(S, true).find(t => ok(t.tx, t.ty)) || nearTile(S, ok);   // 01/12 : si rien de net devant, un peu plus large (un arbre ou un caillou qu'on regarde doit répondre)
}
// Case visée par un outil : celle d'en face si elle convient, sinon la suivante devant soi (jamais sur le côté ni derrière).
export function aimTile(S, tool, ft) { return frontTarget(S, ft, (x, y) => hittable(S, x, y, tool)); }

// 01/12 (demande de l'utilisateur : « ça doit agir de suite ») : en dernier recours, l'élément qui touche presque le héros
// (à moins de 1,5 case, de côté ou en diagonale, jamais dans le dos), plutôt qu'un appui qui ne fait rien.
function nearTile(S, ok) {
  const [dx, dy] = DIRS[S.dir || 0], px = S.x, py = S.y - .2; let best = null;
  for (let y = Math.floor(py) - 2; y <= Math.floor(py) + 2; y++) for (let x = Math.floor(px) - 2; x <= Math.floor(px) + 2; x++) {
    const d = Math.hypot(x + .5 - px, y + .5 - py); if (d <= 1.5 && (x + .5 - px) * dx + (y + .5 - py) * dy > -.1 && ok(x, y) && (!best || d < best.d)) best = { tx: x, ty: y, d };
  }
  return best;
}
