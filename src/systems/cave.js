import { MINE_ROOMS } from '../data/magie.js';
// 27/11 (lot 10 du patch 0.3.0, [9]) : la caverne sombre refaite. Chaque salle est environ 20 fois plus grande qu'avant
// (44 × 36 cases au lieu de 10 × 8) ; on s'y promène, la caméra suit le héros, on voit les monstres. Chaque nouvelle salle
// est tirée au hasard (g.rnd()) avec un type (probabilités choisies par l'utilisateur, 💡). Sortie ouest : la salle d'avant
// (la forêt depuis la 1re), sortie est : une nouvelle salle, un peu plus profonde. Logique pure (pas de DOM).
import { LAYOUTS } from '../world/scenes.js';
import { MOBS } from '../data/wild.js';
import { CHEMIN } from '../data/caverne.js';
import { recherche } from './primes.js';
import { key } from '../world/map.js';

export const CW = 44, CH = 36, CMID = 18;   // (même taille que SCENES.wild, world/scenes.js)                          // 💡 taille d'une salle
export const ROOM_TYPES = [                                        // ✅ probabilités (lot 10)
  ['monstres', .20], ['monstres_pierre', .15], ['pierre_arbres', .12], ['monstres_arbres', .12], ['monstres_arbres_pierre', .12],
  ['monstres_boss', .08], ['boss', .05], ['gros_arbre', .04], ['gros_rocher', .04], ['labyrinthe', .06], ['labyrinthe_monstres', .02]
];
export const TYPE_NAMES = { monstres: 'Salle des monstres', monstres_pierre: 'Salle rocheuse', pierre_arbres: 'Salle des racines', monstres_arbres: 'Bois souterrain',
  monstres_arbres_pierre: 'Grotte sauvage', monstres_boss: 'Antre gardé', boss: 'Antre du boss', gros_arbre: 'L’arbre géant', gros_rocher: 'Le rocher géant',
  labyrinthe: 'Labyrinthe au trésor', labyrinthe_monstres: 'Labyrinthe maudit' };
export const has = (type, what) => type.split('_').includes(what) || (what === 'monstres' && type === 'labyrinthe_monstres');
export function rollType(r) { let v = r(); for (const [t, p] of ROOM_TYPES) { if (v < p) return t; v -= p; } return 'monstres'; }
// 💡 contenu selon le type
export const MOB_N = [6, 9], ROCK_N = 26, TREE_N = 22, BIG_HP = 40;
export const CHEST = { labyrinthe: { money: [200, 400], ore: 1 }, labyrinthe_monstres: { money: [700, 1000], ore: 3 } };
const lcg = seed => { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };

// Plan d'une salle. Grotte : des « vers » larges et sinueux creusent de l'entrée à la sortie, plus des galeries sans issue
// et des salles rondes ; labyrinthe : allées de 2 cases (labyrinthe parfait), coffre au bout le plus éloigné.
export const COTE_X = CW / 2 - 1;   // 17/12 : le passage du nord (deux cases), vers les galeries au hasard
export function caveLayout(seed, type, cote = false) {
  const r = lcg(seed), m = Array.from({ length: CH }, () => Array(CW).fill('T'));
  const dot = (x, y, rad) => { for (let b = Math.floor(y - rad); b <= Math.ceil(y + rad); b++) for (let a = Math.floor(x - rad); a <= Math.ceil(x + rad); a++) if (a > 1 && b > 1 && a < CW - 2 && b < CH - 2 && Math.hypot(a - x, b - y) <= rad) m[b][a] = '.'; };
  let chest = null;
  if (type.startsWith('labyrinthe')) {
    const X = i => 2 + i * 3, Y = j => 3 + j * 3, NX = 13, NY = 10, seen = new Set(['0,5']), st = [[0, 5]];
    const open = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (x > 0 && y > 0 && x < CW - 1 && y < CH - 1) m[y][x] = '.'; };
    open(X(0), Y(5), 2, 2);
    while (st.length) { const [i, j] = st[st.length - 1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < NX && b < NY && !seen.has(a + ',' + b));
      if (!nb.length) { st.pop(); continue; } const [a, b] = nb[r() * nb.length | 0]; open(Math.min(X(i), X(a)), Math.min(Y(j), Y(b)), i !== a ? 5 : 2, j !== b ? 5 : 2); seen.add(a + ',' + b); st.push([a, b]); }
    open(0, CMID - 1, 3, 2); open(X(NX - 1), CMID - 1, CW - X(NX - 1), 2); open(X(NX - 1), Y(5), 2, CMID - Y(5) + 1);
    const dist = { [`${X(0)},${Y(5)}`]: 0 }, q = [`${X(0)},${Y(5)}`]; let far = q[0];
    while (q.length) { const c = q.shift(), [x, y] = c.split(',').map(Number); if (dist[c] > dist[far] && x < CW - 6) far = c;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (!(k in dist) && m[y + b] && m[y + b][x + a] === '.') { dist[k] = dist[c] + 1; q.push(k); } } }
    const [cx, cy] = far.split(',').map(Number); chest = { x: cx, y: cy };
  } else {
    const worm = (x, y, tx, ty, w) => { for (let k = 0; k < 400 && Math.hypot(tx - x, ty - y) > 1.5; k++) { const a = Math.atan2(ty - y, tx - x) + (r() - .5) * 1.6; x += Math.cos(a); y += Math.sin(a); dot(x, y, w + (r() < .15 ? 1 : 0)); } };
    worm(1, CMID, CW - 2, CMID, 1.6);                                   // le grand passage (large, sinueux)
    for (let k = 0; k < 5; k++) { const sx = 6 + r() * (CW - 12), sy = 6 + r() * (CH - 12); worm(CW / 2 + (r() - .5) * 10, CMID, sx, sy, 1.3); dot(sx, sy, 2.5 + r() * 3); }   // galeries et salles
    for (let k = 0; k < 3; k++) worm(6 + r() * (CW - 12), CMID, 4 + r() * (CW - 8), r() < .5 ? 3 : CH - 4, 1);   // culs-de-sac
    if (type === 'gros_arbre' || type === 'gros_rocher' || has(type, 'boss')) dot(CW / 2, CMID, 6);   // grande salle au centre
    for (let k = 0; k < 18; k++) { const x = 3 + (r() * (CW - 6) | 0), y = 3 + (r() * (CH - 6) | 0); if (m[y][x] === '.' && Math.abs(y - CMID) > 2 && m[y - 1][x] === '.' && m[y + 1][x] === '.') m[y][x] = '#'; }   // piliers
  }
  if (cote) { for (let y = 1; y <= CMID; y++) for (const x of [COTE_X, COTE_X + 1]) m[y][x] = '.'; m[0][COTE_X] = m[0][COTE_X + 1] = 'D'; }
  for (const y of [CMID - 1, CMID]) { m[y][0] = 'D'; m[y][1] = '.'; m[y][CW - 1] = 'D'; m[y][CW - 2] = '.'; }
  return { rows: m.map(row => row.join('')), chest };
}

