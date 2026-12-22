import { isBroken } from '../systems/grange.js';
import { clotureManu } from '../systems/manu.js';
import { zoneTreeAt } from './zonetrees.js';
import { zoneTreeCut } from '../systems/zonetrees.js';
import { CFG } from '../config.js';

// 05/12 (l'utilisateur) : cabane (7 × 5) et grange (6 × 5) plus grandes et descendues de 3 cases ; tout le reste en découle.
export const HOUSE = { x0: 18, y0: 4, x1: 24, y1: 8, door: { x: 21, y: 8 } };   // 07/12 (l'utilisateur) : cabane et grange échangées : la cabane à droite du chemin nord-sud
export const GRANGE = { x0: 29, y0: 4, x1: 34, y1: 8, door: { x: 32, y: 8 } };   // 07/12 (soir, l'utilisateur) : à l'est de la cabane, pas tout collé en haut à gauche   // 07/12 : la grange à gauche (place de l'ancienne cabane)   // 06/12 (l'utilisateur) : grange plus à droite, de l'autre côté du chemin nord-sud (écart avec la cabane)
export const FARM_ROW = 10;   // le chemin est-ouest devant les bâtiments (avant : 5)
export const SPAWN = { x: 4.5, y: 9.8 };
export const inRect = (x, y, x0, y0, x1, y1) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
export const isHouse = (x, y) => inRect(x, y, HOUSE.x0, HOUSE.y0, HOUSE.x1, HOUSE.y1);
export const MAILBOX_AT = { x: 27, y: 8 };   // 07/12 (soir) : entre la cabane et la grange   // 06/12 : à l'écart de la cabane (sa fenêtre de réparation ne s'ouvre plus devant la boîte)
export const isBin = () => false;   // 19/11 : plus de bac de vente (l'étal du centre-ville le remplace)
export const isPlot = () => false;   // 27/11 (lot 7) : plus de champ imposé : on trace ses carrés au doigt (mode labour)
export const PEN_BOUNDS = { x0: 19.5, y0: 11.5, w: 13, h: 4 };
export const ROAM_BOUNDS = { x0: 3, y0: FARM_ROW + .2, w: 12, h: 1.6 };
import { BUILDINGS, BUILD_Y0, BUILD_Y1, FARM_LINKS } from '../data/buildings.js';
import { bpos } from '../systems/placement.js';
export { FARM_LINKS };
// Bâtiment construit sur cette case (null sinon). built = S.built.
export function buildingAt(built, x, y) {   // 27/11 (lot 7) : là où le joueur a placé le bâtiment
  if (!built) return null;
  for (const id in BUILDINGS) { const p = bpos(built, id); if (p && x >= p.x0 && x <= p.x1 && y >= p.y0 && y <= p.y1) return id; }
  return null;
}
const isCoop = (x, y, built = { coop: true }) => buildingAt(built, x, y) === 'coop';
// Maison de Luna, au bord du chemin, près du portail (porte en 20,31).
export const isLunaHouse = () => false;   // Luna et Franck habitent maintenant le quartier (scène « quartier »)
export const isLunaLot = () => false;
// Maison de Franck, juste à côté (porte en 27,31).
export const isFranckHouse = () => false;
// Grange de la maison (x10-13, y1-4), porte en 12,4 : l'entrée des tunnels.
export const isGrange = (x, y) => inRect(x, y, GRANGE.x0, GRANGE.y0, GRANGE.x1, GRANGE.y1);
export const isGate = (x, y) => x === 16 && y === CFG.H - 1; // portail vers le village (22/11 : on passe dessous, il n'est plus un obstacle au milieu de la sortie)
export const isFence = () => false;   // 27/11 (lot 7) : plus de clôture d'enclos imposée
export const isPond = (x, y) => ((x - 11.5) ** 2) / 20.25 + ((y - 37) ** 2) / 9 < 1;   // 27/11 (lot 7) : descendu (ferme agrandie, chemin est-ouest au milieu)   // 22/11 : l'étang ne mord plus sur le chemin nord-sud (colonne 16)
const W1 = CFG.W - 1, H1 = CFG.H - 1, MID = Math.floor(CFG.H / 2);   // 27/11 (lot 7) : tout se règle sur la taille de la ferme
// 07/12 (soir, l'utilisateur) : le chemin est-ouest du nord part du chemin nord-sud (x 16) : plus de bout de chemin vers le mur ouest
const isPath1 = (x, y) => (y === FARM_ROW && x >= 16 && x <= 42) || (y === 33 && x >= 5 && x <= 15) || (x === 42 && y >= 4 && y < FARM_ROW) || (x === 16 && y >= 0 && y <= H1)
  || (y >= H1 - 2 && x >= 15 && x <= 17) || (y === MID && x >= 1 && x <= W1 - 1) || (x >= W1 - 2 && y >= MID - 1 && y <= MID + 1) || (x <= 2 && y >= MID - 1 && y <= MID + 1);   // 20/11 : sorties est (forêt) et ouest (ferme de l'Ouest) au milieu
