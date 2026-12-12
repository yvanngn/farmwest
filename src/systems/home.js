// 27/11 (lot 8 du patch 0.3.0, [18]) : la maison qui grandit. Logique pure (pas de DOM).
// Niveau 1 = la cabane agrandie. Chaque niveau suivant (2 → 10) ajoute une pièce dont on choisit la forme sur une grille.
//   niveaux 2-4 : pièces du rez-de-chaussée (à droite) ; niveau 5 : l'étage (escalier) ; 6-9 : pièces de l'étage ; 10 : la cave.
import { LAYOUTS, SCENES } from '../world/scenes.js';

export const HOME_MAX = 10;
// 12/12 (l'utilisateur : « les intérieurs sont trop petits ») : la cabane est doublée (chaque case → 2 × 2, murs de même épaisseur).
// Les plans se construisent à l'ancienne taille (STAIRS_*0, BASE) puis passent par dbl() ; STAIRS_UP / STAIRS_DOWN sont les cases doublées.
const agx = (x, W) => x <= 0 ? 0 : x >= W - 1 ? 2 * W - 3 : 1 + 2 * (x - 1);
const agy = (y, H) => y <= 1 ? y : y >= H - 1 ? 2 * H - 4 : 2 + 2 * (y - 2);
export function dbl(L) {
  const H = L.length, W = L[0].length, NW = 2 * W - 2, NH = 2 * H - 3, m = Array.from({ length: NH }, () => Array(NW).fill('.'));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = L[y][x], inner = x > 0 && x < W - 1 && y > 1 && y < H - 1; if (inner && c === '.') continue;
    const w = x > 0 && x < W - 1 ? 2 : 1, h = y > 1 && y < H - 1 ? 2 : 1, X = agx(x, W), Y = agy(y, H);
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) m[Y + dy][X + dx] = c === 'e' && (dx || dy) ? '.' : c;   // la porte et l'escalier restent d'une case
  }
  return m.map(r => r.join(''));
}
const STAIRS_UP0 = { x: 14, y: 9 }, STAIRS_DOWN0 = { x: 1, y: 9 };
export const STAIRS_UP = { x: agx(14, 16), y: agy(9, 11) }, STAIRS_DOWN = { x: agx(1, 16), y: agy(9, 11) };   // dans la maison (rez-de-chaussée)
const OUT = { x: agx(7, 16), y: agy(10, 11) }, UP_DOOR = { x: agx(7, 10), y: agy(2, 11) }, SPAWN_STAIRS = { x: 12, y: 4.8 };   // porte de sortie, escalier de l'étage / de la cave, arrivée à côté
// Sauvegardes d'avant : le héros resté dans la cabane et les meubles posés (leur taille double aussi : voir furniture_data.js)
export function cabX2(s) {
  const b = typeof s.scene === 'string' ? s.scene.split('@')[0] : '';
  if ((b === 'house' || /^maison/.test(b)) && typeof s.x === 'number' && typeof s.y === 'number') {
    const H = b === 'house' ? 9 : 11; s.x = s.x < 1 ? s.x : 1 + (s.x - 1) * 2; s.y = s.y < 2 ? s.y : s.y >= H - 1 ? 2 * H - 4 + (s.y - (H - 1)) : 2 + (s.y - 2) * 2;
  }
  if (s.furni) for (const sc of Object.keys(s.furni)) for (const p of s.furni[sc] || []) { p.x = 1 + (p.x - 1) * 2; p.y = 2 + (p.y - 2) * 2; }
}
// 💡 coût d'un niveau : il augmente à chaque fois
export const homeCost = lvl => ({ wood: 60 + 30 * lvl, stone: 25 + 15 * lvl });
// Formes de pièce : 7 colonnes × 8 rangées (« . » sol, « # » mur). La case (0, 3) est toujours du sol : c'est le passage.
export const SHAPES = {
  carre: { n: 'Carrée', g: ['.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......'] },
  L: { n: 'En L', g: ['....###', '....###', '....###', '.......', '.......', '.......', '.......', '.......'] },
  T: { n: 'En T', g: ['.......', '.......', '.......', '.......', '##...##', '##...##', '##...##', '##...##'] },
  couloir: { n: 'Couloir', g: ['#######', '#######', '.......', '.......', '.......', '.......', '#######', '#######'] }
};
export const homeLvl = S => S.home ? S.home.lvl : (S.repair && isFull(S.repair.house2, { wood: 80, stone: 30 }) ? 1 : 0);
const isFull = (r, need) => !!r && Object.entries(need).every(([k, v]) => (r[k] || 0) >= v);
export const homeOf = S => (S.home ||= { lvl: 1, rooms: [] });
// Étage où se trouve la pièce du niveau lvl.
export const floorOf = lvl => lvl <= 4 ? 'maison' : lvl <= 9 ? 'maison_etage' : 'maison_cave';
export const pendingShape = S => !!(S.home && S.home.rooms.length < S.home.lvl - 1);

export function levelUp(S) {   // appelé quand les jauges du niveau suivant sont pleines
  const h = homeOf(S);
  if (h.lvl >= HOME_MAX) return false;
  h.lvl++; S.repair.home = { wood: 0, stone: 0 };
  return true;
}
export function chooseShape(S, shape) {
  if (!SHAPES[shape] || !pendingShape(S)) return false;
  S.home.rooms.push(shape); return true;
}

