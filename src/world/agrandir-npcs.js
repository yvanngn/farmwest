// 08/12 : maisons des habitants agrandies (scenes.js, AGRANDIS) : on recale une seule fois les places écrites pour l'ancien plan
// (place chez soi « inside » et toute place { scene, x, y } dans une maison agrandie : travail, routine, sorties).
import { NPCS } from '../data/npcs.js';
import { AGRANDIS, agC, TOWN_X2, townFx, townFy, tileAt, SOLID_TILES } from './scenes.js';
// 18/12 : centre-ville resserré : une place qui tombe sur un bâtiment ou un arbre glisse vers la case libre la plus proche
const libre = (x, y, sc = 'town') => { const t = tileAt(sc, Math.floor(x), Math.floor(y)); return t != null && !SOLID_TILES.includes(t); };
function cale(o, sc = 'town') { if (libre(o.x, o.y, sc)) return; for (let r = 1; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && libre(o.x + dx, o.y + dy, sc)) { o.x += dx; o.y += dy; return; } }
const fait = new WeakSet();
function recale(o, home) {
  if (!o || typeof o !== 'object' || fait.has(o)) return; fait.add(o);
  if (typeof o.x === 'number' && typeof o.y === 'number' && AGRANDIS.has(o.scene)) { Object.assign(o, agC(o.scene, { x: o.x, y: o.y })); cale(o, o.scene); }
  if (typeof o.x === 'number' && typeof o.y === 'number' && o.scene === 'town') { o.x = townFx(o.x) * TOWN_X2; o.y = townFy(o.y) * TOWN_X2; cale(o); }   // 08/12 : centre-ville agrandi
  if ((o.dayScene === 'town' || o.outScene === 'town') && o.day && typeof o.day.x === 'number' && !fait.has(o.day)) { fait.add(o.day); o.day.x = townFx(o.day.x) * TOWN_X2; o.day.y = townFy(o.day.y) * TOWN_X2; cale(o.day); }
  if (o.worker && o.worker.scene === 'town' && o.worker.at && !fait.has(o.worker.at)) { fait.add(o.worker.at); o.worker.at.x = townFx(o.worker.at.x) * TOWN_X2; o.worker.at.y = townFy(o.worker.at.y) * TOWN_X2; cale(o.worker.at); }
  for (const [k, v] of Object.entries(o)) {
    if (k === 'look' || k === 'taste' || !v || typeof v !== 'object') continue;
    if (k === 'inside' && AGRANDIS.has(home) && typeof v.x === 'number' && !fait.has(v)) { fait.add(v); Object.assign(v, agC(home, v)); cale(v, home); continue; }
    if (k === 'at' && AGRANDIS.has(o.scene) && typeof v.x === 'number' && !fait.has(v)) { fait.add(v); Object.assign(v, agC(o.scene, v)); cale(v, o.scene); continue; }
    recale(v, home);
  }
}
for (const n of Object.values(NPCS)) recale(n, n.home);
if (NPCS.franck && NPCS.franck.home === 'franck') NPCS.franck.inside = { x: 11.5, y: 21.6 };   /* 23/12 (bug signalé) : Franck était recalé dans sa salle d'eau ; il se tient devant son fauteuil, au salon */