// 21/11 (lot 31) : chemins de la ferme élargis d'une case de chaque côté (on voit mieux les passages)
export const isPath = (x, y) => isPath1(x, y) || isPath1(x - 1, y) || isPath1(x + 1, y) || isPath1(x, y - 1) || isPath1(x, y + 1);
export const isForest = (x) => x >= FOREST.x0;   // 27/11 : le bois de l'est (data/forest.js)
// Haies sur les bords de la ferme qui ne mènent nulle part (bas et droite), pour voir où sont les sorties.
// 19/11 : les 4 fermes (2 × 2). La ferme du joueur s'ouvre vers ses voisines : à l'est (colonne de gauche) ou à l'ouest
// (colonne de droite), au sud (rangée du haut) ou au nord (rangée du bas), par un portail en x 30-31.
export let FARM_LOT = 0;
export const setFarmLot = l => { FARM_LOT = (l | 0) % 4; };
// 19/11 : sorties de chaque ferme (N, S, E, O) : n° de ferme voisine ou zone ; absent = fermé (haie, barrière, falaise)
const linkOf = dir => (FARM_LINKS[FARM_LOT] || {})[dir] != null;
export const FARM_MID = [MID - 1, MID + 1];   // 20/11 : rangées des sorties est / ouest (au milieu)
export const isFarmGap = (x, y) => linkOf('W') && x === 0 && y >= FARM_MID[0] && y <= FARM_MID[1];
const closedEdge = (x, y) => (!linkOf('S') && y === H1 && x >= 15 && x <= 17) || (!linkOf('E') && x === W1 && y >= FARM_MID[0] && y <= FARM_MID[1]);
export const isHedge0 = (x, y) => (y === H1 && (x < 15 || x > 17)) || (x === W1 && y < H1 && (y < FARM_MID[0] || y > FARM_MID[1]));
// Bord nord de la ferme : une barrière en bois ; bord ouest (au-dessus de la gare) : une falaise rocheuse.
export const isHedge = (x, y) => (isHedge0(x, y) && !isFarmGap(x, y)) || closedEdge(x, y);
export const isFarmFence = (x, y) => y === 0 && x > 0 && x < W1 && (x < 15 || x > 17 || !linkOf('N'));   // 21/11 : passage de 3 cases (route élargie, plus de poteau dans le chemin)   // 19/11 : passage vers la carrière
export const isCliff = (x, y) => x === 0 && !isFarmGap(x, y);   // lot 8 : plus de gare dans la ferme, la falaise court sur tout le bord ouest
// Lot 8 : plus de gare dans la ferme (la gare est une zone à part, à l'ouest du centre-ville).
export const isStation = () => false;
export const isPlatform = () => false;
// Maison de Myst (au nord-est, un peu à l'écart) : x40-45, y1-3, porche y4.
export const isMystHouse = () => false;   // Myst habite maintenant au fond du quartier (scène « quartier »)
const AXE_SPOT = (x, y) => inRect(x, y, 5, 30, 7, 32);
export const key = (x, y) => x + ',' + y;

