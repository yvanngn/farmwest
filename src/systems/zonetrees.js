// 25/11 (demande de l'utilisateur) : couper les arbres du centre-ville et du ranch, et les palmiers de la plage (qui lâchent
// rarement une noix de coco). Ils repoussent tous une fois par saison. Logique pure.
import { zoneTreeAt } from '../world/zonetrees.js';
import { key, TREE_HP } from '../world/map.js';
import { scatter, add } from './inventory.js';
import { useEnergy } from './player.js';
import { toolTier, hasTool, gainXp } from './skills.js';
import { energyCost, hitReady, WOOD_GAIN } from '../data/tools.js';
import { gainPxp, XP } from './level.js';
import { MSG } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const COCONUT_P = 0.12;   // 💡 un palmier sur huit environ donne une noix de coco
const seasonId = S => (S.year || 1) + '-' + (S.season || 0);
function ZT(S, sc) {
  const all = (S.ztrees ||= {}), z = all[sc];
  if (!z || z.season !== seasonId(S)) all[sc] = { season: seasonId(S), hits: {}, cut: {} };   // nouvelle saison : tout a repoussé
  return all[sc];
}
export const zoneTreeCut = (S, sc, x, y) => { const z = S.ztrees && S.ztrees[sc]; return !!(z && z.season === seasonId(S) && z.cut[key(x, y)]); };
export const zoneTreeAlive = (S, sc, x, y) => zoneTreeAt(sc, x, y) && !zoneTreeCut(S, sc, x, y);
export function chopZoneTree(g, x, y) {
  const S = g.S, sc = S.scene, k = key(x, y);
  if (!zoneTreeAlive(S, sc, x, y)) return false;
  if (S.sel !== 'axe') { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', hasTool(S, 'axe') ? 'Il faut la hache 🪓.' : 'Il me faudrait une hache pour couper cet arbre.'); return false; }
  const tier = toolTier(S, 'axe');
  if (!hitReady(g)) return 'wait';
  if (!useEnergy(g, energyCost(tier))) return false;
  const z = ZT(S, sc); z.hits[k] = (z.hits[k] || 0) + tier;
  g.bus.emit('swing', 'axe'); gainXp(g, 'wood', WOOD_GAIN.hit); g.bus.emit('objHit', { x, y, t: 'tree', broken: z.hits[k] >= TREE_HP });
  if (z.hits[k] < TREE_HP) { g.bus.emit('sfx', 'chop'); return true; }
  delete z.hits[k]; z.cut[k] = 1;
  gainPxp(g, XP.small, 'tree'); gainXp(g, 'wood', WOOD_GAIN.tree); g.bus.emit('sfx', 'break');
  const palm = sc === 'plage', n = palm ? 2 + (g.rnd() * 2 | 0) : 3 + (g.rnd() * 3 | 0); scatter(g, 'wood', n, x, y);
  let pop = '+' + n + '🪵';
  if (palm && g.rnd() < COCONUT_P) { add(g, 'coconut', 1); pop += ' +1🥥'; g.bus.emit('toast', MSG.zonetrees.uneNoixCoco); }
  g.bus.emit('pop', { t: pop, x, y });
  return true;
}