export const ENTRY = { x: 1.8, y: CMID + .1 }, EXIT = { x: CW - 1.8, y: CMID + .1 };

// Nouvelle salle (profondeur n) : type, plan, cailloux, arbres, coffre, gros arbre ou rocher.
export const salle = S => { const w = S.wild; return w && !w.mine && !w.cote ? CHEMIN[w.n] || null : null; };   // la salle du chemin où l'on est
export const coteIci = S => !!salle(S);
export const profDe = w => w.mine ? w.n : (CHEMIN[Math.min(w.n, CHEMIN.length - 1)].prof + (w.cote || 0));
const dayNo = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
// 17/12 : n = rang sur le chemin principal (fixe : mêmes plans à chaque visite) ; cote = profondeur dans une galerie au hasard.
export function newRoom(g, n, from = 'W', mine = !!(g.S.wild && g.S.wild.mine), cote = 0) {
  // 14/12 : les mines de la montagne réutilisent les salles de la caverne : couloirs de monstres, le dragon dans le dernier
  const S = g.S; if (!mine) n = Math.max(0, Math.min(CHEMIN.length - 1, n)); const C = !mine && !cote ? CHEMIN[n] : null;
  const seed = C ? C.seed : 1 + (g.rnd() * 2147483647 | 0), type = C ? C.type : mine ? (n >= MINE_ROOMS - 1 ? 'boss' : n % 2 ? 'labyrinthe_monstres' : 'monstres') : rollType(() => g.rnd());
  S.wild = { n, seed, type, rocks: {}, trees: {}, chest: null, big: null, mobs: true, ...(mine ? { mine: true } : {}), ...(cote ? { cote } : {}) };
  applyCave(S);
  const L = LAYOUTS.wild, free = (x, y) => L[y] && L[y][x] === '.' && Math.abs(x - 1) > 4 && Math.abs(x - (CW - 2)) > 4 && !(S.wild.rocks[key(x, y)] || S.wild.trees[key(x, y)]) && !(Math.abs(y - CMID) < 1 && (x < 6 || x > CW - 7));
  const put = (count, f) => { for (let t = 0, k = 0; k < count && t < 4000; t++) { const x = 2 + (g.rnd() * (CW - 4) | 0), y = 2 + (g.rnd() * (CH - 4) | 0); if (free(x, y)) { f(x, y); k++; } } };
  if (has(type, 'pierre')) put(ROCK_N, (x, y) => { const v = g.rnd(), t = v < .06 ? 'zrock3' : v < .25 ? 'zrock2' : 'zrock1'; S.wild.rocks[key(x, y)] = { t, hp: { zrock1: 6, zrock2: 9, zrock3: 12 }[t] }; });
  if (has(type, 'arbres')) put(TREE_N, (x, y) => { const oak = g.rnd() < .25; S.wild.trees[key(x, y)] = { t: oak ? 'oak' : 'tree', k: oak ? 'oak' : ['pine', 'cypres'][g.rnd() * 2 | 0], hp: oak ? 14 : 8 }; });
  if (type === 'gros_arbre' || type === 'gros_rocher') S.wild.big = { kind: type === 'gros_arbre' ? 'tree' : 'rock', x: CW / 2 - 1, y: CMID - 3, hp: BIG_HP };
  if (CHEST[type]) S.wild.chest = { ...caveLayout(seed, type).chest, open: false };
  if (from === 'N') { S.x = COTE_X + 1; S.y = 2.2; } else if (from === 'E') { S.x = EXIT.x; S.y = EXIT.y; } else { S.x = ENTRY.x; S.y = ENTRY.y; }
  return S.wild;
}
// Remet le plan de la salle (au chargement, ou après un changement de salle).
let applied = null;
export function applyCave(S) {
  const w = S.wild; if (!w || !w.seed) return false;
  const k = w.seed + ':' + w.type + ':' + !!salle(S); if (k === applied) return false; applied = k;
  LAYOUTS.wild = caveLayout(w.seed, w.type, !!salle(S)).rows;
  return true;
}
export const caveKey = S => (S.wild && S.wild.seed) || 0;
export const bigAt = (S, x, y) => { const b = S.wild && S.wild.big; return !!b && b.hp > 0 && x >= b.x && x <= b.x + 1 && y >= b.y && y <= b.y + 1; };
export const chestAt = (S, x, y) => { const c = S.wild && S.wild.chest; return !!c && c.x === x && c.y === y; };
export const caveTree = (S, x, y) => (S.wild && S.wild.trees && S.wild.trees[key(x, y)]) || null;
// Monstres de la salle (tirés à l'entrée) : plus nombreux et plus forts en profondeur ; le boss au centre.
export const BOSS = 'roi_slime';
// 14/12 : trois boss selon la profondeur (chacun garde un composant pour Merlin) ; le dragon au fond des mines
export const bossDe = w => { if (w.mine) return 'dragon'; const C = !w.cote && CHEMIN[w.n]; if (C && C.boss) return C.boss; const p = profDe(w); return p >= 12 ? 'reine_araignee' : p >= 6 ? 'golem' : BOSS; };
export const bossParti = (S, type) => !!(S.caveBoss && S.caveBoss[type] === dayNo(S));   // battu aujourd'hui : il revient demain
export function caveMobs(g) {
  const S = g.S, w = S.wild, L = LAYOUTS.wild, out = [];
  if (!w || !w.mobs) return out;
  const pool = w.mine ? ['chauve_souris', 'squelette', 'squelette', 'golem_mine'] : profDe(w) < 2 ? ['slime_v', 'slime_v', 'slime_b'] : profDe(w) < 5 ? ['slime_v', 'slime_b', 'pig'] : ['slime_b', 'pig', 'pig', 'marmotte'];
  const n = has(w.type, 'monstres') ? MOB_N[0] + (g.rnd() * (MOB_N[1] - MOB_N[0] + 1) | 0) + Math.min(4, profDe(w) >> 1) : 0;
  for (let k = 0, t = 0; k < n && t < 3000; t++) {
    const x = 3 + g.rnd() * (CW - 6), y = 3 + g.rnd() * (CH - 6);
    if (L[y | 0][x | 0] !== '.' || Math.hypot(x - S.x, y - S.y) < 8 || (w.rocks[key(x | 0, y | 0)] || w.trees[key(x | 0, y | 0)])) continue;
    const type = pool[g.rnd() * pool.length | 0]; out.push({ type, x, y, hp: MOBS[type].hp, cd: 1, hit: 0, t: g.rnd() * 3, vx: 0, vy: 0 }); k++;
  }
  const B = bossDe(w); if (has(w.type, 'boss') && !(B !== 'dragon' && bossParti(S, B)) && !(B === 'dragon' && S.quests && S.quests.magie && S.quests.magie.dragon)) out.push({ type: B, x: CW / 2, y: CMID + .5, hp: MOBS[B].hp, cd: 1, hit: 0, t: 0, vx: 0, vy: 0, home: { x: CW / 2, y: CMID + .5 } });
  const C = salle(S); if (C && C.repaire && recherche(S, C.repaire)) for (const t of Object.keys(MOBS).filter(t => MOBS[t].horsLaLoi === C.repaire)) { const i = MOBS[t].bande ? (+t.slice(-1) || 1) - 2.5 : 0, x = CW / 2 + i * .8, y = CMID + .5; out.push({ type: t, x, y, hp: MOBS[t].hp, cd: 1, hit: 0, t: 0, vx: 0, vy: 0, home: { x, y } }); }
  return out;
}