export function ground(x, y) {
  return isPond(x, y) ? 'water' : isPlot(x, y) ? 'soil' : isPath(x, y) ? 'path' : 'grass';
}

import { stepOpen } from '../systems/stair.js';
import { SCENES, tileAt, SOLID_TILES, MONT_ZONES, FOREST_CHEST, syncForest, CACHE_CHEST_AT } from './scenes.js';
import { abriSolide, mausoleeSolide, tombeSolide, caveauSolide } from '../systems/fantome.js';
import { ecoleSolide } from '../systems/ecole.js';   // 04/12
import { ackbarSolide } from '../systems/ackbar.js';   // 22/12
import { AXE_GROVE, BIG_TREE } from '../data/repairs.js';
import { BUSHES } from '../data/recipes.js';
import { TREE_GROW_DAYS, FOREST } from '../data/forest.js';
const BUSH_SET = new Set(BUSHES.map(([x, y]) => x + ',' + y));

// 27/11 (lot 9, [22]) : l'énorme arbre qui barre le chemin de la forêt ferme vraiment le passage (3 rangées de la sortie est).
export const FOREST_BLOCK = { x0: CFG.W - 4, x1: CFG.W - 1, y0: FARM_MID[0], y1: FARM_MID[1] };
export const inForestBlock = (S, x, y) => (S.scene || 'farm') === 'farm' && (S.farmLot || 0) === 0 && !(S.flags && S.flags.foretTree) && x >= FOREST_BLOCK.x0 && x <= FOREST_BLOCK.x1 && y >= FOREST_BLOCK.y0 && y <= FOREST_BLOCK.y1;
export const GFORET_BLOCK = { x0: 26, x1: 27, y0: 0, y1: 2 };   // 27/11 (lot 9) : le gros arbre en haut de la forêt
export const inGforetBlock = (S, x, y) => S.scene === 'foret' && !(S.flags && S.flags.gforetTree) && x >= GFORET_BLOCK.x0 && x <= GFORET_BLOCK.x1 && y >= GFORET_BLOCK.y0 && y <= GFORET_BLOCK.y1;
import { FURN } from '../data/furniture_data.js';
const cellsOf = p => { const f = FURN[p.id], [w, h] = (p.r || 0) % 2 ? [f.h, f.w] : [f.w, f.h], out = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) out.push([p.x + i, p.y + j]); return out; };
export const VIEW_FURNI = {};   // 27/11 (nuit) : meubles d'un voisin, par scène (« maison@N »…), remplis à la réception de sa ferme
export function isSolid(S, x, y) {
  if (abriSolide(S, x, y) || mausoleeSolide(S, x, y) || tombeSolide(S, x, y) || caveauSolide(S, x, y) || ecoleSolide(S, x, y) || ackbarSolide(S, x, y)) return true;   // 06/12 : buisson de la clairière, maison de Lony   // 04/12 : abri de Rouky (quête du fantôme), mausolée
  if (inForestBlock(S, x, y) || inGforetBlock(S, x, y)) return true;
  if (S.scene === 'gforet' && S.gforet && ((S.gforet.trees && S.gforet.trees[x + ',' + y]) || (S.gforet.troll && x === S.gforet.troll.x && y === S.gforet.troll.y))) return true;   // arbres et troll de la grande forêt
  if ((S.scene || 'farm') === 'farm' && (isHedge(x, y) || isFarmFence(x, y) || isCliff(x, y) || (x === MAILBOX_AT.x && y === MAILBOX_AT.y))) return true;   // 03/12 : la boîte aux lettres de la ferme n'est plus traversable
  if (S.chariots && S.chariots.some(C => C.scene === S.scene && y === C.y && x >= C.x && x < C.x + 3)) return true;   // 17/12 : chariot cassé (CHARIOT_W)
  const N = S.nature && S.nature[S.scene || 'farm'];
  if (N && N.rocks && N.rocks[x + ',' + y]) return true;   // cailloux et filons
  if (S.tent && (S.scene || 'farm') === 'farm' && S.tent.x === x && S.tent.y === y) return true;   // tente
  if ((S.scene || 'farm') === 'farm' && (BUSH_SET.has(x + ',' + y) || (S.fires || []).some(f => f.x === x && f.y === y) || (S.chests || []).some(c => c.x === x && c.y === y))) return true;   // buissons, feux, coffres
  if (S.scene === 'carriere_haut' && stepOpen(S, S.scene, x, y)) return false;   // 29/11 : marche de l'escalier déjà creusée
  if (S.scene === 'manu_cache' && x === CACHE_CHEST_AT.x && y === CACHE_CHEST_AT.y && !(S.cachette && S.cachette.taken)) return true;   // 25/11 : le coffre en or
  const FL = (S.furni && S.furni[S.scene]) || VIEW_FURNI[S.scene];
  if (FL && FL.some(p => FURN[p.id] && !FURN[p.id].walk && cellsOf(p).some(([a, b]) => a === x && b === y))) return true;   // 27/11 (soir) : meubles posés dans la maison
  if (S.scene === 'wild' && S.wild && S.wild.rocks && S.wild.rocks[x + ',' + y]) return true;
  if (S.scene === 'wild' && S.wild && ((S.wild.trees && S.wild.trees[x + ',' + y]) || (S.wild.chest && S.wild.chest.x === x && S.wild.chest.y === y) || (S.wild.big && S.wild.big.hp > 0 && x >= S.wild.big.x && x <= S.wild.big.x + 1 && y >= S.wild.big.y && y <= S.wild.big.y + 1))) return true;   // 27/11 (lot 10)
  if (S.scene === 'dedale' && S.dedale && S.dedale.trees && S.dedale.trees[x + ',' + y]) return true;   // lot 30b : arbres du dédale profond
  if (S.scene === 'foret' && S.year != null) syncForest(S);   // lot 11 : labyrinthe de la saison (07/12 : pas pour le calcul des trajets des habitants, sans date : il remettait le labyrinthe de l'an 1)
  if (S.scene === 'foret' && x === FOREST_CHEST.x && y === FOREST_CHEST.y) return true;   // lot 8 : le coffre du labyrinthe
  if (S.scene === 'foret' && S.foret && S.foret.shrooms && S.foret.shrooms[x + ',' + y]) return false;
  if (S.scene === 'foret' && S.foret && ((S.foret.cut && S.foret.cut[x + ',' + y] != null && (S.year - 1) * 120 + S.season * 30 + S.day - S.foret.cut[x + ',' + y] < 4) || (S.foret.gone && S.foret.gone[x + ',' + y] === (S.year - 1) * 4 + S.season))) return false;   // arbre coupé : souche 4 jours, ou souche arrachée jusqu'à la saison suivante (19/11)
  if (S.scene && S.scene !== 'farm' && zoneTreeAt(S.scene, x, y) && zoneTreeCut(S, S.scene, x, y)) return false;   // 25/11 : arbre coupé (centre-ville, ranch, plage)
  if (S.scene && S.scene !== 'farm') { const t = tileAt(S.scene, x, y);
    if (S.scene === 'grange' && (t === 'p' || t === 'r') && S.grange && isBroken(S, x, y)) return false;
    if (S.scene === 'ranch' && clotureManu(S, x, y)) return true;   // 19/12 : l'enclos du Maire, une fois bâti
    if (t === 'n' && MONT_ZONES.includes(S.scene)) return false;
    if (t === 'R' && !(SCENES[S.scene] || {}).outdoor) return false;   /* 23/12 (bug signalé chez Franck) : on marche sur les tapis des maisons (R = attractions dehors) */   // 19/12 (soir) : dans le sentier, la prairie, les grottes et le vallon, on marche dans la neige
    return SOLID_TILES.includes(t); }
  if (x < 0 || y < 0 || x >= CFG.W || y >= CFG.H) return true;
  return isPond(x, y) || isHouse(x, y) || isGrange(x, y) || isCliff(x, y) || isMystHouse(x, y) || isFranckHouse(x, y) || isLunaHouse(x, y) || !!buildingAt(S.built, x, y) || isFence(x, y, S.built) || isBin(x, y) || !!(S.objs && S.objs[key(x, y)]);
}