// Construit le plan d'un étage : un bloc de base puis les pièces à droite (même hauteur, 11 rangées).
function withRooms(base, shapes) {
  const L = base.map(r => r.split(''));
  for (const sh of shapes) {
    const g = SHAPES[sh].g, x0 = L[0].length;   // le mur de droite actuel devient le mur partagé
    for (let y = 0; y < 11; y++) L[y].push(...'########');
    for (let y = 0; y < 8; y++) for (let x = 0; x < 7; x++) L[y + 2][x0 + x] = g[y][x];
    L[5][x0 - 1] = '.';   // le passage
  }
  for (let y = 1; y < 10; y++) for (let x = 0; x < L[0].length; x++) if (L[y][x] === '#' && L[y + 1][x] !== '#' && L[y + 1][x] !== 'W' && x > 0 && x < L[0].length - 1 && (L[y - 1][x] === '#' || L[y - 1][x] === 'W') && L[y + 1][x] === '.') L[y][x] = 'W';
  return L.map(r => r.join(''));
}
const BASE_UP = ['##########', '#WWWWWWWW#', '#......e.#', ...Array(7).fill('#........#'), '##########'];
export function homeLayouts(home, baseMaison) {
  const lvl = home ? home.lvl : 1, rooms = (home && home.rooms) || [];
  const rdc = baseMaison.map(r => r.split(''));
  if (lvl >= 5) rdc[STAIRS_UP0.y][STAIRS_UP0.x] = 'e';
  if (lvl >= 10) rdc[STAIRS_DOWN0.y][STAIRS_DOWN0.x] = 'e';
  return {
    maison: dbl(withRooms(rdc.map(r => r.join('')), rooms.slice(0, 3))),
    maison_etage: lvl >= 5 ? dbl(withRooms(BASE_UP, rooms.slice(3, 8))) : null,
    maison_cave: lvl >= 10 ? dbl(withRooms(BASE_UP, rooms.slice(8, 9))) : null
  };
}
export const homeKey = S => S.home ? S.home.lvl + ':' + S.home.rooms.join(',') : '0';

// Applique le plan aux scènes (le plan de départ de la cabane agrandie est gardé à part).
const BASE = LAYOUTS.maison.slice(), DOOR0 = { ...SCENES.maison.doors[0] };   // plan d'origine (avant doublement), pris au chargement
let applied = null;
export function applyHome(S) {
  const k = homeKey(S); if (k === applied) return; applied = k;
  const P = homeLayouts(S.home, BASE);
  for (const sc of ['maison', 'maison_etage', 'maison_cave']) {
    const L = P[sc];
    if (!L) continue;
    LAYOUTS[sc] = L;
    const doors = sc === 'maison' ? [{ ...DOOR0, ...OUT }, { ...DOOR0, ...OUT, x: OUT.x + 1 }] : [{ ...UP_DOOR, to: 'maison', spawn: sc === 'maison_etage' ? { x: STAIRS_UP.x - .5, y: STAIRS_UP.y + .5 } : { x: STAIRS_DOWN.x + 1.5, y: STAIRS_DOWN.y + .5 } }];
    if (sc === 'maison' && P.maison_etage) doors.push({ ...STAIRS_UP, to: 'maison_etage', spawn: { ...SPAWN_STAIRS } });
    if (sc === 'maison' && P.maison_cave) doors.push({ ...STAIRS_DOWN, to: 'maison_cave', spawn: { ...SPAWN_STAIRS } });
    SCENES[sc] = { ...(SCENES[sc] || {}), W: L[0].length, H: L.length, doors, ...(sc === 'maison_cave' ? { dark: true } : {}) };
  }
}

// 27/11 (soir) : chez un voisin (« maison@N »), son rez-de-chaussée avec ses pièces ; (nuit) et son étage, sa cave.
const seenFor = {};
export function homeFor(lot, home) {
  const sc = 'maison@' + lot, k = (home.lvl || 1) + ':' + (home.rooms || []).join(','); if (seenFor[sc] === k || !SCENES[sc]) return false; seenFor[sc] = k;
  const P = homeLayouts(home, BASE), L = P.maison, out = SCENES[sc].doors.find(d => /^farm/.test(d.to)) || SCENES[sc].doors[0];
  // 27/11 (nuit) : son étage et sa cave aussi (mêmes escaliers que chez soi, scènes « maison_etage@N », « maison_cave@N »)
  const doors = [{ ...out, ...OUT }, { ...out, ...OUT, x: OUT.x + 1 }];
  if (P.maison_etage) doors.push({ ...STAIRS_UP, to: 'maison_etage@' + lot, spawn: { ...SPAWN_STAIRS } });
  if (P.maison_cave) doors.push({ ...STAIRS_DOWN, to: 'maison_cave@' + lot, spawn: { ...SPAWN_STAIRS } });
  LAYOUTS[sc] = L; SCENES[sc] = { ...SCENES[sc], W: L[0].length, H: L.length, doors };
  for (const f of ['maison_etage', 'maison_cave']) { const F = P[f], s2 = f + '@' + lot; if (!F) { delete SCENES[s2]; continue; }
    LAYOUTS[s2] = F; SCENES[s2] = { ...(SCENES[f] || {}), W: F[0].length, H: F.length, ...(f === 'maison_cave' ? { dark: true } : {}),
      doors: [{ ...UP_DOOR, to: sc, spawn: f === 'maison_etage' ? { x: STAIRS_UP.x - .5, y: STAIRS_UP.y + .5 } : { x: STAIRS_DOWN.x + 1.5, y: STAIRS_DOWN.y + .5 } }] }; }
  return true;
}
