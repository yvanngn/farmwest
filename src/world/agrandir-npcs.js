// 08/12 : maisons des habitants agrandies (scenes.js, AGRANDIS) : on recale une seule fois les places écrites pour l'ancien plan
// (place chez soi « inside » et toute place { scene, x, y } dans une maison agrandie : travail, routine, sorties).
import { NPCS } from '../data/npcs.js';
import { AGRANDIS, agC } from './scenes.js';
const fait = new WeakSet();
function recale(o, home) {
  if (!o || typeof o !== 'object' || fait.has(o)) return; fait.add(o);
  if (typeof o.x === 'number' && typeof o.y === 'number' && AGRANDIS.has(o.scene)) Object.assign(o, agC(o.scene, { x: o.x, y: o.y }));
  for (const [k, v] of Object.entries(o)) {
    if (k === 'look' || k === 'taste' || !v || typeof v !== 'object') continue;
    if (k === 'inside' && AGRANDIS.has(home) && typeof v.x === 'number' && !fait.has(v)) { fait.add(v); Object.assign(v, agC(home, v)); continue; }
    if (k === 'at' && AGRANDIS.has(o.scene) && typeof v.x === 'number' && !fait.has(v)) { fait.add(v); Object.assign(v, agC(o.scene, v)); continue; }
    recale(v, home);
  }
}
for (const n of Object.values(NPCS)) recale(n, n.home);