// 27/11 (lot 7) : case où l'on peut bâtir : herbe libre de la ferme (ni chemin, ni carré cultivé, ni obstacle, ni objet).
export const freeToBuild = (S, x, y) => !isPath(x, y) && !isSolid({ ...S, scene: 'farm' }, x, y) && !(S.tilled && S.tilled[key(x, y)]) && !(S.plots && S.plots[key(x, y)]) && !(S.objs && S.objs[key(x, y)]) && !(S.tent && S.tent.x === x && S.tent.y === y);

// Générateur pseudo-aléatoire déterministe (même carte pour une même graine).
export function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

// 21/11 : rien à moins de 3 cases d'une sortie de la ferme (chemin qui touche le bord) : la route se voit jusqu'au bout.
export const nearFarmExit = (x, y) => { for (let b = y - 3; b <= y + 3; b++) for (let a = x - 3; a <= x + 3; a++) if ((a === 0 || b === 0 || a === CFG.W - 1 || b === CFG.H - 1) && a >= 0 && b >= 0 && a < CFG.W && b < CFG.H && isPath(a, b)) return true; return false; };
export function freeForObj(x, y) {
  return !nearFarmExit(x, y) && !isHouse(x, y) && !isPlot(x, y) && !isPond(x, y) && !isPath(x, y)
    && !isBin(x, y) && !isLunaLot(x, y) && !inRect(x, y, 0, 0, Math.max(GRANGE.x1, HOUSE.x1) + 1, Math.max(GRANGE.y1, HOUSE.y1) + 1) && !inRect(x, y, W1 - 3, MID - 2, W1, MID + 2) && !inRect(x, y, 0, HOUSE.y1, Math.max(11, HOUSE.x1 + 1), FARM_ROW + 2) && !inRect(x, y, 39, 0, W1, 6) && !AXE_SPOT(x, y) && !BUSH_SET.has(x + ',' + y) && x > 0 && y > 0 && x < CFG.W - 1 && y < CFG.H - 1;
}

