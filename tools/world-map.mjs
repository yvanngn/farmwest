// 20/11 (demande de l'utilisateur) : la carte « telle qu'elle est vraiment » dans le jeu : chaque zone extérieure dessinée
// d'après sa grille, placée à côté de ses voisines selon ses sorties (porte du bord est → zone à droite, etc.).
// Sortie : docs/carte-reelle.json, puis tools/world-map.py dessine docs/carte-reelle.png.   Lancer : npm run carte
import { writeFileSync } from 'node:fs';
import { SCENES, LAYOUTS } from '../src/world/scenes.js';
import { ground, isHedge, isFarmFence, isCliff, setFarmLot } from '../src/world/map.js';
import { FARM_LINKS, FARM_LOTS } from '../src/data/buildings.js';
import { CFG } from '../src/config.js';
import { REPAIRS } from '../src/data/repairs.js';
setFarmLot(0);
const NAMES = { farm: 'Ferme principale (0)', 'farm:1': 'Ferme du Sud-Ouest (1)', 'farm:2': "Ferme de l'Ouest (2)", 'farm:3': 'Ferme du Nord-Ouest (3)', place: 'Place du panneau', rondpoint: 'Rond-point', quartier: 'Zone résidentielle', musee: 'Musée', zoo: 'Zoo', ranch: 'Ranch du Maire', parc: 'Fête foraine', port: 'Zone portuaire', town: 'Centre-ville', gare: 'Gare', golgolas: 'Clairière de Golgolas', plage: 'Cabane du pêcheur', montagne: 'Montagne', foret: 'Forêt', carriere: 'Carrière', route: 'Longue route', route_ville: 'Route du centre-ville', route_plage: 'Route de la plage' };   // (la carrière profonde est un sous-sol : pas sur la carte)
NAMES.carriere_haut = 'Carrière du haut (chemin au nord de la ferme)';
NAMES.wild = 'Caverne sombre (salles tirées au hasard)';
const CHEMIN = 'chemin';   // chemin en plein air entre la ferme principale (sortie N) et la carrière du haut
NAMES[CHEMIN] = 'Chemin de la carrière';
const ZONES = Object.keys(NAMES);
const grid = sc => {
  if (sc !== 'farm') return LAYOUTS[sc];
  const rows = [];
  for (let y = 0; y < CFG.H; y++) { let r = ''; for (let x = 0; x < CFG.W; x++) {
    const inR = Object.values(REPAIRS).some(R => x >= R.x0 && x <= R.x1 && y >= R.y0 && y <= R.y1);
    r += isHedge(x, y) ? 'T' : isFarmFence(x, y) ? 'f' : isCliff(x, y) ? '^' : inR ? 'X' : ({ water: 'w', soil: 's', path: '.', grass: 'g' })[ground(x, y)]; } rows.push(r); }
  return rows;
};
// où mène une porte (zone, direction de sortie)
const target = (sc, d) => {
  if (d.to === 'lot') return d.lot === 0 ? 'farm' : 'farm:' + d.lot;
  if (d.to.startsWith('edge:')) { const lot = sc === 'farm' ? 0 : +sc.slice(5), v = FARM_LINKS[lot][d.to.slice(5)]; return v == null ? null : typeof v === 'number' ? (v === 0 ? 'farm' : 'farm:' + v) : v; }
  return d.to;
};
const out = {};
for (const sc of ZONES.filter(z => z !== CHEMIN)) {
  const g = grid(sc), H = g.length, W = g[0].length, doors = [];
  for (const d of SCENES[sc].doors) {
    let to = target(sc, d); if (!to || !ZONES.includes(to)) continue;
    if ((sc === 'farm' && to === 'carriere_haut') || (sc === 'carriere_haut' && to === 'farm')) to = CHEMIN;
    const side = d.x === 0 ? 'W' : d.x === W - 1 ? 'E' : d.y === 0 ? 'N' : d.y === H - 1 ? 'S' : null;
    // porte intérieure (ex. trou de la carrière du haut) : on place la zone liée au nord
    doors.push({ x: d.x, y: d.y, to, side: side || 'N' });
    continue;
    doors.push({ x: d.x, y: d.y, to, side });
  }
  out[sc] = { name: NAMES[sc], W, H, grid: g, doors };
}
// placement : on part de la ferme et on pose chaque voisine contre le bord par lequel on y va
// chemin en L : sort de la porte N de la ferme principale, file vers la droite puis monte vers la carrière du haut (sans chevaucher la ferme du Nord-Ouest)
const fxN = out.farm.doors.find(d => d.to === CHEMIN).x, dxC = Math.max(0, 31 - fxN), WC = dxC + 3, HC = 12;
const chemGrid = Array.from({ length: HC }, (_, y) => Array.from({ length: WC }, (_, x) => ((x < 3 && y >= 6) || (y >= 6 && y <= 8 && x <= dxC + 2) || (x >= dxC && x <= dxC + 2 && y <= 8)) ? '.' : 'g').join(''));
out[CHEMIN] = { name: NAMES[CHEMIN], W: WC, H: HC, grid: chemGrid, doors: [{ x: dxC + 1, y: 0, to: 'carriere_haut', side: 'N' }, { x: 1, y: HC - 1, to: 'farm', side: 'S' }] };
// les fermes sont posées sur leur grille réelle (FARM_LOTS : colonne c, ligne r), toutes de même taille et alignées ; le reste se place autour
const GAP = 4, FW = out.farm.W, FH = out.farm.H, pos = {}, queue = [];
for (const L of FARM_LOTS) { const k = L.id === 0 ? 'farm' : 'farm:' + L.id; pos[k] = { x: L.c * (FW + GAP), y: L.r * (FH + GAP) }; queue.push(k); }
while (queue.length) {
  const a = queue.shift(), A = out[a];
  for (const d of A.doors) {
    if (pos[d.to]) continue; const B = out[d.to], back = B.doors.find(o => o.to === a);
    let by = back ? back.y : B.H / 2, bx = back ? back.x : B.W / 2;   // (la carrière du haut s'aligne sur sa porte centrale)
const p = pos[a];
if (a === CHEMIN) { const c = B.doors.filter(o => o.to === a).sort((p, q) => Math.abs(p.x - B.W / 2) - Math.abs(q.x - B.W / 2))[0]; if (c) { bx = c.x; by = c.y; } }
    const G = a === CHEMIN || d.to === CHEMIN ? 0 : GAP;   // le chemin touche la ferme et la carrière (pas d'écart)
    pos[d.to] = d.side === 'E' ? { x: p.x + A.W + G, y: p.y + d.y - by } : d.side === 'W' ? { x: p.x - B.W - G, y: p.y + d.y - by }
      : d.side === 'N' ? { x: p.x + d.x - bx, y: p.y - B.H - G } : { x: p.x + d.x - bx, y: p.y + A.H + G };
    const hit = (q, z) => Object.entries(pos).some(([k, o]) => k !== z && q.x < o.x + out[k].W + 1 && o.x < q.x + out[z].W + 1 && q.y < o.y + out[k].H + 1 && o.y < q.y + out[z].H + 1);
    const step = { E: [1, 0], W: [-1, 0], N: [0, -1], S: [0, 1] }[d.side];
    for (let k = 0; k < 200 && a !== CHEMIN && d.to !== CHEMIN && hit(pos[d.to], d.to); k++) { pos[d.to].x += step[0] * 2; pos[d.to].y += step[1] * 2; }   // pas de chevauchement : on l'écarte
    queue.push(d.to);
  }
}
for (const sc of ZONES) out[sc].pos = pos[sc] || null;
writeFileSync(new URL('../docs/carte-reelle.json', import.meta.url), JSON.stringify(out));
console.log('zones placées :', Object.keys(pos).length, '/', ZONES.length, ZONES.filter(z => !pos[z]).join(' '));