const KINDS = ['oak', 'pine', 'birch'];
export const TREE_HP = 8, ROCK_HPS = { rock: 6, rock_big: 9, boulder: 14 };   // plus long à casser : un meilleur outil va plus vite (dégâts = palier)   // coups (pioche/hache de base) 💡
export const newTree = (kind, grow = 3) => ({ t: 'tree', k: kind, g: grow, hp: TREE_HP });
export const newRock = big => (big ? { t: 'rock_big', hp: ROCK_HPS.rock_big } : { t: 'rock', hp: ROCK_HPS.rock });

// Carte de départ : le bois de l'est est bien garni (sans dépasser ses limites), un peu de fouillis sur la ferme.
export function genObjects(seed = 12345) {
  const r = rng(seed), o = {};
  let trees = 0, rocks = 0; // limites du bois (cf. FOREST dans data/forest.js) ; lot 8 : bien plus garni partout
  for (let y = 0; y < CFG.H; y++) for (let x = 0; x < CFG.W; x++) {
    if (!freeForObj(x, y)) continue;
    const v = r(), kind = KINDS[r() * 3 | 0];
    if (isForest(x)) {
      if (v < 0.533) { if (trees++ < FOREST.MAX_TREES) o[key(x, y)] = newTree(kind); }   // 27/11 (soir) : 3 fois plus d'arbres ; 01/12 : un tiers de moins (l'utilisateur : trop chargé)
      // 19/11 : plus de cailloux ni de gros rochers à la ferme : tout est à la carrière, au nord
    }
    else if (v < 0.20) o[key(x, y)] = newTree(kind);   // 27/11 (soir) : × 3 ; 01/12 : un tiers de moins
    else if (v < 0.212) o[key(x, y)] = newRock(r() < .25);   // 27/11 (soir, demande de l'utilisateur) : quelques cailloux dans les fermes
  }
  for (const [x, y] of AXE_GROVE) o[key(x, y)] = newTree(KINDS[(x + y) % 3]);   // petit bois du sud
  for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 1], [-1, 0], [1, 2], [0, 2], [-1, 2]]) delete o[key(BIG_TREE.x + dx, BIG_TREE.y + dy)];
  o[key(BIG_TREE.x, BIG_TREE.y)] = { t: 'bigtree' };   // le grand arbre (incassable) ; la hache est posée à son pied
  return clearAxeAccess(o);
}
// 20/11 (demande de l'utilisateur) : la hache doit toujours être accessible depuis l'entrée sud de la ferme : on retire les
// arbres sur le chemin le moins boisé (le joueur n'a pas encore de hache pour les couper).
export const AXE_GOALS = [[8, 10], [7, 11], [6, 10]];   // cases d'où l'on prend la hache (en 7,10 ; 17/12 : elles étaient restées à l'ancienne place, au sud)
export const PICK_GOALS = [[36, 6], [36, 7], [36, 5]];   // 07/12 (soir) : pioche contre le mur est de la grange (35, 6)   // 05/12 : la pioche est entre la cabane et la grange (8, 5)
const ACCESS_GOALS = [AXE_GOALS, PICK_GOALS];
export function clearAxeAccess(o, from = [16, CFG.H - 3]) {
  const S0 = { scene: 'farm', objs: {}, built: {} }, W = CFG.W, H = CFG.H, cost = new Map(), prev = new Map(), K = (x, y) => x + ',' + y;
  const dq = [[from[0], from[1]]]; cost.set(K(...from), 0);
  while (dq.length) {   // 0-1 BFS : une case avec un arbre coûte 1, sinon 0
    const [x, y] = dq.shift(), c = cost.get(K(x, y));
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = K(nx, ny); if (nx < 0 || ny < 0 || nx >= W || ny >= H || isSolid(S0, nx, ny)) continue;
      const ob = o[k], w = ob ? (ob.t === 'tree' || ob.t === 'stump' || ob.t === 'rock' || ob.t === 'rock_big' ? 1 : 1e6) : 0, nc = c + w;
      if (nc < (cost.get(k) ?? Infinity)) { cost.set(k, nc); prev.set(k, K(x, y)); w ? dq.push([nx, ny]) : dq.unshift([nx, ny]); }
    }
  }
  for (const G of ACCESS_GOALS) {   // 27/11 (soir) : la hache, et aussi la pioche (contre la grange)
    const goal = G.map(([x, y]) => K(x, y)).filter(k => cost.has(k)).sort((a, b) => cost.get(a) - cost.get(b))[0];
    for (let k = goal; k; k = prev.get(k)) if (o[k] && /^(tree|stump|rock|rock_big)$/.test(o[k].t)) delete o[k];
  }
  return o;
}

// 05/12 : anciennes parties : plus rien (arbre, caillou…) sous la cabane et la grange déplacées, ni sur le nouveau chemin devant.
export function tidyFarm(S) {
  const o = S.objs; if (!o) return 0; let n = 0;
  for (const k of Object.keys(o)) { const [x, y] = k.split(',').map(Number); if (o[k].t === 'bigtree') continue;
    if (isHouse(x, y) || isGrange(x, y) || isPath(x, y) || (x === MAILBOX_AT.x && y === MAILBOX_AT.y) || (x === GRANGE.x1 + 1 && y === 6)) { delete o[k]; n++; } }   // la place de la pioche
  n += moveBuildingsOffGrange(S);   // 06/12 : grange déplacée à droite : un bâtiment posé à cet endroit est remis plus bas
  // 17/12 : le grand arbre ne déménage que si la hache est encore à prendre (sinon il pourrait tomber sur un champ ou un bâtiment)
  if (S.objs && !(S.tools && S.tools.axe && Object.values(S.objs).some(b => b.t === 'bigtree'))) { const ok = key(BIG_TREE.x, BIG_TREE.y); for (const k of Object.keys(S.objs)) if (S.objs[k].t === 'bigtree' && k !== ok) { delete S.objs[k]; n++; }   // 08/12 : le grand arbre déménage au nord-ouest
    if (!S.objs[ok]) { for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 1], [-1, 0], [1, 2], [0, 2], [-1, 2]]) delete S.objs[key(BIG_TREE.x + dx, BIG_TREE.y + dy)]; S.objs[ok] = { t: 'bigtree' }; n++; if (!(S.tools && S.tools.axe)) clearAxeAccess(S.objs); } }
  if ((S.scene || 'farm') === 'farm' && S.x != null && (isHouse(Math.floor(S.x), Math.floor(S.y)) || isGrange(Math.floor(S.x), Math.floor(S.y)))) { S.x = SPAWN.x; S.y = SPAWN.y; }   // le héros n'apparaît pas dans un mur
  return n;
}

// 06/12 : un bâtiment placé (ou à sa place d'origine) qui chevauche la nouvelle grange est reposé sur une place libre.
export function moveBuildingsOffGrange(S) {
  const B = S.built; if (!B) return 0; let n = 0;
  const hit = (r, x0, y0, x1, y1) => r.x0 <= x1 && r.x1 >= x0 && r.y0 <= y1 && r.y1 + 1 >= y0;   // 07/12 : vaut aussi pour la cabane (échangée avec la grange)
  for (const id of Object.keys(BUILDINGS)) {
    const p = bpos(B, id); if (!p || (!hit(p, GRANGE.x0 - 1, GRANGE.y0, GRANGE.x1 + 1, GRANGE.y1 + 1) && !hit(p, HOUSE.x0 - 1, HOUSE.y0, HOUSE.x1 + 1, HOUSE.y1 + 1))) continue;
    const w = p.x1 - p.x0 + 1, others = Object.keys(BUILDINGS).filter(k => k !== id).map(k => bpos(B, k)).filter(Boolean);
    const free = (x, y) => !isHouse(x, y) && !isGrange(x, y) && !isPath(x, y) && !(x === MAILBOX_AT.x && y === MAILBOX_AT.y) && !others.some(o => x >= o.x0 - 1 && x <= o.x1 + 1 && y >= o.y0 && y <= o.y1 + 1);
    let spot = null;
    for (let y = FARM_ROW + 2; y < CFG.H - 4 && !spot; y++) for (let x = 19; x < CFG.W - w - 1 && !spot; x++) {
      let ok = true; for (let yy = y; yy <= y + 2 && ok; yy++) for (let xx = x; xx < x + w && ok; xx++) if (!free(xx, yy)) ok = false;
      if (ok) spot = { x, y };
    }
    if (!spot) continue;
    B[id] = { x: spot.x, y: spot.y }; n++;
    if (S.objs) for (let yy = spot.y; yy <= spot.y + 2; yy++) for (let xx = spot.x; xx < spot.x + w; xx++) delete S.objs[xx + ',' + yy];
  }
  return n;
}
