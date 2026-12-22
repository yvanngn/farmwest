// Scènes : la ferme (extérieur) et les intérieurs des bâtiments.
// Intérieurs décrits en texte : # mur, W mur (face, fenêtre), . sol, D porte, B lit,
// K plan de travail, T table, R tapis, P plante, C coffre, H mangeoire, N nid.
import { CFG } from '../config.js';
import { FARM_LINKS } from '../data/buildings.js';

export const LAYOUTS = {
  house: [
    '############',
    '#WWWWWWWWWW#',
    '#KK.......B#',
    '#........PB#',
    '#..TT......#',
    '#..TT.RRR..#',
    '#.....RRR.C#',
    '#........EE#',
    '#####D######'
  ],
  // 18/11 : la cabane agrandie (quête secondaire « Agrandir la cabane ») : plus grande, plus de place pour les meubles
  maison: [
    '################',
    '#WWWWWWWWWWWWWW#',
    '#KK......P....B#',
    '#.............B#',
    '#..TT.....RRR..#',
    '#..TT.....RRR..#',
    '#.........RRR.C#',
    '#P.............#',
    '#.........EE...#',
    '#..............#',
    '#######D########'
  ],
  coop: [
    '##########',
    '#WWWWWWWW#',
    '#HHHHHH.N#',
    '#.......N#',
    '#........#',
    '#........#',
    '####D#####'
  ],
  // Grange-tunnels : p planches (hache), r éboulis (pioche), E grand éboulement (plus tard), O torche
  grange: [
    '######################',
    '#WWWWWWWW#WWWWW#######',
    '#........p.....#######',
    '#........#.....#######',
    '#........#.....#######',
    '#........###.###WWWWW#',
    '#####D######.##......#',
    '############.r.......#',
    '###############.....E#',
    '###############......#',
    '######################'
  ],
  // Maison de Franck : rideaux tirés, fauteuil près de la fenêtre (A), lit (B)
  franck: [
    '#########',
    '#WWWWWWW#',
    '#B......#',
    '#B..AA..#',
    '#.......#',
    '#.......#',
    '####D####'
  ],
  // Saloon d'Ed, agrandi le 17/12 (demande de l'utilisateur) : grand bar à miroir (K), scène du cancan (X), piano (p), tables (T), table de
  // black jack (J), trois bornes d'arcade (A), toilettes (u), porte de la cuisine (Q). Plan à taille réelle (plus dans AGRANDIS).
  bar: [
    '############################################',
    '#WWWWWWWWWWWWWWWWWWWQQWWWWWWWWWWWWWWWWWWWWW#',
    '#........................XXXXXXXXXXXXXXXXXX#',
    '#........................XXXXXXXXXXXXXXXXXX#',
    '#........................XXXXXXXXXXXXXXXXXX#',
    '#.KKKKKKKKKKKKKKKKK......XXXXXXXXXXXXXXXXXX#',
    '#.KKKKKKKKKKKKKKKKK..ppp.XXXXXXXXXXXXXXXXXX#',
    '#....................ppp.XXXXXXXXXXXXXXXXXX#',
    '#..........................................#',
    '#..........................................#',
    '#..........................................#',
    '#....TTT.....TTT.............TTT.....TTT...#',
    '#....TTT.....TTT.............TTT.....TTT...#',
    '#..........................................#',
    '#A.........................................#',
    '#A.........................................#',
    '#........TTT............JJJJ.....TTT.......#',
    '#A.......TTT............JJJJ.....TTT.......#',
    '#A.........................................#',
    '#..........................................#',
    '#A..................................uuuuuuu#',
    '#A....TTT.....TTT...................uuuuuuu#',
    '#.....TTT.....TTT...................uuuuuuu#',
    '#...................................uuuuuuu#',
    '#..........................................#',
    '#####################DD#####################'
  ],
  // Maison d'Ed (rez-de-chaussée) : cuisine (K), table (T), fauteuil (A), escalier (e) vers l'étage
  ed: [
    '#########',
    '#WWWWWWW#',
    '#KK...Ae#',
    '#.......#',
    '#..TT..P#',
    '#.......#',
    '####D####'
  ],
  // Étage : chambre d'Ed et Suzie (B), chambre de Jade (m, petit lit), coffre à jouets (C), escalier (e)
  ed_etage: [
    '#########',
    '#WWWWWWW#',
    '#BB..m.e#',
    '#BB..m..#',
    '#.......#',
    '#C......#',
    '#########'
  ],
  // Restaurant (lot 5) : la salle à gauche (tables T, plante P), la cuisine à droite derrière une cloison (#) ouverte :
  // four (O, en panne au début), plan de travail (K), étagère (C)
  resto: [   // 19/12 : plusieurs pièces
    '####################',
    '#WWWWWWWWW#WWWWWWWW#',
    '#.........#.OKKKC..#',
    '#.TT..TT..#........#',
    '#.TT..TT...........#',
    '#.........#....KK..#',
    '#P........#........#',
    '#....TT...######.###',
    '#....TT...#WWWW#...#',
    '#.........#....#...#',
    '#P.................#',
    '#########DD#########',
  ],
  // Maison de Remy Gusto : cuisine de chef (K), table (T), lit (B), plante (P)
  remy: [
    '#########',
    '#WWWWWWW#',
    '#KKK...B#',
    '#......B#',
    '#P.TT...#',
    '#.......#',
    '####D####'
  ],
  // Lot 12 : cabane de Rouky, le vieux pêcheur (lit B, table T, filets et cannes C, poêle K)
  rouky: [
    '#########',
    '#WWWWWWW#',
    '#K....CB#',
    '#......B#',
    '#.TT...P#',
    '#.......#',
    '####D####'
  ],
  // Maison du Maire au ranch : bureau (K), fauteuil (A), lit (B), plante (P), table (T)
  // 27/11 (lot 12, [12]) : la maison du Maire, bien plus grande dedans : cuisine américaine (plans K, îlot q, table T),
  // salon (bibliothèque L — la cachette est derrière —, canapé A), escalier e vers l'étage, plantes P.
  ranch_maison: [
    '########################',
    '#WWWWWWWWWWWWWWWWWWWWWW#',
    '#KKKKKK...LLLLLLLL...ee#',
    '#...................P..#',
    '#..qqqq.......AAAA.....#',
    '#.............A..A.....#',
    '#..TTTT................#',
    '#..TTTT...............P#',
    '#......................#',
    '#P.....................#',
    '#......................#',
    '#......................#',
    '#P....................P#',
    '###########D############'
  ],
  // à l'étage : deux chambres (lits B, coffres C, plantes P), la salle de bain avec spa (U), le couloir du mini-musée (vitrines M)
  ranch_etage: [
    '########################',
    '#WWWWWW#WWWWWW#WWWWWWWW#',
    '#BB...P#BB...P#UUU....P#',
    '#BB....#BB....#UUU.....#',
    '#..C...#..C...#........#',
    '###.#######.#######.####',
    '#......................#',
    '#.MM..MM..MM..MM...ee..#',
    '#......................#',
    '########################'
  ],
  // 25/11 : la cachette de Manu, derrière sa bibliothèque (le coffre en or est dessiné à part, en (3, 3))
  manu_cache: [
    '#######',
    '#WWWWW#',
    '#K...K#',
    '#.....#',
    '#...T.#',   // 12/12 : la table n'est plus devant la porte
    '###D###'
  ],
  // 17/12 : la cave de Mélody, sous la maison du joueur (le coffret et la robe sont dessinés à part)
  cave_melodie: [
    '############',
    '#WWWWWWWWWW#',
    '#..........#',
    '#..........#',
    '#..........#',
    '#..........#',
    '#..........#',
    '#####DD#####'
  ],
  // Maison de Myst : sombre, bibliothèque (K), fauteuil (A), lit (B), plante (P) ; la pièce secrète viendra plus tard
  myst: [
    '#########',
    '#WWWWWWW#',
    '#KK..A.B#',
    '#......B#',
    '#P.TT...#',
    '#.......#',
    '####D####'
  ],
  // X cartons de déménagement
  // 23/11 (demande de l'utilisateur) : la clinique en deux pièces — à gauche la salle d'attente (chaises u, plante,
  // petite table), à droite le bureau de Hailey (bureau q, lits m n, armoire à pharmacie c) ; passage au milieu.
  clinique: [   // 19/12 : plusieurs pièces
    '####################',
    '#WWWWWW#WWWWWWWWWWW#',
    '#uuuu..#m...m..qq.c#',
    '#P.....#m...m......#',
    '#......#m...m...n..#',
    '#..T...#...........#',
    '#..................#',
    '##.####.......####.#',
    '#WW.WW#.......#WW.W#',
    '#.....#.TT....#....#',
    '#P...............P.#',
    '#########DD#########',
  ],
  // 06/12 (niveau 9) : l'école (pupitres T, tableau C, plante P), la maison de Mme Mytooth, le buisson de Lony (petit lit m,
  // petite cuisine K, petite salle d'eau U, tapis R) et la maison bâtie pour Lony
  ecole: [   // 19/12 : plusieurs pièces
    '####################',
    '#WWWWWWWWWWWWW#WWWW#',
    '#...CCC.......#..LL#',
    '#.........qq..#....#',
    '#..............P...#',
    '#..TT..TT..TT.#....#',
    '#..TT..TT..TT.##.###',
    '#P...........P#W..W#',
    '#.............#....#',
    '#..TT..TT.........P#',
    '#..................#',
    '#########DD#########',
  ],
  lilly: [
    '#########',
    '#WWWWWWW#',
    '#B....PK#',
    '#B......#',
    '#..TT..C#',
    '#.......#',
    '####D####'
  ],
  buisson: [
    '#######',
    '#WWWWW#',
    '#m..KK#',
    '#....U#',
    '#.R...#',
    '###D###'
  ],
  lony: [
    '#########',
    '#WWWWWWW#',
    '#m....KK#',
    '#......U#',
    '#..TT...#',
    '#P......#',
    '####D####'
  ],
  hailey: [
    '#########',
    '#WWWWWWW#',
    '#B....PK#',
    '#B......#',
    '#..TT...#',
    '#.......#',
    '####D####'
  ],
  // 25/11 : maison de Sara (animalerie) : lit (B), table (T), plantes (P), cuisine (K) ; ses quatre chats sont dessinés par-dessus
  sara: [
    '##########',
    '#WWWWWWWW#',
    '#KK....BB#',
    '#......BB#',
    '#P.TT...P#',
    '#........#',
    '####DD####'
  ],
  luna: [
    '#########',
    '#WWWWWWW#',
    '#XX...PB#',
    '#X.....B#',
    '#..TT...#',
    '#.......#',
    '####D####'
  ],
  // G boue, Y foin
  pigsty: [
    '##########',
    '#WWWWWWWW#',
    '#HHHH..YY#',
    '#........#',
    '#GGG.....#',
    '#GGG.....#',   // 24/11 : l’enclos ne bouche plus la case devant la porte
    '####D#####'
  ],
  barn: [
    '############',
    '#WWWWWWWWWW#',
    '#........YY#',
    '#........YY#',
    '#..........#',
    '#..........#',
    '#..........#',
    '#####D######'
  ]
};
// Centre du village (extérieur) : g herbe, . pavés, M halle du marché, O boulangerie, V boucherie, Z poissonnerie, Q panneau d'affichage,
// U magasin d'amélioration, W villa du maire, J charpentier, A marchand d'animaux, F fontaine, T arbre, L lampadaire, b banc, f jardinière, D sortie vers la ferme.
// Centre-ville réorganisé (16/11) : bâtiments espacés, pelouses entre eux, une grande rue (y10-11),
// une rue des commerces au sud (y24), une avenue (x20-21) qui descend jusqu'à la villa du maire.
// 25/11 (demande de l'utilisateur) : centre-ville deux fois plus grand (× 1,5 en largeur, × 1,4 en hauteur) ; les bâtiments
// gardent leur taille mais s'écartent (rues et places plus larges, on peut s'y promener). Plan d'origine ci-dessous, mis à l'échelle.
// 02/12 (patch 0.5.0, lot 1, demande de l'utilisateur) : centre-ville × 1,3 et réorganisé par quartiers : la MAIRIE au
// milieu, entourée d'une promenade ronde, la fontaine devant elle ; les marchés en haut (le long de la rue du nord) ;
// l'artisanat en bas à gauche, le shérif et la prison en bas à droite ; les autres bâtiments au sud, excentrés.
// Coordonnées finales (cases). TOWN_SX / TOWN_SY ne servent plus qu'aux vieux repères exprimés sur le plan d'origine.
export const TOWN_SX = 2.47, TOWN_SY = 2.2;
export const tX = v => Math.round(v * TOWN_SX), tY = v => Math.round(v * TOWN_SY);
let TOWN_W0 = 84; let TOWN_H0 = 56;   // plan d'origine (agrandi ×2 en fin de fichier, 08/12)
export let TOWN_W = TOWN_W0 * 2; export let TOWN_H = TOWN_H0 * 2;   // 02/12 (soir) : resserré (moins de vide entre le haut et le bas)
export const TOWN_STREET = [11, 13], TOWN_AVENUE = [41, 42], TOWN_SHOPS_ROW = [38, 39];
export const TOWN_RING = { cx: 41.5, cy: 24.5, r: 9 };   // promenade ronde autour de la mairie (anneau pavé de 2 cases)
export const TOWN_PLAZA = [33, 17, 50, 32];   // le cœur pavé, dans l'anneau
// 02/12 (soir, l'utilisateur) : tailles homogènes (boutiques 5 × 3, halle 7 × 3, mairie 5 × 4) et au moins 2 cases entre deux bâtiments.
export const TOWN_B = {
  // les marchés, en haut (portes sur le trottoir du nord, y 7)
  M: { x: 3, y: 4, w: 7, h: 3 }, O: { x: 13, y: 4, w: 5, h: 3 }, V: { x: 20, y: 4, w: 5, h: 3 }, Z: { x: 28, y: 4, w: 5, h: 3 },
  U: { x: 48, y: 4, w: 5, h: 3 }, A: { x: 56, y: 4, w: 5, h: 3 }, N: { x: 64, y: 4, w: 5, h: 3 },
  // au centre : la mairie et sa fontaine
  W: { x: 39, y: 18, w: 5, h: 4 }, F: { x: 40, y: 24, w: 4, h: 3 },   // 12/12 (l'utilisateur : « réduis l'espace autour de la fontaine ») : 2 cases libres (4 une fois doublé) entre la mairie et la fontaine
  // l'artisanat, en bas à gauche (en quinconce)
  J: { x: 6, y: 22, w: 5, h: 3 }, G: { x: 16, y: 28, w: 5, h: 3 },
  // le shérif et la prison, en bas à droite
  E: { x: 62, y: 22, w: 5, h: 3 }, K: { x: 72, y: 28, w: 5, h: 3 },
  // les autres, au sud (excentrés)
  R: { x: 11, y: 42, w: 5, h: 3 }, Y: { x: 21, y: 44, w: 5, h: 3 }, I: { x: 52, y: 42, w: 5, h: 3 },
  B: { x: 61, y: 44, w: 5, h: 3 }, P: { x: 70, y: 42, w: 4, h: 3 },
  Q: { x: 29, y: 42, w: 5, h: 3 }   // 06/12 (niveau 9) : l'école de Mme Lilly Mytooth
};
export const TOWN_BENCHES = [[36, 16], [47, 16], [32, 24], [51, 24], [36, 32], [47, 32]];   // sur la promenade (bancs « b »)
export const TOWN_LAMPS = [[11, 8], [26, 8], [54, 8], [62, 8], [33, 15], [50, 15], [33, 33], [50, 33], [12, 36], [70, 36], [18, 50], [60, 50]];
// 12/12 (l'utilisateur : « recentre les bâtiments du centre-ville, il y a beaucoup de vide entre eux ») : le plan d'origine passe de 84 à 68 cases
// de large ; chaque bâtiment garde sa taille, son centre est rapproché (townFx), puis on écarte ceux qui se toucheraient (2 cases au moins).
// Tous les repères suivent townFx : avenue, anneau, bancs, lampadaires, rues de buildTown, habitants, arrivées.
// 18/12 (l'utilisateur : « le centre-ville est beaucoup trop grand, on met trop de temps à aller dans un bâtiment ») : resserré encore,
// en largeur (84 → 58) et en hauteur (56 → 44) ; les bâtiments gardent leur taille. townFy fait pour la hauteur ce que townFx fait pour la largeur.
export const TOWN_SERRE = 30, TOWN_SERRE_Y = 15;
export const townFx = x => x * (83 - TOWN_SERRE) / 83;
export const townFy = y => y * (55 - TOWN_SERRE_Y) / 55;
const tFi = x => Math.round(townFx(x)), tFy = y => Math.round(townFy(y));
// Ancienne position doublée (resserrage du 12/12, pas de resserrage en hauteur) → position actuelle.
export const townRecale = (x, y) => ({ x: 2 * townFx(x / 2 / (67 / 83)), y: 2 * townFy(y / 2) });
{
  for (const b of Object.values(TOWN_B)) { b.x = Math.max(3, Math.round(townFx(b.x + b.w / 2) - b.w / 2)); b.y = Math.round(townFy(b.y + b.h / 2) - b.h / 2); }
  { const Y = { M: 3, O: 2, V: 4, Z: 3, U: 2, A: 4, N: 3 }; for (const k of 'MOVZUAN') TOWN_B[k].y = Y[k]; }   // les marchés, sous la falaise ; 18/12 (l'utilisateur : « l'alignement fait très maquette ») : en quinconce
  const bs = Object.values(TOWN_B).sort((p, q) => p.x - q.x);
  for (let n = 0; n < 4; n++) for (const p of bs) for (const q of bs) if (p !== q && q.x >= p.x && q.y < p.y + p.h + 1 && p.y < q.y + q.h + 1 && q.x < p.x + p.w + 2) q.x = p.x + p.w + 2;
  TOWN_AVENUE[0] = tFi(TOWN_AVENUE[0]); TOWN_AVENUE[1] = TOWN_AVENUE[0] + 1;
  TOWN_B.W.x = TOWN_AVENUE[0] - 2; TOWN_B.F.x = TOWN_AVENUE[0] - 1;   // la mairie et la fontaine restent sur l'avenue
  TOWN_RING.cx = TOWN_AVENUE[0] + .5; TOWN_PLAZA[0] = tFi(TOWN_PLAZA[0]); TOWN_PLAZA[2] = tFi(TOWN_PLAZA[2]);
  for (const p of [...TOWN_BENCHES, ...TOWN_LAMPS]) p[0] = tFi(p[0]);
  TOWN_W0 -= TOWN_SERRE; TOWN_W = TOWN_W0 * 2;
  for (const a of [TOWN_STREET, TOWN_SHOPS_ROW]) { const n = a[1] - a[0]; a[0] = tFy(a[0]); a[1] = a[0] + n; }
  TOWN_STREET[0] = Math.max(...[...'MOVZUAN'].map(k => TOWN_B[k].y + TOWN_B[k].h)) + 2; TOWN_STREET[1] = TOWN_STREET[0] + 1;   // la grande rue : 2 cases sous le trottoir des marchés
  TOWN_RING.cy = townFy(TOWN_RING.cy); TOWN_PLAZA[1] = tFy(TOWN_PLAZA[1]); TOWN_PLAZA[3] = tFy(TOWN_PLAZA[3]);
  TOWN_B.W.y = Math.round(TOWN_RING.cy - 5); TOWN_B.F.y = TOWN_B.W.y + TOWN_B.W.h + 2;   // la mairie et sa fontaine dans l'anneau
  for (const p of [...TOWN_BENCHES, ...TOWN_LAMPS]) p[1] = tFy(p[1]);
  TOWN_H0 -= TOWN_SERRE_Y; TOWN_H = TOWN_H0 * 2;
}
function buildTown() {
  const W = TOWN_W0, H = TOWN_H0, R = TOWN_RING;
  const m = Array.from({ length: H }, () => Array(W).fill('g'));
  const pave0 = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m[y] && m[y][x] != null) m[y][x] = '.'; };
  const put = (ch, x0, y0, w = 1, h = 1) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (m[y] && m[y][x] != null) m[y][x] = ch; };
  pave0(0, TOWN_STREET[0], W - 1, TOWN_STREET[1]);   // grande rue (gare à l'ouest → pont du rond-point à l'est)
  const TROT = Math.max(...[...'MOVZUAN'].map(k => TOWN_B[k].y + TOWN_B[k].h)); pave0(tFi(2), TROT, tFi(70), TROT);   // trottoir des marchés
  for (const k of 'MOVZUAN') { const b = TOWN_B[k], x = b.x + (b.w >> 1); pave0(x, b.y + b.h, x, TROT); }   // 18/12 : chaque marché en retrait rejoint le trottoir
  for (const x of [11, 26, 54, 62].map(tFi)) pave0(x, TROT + 1, x, TOWN_STREET[0] - 1);   // ruelles des marchés jusqu'à la grande rue
  pave0(TOWN_AVENUE[0], TOWN_STREET[1], TOWN_AVENUE[1], H - 2);   // avenue : grande rue → mairie → sortie sud (plage)
  pave0(TOWN_AVENUE[0] - 1, H - 6, TOWN_AVENUE[1] + 1, H - 2);   // (élargie devant la sortie de quatre cases)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x + .5 - R.cx, (y + .5 - R.cy) * 1.15 * 55 / (55 - TOWN_SERRE_Y)); if (d >= R.r - 1 && d < R.r + 1) m[y][x] = '.'; }   // la promenade ronde
  pave0(tFi(36), TOWN_B.F.y - 1, tFi(47), TOWN_B.F.y + 2); pave0(tFi(37), TOWN_B.W.y - 1, tFi(46), TOWN_B.W.y - 1); pave0(tFi(38), TOWN_B.F.y + 4, tFi(45), TOWN_B.F.y + 5);   // le parvis de la mairie, autour de la fontaine
  pave0(4, TOWN_SHOPS_ROW[0], W - 6, TOWN_SHOPS_ROW[1]);   // rue du bas (artisanat ↔ shérif, par l'avenue)
  const SUD = tFy(49); pave0(tFi(8), SUD, tFi(76), SUD);   // rue du sud (bâtiments excentrés)
  for (const [k, b] of Object.entries(TOWN_B)) if (k !== 'F' && k !== 'W') pave0(b.x - 1, b.y + b.h, b.x + b.w, b.y + b.h);   // trottoir devant chaque porte
  // 14/12 : depuis le resserrage, une ruelle part du milieu du bâtiment qu'elle dessert (avant : sa colonne d'origine, décalée)
  const devantDe = (x, y) => Object.values(TOWN_B).find(b => x >= b.x - 3 && x <= b.x + b.w + 2 && y >= b.y + b.h - 1 && y <= b.y + b.h + 2);
  const link = (x0, y0, y1, x = tFi(x0)) => { y0 = y0 === 49 ? SUD : y0 === 14 ? TOWN_STREET[1] : tFy(y0); y1 = y1 === 49 ? SUD : y1 === 37 ? TOWN_SHOPS_ROW[0] - 1 : y1 === 21 ? TOWN_B.J.y - 1 : tFy(y1); return link0(x, y0, y1); }, link0 = (x, y0, y1) => { const b = devantDe(x, Math.min(y0, y1)); if (b) x = b.x + (b.w >> 1); pave0(x, Math.min(y0, y1), x, Math.max(y0, y1)); };
  link(8, 26, 37); link(18, 32, 37); link(64, 26, 37); link(74, 32, 37);   // artisanat et shérif → rue du bas
  link(8, 14, 21); link(64, 14, 21);   // et → grande rue
  link(13, 46, 49); link(23, 48, 49); link(31, 46, 49); link(54, 46, 49); link(63, 48, 49); link(72, 46, 49);   // le sud → rue du sud
  link(5, 40, 49); link(77, 40, 49);   // la rue du sud rejoint la rue du bas aux deux bouts
  for (const [k, b] of Object.entries(TOWN_B)) put(k, b.x, b.y, b.w, b.h);
  put('D', TOWN_AVENUE[0], H - 1); put('D', TOWN_AVENUE[0] + 1, H - 1);
  put('D', 0, TOWN_STREET[0]); put('D', W - 1, TOWN_STREET[0]);
  for (let y = 0; y < H; y++) for (const x of [0, W - 1]) if (m[y][x] === 'g' || (m[y][x] === '.' && y !== TOWN_STREET[0])) m[y][x] = y % 3 === 1 ? 'T' : 'h';   // bordures : arbres et haies
  for (let x = 0; x < W; x++) for (const y of [0, H - 1]) if (m[y][x] === 'g' || m[y][x] === '.') m[y][x] = x % 3 === 0 ? 'T' : 'h';
  for (const [x, y] of TOWN_BENCHES) if (m[y][x] === '.' || m[y][x] === 'g') put('b', x, y);
  for (const [x, y] of TOWN_LAMPS) if (m[y][x] === 'g' || m[y][x] === '.') put('L', x, y);
  // la nature entre les quartiers : arbres et jardinières sur la pelouse, jamais collés à une porte ni à un chemin
  const free = (x, y, r) => { for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) if (!m[j] || m[j][i] !== 'g') return false; return true; };
  for (let y = 4; y < H - 4; y += 4) for (let x = 4 + ((y / 4) % 2) * 3; x < W - 4; x += 6) if (free(x, y, 1)) put((x + y) % 5 === 0 ? 'f' : 'T', x, y);
  for (const [x, y] of [[36, 20], [47, 20], [36, 27], [47, 27], [34, 24], [49, 24]].map(([x, y]) => [tFi(x), tFy(y)])) if (m[y][x] === 'g') put('f', x, y);   // fleurs dans l'anneau
  // Farmwest (7b) : le centre-ville sur son plateau — falaise en terrasses au nord (^), rivière à l'est et au sud (w), ponts en bois (=)
  for (let x = 0; x < W; x++) { m[0][x] = '^'; m[1][x] = '^'; }
  for (let y = 2; y < H; y++) m[y][W - 2] = y === TOWN_STREET[0] ? '=' : 'w';
  for (let x = 0; x < W - 1; x++) m[H - 2][x] = (x === TOWN_AVENUE[0] || x === TOWN_AVENUE[0] + 1) ? '=' : 'w';
  for (let y = 2; y < H - 1; y++) m[y][1] = y === TOWN_STREET[0] ? '=' : 'w';   // lot 2e : rivière à l'ouest aussi (le centre-ville est entouré d'eau), pont vers la gare
  return m.map(r => r.join(''));
}
LAYOUTS.town = buildTown();
// Parc d'attractions abandonné… ou presque (caché : au nord de la zone de la caverne, par une trouée secrète de la forêt).
// Chaque attraction : lettre, position (coin haut-gauche), taille. L'entrée est en bas.
export const PARC_B = {
  R: { x: 3, y: 2, w: 6, h: 6, n: 'Grande roue' }, I: { x: 13, y: 3, w: 5, h: 4, n: 'Carrousel' },
  x: { x: 21, y: 2, w: 10, h: 5, n: 'Grand huit' }, y: { x: 3, y: 12, w: 7, h: 5, n: 'Tamponneuses du Far West' },
  z: { x: 13, y: 12, w: 3, h: 2, n: 'Chamboule-tout' }, q: { x: 18, y: 12, w: 3, h: 2, n: 'Stand de tir' },
  j: { x: 25, y: 11, w: 6, h: 6, n: 'Maison hantée' }, u: { x: 13, y: 17, w: 2, h: 2, n: 'Barbe à papa' },
  v: { x: 18, y: 17, w: 2, h: 2, n: 'Chouchous' }, l: { x: 38, y: 3, w: 5, h: 6, n: 'Labyrinthe de miroirs' }
};
LAYOUTS.parc = (() => {
  const W = 44, H = 30, m = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === H - 1 ? 'T' : 'g')));
  const pave = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m[y][x] = '.'; };
  pave(1, 9, W - 2, 10); pave(1, 19, W - 2, 20); pave(16, 9, 17, H - 2); pave(11, 0, 11, 20); pave(22, 8, 22, 10);
  pave(31, 1, 32, H - 2); pave(1, 27, W - 2, 28); pave(36, 9, 37, 9);   // allées : est, sud et nord-est
  for (const [k, b] of Object.entries(PARC_B)) { pave(b.x - 1, b.y + b.h, b.x + b.w, b.y + b.h); for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) m[y][x] = k; }
  m[0][11] = 'D';   // (porte du nord fermée plus bas : depuis le 21/11 la fête foraine est À L'EST du ranch, entrée à l'ouest)
  for (const [x, y] of [[2, 18], [8, 21], [26, 21], [29, 26], [35, 14], [40, 22], [42, 26], [8, 26], [24, 25], [40, 12], [40, 1], [2, 4]]) if (m[y][x] === 'g') m[y][x] = 'T';
  return m.map(r => r.join(''));
})();
// Montagne gelée (à l'est du quartier) : n neige, . sentier, T sapins enneigés, G grotte (on ne peut pas y entrer), w lac gelé (trous de pêche).
// 05/12 (l'utilisateur) : une vraie montagne, bien plus grande (80 × 56 au lieu de 36 × 24) : massifs rocheux enneigés (^),
// sapins, un grand lac gelé, la rivière à l'est (RIVIERE), la grotte gelée au nord. Mêmes liaisons : la route à l'ouest, le musée au sud.
export const MONT_W = 80, MONT_H = 56, MONT_ROW = 20, MONT_COL = 40, GROTTE = { x: 37, y: 1, w: 8, h: 4 };
LAYOUTS.montagne = (() => {
  const W = MONT_W, H = MONT_H, m = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === H - 1 ? 'T' : 'n')));
  const blob = (cx, cy, rx, ry) => { for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = Math.hypot((x - cx) / rx, (y - cy) / ry) + .18 * Math.sin(x * 1.7 + y * .9); if (k < 1) m[y][x] = '^'; } };
  blob(14, 8, 13, 7); blob(30, 6, 7, 5); blob(50, 9, 6, 7); blob(50, 34, 6, 11); blob(66, 46, 10, 7); blob(8, 50, 7, 5); blob(28, 30, 6, 4);   // massifs
  for (let y = 2; y < H - 1; y++) for (let x = 2; x < W - 1; x++) if (m[y][x] === 'n' && Math.hypot((x - 18) / 11, (y - 40) / 6.5) < 1) m[y][x] = 'w';   // grand lac gelé
  for (let y = GROTTE.y; y < GROTTE.y + GROTTE.h; y++) for (let x = GROTTE.x; x < GROTTE.x + GROTTE.w; x++) m[y][x] = 'G';   // paroi et grotte
  const path = (x0, y0, x1, y1) => { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) m[y][x] = '.'; };
  path(0, MONT_ROW, MONT_COL + 1, MONT_ROW + 1);            // depuis la route (ouest)
  path(MONT_COL, GROTTE.y + GROTTE.h, MONT_COL + 1, MONT_ROW);   // vers la grotte (nord)
  path(MONT_COL, MONT_ROW, MONT_COL + 1, H - 1);            // vers le musée (sud)
  path(18, MONT_ROW + 2, 19, 33);                            // jusqu'au bord du lac
  m[MONT_ROW][0] = 'D'; m[MONT_ROW + 1][0] = 'D'; m[H - 1][MONT_COL] = 'D'; m[H - 1][MONT_COL + 1] = 'D';
  for (const [x, y] of [[4, 18], [9, 24], [26, 17], [33, 24], [44, 22], [36, 44], [24, 50], [30, 48], [56, 22], [62, 14], [70, 8], [66, 26], [72, 30], [46, 50], [12, 30], [34, 12], [62, 36], [74, 18]]) if (m[y][x] === 'n') m[y][x] = 'T';   // sapins
  return m.map(r => r.join(''));
})();
// Plage (au sud du centre-ville) : w mer, a sable mouillé, s sable, T palmiers, . passerelle de bois, D sorties, Z squelette de baleine.
// 29/11 (demande de l'utilisateur) : plus large (64 × 24) : une longue plage de sable jusqu'au bout, la passerelle du port en son milieu,
// un ponton dans la mer, et un squelette de baleine échoué vers le bout de la plage (pour une quête plus tard).
export const PLAGE_W = 64, PLAGE_H = 24, WHALE = { x: 50, y: 12, w: 10, h: 3 };
LAYOUTS.plage = (() => {
  const W = PLAGE_W, H = PLAGE_H, m = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (y >= 18 ? 'w' : y >= 16 ? 'a' : 's')));
  for (let y = 0; y < 18; y++) { m[y][0] = 'T'; m[y][W - 1] = 'T'; } for (let x = 0; x < W; x++) if (x < 19 || x > 20) m[0][x] = 'T';
  for (let y = 1; y <= 10; y++) { m[y][19] = '.'; m[y][20] = '.'; } m[0][19] = 'D'; m[0][20] = 'D';
  for (let x = 30; x <= 33; x++) for (let y = 14; y <= 20; y++) m[y][x] = '.';                  // ponton qui avance dans la mer
  for (const [x, y] of [[4, 8], [9, 4], [14, 8], [26, 7], [35, 4], [6, 2], [31, 2], [3, 13], [12, 14], [24, 13], [42, 4], [46, 7], [53, 3], [58, 6], [61, 4], [40, 13], [45, 14], [62, 13]]) m[y][x] = 'T';
  for (let x = 21; x < W; x++) { m[9][x] = '.'; m[10][x] = '.'; } m[9][W - 1] = 'D'; m[10][W - 1] = 'D';   // la passerelle jusqu'au port (à l'est)
  for (let y = WHALE.y; y < WHALE.y + WHALE.h; y++) for (let x = WHALE.x; x < WHALE.x + WHALE.w; x++) m[y][x] = 'Z';   // le squelette de baleine
  return m.map(r => r.join(''));
})();
// Lot 13 : la zone cachée de Golgolas, au sud de la gare : clairière, centre abandonné (C) écrasé par une météorite (m).
LAYOUTS.golgolas = (() => {
  const W = 30, H = 20, m = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === H - 1 || x === W - 1 || y === 0 ? 'T' : 'g')));
  for (let y = 0; y < 13; y++) { m[y][14] = '.'; m[y][15] = '.'; } m[0][14] = 'D'; m[0][15] = 'D';
  for (let y = 3; y <= 7; y++) for (let x = 10; x <= 19; x++) m[y][x] = 'C';
  for (let y = 9; y <= 10; y++) for (let x = 13; x <= 16; x++) m[y][x] = 'm';
  for (const [x, y] of [[3, 4], [6, 12], [24, 5], [26, 13], [4, 16], [22, 16], [9, 15], [19, 14]]) m[y][x] = 'T';
  return m.map(r => r.join(''));
})();
export const GOLGO_CENTER = { x: 10, y: 3, w: 10, h: 5 }, METEOR = { x: 13, y: 9, w: 4, h: 2 };
// Gare : un chemin descend au sud vers la zone cachée (barré tant que la lettre de Golgolas n'est pas lue).
// Lot 12 : la station balnéaire devient la cabane du pêcheur : cabane de Rouky (X) au nord de la plage, porte en (12, 4).
export const ROUKY_CABIN = { x: 10, y: 2, w: 5, h: 3, door: 12 };
LAYOUTS.plage = (() => {
  const m = LAYOUTS.plage.map(r => r.split('')), C = ROUKY_CABIN;
  for (let y = C.y; y < C.y + C.h; y++) for (let x = C.x; x < C.x + C.w; x++) m[y][x] = 'X';
  m[4][9] = 's';   // pas de palmier collé à la cabane
  return m.map(r => r.join(''));
})();
// Quartier : g herbe, . pavés, X maison (Luna x4-8, Franck x11-15, y4-6), T arbre, D sortie vers la ferme, b banc, f jardinière.
// Quartier résidentiel (agrandi le 15/11) : une maison sur la 1re ligne (Luna), la clinique près de l'entrée,
// deux maisons plus bas (Franck, Hailey), et tout en bas à gauche, à l'écart derrière des arbres, la vieille maison de Myst.
// Chaque maison : x, y = coin haut-gauche, w = largeur (3 rangées), door = colonne de la porte (rangée du bas).
export const QUARTIER = {
  W: 40, H: 31,
  luna: { x: 6, y: 3, w: 5, door: 8 },
  clinique: { x: 27, y: 3, w: 4, door: 28 },
  franck: { x: 8, y: 12, w: 5, door: 10 },
  hailey: { x: 25, y: 12, w: 4, door: 26 },
  myst: { x: 3, y: 23, w: 6, door: 5, porch: true },   // 3 rangées + un porche (rangée 4)
  ed: { x: 32, y: 12, w: 5, door: 34 },   // 16/11 : maison à étages d'Ed, Suzie et Jade (ancien terrain libre)
  remy: { x: 18, y: 22, w: 5, door: 20 },   // 17/11 : maison de Remy Gusto, le cuistot
  sara: { x: 28, y: 22, w: 5, door: 30 },   // 07/12 : sa maison est dessinée (avant : cases pleines invisibles, « un espace vide qui bloque »)
  lilly: { x: 13, y: 3, w: 5, door: 15 },   // 06/12 (niveau 9) : la maison de la maîtresse
  lony: { x: 2, y: 12, w: 5, door: 4 },   // 06/12 : terrain réservé à la maison de Lony (bâtie en 5 étapes), à gauche de Franck
  lot: { x: 32, y: 12 }
};
// Lot 8 : une boîte aux lettres devant chaque maison d'habitant (à droite du perron) ; on lit le nom en l'examinant.
export const MAILBOX_IDS = ['luna', 'franck', 'hailey', 'myst', 'ed', 'remy'];
export const MAILBOX_DX = id => id === 'myst' ? -2 : 2;   // 07/12 (l'utilisateur : des entrées bloquées) : la boîte à deux cases de la porte, dans l'herbe
export const mailboxOwner = (x, y) => MAILBOX_IDS.find(id => { const h = QUARTIER[id]; return x === h.door + MAILBOX_DX(id) && y === h.y + (h.porch ? 4 : 3); }) || null;
LAYOUTS.quartier = (() => {
  const Q = QUARTIER, W = Q.W, H = Q.H, m = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || x === W - 1 || y === H - 1 || y === 0 ? 'T' : 'g')));
  for (const y of [8, 9, 17, 18]) for (let x = 1; x < W - 1; x++) m[y][x] = '.';   // deux rues
  for (let y = 0; y < 8; y++) m[y][22] = '.'; m[0][22] = 'D';   // 19/11 : la fontaine est au nord de la zone résidentielle
  m[8][W - 1] = 'D'; m[9][W - 1] = 'D';                                              // à l'est : la montagne gelée
  for (let y = 10; y < 17; y++) m[y][18] = '.';                                       // ruelle entre les deux rues
  for (const id of ['luna', 'clinique', 'franck', 'hailey', 'myst', 'ed', 'remy']) {
    const h = Q[id], rows = h.porch ? 4 : 3;
    for (let y = h.y; y < h.y + rows; y++) for (let x = h.x; x < h.x + h.w; x++) m[y][x] = 'X';
    const fy = h.y + rows; m[fy][h.door] = '.';                                       // perron devant la porte
    if (h.porch) m[h.y + 3][h.door] = 'X';
  }
  m[QUARTIER.luna.y + 4][QUARTIER.luna.door] = '.'; m[QUARTIER.clinique.y + 4][QUARTIER.clinique.door] = '.';
  m[QUARTIER.franck.y + 4][QUARTIER.franck.door] = '.'; m[QUARTIER.hailey.y + 4][QUARTIER.hailey.door] = '.';
  m[QUARTIER.ed.y + 4][QUARTIER.ed.door] = '.';   // allée d'Ed jusqu'à la 2e rue
  for (let y = QUARTIER.remy.y + 3; y <= 28; y++) m[y][QUARTIER.remy.door] = '.'; for (let x = 15; x <= QUARTIER.remy.door; x++) m[28][x] = '.';
  { const L = Q.lilly; for (let y = L.y; y < L.y + 3; y++) for (let x = L.x; x < L.x + L.w; x++) m[y][x] = 'X'; for (let y = L.y + 3; y < 8; y++) m[y][L.door] = '.'; }   // 06/12 : maison de Mme Mytooth, allée jusqu'à la rue
  { const L = Q.lony; for (let y = L.y; y < L.y + 3; y++) for (let x = L.x; x < L.x + L.w; x++) if (m[y][x] === 'T') m[y][x] = 'g'; for (let y = L.y + 3; y < 17; y++) m[y][L.door] = '.'; }   // 06/12 : terrain de Lony (vide au début), son allée jusqu'à la 2e rue
  for (let y = QUARTIER.ed.y - 3; y < QUARTIER.ed.y; y++) for (let x = QUARTIER.ed.x; x < QUARTIER.ed.x + QUARTIER.ed.w; x++) if (m[y][x] === 'T') m[y][x] = 'g';   // rien devant le toit à étages
  // chemin de Myst : de sa porte (en bas), il longe le bas puis remonte jusqu'à la 2e rue
  const my = Q.myst; for (let x = my.door; x <= 14; x++) m[my.y + 4][x] = '.'; for (let y = 19; y <= my.y + 4; y++) m[y][14] = '.';   // 20/11 : juste sous sa porte, bien visible
  for (const id of MAILBOX_IDS) { const h = Q[id]; m[h.y + (h.porch ? 4 : 3)][h.door + MAILBOX_DX(id)] = 'k'; }   // lot 8 : boîtes aux lettres (k), sans texte
  for (let x = 1; x <= 12; x++) { const above = x >= Q.myst.x - 1 && x <= Q.myst.x + Q.myst.w, y = above ? 19 : 20; if (m[y][x] === 'g') m[y][x] = 'T'; }   // rangée d'arbres : il vit à l'écart (02/12 : une rangée plus haut devant le toit de sa maison dessinée)
  for (let y = 21; y < H - 1; y++) for (const x of [11, 12]) if (m[y][x] === 'g' && Math.abs(y - (Q.myst.y + 4)) > 1) m[y][x] = 'T';   // 20/11 : trouée dans les arbres pour voir le chemin de Myst
  for (const [x, y] of [[3, 11], [15, 11], [31, 6], [38, 11], [36, 20], [24, 22], [30, 25], [20, 26]]) if (m[y][x] === 'g') m[y][x] = 'T';
  return m.map(r => r.join(''));
})();
// 27/11 (lot 10) : caverne sombre — chaque salle (44 × 36) est tirée au hasard à l'entrée (systems/cave.js) ; ici, une salle
// vide en attendant. Sorties : ouest (salle d'avant, ou la forêt) et est (salle suivante), rangées 17 et 18.
export const CAVE = { W: 44, H: 36, MID: 18 };
LAYOUTS.wild = Array.from({ length: CAVE.H }, (_, y) => Array.from({ length: CAVE.W }, (_, x) => (y === CAVE.MID - 1 || y === CAVE.MID) && (x === 0 || x === CAVE.W - 1) ? 'D' : ((x < 2 || x > CAVE.W - 3) && y !== CAVE.MID - 1 && y !== CAVE.MID) || y < 2 || y > CAVE.H - 3 ? 'T' : '.').join(''));
// Forêt à côté de la ferme (ouest) : grands arbres (T), clairières, sortie D vers la ferme.
// Lot 8 : la forêt devient un labyrinthe (murs d'arbres T et de gros cailloux #), entrée à l'ouest (0,9),
// sortie vers la caverne à l'est (29,9), trouée secrète en haut (27,0) et un coffre au bout du labyrinthe.
// Labyrinthe « parfait » creusé de façon déterministe (toujours au moins un chemin), puis quelques murs ouverts en plus.
const FW = 30, FH = 18;
const FOREST_KEEP = [[10, 7], [19, 13], [19, 12], [5, 12]];   // lieux de promenade des habitants (restent ouverts)
function buildForest(seed = 8086) {   // lot 11 : allées de 2 cases (plus lisible), murs d'une case
  const m = Array.from({ length: FH }, () => Array.from({ length: FW }, () => 'T'));
  let s = seed >>> 0 || 1; const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const CX = 9, CY = 5, X0 = c => 1 + c * 3, Y0 = c => 3 + c * 3;   // cases de 2 × 2 : x 1-2, 4-5… 25-26 ; y 3-4, 6-7, 9-10, 12-13, 15-16
  const open = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (y > 0 && y < FH - 1 && x > 0 && x < FW - 1) m[y][x] = '.'; };
  const seen = new Set(['0,2']), stack = [[0, 2]]; open(X0(0), Y0(2), 2, 2);
  while (stack.length) {   // parcours en profondeur : toujours au moins un chemin
    const [cx, cy] = stack[stack.length - 1];
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [cx + a, cy + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < CX && b < CY && !seen.has(a + ',' + b));
    if (!nb.length) { stack.pop(); continue; }
    const [nx, ny] = nb[r() * nb.length | 0];
    open(Math.min(X0(cx), X0(nx)), Math.min(Y0(cy), Y0(ny)), cx !== nx ? 5 : 2, cy !== ny ? 5 : 2);   // la case et le mur entre les deux
    seen.add(nx + ',' + ny); stack.push([nx, ny]);
  }
  for (let cy = 0; cy < CY; cy++) for (let cx = 0; cx < CX - 1; cx++) if (r() < .12) open(X0(cx), Y0(cy), 5, 2);   // quelques raccourcis
  open(25, 9, 4, 2);                      // vers la sortie est (caverne)
  open(26, 1, 2, 3);   // vers la trouée secrète (27, 0)
  open(1, 9, 2, 2);
  for (const [x, y] of FOREST_KEEP) m[y][x] = '.';
  for (let y = 1; y < FH - 1; y++) for (let x = 1; x < FW - 1; x++)   // des cailloux dans les murs
    if (m[y][x] === 'T' && r() < .22) m[y][x] = '#';
  return m.map(row => row.join(''));
}
// sorties : à l'ouest (vers les fermes), à l'est (caverne), trouée secrète tout en haut à droite
// 27/11 (lot 9, [23]) : allées moins anguleuses : on arrondit les virages (le coin intérieur d'un tournant s'ouvre).
export function chamfer(rows, wall, walk, seed, p = .7) {
  const m = rows.map(r => r.split('')), H = m.length, W = m[0].length; let s = seed >>> 0 || 1; const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const ok = (x, y) => m[y] && walk.includes(m[y][x]), cells = [];
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (wall.includes(m[y][x]))
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) if (ok(x + a, y) && ok(x, y + b) && ok(x + a, y + b) && !ok(x - a, y) && !ok(x, y - b)) { cells.push([x, y]); break; }
  for (const [x, y] of cells) if (r() < p) m[y][x] = walk[0];
  return m.map(row => row.join(''));
}
const forestLayout = seed => chamfer(buildForest(seed), 'T#', '.', seed + 5).map((r, y) => y === 0 ? r.slice(0, 27) + 'D' + r.slice(28) : y === 9 ? 'D' + r.slice(1, -1) + 'D' : r);
LAYOUTS.foret = forestLayout(8086);
// Chemin le plus court entre deux cases du labyrinthe (largeur d'abord) ; null si bloqué.
export function forestPath(from, to, blocked = () => false) {
  const L = LAYOUTS.foret, ok = (x, y) => L[y] && L[y][x] && '.D'.includes(L[y][x]) && !blocked(x, y);
  const prev = { [from]: null }, q = [from];
  while (q.length) {
    const c = q.shift(); if (c === to) break;
    const [x, y] = c.split(',').map(Number);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (!(k in prev) && ok(x + a, y + b)) { prev[k] = c; q.push(k); } }
  }
  if (!(to in prev)) return null;
  const out = []; for (let k = to; k; k = prev[k]) out.unshift(k); return out;
}
// Le coffre : la case du labyrinthe la plus éloignée de l'entrée (un vrai bout de labyrinthe).
function farthest() {
  const L = LAYOUTS.foret, dist = { '0,9': 0 }, q = ['0,9']; let far = '0,9';
  while (q.length) { const c = q.shift(), [x, y] = c.split(',').map(Number); const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => L[y + b] && '.D'.includes(L[y + b][x + a] || 'T')).length;
    if (dist[c] > dist[far] && L[y][x] === '.' && y > 0 && x <= FW - 4 && open < 4 && !FOREST_KEEP.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 2)) far = c;   // au bout d'une allée, loin des sorties (contre un mur)
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (!(k in dist) && L[y + b] && L[y + b][x + a] && '.D'.includes(L[y + b][x + a])) { dist[k] = dist[c] + 1; q.push(k); } } }
  const [x, y] = far.split(',').map(Number); return { x, y };
}
export const FOREST_CHEST = farthest();   // objet modifié sur place quand le labyrinthe change
// Cases à garder libres (les cailloux de la nature n'y poussent pas) : les chemins entrée → caverne, → trouée, → coffre.
export const FOREST_ROUTE = new Set();
const fillRoute = () => { FOREST_ROUTE.clear(); for (const t of ['29,9', '27,0', FOREST_CHEST.x + ',' + FOREST_CHEST.y]) for (const k of forestPath('0,9', t) || []) FOREST_ROUTE.add(k); };
fillRoute();
// Lot 11 : à chaque saison, un nouveau labyrinthe tiré au hasard (graine = année et saison : le même pour tous les joueurs
// d'une partie). Toujours un chemin vers la caverne, la trouée et le coffre (labyrinthe « parfait » + vérification).
export const forestSeed = (year, season, semaine = 0) => 8086 + (year || 1) * 7919 + (season || 0) * 104729 + (semaine || 0) * 15485863;   // 04/12 (chantier 5, I8, choix de l'utilisateur) : un nouveau labyrinthe chaque SEMAINE
export let forestKey = '1-0';
export const semaineDe = day => Math.floor(((day || 1) - 1) / 7);   // semaines 0 à 4 d'une saison de 30 jours (la 5e = jours 29-30)
export function setForestSeason(year, season, semaine = 0) {
  const key = (year || 1) + '-' + (season || 0) + (semaine ? '-' + semaine : '');
  if (key === forestKey) return false;
  for (let k = 0; k < 20; k++) {   // (par sécurité : on retire une graine si un chemin manquait)
    LAYOUTS.foret = forestLayout(forestSeed(year, season, semaine) + k * 31);
    Object.assign(FOREST_CHEST, farthest()); fillRoute();
    if (forestPath('0,9', '29,9') && forestPath('0,9', '27,0') && FOREST_CHEST.x > 0) break;
  }
  forestKey = key; return true;
}
setForestSeason(1, 0);
// Met la forêt d'une partie à la saison en cours ; au changement de labyrinthe, on oublie les arbres coupés, les champignons
// et les cailloux de la forêt (ils repoussent dans le nouveau labyrinthe, jamais sur le chemin).
export function syncForest(S) {
  if (!S) return;
  setForestSeason(S.year, S.season, semaineDe(S.day));
  const F = S.foret || (S.foret = { day: null, shrooms: {} });
  if (F.layout === forestKey) return;
  const first = F.layout === undefined && !F.cut && !F.hits;
  F.layout = forestKey; F.cut = {}; F.hits = {}; F.shrooms = {}; F.day = null;
  if (S.nature && S.nature.foret && !first) delete S.nature.foret;
  if (S.scene === 'foret') { const t = (LAYOUTS.foret[Math.floor(S.y)] || '')[Math.floor(S.x)]; if (t !== '.' && t !== 'D') { S.x = 1.6; S.y = 9.6; } }   // jamais coincé dans un mur
}
// 04/12 (I8) : carrière à la saison, dédale profond à la semaine (graines = date : les mêmes pour tous les joueurs d'une partie).
// Au changement, on oublie les cailloux, filons et arbres de l'ancien tracé (ils repoussent dans le nouveau), et on remet le
// joueur à l'entrée s'il se trouvait dans la zone.
export const zoneKeys = { carriere: '1-0', dedale: '1-0-0' };
export function syncZones(S) {
  if (!S) return false;
  const kc = (S.year || 1) + '-' + (S.season || 0), kd = kc + '-' + semaineDe(S.day); let changed = false;
  if (zoneKeys.carriere !== kc) { LAYOUTS.carriere = genCarriere(20111 + ((S.year || 1) - 1) * 4 * 7919 + (S.season || 0) * 7919); zoneKeys.carriere = kc; changed = true; }
  if (zoneKeys.dedale !== kd) { LAYOUTS.dedale = genDedale(30217 + (((S.year || 1) - 1) * 20 + (S.season || 0) * 5 + semaineDe(S.day)) * 104729); zoneKeys.dedale = kd; changed = true; }
  const Z = S.zones || (S.zones = {});
  for (const sc of ['carriere', 'dedale']) if (Z[sc] !== zoneKeys[sc]) {
    const first = Z[sc] === undefined; Z[sc] = zoneKeys[sc];
    if (!first) { if (S.nature) delete S.nature[sc]; if (sc === 'dedale' && S.dedale) S.dedale.trees = {}; }
    if (!first && S.scene === sc) { const d = (SCENES[sc].doors || [])[0]; if (d && d.spawn) { /* l'entrée de la zone */ } const t = (LAYOUTS[sc][Math.floor(S.y)] || '')[Math.floor(S.x)]; if (t !== '.' && t !== 'D') { if (sc === 'carriere') { S.x = QUARRY_DOOR_S + .5; S.y = QUARRY_H - 2.2; } else { S.x = DEDALE_LADDER.x + .5; S.y = DEDALE_LADDER.y + 1.6; } } }
  }
  return changed;
}
// 04/12 (demande de l'utilisateur, quête du fantôme) : au nord de la ferme principale, un SENTIER avant la carrière, avec un
// panneau (↑ la carrière, → le cimetière) ; à l'est, le CIMETIÈRE, où erre le fantôme. Q = tombe (solide), P = panneau.
LAYOUTS.sentier = [
  'TTTTTTTTTTT...TTTTTTTTTT',
  'TsssTsssssg...gsssTssssT',
  'TssssssTssg...ggssssTssT',
  'TsTssssssgg...gggssssssT',
  'TssssTsssgg...gggsTsssTT',
  'TssTssssssP...ggssssssss',
  'Tssssssssgg...........gs',
  'TsssssTssgg............D',
  'TssTssssssg............D',
  'Tsssssssssg...........gD',
  'TssssTsssgg...gggssTsssT',
  'TsssssssssgTg..ggsssssTT',
  'TsTssssssgg...ggssTssssT',
  'TssssssTssg...gsssssssTT',
  'TssssssssTg...gsTssssssT',
  'TsssTssssgg...gssssTsssT',
  'TssssssssTg...gggsssssTT',
  'TTTTTTTTTTT...TTTTTTTTTT',
];
LAYOUTS.cimetiere = (() => {   // 40 × 25 (20/12 : agrandi vers l'est et le sud, arbres coupables, caveau) ; avant 30 × 19 : clôture, allée centrale vers l'ouest, quatre rangées de tombes
  const W = 40, H = 25, m = Array.from({ length: H }, () => Array(W).fill('g'));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (x === 0 || y === 0 || x === W - 1 || y === H - 1) m[y][x] = 'T'; else if (x === 1 || y === 1 || x === W - 2 || y === H - 2) m[y][x] = 'f'; }
  for (let x = 0; x < W - 2; x++) for (const y of [8, 9, 10]) m[y][x] = '.';
  for (const [x, y] of [[29, 13], [36, 15], [30, 19], [12, 20], [20, 21], [5, 19], [35, 20], [24, 18], [37, 7]].filter(([x, y]) => y < 8 || y > 10)) m[y][x] = 'T';   // 20/12 : quelques arbres isolés (coupables)
  for (const y of [8, 9, 10]) m[y][0] = 'D';
  return m.map(r => r.join(''));
})();
// 04/12 (demande de l'utilisateur) : la GRANDE CLAIRIÈRE, fixe (elle ne change jamais), entre la ferme et la forêt-labyrinthe :
// une prairie fleurie bordée d'arbres, l'allée d'est en ouest. (Fleurs dessinées : src/systems/clairiere.js)
LAYOUTS.clairiere = (() => {
  const W = 30, H = 19, m = Array.from({ length: H }, () => Array(W).fill('g'));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x === 0 || y === 0 || x === W - 1 || y === H - 1 || ((x < 3 || x > W - 4 || y < 2 || y > H - 3) && (x * 7 + y * 13) % 5 < 2)) m[y][x] = 'T';
  for (const [x, y] of [[7, 4], [12, 3], [20, 4], [24, 13], [9, 14], [16, 15], [5, 12], [22, 6]]) m[y][x] = 'T';   // quelques beaux arbres dans la prairie
  for (let x = 0; x < W; x++) for (const y of [8, 9, 10]) m[y][x] = '.';
  for (const y of [8, 9, 10]) { m[y][0] = 'D'; m[y][W - 1] = 'D'; }
  return m.map(r => r.join(''));
})();
export const SENTIER_PANNEAU = [{ x: 10, y: 5 }];   // 07/12 (soir, l'utilisateur : caché par l'arbre) : plus haut, au-dessus de l'embranchement   // 05/12 : un seul panneau
// 07/12 (soir, l'utilisateur) : moins de tombes (20 au lieu de 32), en pierre ou en bois, chacune avec son épitaphe (fantome.js)
// 20/12 : le caveau du cimetière, fermé pour l'instant (peut-être un donjon plus tard 💡) ; sa porte en bas au milieu
export const CAVEAU = { x: 30, y: 2, w: 5, h: 4 };
// 20/12 : statues d'ange (obstacles) et buttes de terre fraîche (on marche dessus), d'après la planche du cimetière 💡 places
export const CIM_ANGES = [{ x: 19, y: 19 }, { x: 33, y: 13 }];
export const CIM_BUTTES = [{ x: 9, y: 19 }, { x: 27, y: 20 }, { x: 15, y: 21 }];
export const TOMBES = [3, 5, 13, 15].flatMap((y, r) => Array.from({ length: 5 }, (_, i) => ({ x: 4 + i * 5 + (r % 2) * 2, y, k: (i + r) % 3 === 1 ? 'bois' : 'pierre' })));   // 04/12 : tombes (obstacles et dessin : fantome.js)
export const GHOST_CIM = { x: 20, y: 9 };      // où erre le fantôme, au milieu du cimetière
// ---------- Farmwest, lot 2 : nouvelles zones (d'après docs/carte-region-farmwest.jpg) ----------
// s terre ocre, g herbe, . chemin, D sortie, T arbre, F fontaine, P panneau, f clôture, H maison du ranch, B grange du ranch,
// E entrepôt du port, = planches (quai, ponton), w eau
const grid = (W, H, ch) => Array.from({ length: H }, () => Array.from({ length: W }, () => ch));
const border = (m, exits) => { const H = m.length, W = m[0].length; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x === 0 || y === 0 || x === W - 1 || y === H - 1) m[y][x] = 'T'; for (const [x, y] of exits) m[y][x] = 'D';
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (m[y][x] === 'T' && exits.some(([a, b]) => Math.abs(a - x) <= 3 && Math.abs(b - y) <= 3)) m[y][x] = [m[y][x - 1], m[y][x + 1], m[y - 1][x], m[y + 1][x]].find(c => 'sg'.includes(c)) || 's'; };   // 21/11 : aucun arbre à moins de 3 cases d'une sortie (son feuillage cacherait la route)
// Gare (24 × 14) : voie ferrée à l'ouest (r), quai en planches (=), bâtiment de la gare (G), route vers le centre-ville à l'est
LAYOUTS.gare = (() => {
  const W = 24, H = 14, m = grid(W, H, 's');
  for (let y = 0; y < H; y++) { m[y][1] = 'r'; m[y][2] = 'r'; for (let x = 3; x <= 5; x++) m[y][x] = '='; }
  for (let y = 1; y <= 4; y++) for (let x = 7; x <= 12; x++) m[y][x] = 'G';
  for (let x = 6; x < W; x++) { m[8][x] = '.'; m[9][x] = '.'; } for (let y = 5; y <= 7; y++) { m[y][9] = '.'; m[y][10] = '.'; }
  for (const [x, y] of [[16, 3], [19, 5], [15, 12], [20, 12], [8, 12]]) m[y][x] = 'T';
  for (let x = 6; x < W; x++) { m[0][x] = 'T'; m[H - 1][x] = 'T'; } for (let y = 0; y < H; y++) m[y][W - 1] = y === 8 || y === 9 ? 'D' : 'T';
  return m.map(r => r.join(''));
})();
// Rond-point (26 × 18) : chemins en croix, anneau autour de la fontaine (lot 8 : plus de panneaux indicateurs)
// 27/11 (soir, demande de l'utilisateur) : l'intro commence dans le train qui traverse la campagne, vu du dessus.
// Paysage qui se répète tous les VOY_P cases (on peut boucler sans couture) : prés, bosquets, champs, une rivière et son pont.
export const VOY_P = 60, VOY_W = VOY_P * 4, VOY_H = 18, VOY_RAIL = 9;
LAYOUTS.voyage = (() => {
  const m = grid(VOY_W, VOY_H, 'g'); let seed = 777; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const pat = Array.from({ length: VOY_H }, () => Array(VOY_P).fill('g'));
  for (let k = 0; k < 26; k++) { const x = rnd() * VOY_P | 0, y = rnd() * VOY_H | 0; if (Math.abs(y - VOY_RAIL) < 3) continue; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [-1, 0]]) { const X = (x + a + VOY_P) % VOY_P, Y = y + b; if (Y >= 0 && Y < VOY_H && Math.abs(Y - VOY_RAIL) >= 3 && rnd() < .8) pat[Y][X] = 'T'; } }   // bosquets
  for (let y = 0; y < 5; y++) for (let x = 34; x < 46; x++) if (pat[y][x] === 'g') pat[y][x] = 's';   // un champ labouré (terre)
  for (let y = 13; y < VOY_H; y++) for (let x = 6; x < 15; x++) if (pat[y][x] === 'g') pat[y][x] = 's';
  for (let y = 0; y < VOY_H; y++) { const x = 22 + Math.round(Math.sin(y / 3) * 1.5); for (const d of [0, 1, 2]) pat[y][x + d] = Math.abs(y - VOY_RAIL) <= 1 ? '=' : 'w'; }   // la rivière et le pont
  for (let y = 0; y < VOY_H; y++) for (let x = 0; x < VOY_W; x++) m[y][x] = pat[y][x % VOY_P];
  return m.map(r => r.join(''));
})();
LAYOUTS.gare = (() => { const m = LAYOUTS.gare.map(r => r.split('')), H = m.length; for (let y = 10; y < H - 1; y++) { m[y][10] = '.'; m[y][11] = '.'; } m[H - 1][10] = 'D'; m[H - 1][11] = 'D'; return m.map(r => r.join('')); })();
// 19/11 : l'étal de vente (façon Hay Day), à côté de la fontaine du centre-ville.

// 19/11 : la carrière, au nord des fermes. Bordée de gros cailloux cassables (o). Trois bouches de tunnel (%) dans la paroi
// nord : chaque jour, une seule est ouverte (au hasard du jour) et mène à la carrière profonde, d'une tout autre architecture.
// 20/11 (lot 29, demande de l'utilisateur) : la carrière devient un grand dédale. Allées très larges (3 cases), tantôt droites,
// tantôt en zigzag ; quelques zones plus riches en cailloux et en filons ; au centre, une grande place avec l'énorme rocher.
// Dédale tiré une fois pour toutes (graine fixe) : la même carrière pour tous les joueurs. QUARRY_ROUTE = milieu des allées,
// où rien ne repousse (on peut toujours passer).
export const QUARRY_CELL = 5, QUARRY_COLS = 10, QUARRY_ROWS = 8;   // allée 3 cases + paroi 2 cases
export const QUARRY_W = 2 + QUARRY_COLS * QUARRY_CELL, QUARRY_H = 2 + QUARRY_ROWS * QUARRY_CELL;   // 52 × 42
const qx = i => 2 + i * QUARRY_CELL + 1, qy = j => 2 + j * QUARRY_CELL + 1;   // milieu de l'allée de la cellule (i, j)
export const QUARRY_DOOR_S = qx(4), QUARRY_DOOR_W = qy(4);          // milieu de l'entrée sud (ferme) et ouest (ferme du Nord-Ouest)
export const BIG_ROCK = { x: 24, y: 19, w: 4, h: 3 }; // l'énorme rocher, au centre de la place
export const QUARRY_RICH = [[0, 0, 2, 2], [7, 0, 3, 2], [0, 6, 2, 2], [8, 6, 2, 2]].map(([i, j, w, h]) => ({ x0: 2 + i * QUARRY_CELL, y0: 2 + j * QUARRY_CELL, x1: 2 + (i + w) * QUARRY_CELL - 3, y1: 2 + (j + h) * QUARRY_CELL - 3 }));
export const QUARRY_ROUTE = new Set();
// 04/12 (chantier 5, I8, choix de l'utilisateur) : la carrière change à chaque SAISON (graine 20111 = la carrière d'avant,
// au printemps de l'an 1). Dédale « parfait » : toujours un chemin de l'entrée à la place du rocher (vérifié par un test).
export function genCarriere(graine = 20111) {
  QUARRY_ROUTE.clear();
  const W = QUARRY_W, H = QUARRY_H, C = QUARRY_CELL, m = grid(W, H, '^');
  let seed = graine;   const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const open = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m[y][x] = '.'; };
  const cell = (i, j) => open(qx(i) - 1, qy(j) - 1, qx(i) + 1, qy(j) + 1);
  const route = (x0, y0, x1, y1) => { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) QUARRY_ROUTE.add(x + ',' + y); };
  const link = (i, j, k, l) => { open(Math.min(qx(i), qx(k)) - 1, Math.min(qy(j), qy(l)) - 1, Math.max(qx(i), qx(k)) + 1, Math.max(qy(j), qy(l)) + 1); route(qx(i), qy(j), qx(k), qy(l)); };
  const seen = new Set(), stack = [[4, 7]]; seen.add('4,7'); cell(4, 7);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let last = null;
  while (stack.length) {   // dédale « en profondeur » ; on garde souvent la même direction : des lignes droites et des zigzags
    const [i, j] = stack[stack.length - 1];
    const nb = dirs.map(d => [i + d[0], j + d[1], d]).filter(([a, b]) => a >= 0 && b >= 0 && a < QUARRY_COLS && b < QUARRY_ROWS && !seen.has(a + ',' + b));
    if (!nb.length) { stack.pop(); last = null; continue; }
    const same = last && nb.find(n => n[2] === last);
    const [a, b, d] = same && rnd() < .55 ? same : nb[rnd() * nb.length | 0];
    seen.add(a + ',' + b); cell(a, b); link(i, j, a, b); stack.push([a, b]); last = d;
  }
  for (let k = 0; k < 14; k++) {   // quelques raccourcis : le dédale a des boucles
    const i = rnd() * (QUARRY_COLS - 1) | 0, j = rnd() * (QUARRY_ROWS - 1) | 0;
    if (rnd() < .5) link(i, j, i + 1, j); else link(i, j, i, j + 1);
  }
  for (const R of QUARRY_RICH) open(R.x0, R.y0, R.x1, R.y1);   // zones riches : grandes salles
  open(qx(3) - 1, qy(3) - 1, qx(6) + 1, qy(4) + 1);             // la place du centre, autour du rocher
  for (let y = BIG_ROCK.y; y < BIG_ROCK.y + BIG_ROCK.h; y++) for (let x = BIG_ROCK.x; x < BIG_ROCK.x + BIG_ROCK.w; x++) m[y][x] = '@';
  link(4, 7, 4, 4);                                               // l'avenue droite de l'entrée jusqu'à la place
  for (const d of [-1, 0, 1]) { m[H - 1][QUARRY_DOOR_S + d] = 'D'; m[H - 2][QUARRY_DOOR_S + d] = '.'; }
  link(0, 4, 0, 4); route(QUARRY_DOOR_S, qy(7), QUARRY_DOOR_S, H - 1);
  for (let j = 0; j < QUARRY_ROWS; j++) for (let i = 0; i < QUARRY_COLS; i++) {   // un gros caillou au bout des culs-de-sac
    const x = qx(i), y = qy(j); if (m[y][x] !== '.' || (i === 4 && j === 7)) continue;
    const ways = [[x + 2, y], [x - 2, y], [x, y + 2], [x, y - 2]].filter(([a, b]) => m[b] && m[b][a] === '.').length;
    if (ways === 1 && !QUARRY_RICH.some(R => x >= R.x0 && x <= R.x1 && y >= R.y0 && y <= R.y1)) m[y][x] = 'o';
  }
  // 13/12 (l'utilisateur : « plus naturel, chemins sinueux, imparfaits, plus caverneux ») : les parois sont rongées au hasard
  // (largeurs irrégulières, renfoncements), quelques piliers de roche dans les grandes salles ; le milieu des allées (QUARRY_ROUTE) reste libre.
  const sol = (x, y) => m[y] && (m[y][x] === '.' || m[y][x] === 'o');
  { const pousse = [];   // bords d'allée qui avancent par endroits : les allées se resserrent et ondulent (jamais sur le milieu)
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (m[y][x] === '.' && !QUARRY_ROUTE.has(x + ',' + y)) {
      const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => m[y + dy][x + dx] === '^').length;
      if (n && rnd() < .28 + .12 * n) pousse.push([x, y]);
    }
    for (const [x, y] of pousse) m[y][x] = '^';
    const creuse = [];   // et quelques renfoncements dans les parois épaisses
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (m[y][x] === '^' && sol(x, y - 1) + sol(x, y + 1) + sol(x - 1, y) + sol(x + 1, y) === 1) {
      let roc = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) roc += m[y + dy][x + dx] === '^';
      if (roc >= 6 && rnd() < .12) creuse.push([x, y]);
    }
    for (const [x, y] of creuse) m[y][x] = '.';
  }
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
    if (m[y][x] !== '.' || QUARRY_ROUTE.has(x + ',' + y) || rnd() > .035) continue;
    let plein = true; for (let dy = -2; dy <= 2 && plein; dy++) for (let dx = -2; dx <= 2; dx++) if (!sol(x + dx, y + dy)) { plein = false; break; }
    if (plein) m[y][x] = '^';
  }
  const L = chamfer(m.map(r => r.join('')), '^', '.', 911 + graine - 20111);
  // torches accrochées aux parois, le long des allées (une toutes les ~7 cases)
  QUARRY_TORCHES.length = 0;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    if (L[y][x] !== '^' || L[y + 1][x] !== '.' || !QUARRY_ROUTE.has(x + ',' + (y + 1)) && !QUARRY_ROUTE.has(x + ',' + (y + 2))) continue;
    if (QUARRY_TORCHES.some(p => Math.abs(p.x - x) + Math.abs(p.y - y) < 7)) continue;
    QUARRY_TORCHES.push({ x, y });
  }
  return L;
}
export const QUARRY_TORCHES = [];
LAYOUTS.carriere = genCarriere();
// 29/11 (demande de l'utilisateur) : la VRAIE carrière, au nord de la ferme principale (seul chemin : la porte nord de la ferme).
// 29/11 (2e version) : on arrive par un petit chemin (arbres, cailloux, arrêt de la diligence) jusqu'au bord de la fosse ; de là,
// une route ROUNDE (pas d'angles droits) descend en tournant autour de la fosse jusqu'à un grand fond rond plein de cailloux et
// de quelques filons. Au milieu du fond : un trou avec une échelle vers l'ancienne carrière (le premier sous-sol : Simplet).
// Raccourci : 20 marches à creuser (20 coups chacune) en ligne droite du bord de la fosse jusqu'au fond.
// 30/11 : la carrière du haut suit l'image de référence (assets/carriere_haut.jpg) : fosse ovale plus large que haute, paliers,
// rampe en spirale qui descend depuis le sud jusqu'au centre (le point le plus bas). Pas d'escalier pour l'instant ; l'entrée du nord est fermée.
export const HAUT_GEO = { RX: 60, RY: 36, FX: 16, FY: 9, TURN: 0.75 };   // (gardé pour compatibilité : plus utilisé pour le dessin)
const HAUT_ROWS = CARRIERE_HAUT_ROWS, HAUT_ROUTE_SET = new Set();
HAUT_ROWS.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '.') HAUT_ROUTE_SET.add(x + ',' + y); });   // les cases praticables (sentier, rampe, fond)
export const HAUT_W = HAUT_ROWS[0].length, HAUT_H = HAUT_ROWS.length;   // 75 × 56 tuiles : 1200 × 896 px, sans étirement
export const HAUT_DOOR_X = 37, HAUT_CX = 37, HAUT_CY = 25, HAUT_YA = 40;   // la porte du sud est au milieu du bas
export const HAUT_FLOOR = { x0: 28, y0: 19, x1: 45, y1: 31 };         // le fond de la fosse (zone riche en cailloux)
export const HAUT_HOLE = { x: 36, y: 17, w: 3, h: 1 };               // la grotte au fond de la fosse (centre) : la porte vers la zone d'après (carrière du bas)
export const HAUT_STAIRS = { x0: 36, x1: 38, y0: 18, y1: 55 };   // 01/12 : la colonne des escaliers (de la grotte à l'entrée du sud) reste toujours libre de cailloux
export const HAUT_STOP = { x: 39, y: 45 };                           // l'arrêt de la diligence, sur le chemin du sud
export const HAUT_SPAWN = { x: 37.5, y: 19.3 };                      // où l'on arrive depuis la carrière du bas : juste devant la grotte
export const HAUT_STAIR_X = [], HAUT_STAIR_Y = [];                   // plus d'escalier (reviendra plus tard)
export const HAUT_ROUTE = HAUT_ROUTE_SET;
LAYOUTS.carriere_haut = HAUT_ROWS;
// 21/11 (lot 30b) : le dédale profond, premier sous-sol, sous le trou de l'énorme rocher. Plus grand que la carrière
// (62 × 52), mêmes allées larges ; au centre, l'échelle pour remonter. Arbres (dont le chêne), cailloux, filons un peu
// moins rares, fleurs et marmottes à grandes griffes.
export const DEDALE_COLS = 12, DEDALE_ROWS = 10, DEDALE_W = 2 + DEDALE_COLS * 5, DEDALE_H = 2 + DEDALE_ROWS * 5;
const dx_ = i => 2 + i * 5 + 1, dy_ = j => 2 + j * 5 + 1;
export const DEDALE_LADDER = { x: dx_(5) + 3, y: dy_(4) + 3 };
export const DEDALE_ROUTE = new Set();
export const DEDALE_RICH = [[0, 0, 2, 2], [9, 0, 3, 2], [0, 7, 3, 3], [9, 7, 3, 3], [5, 0, 2, 1]].map(([i, j, w, h]) => ({ x0: 2 + i * 5, y0: 2 + j * 5, x1: 2 + (i + w) * 5 - 3, y1: 2 + (j + h) * 5 - 3 }));
// 04/12 (I8) : le dédale profond change chaque SEMAINE (graine 30217 = celui d'avant). Toujours relié à l'échelle (dédale parfait).
export function genDedale(graine = 30217) {
  DEDALE_ROUTE.clear();
  const W = DEDALE_W, H = DEDALE_H, m = grid(W, H, '^');
  let seed = graine; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const open = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m[y][x] = '.'; };
  const route = (x0, y0, x1, y1) => { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) DEDALE_ROUTE.add(x + ',' + y); };
  const link = (i, j, k, l) => { open(Math.min(dx_(i), dx_(k)) - 1, Math.min(dy_(j), dy_(l)) - 1, Math.max(dx_(i), dx_(k)) + 1, Math.max(dy_(j), dy_(l)) + 1); route(dx_(i), dy_(j), dx_(k), dy_(l)); };
  const seen = new Set(['5,4']), stack = [[5, 4]]; let last = null;
  open(dx_(5) - 1, dy_(4) - 1, dx_(5) + 1, dy_(4) + 1);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (stack.length) {
    const [i, j] = stack[stack.length - 1];
    const nb = dirs.map(d => [i + d[0], j + d[1], d]).filter(([a, b]) => a >= 0 && b >= 0 && a < DEDALE_COLS && b < DEDALE_ROWS && !seen.has(a + ',' + b));
    if (!nb.length) { stack.pop(); last = null; continue; }
    const same = last && nb.find(n => n[2] === last);
    const [a, b, d] = same && rnd() < .3 ? same : nb[rnd() * nb.length | 0];
    seen.add(a + ',' + b); link(i, j, a, b); stack.push([a, b]); last = d;
  }
  for (let k = 0; k < 20; k++) { const i = rnd() * (DEDALE_COLS - 1) | 0, j = rnd() * (DEDALE_ROWS - 1) | 0; if (rnd() < .5) link(i, j, i + 1, j); else link(i, j, i, j + 1); }
  for (const R of DEDALE_RICH) open(R.x0, R.y0, R.x1, R.y1);
  open(dx_(5) - 1, dy_(4) - 1, dx_(6) + 1, dy_(5) + 1);   // la salle de l'échelle, au centre
  m[DEDALE_LADDER.y][DEDALE_LADDER.x] = 'D';
  return chamfer(m.map(r => r.join('')), '^', '.', 913 + graine - 30217);
}
LAYOUTS.dedale = genDedale();
LAYOUTS.rondpoint = (() => {   // 05/12 : fontaine réduite à 2 × 2 cases (voir plus bas)
  const W = 26, H = 18, m = grid(W, H, 's');
  for (let y = 0; y < H; y++) { m[y][12] = '.'; m[y][13] = '.'; } for (let x = 0; x < W; x++) { m[8][x] = '.'; m[9][x] = '.'; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x - 12.5, y - 8.5); if (d < 4.6 && d > 2.2) m[y][x] = '.'; if (d <= 2.2) m[y][x] = 'F'; }
  for (const [x, y] of [[3, 3], [6, 2], [20, 3], [22, 13], [4, 14], [18, 15], [8, 13], [21, 6]]) m[y][x] = 'T';
  for (let y = 0; y < H; y++) { m[y][3] = m[y][4] = (y === 8 || y === 9) ? '=' : 'w'; }   // la rivière et son pont en bois (vers le centre-ville)
  border(m, [[12, 0], [13, 0], [12, H - 1], [13, H - 1], [0, 8], [0, 9], [W - 1, 8], [W - 1, 9]]);
  return m.map(r => r.join(''));
})();
// Ranch du Maire (32 × 22) : maison et grange en haut, grand enclos à chevaux, sortie à l'est vers le port
// 24/11 (demande de l'utilisateur) : ranch agrandi (32 × 22 → 44 × 28) pour la fête : une grande pelouse de sable au nord
// (scène, buffet, habitants bien répartis, de la place pour d'autres habitants plus tard), l'enclos des chevaux au sud.
LAYOUTS.ranch = (() => {
  const W = 44, H = 28, m = grid(W, H, 's');
  for (let y = 0; y <= 13; y++) { m[y][15] = '.'; m[y][16] = '.'; }   // allée d'entrée (nord)
  for (let x = 15; x < W; x++) { m[12][x] = '.'; m[13][x] = '.'; } for (let y = 12; y <= 22; y++) { m[y][41] = '.'; m[y][42] = '.'; } m[21][43] = '.'; m[22][43] = '.';
  for (let y = 1; y <= 5; y++) for (let x = 2; x <= 11; x++) m[y][x] = 'H';   // 04/12 (l'utilisateur) : la grande maison du Maire (le spa à l'étage) ; la mairie est au centre-ville
  for (let y = 2; y <= 6; y++) for (let x = 36; x <= 41; x++) m[y][x] = 'B';
  for (let x = 5; x <= 33; x++) { m[15][x] = 'f'; m[25][x] = 'f'; } for (let y = 15; y <= 25; y++) { m[y][5] = 'f'; m[y][33] = 'f'; }
  m[15][15] = '.'; m[15][16] = '.';   // portail de l'enclos
  for (let y = 16; y <= 24; y++) for (let x = 6; x <= 32; x++) if (m[y][x] === 's') m[y][x] = 'g';
  for (const [x, y] of [[2, 8], [2, 13], [2, 20], [38, 9], [38, 18], [36, 24], [11, 26], [24, 26]]) m[y][x] = 'T';
  for (let y = 26; y < H; y++) { m[y][15] = '.'; m[y][16] = '.'; }   // chemin vers le sud
  border(m, [[15, 0], [16, 0], [W - 1, 21], [W - 1, 22], [15, H - 1], [16, H - 1]]);
  return m.map(r => r.join(''));
})();
// 26/11 (bug du multijoueur) : la ferme d'un autre joueur a la MÊME forme et la même taille (48 × 36) que celle qu'il voit
// chez lui : maison, grange, étang, champ, enclos, chemins et sorties aux mêmes places. Avant, le visiteur voyait une petite
// ferme de 30 × 22 : les deux joueurs n'étaient pas aux mêmes coordonnées et ne se voyaient plus.
// (Copie des formes de world/map.js, qu'on ne peut pas importer ici sans boucle d'imports.)
// 27/11 (lot 7) : même forme que world/map.js, à la taille de la ferme agrandie (72 × 54)
const VW1 = CFG.W - 1, VH1 = CFG.H - 1, VMID = Math.floor(CFG.H / 2);
export const VISIT_FARM = { W: CFG.W, H: CFG.H, exits: { N: [[15, 0], [16, 0], [17, 0]], S: [[15, VH1], [16, VH1], [17, VH1]], E: [[VW1, VMID - 1], [VW1, VMID], [VW1, VMID + 1]], W: [[0, VMID - 1], [0, VMID], [0, VMID + 1]] } };
const vfPath1 = (x, y) => (y === 5 && x >= 2 && x <= 42) || (y === 33 && x >= 5 && x <= 15) || (x === 42 && y === 4) || (x === 16 && y >= 0 && y <= VH1)
  || (y >= VH1 - 2 && x >= 15 && x <= 17) || (y === VMID && x >= 1 && x <= VW1 - 1) || (x >= VW1 - 2 && y >= VMID - 1 && y <= VMID + 1) || (x <= 2 && y >= VMID - 1 && y <= VMID + 1);
const vfPath = (x, y) => vfPath1(x, y) || vfPath1(x - 1, y) || vfPath1(x + 1, y) || vfPath1(x, y - 1) || vfPath1(x, y + 1);
const vfIn = (x, y, x0, y0, x1, y1) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
for (let lot = 0; lot < 4; lot++) {
  const { W, H } = VISIT_FARM, m = grid(W, H, 'g'), L = FARM_LINKS[lot];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (((x - 11.5) ** 2) / 20.25 + ((y - 37) ** 2) / 9 < 1) m[y][x] = 'w';   // étang
    else if (vfPath(x, y)) m[y][x] = '.';
    if (vfIn(x, y, 2, 1, 6, 4)) m[y][x] = lot === 0 ? 'H' : 'K';      // maison (tas de planches ailleurs que sur la ferme principale)
    if (vfIn(x, y, 10, 1, 13, 4)) m[y][x] = lot === 0 ? 'B' : 'K';    // grange
  }
  const ex = []; for (const d of ['N', 'S', 'E', 'W']) if (L[d] != null) ex.push(...VISIT_FARM.exits[d]);
  border(m, ex);
  LAYOUTS['farm:' + lot] = m.map(r => r.join(''));
}
export const PLACE_BOARD = { x: 16, y: 4, w: 4, h: 2 }, STAND_POS = { x: 21, y: 5, w: 2 };   // 03/12 : calendrier et étal à droite du chemin du nord (plus au milieu)
export const PLACE_AVIS = { x: 5, y: 5, w: 4, h: 1 };   // 03/12 : à gauche du chemin du nord   // 01/12 : le panneau d'affichage (demandes), à gauche du panneau du calendrier, sur la place au sud de la ferme (tuile « % »)
export const DUMP_POS = { x: 22, y: 13, w: 2 };   // 20/11 : coin d'herbe vide au sud-est de la place, à deux pas de la ferme
LAYOUTS.place = (() => {
  const W = 26, H = 18, m = grid(W, H, 'g');
  for (let y = 0; y < H; y++) { m[y][12] = '.'; m[y][13] = '.'; } for (let x = 0; x < 14; x++) { m[8][x] = '.'; m[9][x] = '.'; }
  for (let y = 6; y <= 11; y++) for (let x = 8; x <= 17; x++) m[y][x] = '.';   // petite place en terre battue
  for (let x = 3; x <= 22; x++) m[6][x] = '.';   // 03/12 : allée devant le panneau, le calendrier et l'étal
  for (let y = PLACE_BOARD.y; y < PLACE_BOARD.y + PLACE_BOARD.h; y++) for (let x = PLACE_BOARD.x; x < PLACE_BOARD.x + PLACE_BOARD.w; x++) m[y][x] = '!';   // grand panneau (calendrier)
  for (let x = PLACE_AVIS.x; x < PLACE_AVIS.x + PLACE_AVIS.w; x++) m[PLACE_AVIS.y][x] = '%';   // 01/12 : panneau d'affichage des demandes
  m[STAND_POS.y][STAND_POS.x] = '$'; m[STAND_POS.y][STAND_POS.x + 1] = '$';   // l'étal
  // 25/11 : plus de décharge (tout se vend à l'étal) ; DUMP_POS reste pour les anciens appels
  for (const [x, y] of [[3, 3], [21, 3], [4, 13], [8, 15]]) m[y][x] = 'T';   // 06/12 : plus d'arbre sur l'allée de la grotte
  border(m, [[12, 0], [13, 0], [0, 8], [0, 9], [12, H - 1], [13, H - 1]]);
  return m.map(r => r.join(''));
})();
// Zone portuaire (36 × 20) : entrepôts, quai en planches, pontons dans la mer
LAYOUTS.port = (() => {
  const W = 36, H = 20, m = grid(W, H, 's');
  for (const [x0, x1] of [[3, 8], [12, 17], [26, 31]]) for (let y = 2; y <= 5; y++) for (let x = x0; x <= x1; x++) m[y][x] = 'E';
  for (let x = 0; x < W; x++) { m[6][x] = '.'; m[7][x] = '.'; }
  for (let y = 9; y <= 11; y++) for (let x = 0; x < W; x++) m[y][x] = '=';
  for (let y = 12; y < H; y++) for (let x = 0; x < W; x++) m[y][x] = 'w';
  for (const [x0, len] of [[8, 5], [18, 6], [27, 5]]) for (let y = 12; y < 12 + len; y++) { m[y][x0] = '='; m[y][x0 + 1] = '='; }
  for (let y = 0; y < 9; y++) { m[y][0] = 'T'; m[y][W - 1] = 'T'; } for (let x = 0; x < W; x++) m[0][x] = 'T';
  for (let y = 9; y < 12; y++) { m[y][0] = 'T'; m[y][W - 1] = 'T'; }
  m[6][0] = 'D'; m[7][0] = 'D';
  m[10][0] = 'D'; m[11][0] = 'D';   // lot 2e : le quai rejoint la plage (à l'ouest)
  for (let y = 0; y < 6; y++) { m[y][23] = '.'; m[y][24] = '.'; } m[0][23] = 'D'; m[0][24] = 'D';   // lot 2e : la route de l'est monte vers la montagne
  return m.map(r => r.join(''));
})();

export const SOLID_TILES = '!#WDBKTPCHNYXMQUJAOVZFLfprEmncwGRIxyzqjuhe^k$&@vlb%~ ';   // 19/12 : ' ' le vide hors des pièces   // ~ : pont coupé (04/12)   // b : hutte de la carrière (lot 3e)   // @ énorme rocher (lot 29)   // & décharge (20/11)   // $ étal de vente (19/11)   // k boîte aux lettres (lot 8)   // ^ falaise (7b)   // e escalier (maison d'Ed)   // h haie de bordure   // + attractions du parc (R I x y z q j u)   // w eau (mer, lac), G grotte   // m n lits de la clinique, c bureau  // A = fauteuil (Franck) / marchand d'animaux (village)
// Tuiles qui ouvrent une interface.
export const UI_TILES = { $: 'stand', M: 'market', Q: 'board', J: 'carpenter', A: 'animals', O: 'bakery', V: 'butcher', Z: 'fishmonger' };

export const SCENES = {
  farm: { W: CFG.W, H: CFG.H, doors: [
    { x: 21, y: 8, to: 'house', spawn: { x: 5.5, y: 7.4 } },   // 07/12 : cabane à droite   // 05/12 : cabane plus au sud   // 27/11 (lot 7) : les portes des bâtiments placés par le joueur sont gérées dans actions.js (farmBuildingDoor)
    { x: 32, y: 8, to: 'grange', spawn: { x: 5.5, y: 5.2 } },   // 07/12 (soir) : grange à l'est de la cabane (GRANGE.door)
    { x: 16, y: 0, to: 'edge:N' }, { x: 15, y: 0, to: 'edge:N' }, { x: 17, y: 0, to: 'edge:N' },   // 19/11 : au nord (carrière pour la ferme principale)
    ...[15, 16, 17].map(x => ({ x, y: CFG.H - 1, to: 'edge:S' })),   // 27/11 (lot 7) : bords selon la taille de la ferme   // Farmwest : au sud des fermes, le rond-point
    ...[-1, 0, 1].map(k => ({ x: 0, y: Math.floor(CFG.H / 2) + k, to: 'edge:W' })),   // 19/11 : sorties selon l'emplacement de la ferme (FARM_LINKS)
    ...[-1, 0, 1].map(k => ({ x: CFG.W - 1, y: Math.floor(CFG.H / 2) + k, to: 'edge:E' }))   // Farmwest : à l'est des fermes, la forêt
  ] },
  // Farmwest (lot 3) : la gare, à l'ouest du centre-ville
  golgolas: { W: 30, H: 20, outdoor: true, doors: [{ x: 14, y: 0, to: 'gare', spawn: { x: 11, y: 11.8 } }, { x: 15, y: 0, to: 'gare', spawn: { x: 11, y: 11.8 } }] },   // lot 13
  gare: { W: 24, H: 14, outdoor: true, doors: [{ x: 10, y: 13, to: 'golgolas', spawn: { x: 15, y: 1.8 } }, { x: 11, y: 13, to: 'golgolas', spawn: { x: 15, y: 1.8 } }, { x: 23, y: 8, to: 'town', spawn: { x: 1.6, y: 10.6 } }, { x: 23, y: 9, to: 'town', spawn: { x: 1.6, y: 10.6 } }] },
  // Farmwest (lot 2) : rond-point (carrefour), ranch du Maire, zone portuaire
  rondpoint: { W: 26, H: 18, outdoor: true, doors: [
    { x: 12, y: 0, to: 'place', spawn: { x: 13, y: 16.2 } }, { x: 13, y: 0, to: 'place', spawn: { x: 13, y: 16.2 } },   // 19/11 : au nord, la place du panneau
    { x: 0, y: 8, to: 'town', spawn: { x: 32.2, y: 10.6 } }, { x: 0, y: 9, to: 'town', spawn: { x: 32.2, y: 10.6 } },
    { x: 25, y: 8, to: 'ranch', spawn: { x: 15.5, y: 1.8 } }, { x: 25, y: 9, to: 'ranch', spawn: { x: 15.5, y: 1.8 } },   // 19/11 : à l'est, le ranch
    { x: 12, y: 17, to: 'quartier', spawn: { x: 22.5, y: 1.8 } }, { x: 13, y: 17, to: 'quartier', spawn: { x: 22.5, y: 1.8 } }] },   // 19/11 : au sud, la zone résidentielle
  ranch: { W: 44, H: 28, outdoor: true, doors: [   // 24/11 : agrandi
    { x: 15, y: 0, to: 'rondpoint', spawn: { x: 23.4, y: 8.5 } }, { x: 16, y: 0, to: 'rondpoint', spawn: { x: 23.4, y: 8.5 } },
    { x: 43, y: 21, to: 'port', spawn: { x: 1.6, y: 7 } }, { x: 43, y: 22, to: 'port', spawn: { x: 1.6, y: 7 } },
    { x: 15, y: 27, to: 'parc', spawn: { x: 11.5, y: 1.8 } }, { x: 16, y: 27, to: 'parc', spawn: { x: 11.5, y: 1.8 } },   // (fermée plus bas : la fête foraine est à l'est du ranch)
    { x: 6, y: 5, to: 'ranch_maison', spawn: { x: 11.5, y: 12.4 } }, { x: 7, y: 5, to: 'ranch_maison', spawn: { x: 11.5, y: 12.4 } }] },
  ecole: { W: 20, H: 12, doors: [9, 10].map(x => ({ x, y: 11, to: 'town', spawn: { x: 31.5, y: 45.8 } })) },   // 06/12 (niveau 9)
  lilly: { W: 9, H: 7, doors: [{ x: 4, y: 6, to: 'quartier', spawn: { x: 15.5, y: 6.8 } }] },
  buisson: { W: 7, H: 6, doors: [{ x: 3, y: 5, to: 'clairiere', spawn: { x: 15.5, y: 7.8 } }] },
  lony: { W: 9, H: 7, doors: [{ x: 4, y: 6, to: 'quartier', spawn: { x: 4.5, y: 15.8 } }] },
  remy: { W: 9, H: 7, doors: [{ x: 4, y: 6, to: 'quartier', spawn: { x: 20.5, y: 25.8 } }] },
  resto: { W: 20, H: 12, doors: [9, 10].map(x => ({ x, y: 11, to: 'town', spawn: { x: TOWN_B.Y.x + 2.5, y: TOWN_B.Y.y + TOWN_B.Y.h + .8 } })) },
  rouky: { W: 9, H: 7, doors: [{ x: 4, y: 6, to: 'plage', spawn: { x: 12.5, y: 5.6 } }] },   // lot 12
  ranch_maison: { W: 24, H: 14, doors: [{ x: 11, y: 13, to: 'ranch', spawn: { x: 7, y: 6.8 } }, { x: 21, y: 2, to: 'ranch_etage', spawn: { x: 19.5, y: 8.4 } }, { x: 22, y: 2, to: 'ranch_etage', spawn: { x: 19.5, y: 8.4 } }] },   // 27/11 (lot 12)
  ranch_etage: { W: 24, H: 10, doors: [{ x: 19, y: 7, to: 'ranch_maison', spawn: { x: 21.5, y: 3.4 } }, { x: 20, y: 7, to: 'ranch_maison', spawn: { x: 21.5, y: 3.4 } }] },
  manu_cache: { W: 7, H: 6, doors: [{ x: 3, y: 5, to: 'ranch_maison', spawn: { x: 12.5, y: 3.6 } }] },   // 25/11 : on y entre par la bibliothèque
  cave_melodie: { W: 12, H: 8, dark: true, doors: [{ x: 5, y: 7, to: 'house', spawn: { x: 2.25, y: 7.2 } }, { x: 6, y: 7, to: 'house', spawn: { x: 2.25, y: 7.2 } }] },   // 17/12 : la trappe
  port: { W: 36, H: 20, outdoor: true, doors: [{ x: 0, y: 6, to: 'ranch', spawn: { x: 41.4, y: 21.9 } }, { x: 0, y: 7, to: 'ranch', spawn: { x: 41.4, y: 21.9 } },
    { x: 0, y: 10, to: 'plage', spawn: { x: PLAGE_W - 2.6, y: 10 } }, { x: 0, y: 11, to: 'plage', spawn: { x: PLAGE_W - 2.6, y: 10 } },   // lot 2e : le long de la plage
    { x: 23, y: 0, to: 'montagne', spawn: { x: MONT_COL + .5, y: MONT_H - 2.2 } }, { x: 24, y: 0, to: 'montagne', spawn: { x: MONT_COL + .5, y: MONT_H - 2.2 } }] },   // lot 2e : route de l'est
  montagne: { W: MONT_W, H: MONT_H, outdoor: true, cold: true, doors: [{ x: 0, y: 8, to: 'quartier', spawn: { x: 38.2, y: 8.6 } }, { x: 0, y: 9, to: 'quartier', spawn: { x: 38.2, y: 8.6 } },
    { x: 28, y: 23, to: 'port', spawn: { x: 24, y: 1.8 } }, { x: 29, y: 23, to: 'port', spawn: { x: 24, y: 1.8 } }] },   // lot 2e : la route de l'est descend au port
  plage: { W: PLAGE_W, H: PLAGE_H, outdoor: true, doors: [{ x: 19, y: 0, to: 'town', spawn: { x: 20.5, y: 29.8 } }, { x: 20, y: 0, to: 'town', spawn: { x: 20.5, y: 29.8 } },
    { x: PLAGE_W - 1, y: 9, to: 'port', spawn: { x: 1.6, y: 10.6 } }, { x: PLAGE_W - 1, y: 10, to: 'port', spawn: { x: 1.6, y: 10.6 } },   // lot 2e : vers le port
    { x: 12, y: 4, to: 'rouky', spawn: { x: 4.5, y: 5.4 } }] },   // lot 12 : la cabane de Rouky
  town: { W: TOWN_W0, H: TOWN_H0, outdoor: true, doors: [{ x: TOWN_B.Q.x + 2, y: TOWN_B.Q.y + 2, to: 'ecole', spawn: { x: 10, y: 10.2 } }, { x: TOWN_AVENUE[0], y: TOWN_H0 - 1, to: 'plage', spawn: { x: 19.5, y: 1.8 } }, { x: TOWN_AVENUE[0] + 1, y: TOWN_H0 - 1, to: 'plage', spawn: { x: 20.5, y: 1.8 } }, { x: TOWN_W0 - 1, y: TOWN_STREET[0], to: 'rondpoint', spawn: { x: 1.6, y: 9 } }, { x: 0, y: TOWN_STREET[0], to: 'gare', spawn: { x: 21.4, y: 9 } }, { x: TOWN_B.Y.x + 2, y: TOWN_B.Y.y + 2, to: 'resto', spawn: { x: 10, y: 10.2 } }, { x: TOWN_B.R.x + 2, y: TOWN_B.R.y + 2, to: 'bar', spawn: { x: 7.5, y: 9.3 } }] },   // 25/11 : ville agrandie
  house: { W: 12, H: 9, doors: [{ x: 5, y: 8, to: 'farm', spawn: { x: 21.5, y: 9.6 } }] },
  maison: { W: 16, H: 11, doors: [{ x: 7, y: 10, to: 'farm', spawn: { x: 21.5, y: 9.6 } }] },   // la cabane agrandie (même porte sur la ferme)
  coop: { W: 10, H: 7, doors: [{ x: 4, y: 6, to: 'farm', spawn: { x: 24.5, y: 10.9 } }] },
  // Forêt : à l'est du centre-ville ; au-delà (est), la zone de la Caverne sombre (fermée pour l'instant).
  parc: { W: 34, H: 24, outdoor: true, doors: [{ x: 11, y: 0, to: 'ranch', spawn: { x: 16, y: 25.8 } }] },
  foret: { W: 30, H: 18, outdoor: true, doors: [{ x: 0, y: 9, to: 'clairiere', spawn: { x: 27.5, y: 9.6 } }, { x: 29, y: 9, to: 'wild', spawn: { x: 1.8, y: 18.1 } }] },   // 04/12 : à l'ouest, la grande clairière (avant : la ferme)
  wild: { W: CAVE.W, H: CAVE.H, dark: true, cave: true, doors: [CAVE.MID - 1, CAVE.MID].flatMap(y => [{ x: 0, y, to: 'wild:prev', spawn: { x: 1.8, y: CAVE.MID + .1 } }, { x: CAVE.W - 1, y, to: 'wild:next', spawn: { x: CAVE.W - 1.8, y: CAVE.MID + .1 } }]).concat([0, 1].map(k => ({ x: CAVE.W / 2 - 1 + k, y: 0, to: 'wild:cote', spawn: { x: CAVE.W / 2, y: 2.2 } }))) },   // 27/11 (lot 10) : salles tirées au hasard
  grange: { W: 22, H: 11, dark: true, doors: [{ x: 5, y: 6, to: 'farm', spawn: { x: 32.5, y: 9.6 } }] },   // 07/12 (soir) : devant la grange, à l'est de la cabane
  franck: { W: 9, H: 7, doors: [{ x: 4, y: 6, to: 'quartier', spawn: { x: 10.5, y: 15.8 } }] },
  clinique: { W: 20, H: 12, doors: [9, 10].map(x => ({ x, y: 11, to: 'quartier', spawn: { x: 28.5, y: 6.8 } })) },
  hailey: { W: 9, H: 7, doors: [{ x: 4, y: 6, to: 'quartier', spawn: { x: 26.5, y: 15.8 } }] },
  dedale: { W: DEDALE_W, H: DEDALE_H, underground: true, doors: [{ x: DEDALE_LADDER.x, y: DEDALE_LADDER.y, to: 'carriere', spawn: { x: BIG_ROCK.x + 2, y: BIG_ROCK.y + BIG_ROCK.h + .9 } }] },   // lot 30b : l'échelle remonte près du trou
  clairiere: { W: 30, H: 19, outdoor: true, doors: [{ x: 15, y: 6, to: 'buisson', spawn: { x: 3.5, y: 4.4 } }, ...[8, 9, 10].map(y => ({ x: 0, y, to: 'lot', lot: 0, dir: 'W' })), ...[8, 9, 10].map(y => ({ x: 29, y, to: 'foret', spawn: { x: 1.6, y: 9.6 } }))] },   // 04/12 : la grande clairière
  sentier: { W: 24, H: 18, outdoor: true, doors: [...[11, 12, 13].map(x => ({ x, y: 17, to: 'lot', lot: 0, dir: 'S' })), ...[11, 12, 13].map(x => ({ x, y: 0, to: 'carriere_haut', spawn: { x: HAUT_DOOR_X + .5, y: HAUT_H - 2.6 } })), ...[7, 8, 9].map(y => ({ x: 23, y, to: 'cimetiere', spawn: { x: 1.6, y: 9.6 } }))] },   // 04/12
  cimetiere: { W: 40, H: 25, outdoor: true, doors: [8, 9, 10].map(y => ({ x: 0, y, to: 'sentier', spawn: { x: 22, y: 8.6 } })) },   // 04/12 : le cimetière (quête du fantôme)
  carriere_haut: { W: HAUT_W, H: HAUT_H, outdoor: true, doors: [...[-1, 0, 1].map(d => ({ x: HAUT_DOOR_X + d, y: HAUT_H - 1, to: 'sentier', spawn: { x: 12.5, y: 1.8 } })),   // 04/12 : le sentier du nord (carrière ↑, cimetière →) entre la ferme et la carrière
    ...Array.from({ length: HAUT_HOLE.w * HAUT_HOLE.h }, (_, i) => ({ x: HAUT_HOLE.x + i % HAUT_HOLE.w, y: HAUT_HOLE.y + (i / HAUT_HOLE.w | 0), to: 'carriere', spawn: { x: QUARRY_DOOR_S + .5, y: QUARRY_H - 2.6 } }))] },   // 29/11 : la carrière du haut
  carriere: { W: QUARRY_W, H: QUARRY_H, outdoor: true, doors: [-1, 0, 1].map(d => ({ x: QUARRY_DOOR_S + d, y: QUARRY_H - 1, to: 'carriere_haut', spawn: { x: HAUT_SPAWN.x, y: HAUT_SPAWN.y } })) },   // 29/11 : premier sous-sol : l'escalier remonte au fond de la carrière du haut
  ...Object.fromEntries([0, 1, 2, 3].map(lot => { const D = [];   // 26/11 : mêmes sorties que la ferme vue par son propriétaire
    for (const d of ['N', 'S', 'E', 'W']) for (const [x, y] of VISIT_FARM.exits[d]) D.push({ x, y, to: 'edge:' + d });
    return ['farm:' + lot, { W: VISIT_FARM.W, H: VISIT_FARM.H, outdoor: true, doors: D }]; })),
  // 19/11 : la place du panneau (calendrier, météo) et de l'étal, entre la ferme principale (nord), la ferme du Sud-Ouest (ouest)
  // et le rond-point de la fontaine (sud)
  place: { W: 26, H: 18, outdoor: true, doors: [{ x: 12, y: 0, to: 'lot', lot: 0, dir: 'N' }, { x: 13, y: 0, to: 'lot', lot: 0, dir: 'N' },
    { x: 0, y: 8, to: 'lot', lot: 1, dir: 'W' }, { x: 0, y: 9, to: 'lot', lot: 1, dir: 'W' },
    { x: 12, y: 17, to: 'rondpoint', spawn: { x: 13, y: 1.8 } }, { x: 13, y: 17, to: 'rondpoint', spawn: { x: 13, y: 1.8 } }] },
  bar: { W: 44, H: 26, doors: [21, 22].map(x => ({ x, y: 25, to: 'town', spawn: { x: TOWN_B.R.x + 2.5, y: TOWN_B.R.y + TOWN_B.R.h + .8 } })) },
  ed: { W: 9, H: 7, doors: [{ x: 4, y: 6, to: 'quartier', spawn: { x: 34.5, y: 15.8 } }, { x: 7, y: 2, to: 'ed_etage', spawn: { x: 6.5, y: 2.8 } }] },
  ed_etage: { W: 9, H: 7, doors: [{ x: 7, y: 2, to: 'ed', spawn: { x: 6.5, y: 3.4 } }] },
  myst: { W: 9, H: 7, doors: [{ x: 4, y: 6, to: 'quartier', spawn: { x: 5.5, y: 27.8 } }] },
  sara: { W: 10, H: 7, doors: [4, 5].map(x => ({ x, y: 6, to: 'quartier', spawn: { x: 30.5, y: 25.8 } })) },
  luna: { W: 9, H: 7, doors: [{ x: 4, y: 6, to: 'quartier', spawn: { x: 8.5, y: 6.8 } }] },
  // Quartier résidentiel, au sud de la ferme : les maisons des habitants.
  quartier: { W: 40, H: 31, outdoor: true, doors: [{ x: 22, y: 0, to: 'rondpoint', spawn: { x: 13, y: 15.8 } }, { x: 8, y: 5, to: 'luna', spawn: { x: 4.5, y: 5.4 } }, { x: 10, y: 14, to: 'franck', spawn: { x: 4.5, y: 5.4 } }, { x: 28, y: 5, to: 'clinique', spawn: { x: 10, y: 10.2 } }, { x: 26, y: 14, to: 'hailey', spawn: { x: 4.5, y: 5.4 } }, { x: 5, y: 26, to: 'myst', spawn: { x: 4.5, y: 5.4 } }, { x: 7, y: 26, to: 'myst', spawn: { x: 4.5, y: 5.4 } }, { x: 34, y: 14, to: 'ed', spawn: { x: 4.5, y: 5.4 } }, { x: 20, y: 24, to: 'remy', spawn: { x: 4.5, y: 5.4 } }, { x: 15, y: 5, to: 'lilly', spawn: { x: 4.5, y: 5.4 } }, { x: 4, y: 14, to: 'lony', spawn: { x: 4.5, y: 5.4 } }, { x: 39, y: 8, to: 'montagne', spawn: { x: 1.6, y: 8.6 } }, { x: 39, y: 9, to: 'montagne', spawn: { x: 1.6, y: 8.6 } }] },
  pigsty: { W: 10, H: 7, doors: [{ x: 4, y: 6, to: 'farm', spawn: { x: 20.5, y: 10.9 } }] },
  barn: { W: 12, H: 8, doors: [{ x: 5, y: 7, to: 'farm', spawn: { x: 28.5, y: 8.9 } }] }
};

// La cabane du joueur : petite au début, agrandie ensuite (scène « maison »).
export const isHome = sc => sc === 'house' || sc === 'maison' || sc === 'maison_etage' || sc === 'maison_cave';   // 27/11 (lot 8) : étage et cave
export const tileAt = (scene, x, y) => (LAYOUTS[scene] && LAYOUTS[scene][y] && LAYOUTS[scene][y][x]) || '#';
export const doorAt = (scene, x, y) => SCENES[scene].doors.find(d => d.x === x && d.y === y) || null;

// ---------------------------------------------------------------------------------------------------------------
// 20/11 (demande de l'utilisateur) : nouvelle disposition des liaisons.
//   Place du panneau → (est, longue route) → Montagne ; Rond-point : ouest centre-ville, sud zone résidentielle ;
//   Zone résidentielle → (sud) Ranch → (est) Fête foraine ; Cabane du pêcheur → (est) Zone portuaire (seul accès).
const setCell = (sc, x, y, ch) => { const L = LAYOUTS[sc]; L[y] = L[y].slice(0, x) + ch + L[y].slice(x + 1); };
const edgeCh = (sc, x, y) => { const L = LAYOUTS[sc]; for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) { const c = (L[b] || '')[a]; if (c && c !== 'D' && c !== '.' && (a === 0 || b === 0 || a === L[0].length - 1 || b === L.length - 1)) return c; } return 'T'; };
function closeDoors(sc, pred) {   // ferme les sorties de `sc` qui vont vers une zone (pred(door))
  for (const d of SCENES[sc].doors.filter(pred)) setCell(sc, d.x, d.y, edgeCh(sc, d.x, d.y));
  SCENES[sc].doors = SCENES[sc].doors.filter(d => !pred(d));
}
function openDoors(sc, cells, to, spawn, path) {   // ouvre des sorties (cases D) et éventuellement un chemin jusqu'à elles
  for (const [x, y] of cells) { setCell(sc, x, y, 'D'); SCENES[sc].doors.push({ x, y, to, spawn }); }
  for (const [x, y] of path || []) if (LAYOUTS[sc][y][x] !== 'D') setCell(sc, x, y, '.');
}
const line = (x0, y0, x1, y1) => { const o = []; for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) o.push([x, y]); return o; };
closeDoors('rondpoint', d => d.to === 'ranch');
closeDoors('quartier', d => d.to === 'montagne');
closeDoors('montagne', d => d.to === 'quartier' || d.to === 'port');
closeDoors('port', d => d.to === 'ranch' || d.to === 'montagne');
closeDoors('ranch', d => d.to === 'rondpoint' || d.to === 'parc' || d.to === 'port');
closeDoors('parc', d => d.to === 'ranch');
// zone résidentielle (sud) ↔ ranch (nord)
openDoors('quartier', [[20, 30]], 'ranch', { x: 15.9, y: 1.8 }, line(20, 25, 20, 29));
openDoors('ranch', [[15, 0], [16, 0]], 'quartier', { x: 20.5, y: 28.8 });
// ranch (est) ↔ fête foraine (ouest) — fermée jusqu'au dernier jour du premier mois (actions.js)
openDoors('ranch', [[43, 21], [43, 22]], 'parc', { x: 1.6, y: 9.5 });
openDoors('parc', [[0, 9], [0, 10]], 'ranch', { x: 41.4, y: 21.9 });
// 25/11 : la maison de Sara, en bas à droite de la zone résidentielle
for (let y = 22; y <= 24; y++) for (let x = 28; x <= 32; x++) setCell('quartier', x, y, 'X');
setCell('quartier', 32, 25, 'k');
openDoors('quartier', [[30, 24]], 'sara', { x: 4.9, y: 5.2 }, [...line(30, 25, 30, 27), ...line(22, 27, 30, 27)]);
// place du panneau (est) → longue route → montagne (ouest)
LAYOUTS.route = (() => {
  const W = 64, H = 11, m = grid(W, H, 's');
  for (let x = 0; x < W; x++) { m[5][x] = '.'; m[6][x] = '.'; }
  for (let x = 2; x < W - 2; x += 1) { const h = (x * 37) % 11; if (h === 3) m[2][x] = 'T'; if (h === 7) m[8][x] = 'T'; if (h === 5 && x % 3 === 0) m[3][x] = 'T'; }
  border(m, [[0, 5], [0, 6], [W - 1, 5], [W - 1, 6]]);
  return m.map(r => r.join(''));
})();
SCENES.route = { W: 64, H: 11, outdoor: true, doors: [] };
openDoors('route', [[0, 5], [0, 6]], 'place', { x: 24.2, y: 8.9 });
openDoors('route', [[63, 5], [63, 6]], 'montagne', { x: 1.6, y: MONT_ROW + .6 });   // 05/12 : montagne agrandie
openDoors('place', [[25, 8], [25, 9]], 'route', { x: 1.6, y: 5.9 }, line(13, 8, 24, 9));
openDoors('montagne', [[0, MONT_ROW], [0, MONT_ROW + 1]], 'route', { x: 62.2, y: 5.9 });
// 20/11 : la carrière profonde est un sous-sol (pas sur la carte de la région)
// 20/11 : routes entre le centre-ville et le rond-point (est), et entre le centre-ville et la cabane du pêcheur (sud) :
// la plage est tout en bas, sous le ranch.
function roadLayout(W, H, horiz) {
  const m = grid(W, H, 's'), ex = [];
  if (horiz) { for (let x = 0; x < W; x++) { m[4][x] = '.'; m[5][x] = '.'; } ex.push([0, 4], [0, 5], [W - 1, 4], [W - 1, 5]); }
  else { for (let y = 0; y < H; y++) { m[y][4] = '.'; m[y][5] = '.'; } ex.push([4, 0], [5, 0], [4, H - 1], [5, H - 1]); }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (m[y][x] === 's' && ((x * 37 + y * 17) % 23 === 0)) m[y][x] = 'T';
  border(m, ex); return m.map(r => r.join(''));
}
const retarget = (sc, from, to, spawn) => { for (const d of SCENES[sc].doors) if (d.to === from) { d.to = to; d.spawn = spawn; } };
// 25/11 (demande de l'utilisateur) — niveau 8 : le musée existe dès le début, entre le ranch et la fête foraine
// (décalée à droite du musée) ; une route monte au nord vers la montagne.
LAYOUTS.musee = (() => {
  const W = 30, H = 24, m = grid(W, H, 's');
  for (let x = 0; x < W; x++) { m[11][x] = '.'; m[12][x] = '.'; }   // route ouest-est (ranch → fête foraine)
  for (let y = 0; y < 11; y++) { m[y][22] = '.'; m[y][23] = '.'; }  // route du nord (montagne)
  for (let y = 3; y <= 8; y++) for (let x = 3; x <= 12; x++) m[y][x] = 'Q';   // le musée
  for (let y = 9; y <= 10; y++) { m[y][7] = '.'; m[y][8] = '.'; }
  for (let x = 4; x <= 11; x++) for (let y = 15; y <= 19; y++) m[y][x] = 'g';   // pelouse devant
  for (const [x, y] of [[2, 15], [14, 2], [18, 6], [26, 3], [27, 16], [20, 20], [10, 21], [3, 20], [16, 16], [25, 8]]) m[y][x] = 'T';
  border(m, [[0, 11], [0, 12], [W - 1, 11], [W - 1, 12], [22, 0], [23, 0]]);
  return m.map(r => r.join(''));
})();
SCENES.musee = { W: 30, H: 24, outdoor: true, doors: [] };
openDoors('musee', [[0, 11], [0, 12]], 'ranch', { x: 41.4, y: 21.9 });
openDoors('musee', [[29, 11], [29, 12]], 'parc', { x: 1.6, y: 9.5 });
openDoors('musee', [[22, 0], [23, 0]], 'montagne', { x: MONT_COL + .5, y: MONT_H - 2.2 });
openDoors('musee', [[7, 8], [8, 8]], 'musee_int', { x: 11, y: 6.2 });
LAYOUTS.musee_int = ['######################', '#WWWWWWWWWWWWWWWWWWWW#', '#xx.xx.xx....xx.xx.xx#', '#....................#', '#....................#', '#........KKKK........#', '#....................#', '##########DD##########'];
SCENES.voyage = { W: VOY_W, H: VOY_H, outdoor: true, doors: [] };   // 27/11 (soir) : dehors → même nuit qu'à l'arrivée en gare   // 27/11 (soir) : le voyage en train de l'intro (pas une zone où l'on marche)
SCENES.musee_int = { W: 22, H: 8, doors: [10, 11].map(x => ({ x, y: 7, to: 'musee', spawn: { x: 8, y: 9.8 } })) };
retarget('ranch', 'parc', 'musee', { x: 1.6, y: 11.9 });
retarget('parc', 'ranch', 'musee', { x: 28.2, y: 11.9 });
openDoors('montagne', [[MONT_COL, MONT_H - 1], [MONT_COL + 1, MONT_H - 1]], 'musee', { x: 22.9, y: 1.8 });
// 25/11 — niveau 12 : le zoo, au sud du musée (fermé avant le niveau 12).
import { ENCLOS } from '../data/zoo.js';
import { CARRIERE_HAUT_ROWS } from './carriere_haut_layout.js';
LAYOUTS.zoo = (() => {
  const W = 34, H = 24, m = grid(W, H, 'g');
  for (let y = 0; y < H - 1; y++) { m[y][16] = '.'; m[y][17] = '.'; } for (let x = 1; x < W - 1; x++) { m[11][x] = '.'; m[12][x] = '.'; }
  for (const E of ENCLOS) for (let y = E.y; y < E.y + E.h; y++) for (let x = E.x; x < E.x + E.w; x++) m[y][x] = (y === E.y || y === E.y + E.h - 1 || x === E.x || x === E.x + E.w - 1) ? 'f' : 's';
  for (const [x, y] of [[12, 15], [13, 18], [10, 21], [24, 22], [6, 22], [30, 22]]) m[y][x] = 'T';
  border(m, [[16, 0], [17, 0]]);
  return m.map(r => r.join(''));
})();
SCENES.zoo = { W: 34, H: 24, outdoor: true, doors: [] };
openDoors('zoo', [[16, 0], [17, 0]], 'musee', { x: 15.9, y: 21.8 });
openDoors('musee', [[15, 23], [16, 23]], 'zoo', { x: 16.9, y: 1.8 }, line(15, 13, 16, 22));
// 04/12 (demande de l'utilisateur) : une rivière descend de l'ouest de la caverne sombre (montagne) jusqu'à la mer, au sud,
// en passant à l'ouest du musée et du zoo. Un pont (=) partout où elle coupe un chemin ; vers le zoo, le pont est coupé (~)
// pour le moment (le zoo ouvrira plus tard).

// 18/12 (l'utilisateur : « une montagne beaucoup plus grande, en plusieurs zones : promenade, cueillette, grottes pour de futurs
// donjons, et un endroit caché pour la raiponce ») : à l'est de la rivière, un sentier mène à trois nouvelles zones.
// mont_sentier (promenade, belvédères) → mont_prairie (cueillette, à l'est) · mont_grottes (au nord, entrées de grottes fermées pour l'instant)
// · mont_cache (le vallon caché, au sud, par une trouée entre deux rochers). Mêmes cases que la montagne (n neige, ^ roche, T sapin, w lac).
export const MONT_ZONES = ['mont_sentier', 'mont_prairie', 'mont_grottes', 'mont_cache'];
export const estMont = sc => sc === 'montagne' || MONT_ZONES.includes(sc);
function montZone(W, H, seed, blobs, paths, extra) {
  const m = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === H - 1 ? 'T' : 'n')));
  for (const [cx, cy, rx, ry] of blobs) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (Math.hypot((x - cx) / rx, (y - cy) / ry) + .18 * Math.sin(x * 1.7 + y * .9 + seed) < 1) m[y][x] = '^';
  for (const [x0, y0, x1, y1] of paths) for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) m[y][x] = '.';
  let r = seed * 9301 + 49297; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  for (let k = 0; k < W * H / 45; k++) { const x = 2 + Math.floor(rnd() * (W - 4)), y = 2 + Math.floor(rnd() * (H - 4)); if (m[y][x] === 'n' && m[y][x - 1] !== '.' && m[y][x + 1] !== '.' && m[y - 1][x] !== '.' && m[y + 1][x] !== '.') m[y][x] = 'T'; }
  if (extra) extra(m);
  return m;
}
{ const L = LAYOUTS.montagne.map(r => r.split('')), W = L[0].length;
  for (const y of [MONT_ROW, MONT_ROW + 1]) { for (let x = MONT_COL + 2; x < W; x++) L[y][x] = '.'; L[y][W - 1] = 'D'; }
  LAYOUTS.montagne = L.map(r => r.join(''));
  SCENES.montagne.doors.push(...[MONT_ROW, MONT_ROW + 1].map(y => ({ x: W - 1, y, to: 'mont_sentier', spawn: { x: 1.6, y: 20.9 } }))); }
LAYOUTS.mont_sentier = montZone(60, 42, 3, [[14, 8, 10, 5], [44, 9, 9, 6], [30, 34, 7, 4], [52, 32, 6, 5]], [[0, 20, 59, 21], [29, 0, 30, 20], [12, 21, 13, 41], [44, 14, 45, 20]], m => {
  for (const [x, y] of [[20, 17], [38, 17], [44, 13]]) m[y][x] = 'b';   // bancs des belvédères
  m[20][0] = m[21][0] = 'D'; m[20][59] = m[21][59] = 'D'; m[0][29] = m[0][30] = 'D';
  for (let y = 22; y < 41; y++) for (const x of [11, 14]) if (m[y][x] === 'n') m[y][x] = '^';   // la trouée vers le vallon : bordée de rochers
  m[41][12] = m[41][13] = 'D';
}).map(r => r.join(''));
LAYOUTS.mont_prairie = montZone(54, 40, 7, [[46, 6, 7, 4], [8, 34, 6, 4]], [[0, 20, 30, 21], [30, 8, 31, 32]], m => { m[20][0] = m[21][0] = 'D'; }).map(r => r.join(''));
LAYOUTS.mont_grottes = montZone(56, 40, 11, [[10, 8, 9, 6], [28, 6, 10, 5], [46, 9, 9, 6], [14, 30, 6, 4], [44, 30, 7, 4]], [[29, 12, 30, 39], [9, 15, 48, 16], [9, 15, 10, 15], [47, 15, 48, 15]], m => {
  for (const [gx, gy] of [[8, 11], [26, 9], [46, 12]]) for (let y = gy; y < gy + 3; y++) for (let x = gx; x < gx + 4; x++) m[y][x] = 'G';   // trois entrées de grottes (futurs donjons)
  for (const [gx, gy] of [[8, 11], [26, 9], [46, 12]]) for (let y = gy + 3; y < 15; y++) for (const x of [gx + 1, gx + 2]) m[y][x] = '.';
  m[39][29] = m[39][30] = 'D';
}).map(r => r.join(''));
LAYOUTS.mont_cache = montZone(30, 22, 5, [[5, 5, 5, 4], [25, 5, 5, 4], [5, 17, 4, 3], [25, 17, 4, 3]], [[14, 0, 15, 14]], m => {
  for (let y = 8; y < 16; y++) for (let x = 9; x < 21; x++) if (Math.hypot((x - 14.5) / 6, (y - 12) / 4) < 1) m[y][x] = '.';   // la clairière
  m[0][14] = m[0][15] = 'D';
}).map(r => r.join(''));
const dz = (to, xs, y, sp) => xs.map(x => ({ x, y, to, spawn: sp }));
SCENES.mont_sentier = { W: 60, H: 42, outdoor: true, cold: true, doors: [...[20, 21].map(y => ({ x: 0, y, to: 'montagne', spawn: { x: MONT_W - 1.6, y: MONT_ROW + .9 } })), ...[20, 21].map(y => ({ x: 59, y, to: 'mont_prairie', spawn: { x: 1.6, y: 20.9 } })),
  ...dz('mont_grottes', [29, 30], 0, { x: 29.9, y: 38.2 }), ...dz('mont_cache', [12, 13], 41, { x: 14.9, y: 1.8 })] };
SCENES.mont_prairie = { W: 54, H: 40, outdoor: true, cold: true, doors: [20, 21].map(y => ({ x: 0, y, to: 'mont_sentier', spawn: { x: 58.2, y: 20.9 } })) };
SCENES.mont_grottes = { W: 56, H: 40, outdoor: true, cold: true, doors: dz('mont_sentier', [29, 30], 39, { x: 29.9, y: 1.8 }) };
SCENES.mont_cache = { W: 30, H: 22, outdoor: true, cold: true, doors: dz('mont_sentier', [14, 15], 0, { x: 12.9, y: 39.2 }) };
export const RIVIERE = { montagne: [60, 61], musee: [1, 2], zoo: [2, 3] };   // 05/12 : montagne agrandie (avant 23, 24)
for (const [sc, xs] of Object.entries(RIVIERE)) {
  const L = LAYOUTS[sc];
  for (let y = 0; y < L.length; y++) for (const x of xs) {
    const t = L[y][x];
    setCell(sc, x, y, t === '.' || t === 'D' ? (sc === 'zoo' ? '~' : '=') : 'w');
  }
}
for (const y of [10, 11, 12, 13]) setCell('musee', 0, y, 'D');   // (les portes vers le ranch restent des portes)
LAYOUTS.route_ville = roadLayout(40, 10, true);
SCENES.route_ville = { W: 40, H: 10, outdoor: true, doors: [{ x: 0, y: 4, to: 'town', spawn: { x: 32.2, y: 10.6 } }, { x: 0, y: 5, to: 'town', spawn: { x: 32.2, y: 10.6 } },
  { x: 39, y: 4, to: 'rondpoint', spawn: { x: 1.6, y: 8.9 } }, { x: 39, y: 5, to: 'rondpoint', spawn: { x: 1.6, y: 8.9 } }] };
retarget('town', 'rondpoint', 'route_ville', { x: 1.6, y: 4.9 });
retarget('rondpoint', 'town', 'route_ville', { x: 38.2, y: 4.9 });
LAYOUTS.route_plage = roadLayout(10, 44, false);
SCENES.route_plage = { W: 10, H: 44, outdoor: true, doors: [{ x: 4, y: 0, to: 'town', spawn: { x: 20.5, y: 29.8 } }, { x: 5, y: 0, to: 'town', spawn: { x: 20.5, y: 29.8 } },
  { x: 4, y: 43, to: 'plage', spawn: { x: 19.9, y: 1.8 } }, { x: 5, y: 43, to: 'plage', spawn: { x: 19.9, y: 1.8 } }] };
retarget('town', 'plage', 'route_plage', { x: 4.9, y: 1.8 });
retarget('plage', 'town', 'route_plage', { x: 4.9, y: 42.2 });
// 20/11 (demande de l'utilisateur) : on entre dans les magasins du centre-ville et on parle au vendeur, derrière son comptoir
// (personne derrière tant que le personnage n'existe pas). Comptoir (K) : ouvre le magasin.
export const SHOP_VENDOR = { forge: 'igor', carpenter: 'harry', animals: 'sara', bakery: 'suzie', butcher: 'gerald', fishmonger: 'mikou', general: 'michou', library: 'mary', sheriff: 'jojo', mairie: 'luna' };   // 02/12 : Luna tient le guichet de la mairie   // 25/11 : Sara à l'animalerie ; 27/11 (lot 4, [6]) : choix de l'utilisateur
// 18/12 (l'utilisateur : « chaque boutique a la même structure, avec des meubles qui ne vont pas ») : un plan par boutique.
// K comptoir (une vitrine), v la place du vendeur (juste derrière le comptoir), L rayonnages, Z tonneaux, X cartons, T tables,
// u chaises, A canapé, q bureau, Y paille, H mangeoire, N nids, O four, P plantes. Portes en bas au milieu, comme avant.
export const SHOP_PLANS = {"library": ["####################", "#WWWWWWWWWW#WWWWWWW#", "#LL.LL.LL..#LL..LL.#", "#..........#.......#", "#....v.............#", "#..KKKKK...#..TT...#", "#..........#..TT...#", "#LL.LL.....####.####", "#..........#WWW.WWW#", "#.TT...TT...TT..LL.#", "#P.................#", "#########DD#########"],"sheriff": ["   #################", "  #WWWWWWWW#WWWWWWW#", " #..qq..L..#jjj.jjj#", "#.....v....#jjj.jjj#", "#...KKKK...#.......#", "#..........#...P...#", "#..................#", "#P.........#########", "#..........#WWWWW#  ", "#..TT..........LL#  ", " #..............#   ", "  #######DD######   "],"mairie": ["####################", "#WWWWWWW##WWWWWWWWW#", "#LL..LL.##.........#", "#..v....##..TTTT...#", "#.KKKK.........TT..#", "#.......##..TTTT...#", "#P......##.........#", "##.######P.......P##", " #.#WWWWWWWWWWWWW#  ", "#.......LL.......P# ", "#P................# ", "#########DD######## "],"prison": ["####################", "#WWWWW#WWWWW#WWWWWW#", "#jjj..#jjj..#jjj...#", "#jjj..#jjj..#jjj...#", "#.....#.....#......#", "##.####.#####.######", "#..................#", "#..................#", "#.qq.......#WWWWWWW#", "#.KK.......#....LL.#", "#P.................#", "#########DD#########"],"market": ["  ##########        ", " #WWWWWWWWWW#       ", "#.ZZ.....XX..#######", "#....v.......#WWWWW#", "#.KKKKKK.....#.ZZ..#", "#..................#", "#..................#", "#............#.XXX.#", "#..........Z.#.....#", "#P...........#######", " #..........#       ", "  #######DD#        "],
   "general": ["        ##########  ", "       #WWWWWWWWWW# ", "#######.LL.......LL#", "#WWWWW#.LL....v....#", "#LLL..#.....KKKKK..#", "#..................#", "#..................#", "#.XX..#............#", "#.....#............#", "#######...........P#", "       #..........# ", "        #DD#######  "],
   "forge": ["      ########      ", "      #WWWWWW#      ", "      #.OO...#      ", "  #######..#######  ", " #WWWWWWW..WWWWWWW# ", "#Z..v............ZZ#", "#..KKKK............#", "#..................#", "#..............XX..#", "#.P................#", " #................# ", "  #######DD#######  "],
   "carpenter": [" ###################", "#WWWWWWWWWW#WWWWWWW#", "#..........#.TTT...#", "#....v.....#.....XX#", "#..KKKKK...........#", "#..........#.......#", "#..........#########", "#..........#WWWWWWW#", "#............ZZ....#", "#.P.............XX.#", "#..........#.......#", " ########DD ####### "],
   "animals": ["  ##########        ", " #WWWWWWWWWW#       ", "#.YY......NN.#######", "#.....v......#WWWWW#", "#...KKKKK....#.HHH.#", "#..................#", "#..................#", "#............#.YYY.#", "#............#.....#", "#P...........#######", " #..........#       ", "  #######DD#        "],
   "bakery": ["        ##########  ", "       #WWWWWWWWWW# ", "#######........LLL.#", "#WWWWW#..v.........#", "#OO...#..KK........#", "#........KK........#", "#............TT.u..#", "#.LLL.#......TT.u..#", "#.....#............#", "#######...........P#", "       #..........# ", "        #DD#######  "],
   "butcher": ["      ########      ", "      #ZZWWWW#      ", "      #ZZ....#      ", "  #######..#######  ", " #WWWWWWW..WWWWWWW# ", "#ZZ....v........ZZ.#", "#...KKKKKKK........#", "#..................#", "#.............XX...#", "#.P................#", " #................# ", "  #######DD#######  "],
   "fishmonger": [" ###################", "#WWWWWWWWWW#WWWWWWW#", "#.ZZ.......#.ZZZ...#", "#..........#.......#", "#.....v............#", "#...KKKKK..#.......#", "#..........#########", "#..........#WWWWWWW#", "#...............ZZ.#", "#.P..........XX....#", "#..........#.......#", " ########DD ####### "],
   "bank": ["  ##########        ", " #WWWWWWWWWW#       ", "#.&&.....%%..#######", "#.&&.....%%..#WqqWW#", "#....v.......#.....#", "#..KKKKKK..........#", "#..............qq..#", "#............#.....#", "#..u...u.....#.....#", "#P...........#######", " #..........#       ", "  #######DD#        "],
   "post": ["        ##########  ", "       #WWWWWWWWWW# ", "#######.XX.......XX#", "#WWWWW#......v.....#", "#XXX..#....KKKKKK..#", "#..................#", "#..................#", "#.XX..#.......uu...#", "#.....#............#", "#######...........P#", "       #..........# ", "        #DD#######  "]};   // 19/12 : 20 × 12, grande salle + réserve ou bureau, formes variées ; v = vendeur, ' ' = vide
export const SHOP_V = {}, SHOP_K = {};   // place du vendeur (plan simple) et comptoir de chaque boutique : [x premier K, x dernier K, rangée du vendeur]
export const SHOP_OF = { G: 'forge', M: 'market', U: 'general', I: 'library', E: 'sheriff', J: 'carpenter', A: 'animals', O: 'bakery', V: 'butcher', Z: 'fishmonger', B: 'bank', N: 'post', K: 'prison', W: 'mairie' };   // 02/12 (soir) : tous les bâtiments s'entrent par la porte
export const SHOP_NAMES = { bank: 'La banque', post: 'La poste', prison: 'La prison', mairie: 'La mairie', market: 'La halle du marché', forge: 'La forge d’Igor', general: 'Le magasin général de Michou', library: 'La bibliothèque', sheriff: 'Le bureau du shérif', carpenter: 'L’atelier du charpentier', animals: 'Le marchand d’animaux', bakery: 'La boulangerie', butcher: 'La boucherie', fishmonger: 'La poissonnerie' };
for (const [ch, ui] of Object.entries(SHOP_OF)) {
  const B = TOWN_B[ch], sc = 'shop_' + ui;
  LAYOUTS[sc] = SHOP_PLANS[ui] ? SHOP_PLANS[ui].map(r => r.replace('v', '.')) : ['##########', '#WWWWWWWW#', '#C......C#', '#.KKKKKK.#', '#........#', '#P......P#', '####DD####'];
  if (SHOP_PLANS[ui]?.some(r => r.includes('v'))) { const y = SHOP_PLANS[ui].findIndex(r => r.includes('v')), x = SHOP_PLANS[ui][y].indexOf('v'), r3 = SHOP_PLANS[ui][y + 1];
    SHOP_V[ui] = { x: x + .5, y: y + .8 }; SHOP_K[sc] = [r3.indexOf('K'), r3.lastIndexOf('K'), y]; }
  { const L = LAYOUTS[sc], H = L.length, xs = [...L[H - 1]].map((c, i) => c === 'D' ? i : -1).filter(i => i >= 0);
    SCENES[sc] = { W: L[0].length, H, shop: ui, doors: xs.map(x => ({ x, y: H - 1, to: 'town', spawn: { x: B.x + B.w / 2, y: B.y + B.h + .8 } })) }; }
}
// 27/11 (lot 4, [6]) : la bibliothèque (rayonnages L, comptoir de Mary, tables de lecture) et le bureau du shérif (cellule de prison j, bureau q).

// 01/12 : le hall de la gare : guichet (le cocher y vend les trajets de diligence) et bancs pour attendre
LAYOUTS.shop_gare = ["####################", "#WWWWWWWWWWWWWWWWWW#", "#............LL.XX.#", "#..KKKK............#", "#BB..BB....###.#####", "#..........#WWWWWWW#", "#..........#.BB.BB.#", "#BB..BB............#", "#..........#.......#", "#P.........#.BB..P.#", " #................# ", "  #######DD#######  "];   // 19/12 : hall et salle d'attente
SCENES.shop_gare = { W: 20, H: 12, shop: null, gare: true, doors: [9, 10].map(x => ({ x, y: 11, to: 'gare', spawn: { x: 10, y: 5.8 } })) };

SCENES.shop_sheriff.shop = null; SCENES.shop_sheriff.sheriff = true;
   // 02/12 (soir) : deux cellules, un petit bureau
   // 02/12 (soir) : le guichet de Luna (registre, fêtes, projets)   // pas un magasin : on y voit Jojo (et la cellule)
export const SHOP_SPAWN = { x: 10, y: 10.2 };   // 19/12 : boutiques 20 × 12 (portes en 9 et 10)
export const VENDOR_POS = { x: 4.5, y: 2.8 };
// 12/12 : la case « derrière le comptoir » (rangée 2 et colonnes 3 à 6 sur l'ancien plan) : on parle au vendeur en la touchant
export const behindCounter = (sc, tx, ty) => { const K = SHOP_K[sc] || [3, 6, 2], a = agT(sc, K[0], K[2]), b = agT(sc, K[1], K[2]), k = AGRANDIS.has(sc) ? 1 : 0; return ty >= a.y && ty <= a.y + k && tx >= a.x && tx <= b.x + k; };
// 20/11 (demande de l'utilisateur) : plus de chemins qui ne mènent à rien. Un chemin qui touche un bord sans sortie est
// retiré, jusqu'au premier croisement (les couloirs de 2 cases de large sont traités ensemble).
const GROUND = c => c === '.' || c === 'F';
function pruneDeadEnds(sc) {
  const L = LAYOUTS[sc].map(r => r.split('')), H = L.length, W = L[0].length, doorSet = new Set(SCENES[sc].doors.filter(d => !(d.to.startsWith('edge:') && /^farm:\d$/.test(sc) && FARM_LINKS[+sc.slice(5)][d.to.slice(5)] == null)).map(d => d.x + ',' + d.y));
  const fill = (x, y) => { const n = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].map(([a, b]) => (L[b] || [])[a]).filter(c => c && !GROUND(c) && c !== 'D' && c !== 'T' && c !== 'h'); return n[0] || 's'; };
  const sides = [[0, 1, (k) => [k, 0]], [0, -1, (k) => [k, H - 1]], [1, 0, (k) => [0, k]], [-1, 0, (k) => [W - 1, k]]];   // [dx, dy vers l'intérieur, case du bord]
  for (const [dx, dy, at] of sides) {
    const n = dx ? H : W;
    let front = [];
    for (let k = 0; k < n; k++) { const [bx, by] = at(k); if (doorSet.has(bx + ',' + by) || L[by][bx] === 'D') continue; const x = bx + dx, y = by + dy; if (GROUND((L[y] || [])[x])) front.push([x, y]); }
    for (let step = 0; step < Math.max(W, H) && front.length; step++) {
      const F = new Set(front.map(([x, y]) => x + ',' + y)), next = [];
      for (const [x, y] of front) {
        const lat = dx ? [[x, y - 1], [x, y + 1]] : [[x - 1, y], [x + 1, y]];
        if (lat.some(([a, b]) => GROUND((L[b] || [])[a]) && !F.has(a + ',' + b))) continue;   // croisement : on s'arrête
        const nx = x + dx, ny = y + dy;
        if ([[x - dx, y - dy], [nx, ny], ...lat].some(([a, b]) => (L[b] || [])[a] === 'D' && !(a === x - dx && b === y - dy && !doorSet.has(a + ',' + b)))) continue;
        L[y][x] = fill(x, y);
        if (GROUND((L[ny] || [])[nx])) next.push([nx, ny]);
      }
      front = next;
    }
  }
  LAYOUTS[sc] = L.map(r => r.join(''));
}
for (const sc of Object.keys(SCENES)) if (SCENES[sc].outdoor && LAYOUTS[sc] && sc !== 'town' && sc !== 'foret' && sc !== 'carriere_haut') pruneDeadEnds(sc);   // la carrière du haut garde le plan de l'image (pas d'élagage)

// 21/11 (lot 31, demande de l'utilisateur) : routes plus larges partout, pour bien voir les passages. Chaque route (« . »)
// déborde d'une case de chaque côté sur l'herbe / le sable (2 cases → 4) ; les passages entre zones s'élargissent avec
// (les cases de bord voisines d'une porte deviennent la même porte). Pas dans la carrière, le dédale ni le labyrinthe.
export const WIDE_SKIP = new Set(['foret', 'carriere', 'carriere_haut', 'dedale', 'parc', 'gforet', 'sentier', 'cimetiere', 'clairiere']);   // 04/12 : sentier et cimetière dessinés à la main
export const WIDE_GROUND = 'gsn';
export function widenRoads(sc) {
  const L0 = LAYOUTS[sc], H = L0.length, W = L0[0].length, L = L0.map(r => r.split('')), D = SCENES[sc].doors || [];
  const road = (x, y) => L0[y] && L0[y][x] === '.';
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    if (!WIDE_GROUND.includes(L0[y][x])) continue;
    if (road(x - 1, y) || road(x + 1, y) || road(x, y - 1) || road(x, y + 1)) L[y][x] = '.';
  }
  // 21/11 : plus d'arbre ni de barrière au milieu d'une route (pris entre deux cases de route)
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if ('Tfh'.includes(L[y][x])) {
    const rd = (a, b) => L[b][a] === '.' || L[b][a] === 'D';
    if ((rd(x - 1, y) && rd(x + 1, y)) || (rd(x, y - 1) && rd(x, y + 1))) L[y][x] = '.';
  }
  // chaque sortie prend toute la largeur de sa route : une case de bord devient la même porte si la case intérieure est
  // de la route et qu'elle touche déjà une porte (on répète jusqu'à ce que plus rien ne change)
  const isDoor = (x, y) => D.find(d => d.x === x && d.y === y) || added.find(d => d.x === x && d.y === y);
  const added = [];
  for (let changed = true; changed;) {
    changed = false;
    for (let x = 1; x < W - 1; x++) for (const [y, iy] of [[0, 1], [H - 1, H - 2]]) {
      if (isDoor(x, y) || L[iy][x] !== '.') continue;
      const n = isDoor(x - 1, y) || isDoor(x + 1, y); if (!n) continue;
      L[y][x] = L[n.y][n.x]; added.push({ ...n, x, y }); changed = true;
    }
    for (let y = 1; y < H - 1; y++) for (const [x, ix] of [[0, 1], [W - 1, W - 2]]) {
      if (isDoor(x, y) || L[y][ix] !== '.') continue;
      const n = isDoor(x, y - 1) || isDoor(x, y + 1); if (!n) continue;
      L[y][x] = L[n.y][n.x]; added.push({ ...n, x, y }); changed = true;
    }
  }
  D.push(...added);
  LAYOUTS[sc] = L.map(r => r.join(''));
}
for (const sc of Object.keys(SCENES)) if (SCENES[sc].outdoor && LAYOUTS[sc] && !WIDE_SKIP.has(sc)) widenRoads(sc);
// (27/11, lot 9 : virages arrondis de la carrière et du dédale : faits dans genCarriere / genDedale)

// ---------------------------------------------------------------------------------------------------------------
// 27/11 (lot 9 du patch 0.3.0, [25]) : la grande forêt, au nord de la première salle de la forêt (derrière un gros arbre).
// Plusieurs bois séparés par des fourrés (T), des clairières, des chemins larges et courbes (« , ») avec des culs-de-sac.
// Les arbres des bois (plusieurs essences) sont des objets qu'on coupe : systems/gforet.js. 💡 taille, clairières, densités.
export const GF_W = 64, GF_H = 44;
export const GF_CLEAR = { entree: { x: 32, y: 38, r: 4 }, centre: { x: 32, y: 21, r: 4 }, ouest: { x: 13, y: 30, r: 5 }, est: { x: 51, y: 31, r: 5 }, troll: { x: 17, y: 11, r: 5 }, boss: { x: 53, y: 9, r: 6 }, mare: { x: 40, y: 12, r: 3 } };
export const GF_ROUTE = new Set();
export const GF_DOOR = [31, 32, 33];
LAYOUTS.gforet = (() => {
  const W = GF_W, H = GF_H, m = grid(W, H, '.');
  let seed = 4242; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const dot = (x, y, rad, ch) => { for (let b = Math.floor(y - rad); b <= Math.ceil(y + rad); b++) for (let a = Math.floor(x - rad); a <= Math.ceil(x + rad); a++) if (a > 0 && b > 0 && a < W - 1 && b < H - 1 && Math.hypot(a - x, b - y) <= rad) { m[b][a] = ch; if (ch === ',') GF_ROUTE.add(a + ',' + b); } };
  const curve = (p, q, bend, w = 1.4) => {   // chemin courbe (courbe de Bézier) : virages doux
    const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1, c = { x: mx - dy / L * bend, y: my + dx / L * bend };
    for (let t = 0; t <= 1; t += .5 / L) { const u = 1 - t; dot(u * u * p.x + 2 * u * t * c.x + t * t * q.x, u * u * p.y + 2 * u * t * c.y + t * t * q.y, w, ','); }
    return c;
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x === 0 || y === 0 || x === W - 1 || y === H - 1) m[y][x] = 'T';
  for (let k = 0; k < 26; k++) { const x = 3 + rnd() * (W - 6), y = 3 + rnd() * (H - 6); dot(x, y, 1.5 + rnd() * 2.5, 'T'); }   // fourrés : séparent les bois
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if ((x < 3 || y < 3 || x > W - 4) && rnd() < .55) m[y][x] = 'T';   // lisière épaisse
  const C = GF_CLEAR, link = [['entree', 'centre', 5], ['centre', 'ouest', -6], ['centre', 'est', 7], ['centre', 'troll', 6], ['centre', 'mare', -4], ['mare', 'boss', 5], ['ouest', 'troll', -5]];
  for (const c of Object.values(C)) dot(c.x, c.y, c.r, '.');
  for (const [a, b, bend] of link) curve(C[a], C[b], bend);
  for (const [a, b] of [[C.ouest, { x: 6, y: 40 }], [C.est, { x: 60, y: 41 }], [C.centre, { x: 26, y: 4 }], [C.est, { x: 60, y: 20 }]]) curve(a, b, (rnd() - .5) * 10, 1);   // culs-de-sac
  for (const c of Object.values(C)) dot(c.x, c.y, c.r - 1.2, '.');   // le cœur des clairières reste en herbe
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x <= 1 || y <= 1 || x >= W - 2 || y >= H - 2) m[y][x] = 'T';   // bordure de deux arbres
  for (const x of GF_DOOR) { for (let y = C.entree.y; y < H; y++) { m[y][x] = ','; GF_ROUTE.add(x + ',' + y); } m[H - 1][x] = 'D'; }
  return m.map(r => r.join(''));
})();
SCENES.gforet = { W: GF_W, H: GF_H, outdoor: true, doors: GF_DOOR.map(x => ({ x, y: GF_H - 1, to: 'foret', spawn: { x: 27.5, y: 1.6 } })) };
// La trouée du haut de la première salle mène à la grande forêt (barrée par un gros arbre : systems/blockers.js).
SCENES.foret.doors.push({ x: 27, y: 0, to: 'gforet', spawn: { x: 32.5, y: GF_H - 2.2 } });
// 24/11 (demande de l'utilisateur) : les sorties du centre-ville prennent 4 cases de large, comme les routes qu'elles
// rejoignent (gare à l'ouest, route du rond-point à l'est, route de la plage au sud). Chaque case de sortie mène à la case
// en face dans la zone voisine.
export function widenTownExits() {
  const sc = 'town', L = LAYOUTS[sc].map(r => r.split('')), D = SCENES[sc].doors, W = L[0].length, H = L.length;
  const exit = (x, y, edge, inner, near, map) => {   // near : une porte existante de cette sortie (pour sa destination)
    const n = D.find(d => d.x === near.x && d.y === near.y); if (!n) return;
    L[y][x] = 'D'; L[inner.y][inner.x] = '=';
    const d = D.find(o => o.x === x && o.y === y) || (D.push({ ...n, x, y }), D[D.length - 1]);
    d.spawn = map(n.spawn);
  };
  const r0 = TOWN_STREET[0] - 1, c0 = TOWN_AVENUE[0] - 1;   // 25/11 : ville agrandie (rangées r0 à r0+3, colonnes c0 à c0+3)
  for (let y = r0; y <= r0 + 3; y++) {
    exit(0, y, 'w', { x: 1, y }, { x: 0, y: TOWN_STREET[0] }, sp => ({ x: sp.x, y: y - (r0 - 7) + .5 }));            // gare : rangées 7 à 10
    exit(W - 1, y, 'e', { x: W - 2, y }, { x: W - 1, y: TOWN_STREET[0] }, sp => ({ x: sp.x, y: y - (r0 - 3) + .5 })); // route du rond-point : 3 à 6
  }
  for (let x = c0; x <= c0 + 3; x++) exit(x, H - 1, 's', { x, y: H - 2 }, { x: TOWN_AVENUE[0], y: H - 1 }, sp => ({ x: x - (c0 - 3) + .5, y: sp.y }));   // route de la plage : 3 à 6
  LAYOUTS[sc] = L.map(r => r.join(''));
  // et dans l'autre sens : on arrive sur la case en face
  for (const d of SCENES.gare.doors) if (d.to === 'town') d.spawn = { x: 1.6, y: d.y + (r0 - 7) + .5 };
  for (const d of SCENES.route_ville.doors) if (d.to === 'town') d.spawn = { x: W - 1.8, y: d.y + (r0 - 3) + .5 };
  for (const d of SCENES.route_plage.doors) if (d.to === 'town') d.spawn = { x: d.x + (c0 - 3) + .5, y: H - 2.2 };
}
widenTownExits();
// 21/11 : aucun arbre à moins de 3 cases d'une sortie, dans toutes les zones extérieures (son feuillage cacherait la route).
for (const [sc, S] of Object.entries(SCENES)) { const L = LAYOUTS[sc]; if (!S.outdoor || !Array.isArray(L) || sc === 'foret' || sc === 'wild' || sc === 'carriere_haut') continue;   // la carrière du haut garde le plan de l'image
  for (const d of S.doors || []) for (let y = Math.max(1, d.y - 3); y <= Math.min(S.H - 2, d.y + 3); y++) for (let x = Math.max(1, d.x - 3); x <= Math.min(S.W - 2, d.x + 3); x++)
    if (L[y][x] === 'T') setCell(sc, x, y, [L[y][x - 1], L[y][x + 1], L[y - 1][x], L[y + 1][x]].find(c => 'sg'.includes(c)) || 's'); }

// 21/11 (demande de l'utilisateur) : plus de fontaine au centre-ville (la place pavée reste) ; seule la fontaine du rond-point (place de la cavalerie) est gardée.
// 02/12 (patch 0.5.0) : la fontaine revient, devant la mairie (dessinée de face : TOWN_BAT.F, bat_fontaine).

// (les copies « house@2 »… des voisins sont faites plus bas, après l'agrandissement des pièces : elles ont la même taille que les miennes)

// 05/12 (demande de l'utilisateur) : la place de l'étal et le rond-point de la fontaine échangent leur place dans la région.
// On arrive de la ville (route) sur la place de l'étal ; au nord, le rond-point de la fontaine, puis les fermes. La diligence
// de l'intro s'arrête sur la place (plus de tour de la fontaine, plus de sortie à l'est sans chemin). Les deux zones ont la même
// taille et les mêmes sorties (N, S, O, E) : on échange leurs portes et l'on retourne les liens des autres zones.
export function swapZones(a, b) {
  const sw = t => t === a ? b : t === b ? a : t;
  for (const k in SCENES) if (k !== a && k !== b) for (const d of SCENES[k].doors || []) d.to = sw(d.to);
  const da = SCENES[a].doors, db = SCENES[b].doors;
  SCENES[a].doors = db.map(d => ({ ...d, to: sw(d.to) })); SCENES[b].doors = da.map(d => ({ ...d, to: sw(d.to) }));
  // les tuiles de sortie suivent les portes
  for (const k of [a, b]) { const set = new Set(SCENES[k].doors.map(d => d.x + ',' + d.y));
    LAYOUTS[k] = LAYOUTS[k].map((r, y) => r.split('').map((c, x) => {
      const edge = x === 0 || y === 0 || x === r.length - 1 || y === LAYOUTS[k].length - 1;
      if (!edge) return c; if (set.has(x + ',' + y)) return 'D'; return c === 'D' ? 'T' : c; }).join('')); }
}
swapZones('place', 'rondpoint');
// le rond-point : sortie est (vers la route) ouverte dans le sable
LAYOUTS.rondpoint = LAYOUTS.rondpoint.map((r, y) => y >= 7 && y <= 10 ? r.slice(0, 18) + '.'.repeat(7) + r.slice(25) : y >= 4 && y <= 13 ? r.slice(0, 21) + r.slice(21, 25).replace(/T/g, 's') + r.slice(25) : r);   // (plus d'arbre près de la nouvelle sortie)
LAYOUTS.rondpoint = LAYOUTS.rondpoint.map((r, y) => r.split('').map((c, x) => c === 'F' && !(x >= 12 && x <= 13 && y >= 8 && y <= 9) ? '.' : c).join(''));   // 05/12 : fontaine plus petite
// 05/12 (l'utilisateur) : à l'est de la place de l'étal, un chemin mène à une petite grotte sous la montagne (fermée pour l'instant).
// 06/12 (l'utilisateur : « un tas de bouillie ») : la grotte bouchait la sortie est (route de la montagne) et le chemin faisait 4 cases
// de large. Maintenant : un chemin net de 2 cases (rangées 8-9) jusqu'à la sortie est, et la grotte au sud-est, au bout d'une allée.
export const PLACE_GROTTE = { x: 22, y: 11, w: 4, h: 6 };
LAYOUTS.place = LAYOUTS.place.map((r, y) => r.split('').map((c, x) => x >= PLACE_GROTTE.x && y >= PLACE_GROTTE.y && y < PLACE_GROTTE.y + PLACE_GROTTE.h ? 'G'
  : (y === 8 || y === 9) && x >= 14 && x <= 25 ? (x === 25 ? c : '.')
  : (x === 20 || x === 21) && y >= 10 && y <= 14 ? '.'
  : x >= 18 && x <= 24 && (y === 7 || y === 10 || (y === 6 && x >= 23)) ? 'g' : c).join(''));

// 07/12 (l'utilisateur : « un tas de gris, le chemin semble mener nulle part ») : sur la place de l'étal, plus de grotte ;
// le chemin de droite sort à l'est sur une petite route, qui mène à une clairière où une grotte est bouchée par un gros rocher (comme sur la carte).
export const GROTTE_CLAIRIERE = { x: 9, y: 1, w: 6, h: 5 };   // la grotte (falaise et entrée), dans la scène grotte_clairiere
export const GROTTE_ROCHER = { x: 11, y: 6, w: 2, h: 1 };     // le gros rocher devant l'entrée
LAYOUTS.place = LAYOUTS.place.map((r, y) => r.split('').map((c, x) => x === 25 ? ((y === 8 || y === 9) ? 'D' : 'T') : c === 'G' || ((x === 20 || x === 21) && y >= 10 && y <= 14) ? 'g' : c).join(''));
for (const y of [8, 9]) SCENES.place.doors.push({ x: 25, y, to: 'route_est', spawn: { x: 1.6, y: 5.9 } });
LAYOUTS.route_est = (() => {
  const W = 40, H = 11, m = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (y === 0 || y === H - 1 ? 'T' : (y >= 4 && y <= 7) ? '.' : (x === 0 || x === W - 1) ? 'T' : 's')));
  for (const [x, y] of [[6, 2], [14, 1], [22, 2], [30, 1], [35, 3], [9, 8], [18, 9], [27, 8], [33, 9]]) m[y][x] = 'T';
  for (const y of [4, 5, 6, 7]) { m[y][0] = 'D'; m[y][W - 1] = 'D'; }
  return m.map(r => r.join(''));
})();
SCENES.route_est = { W: 40, H: 11, outdoor: true, doors: [4, 5, 6, 7].flatMap(y => [{ x: 0, y, to: 'place', spawn: { x: 24.2, y: 8.9 } }, { x: 39, y, to: 'grotte_clairiere', spawn: { x: 1.6, y: 9.9 } }]) };
LAYOUTS.grotte_clairiere = (() => {
  const W = 24, H = 16, G = GROTTE_CLAIRIERE, m = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === H - 1 ? 'T' : 'g')));
  for (let y = G.y; y < G.y + G.h; y++) for (let x = G.x; x < G.x + G.w; x++) m[y][x] = 'G';
  for (let x = 0; x <= 12; x++) { m[9][x] = '.'; m[10][x] = '.'; }   // le chemin depuis la route
  for (let y = G.y + G.h + 1; y <= 10; y++) { m[y][11] = '.'; m[y][12] = '.'; }   // jusqu'au rocher
  for (let x = GROTTE_ROCHER.x; x < GROTTE_ROCHER.x + GROTTE_ROCHER.w; x++) m[GROTTE_ROCHER.y][x] = 'G';
  for (const [x, y] of [[3, 3], [5, 13], [17, 3], [20, 12], [15, 13], [7, 5]]) m[y][x] = 'T';
  m[9][0] = 'D'; m[10][0] = 'D';
  return m.map(r => r.join(''));
})();
SCENES.grotte_clairiere = { W: 24, H: 16, outdoor: true, doors: [9, 10].map(y => ({ x: 0, y, to: 'route_est', spawn: { x: 38.2, y: 5.9 } })) };

// 18/12 (l'utilisateur : « des maisons avec des pièces, une salle de bain, pas juste un carré ») : chaque maison du quartier a
// plusieurs pièces (chambre, salle d'eau U, cuisine ou salon), séparées par des cloisons (#) avec un passage. Plan simple 13 × 9, porte au milieu.
// 19/12 (l'utilisateur, image de Stardew à l'appui : « des pièces de formes et de tailles différentes, plus grand, au moins l'écran ») :
// plans 21 × 15 (doublés ensuite), plusieurs pièces de formes variées (coins coupés), hors des pièces le vide noir (' ').
const MAISONS = {"hailey": ["#########            ", "#WWWWWWW######       ", "#BB...CC#WWWW#       ", "#BB.....#UU..#       ", "#.......#....#       ", "#P......#....#       ", "#.......##.###       ", "####..####.########  ", "   #..WWWW.WWWWWWWW# ", "  #...........KKK...#", "  #...TTT.........P.#", "  #...TTT...........#", "  #......RRR.AAA....#", "   #...............# ", "    ######D########  "],
   "franck": ["            #########", "       ######WWWWWWW#", "       #WWWW#CC...BB#", "       #..UU#.....BB#", "       #....#.......#", "       #....#......P#", "       ###.##.......#", "  ########.####..####", " #WWWWWWWW.WWWW..#   ", "#...XXX...........#  ", "#.P.........TTT...#  ", "#...........TTT...#  ", "#....AAA.RRR......#  ", " #...............#   ", "  ########D######    "],
   "luna": ["       #########     ", "       #WWWWWWW#     ", "       #....BB.#     ", " #######....BB.#     ", "#WWWWWW#.......######", "#XXX...#..RR...#WWWW#", "#..............#.UU.#", "#...................#", "#.TT...#AAA.........#", "#.TT...#.......#....#", "#......#.......#...P#", " ########...#########", "    #WWWW...WWWW#    ", "    #P........CC#    ", "    ######D######    "],
   "myst": ["     #########       ", "     #WWWWWWW#       ", "     #.BB....#       ", "     #.BB....####### ", "######.......#WWWWWW#", "#WWWW#...RR..#...KKK#", "#.UU.#..............#", "#...................#", "#.........AAA#...TT.#", "#....#.......#...TT.#", "#P...#.......#......#", "#########...######## ", "    #WWWW...WWWW#    ", "    #CC........P#    ", "    ######D######    "],
   "remy": ["#####################", "#WWWWW#WWWWWWW#WWWWW#", "#BB.m.#.......#KKK..#", "#BB...#.UU....#.....#", "#.....#.......#....P#", "#.....#.......#.....#", "###.######.######.###", "  #.WWWWWW.WWWWWW.#  ", "  #...............#  ", "  #..KKK..........#  ", "  #.......TTT.....#  ", "  #.......TTT.....#  ", "  #.RRR........P..#  ", "  #...............#  ", "   #######D#######   "],
   "lilly": ["#####################", "#WWWWW#WWWWWWW#WWWWW#", "#..AAA#.......#.m.BB#", "#.....#....UU.#...BB#", "#P....#.......#.....#", "#.....#.......#.....#", "###.######.######.###", "  #.WWWWWW.WWWWWW.#  ", "  #...............#  ", "  #..........KKK..#  ", "  #.....TTT.......#  ", "  #.....TTT.......#  ", "  #..P........RRR.#  ", "  #...............#  ", "   #######D#######   "],
   "lony": ["#########            ", "#WWWWWWW######       ", "#mm...CC#WWWW#       ", "#mm.....#UU..#       ", "#.......#....#       ", "#P......#....#       ", "#.......##.###       ", "####..####.########  ", "   #..WWWW.WWWWWWWW# ", "  #...........KKK...#", "  #...TTT.........P.#", "  #...TTT...........#", "  #......RRR.AAA....#", "   #...............# ", "    ######D########  "],
   "sara": ["     #########       ", "     #WWWWWWW#       ", "     #.BB....#       ", "     #.BB....####### ", "######.......#WWWWWW#", "#WWWW#...RR..#...PPP#", "#.UU.#..............#", "#...................#", "#.........AAA#...TT.#", "#....#.......#...TT.#", "#P...#.......#......#", "#########...######## ", "    #WWWW...WWWW#    ", "    #CC........P#    ", "    ######D######    "]};
for (const [h, L] of Object.entries(MAISONS)) { LAYOUTS[h] = L; const Sc = SCENES[h], sp = Sc.doors[0].spawn, W = L[0].length, H = L.length, dx = L[H - 1].indexOf('D'); Sc.W = W; Sc.H = H; Sc.doors = [{ x: dx, y: H - 1, to: Sc.doors[0].to, spawn: sp }];
  for (const S2 of Object.values(SCENES)) for (const d of S2.doors || []) if (d.to === h) d.spawn = { x: dx + .5, y: H - 1.8 }; }   // on entre juste devant la porte
// 08/12 (l'utilisateur) : les maisons des habitants deux fois plus grandes. Le plan d'origine reste écrit plus haut ; ici on
// l'agrandit : chaque case intérieure devient 2 × 2 cases, les murs gardent leur épaisseur, et chaque meuble garde sa taille
// (posé dans le coin haut-gauche de son nouveau carré). Portes et points d'arrivée suivent (agC / agT). La cabane du joueur
// et la maison qu'on agrandit soi-même (meubles posés par le joueur) ne changent pas.
// 12/12 (l'utilisateur : « les intérieurs sont trop petits, on ne voit pas bien les meubles ») : toutes les boutiques, la mairie, la prison,
// le hall de la gare, la clinique, le restaurant et la cabane de Rouky sont doublés à leur tour, ET les meubles de toutes les pièces
// agrandies sont dessinés deux fois plus grands (chaque case de meuble devient 2 × 2 cases ; l'escalier 'e' reste une case : il porte la porte).
export const AGRANDIS = new Set(['musee_int', 'house', 'luna', 'franck', 'hailey', 'myst', 'ed', 'ed_etage', 'remy', 'lilly', 'lony', 'sara', 'buisson', 'ecole',
  ...Object.values(SHOP_OF).map(u => 'shop_' + u), 'shop_gare', 'clinique', 'resto', 'rouky', 'ranch_maison', 'ranch_etage', 'coop', 'pigsty', 'barn', 'manu_cache', 'grange']);   // 12/12 (suite) : la maison du Maire aussi   // 08/12 : l'école aussi
export const DIM0 = {}, LAYOUT0 = {};   // tailles et plans d'origine (le saloon et le musée sont dessinés à l'ancienne taille puis agrandis : interiors.js)
const agX = (s, x) => { const W = DIM0[s].W; return x <= 0 ? 0 : x >= W - 1 ? 2 * W - 3 : 1 + 2 * (x - 1); };
const agY = (s, y) => { const H = DIM0[s].H; return y <= 1 ? y : y >= H - 1 ? 2 * H - 4 : 2 + 2 * (y - 2); };
export const agT = (s, x, y) => AGRANDIS.has(s) && DIM0[s] ? { x: agX(s, x), y: agY(s, y) } : { x, y };
export function agC(s, p) {   // point continu (arrivée, place d'un habitant)
  if (!p || !AGRANDIS.has(s) || !DIM0[s]) return p;
  const { W, H } = DIM0[s], cx = v => v < 1 ? v : v >= W - 1 ? 2 * W - 3 + (v - (W - 1)) : 1 + (v - 1) * 2, cy = v => v < 2 ? v : v >= H - 1 ? 2 * H - 4 + (v - (H - 1)) : 2 + (v - 2) * 2;
  return { ...p, x: cx(p.x), y: cy(p.y) };
}
for (const s of AGRANDIS) {
  const L = LAYOUTS[s], Sc = SCENES[s]; if (!L || !Sc) continue;
  const H = L.length, W = L[0].length; DIM0[s] = { W, H }; LAYOUT0[s] = L;
  const NW = 2 * W - 2, NH = 2 * H - 3, mur = c => c === '#' || c === 'W';
  const m = Array.from({ length: NH }, (_, y) => Array.from({ length: NW }, (_, x) => '.'));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {   // murs : recopiés sur leurs nouvelles cases
    const c = L[y][x], inner = x > 0 && x < W - 1 && y > 1 && y < H - 1;
    if (inner && !mur(c)) continue;
    const X = agX(s, x), Y = agY(s, y), w = x > 0 && x < W - 1 ? 2 : 1, h = y > 1 && y < H - 1 ? 2 : 1;
    const large = c === 'D' && (L[y][x - 1] === 'D' || L[y][x + 1] === 'D');   // 12/12 : porte de 2 cases (boutiques) → 4 cases ; porte d'une case (maisons) : inchangée
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) m[Y + dy][X + dx] = c;   // 12/12 (suite : « agrandir les sorties ») : toute porte est doublée (1 → 2 cases, 2 → 4)
  }
  const vu = new Set();   // meubles : chaque groupe garde sa forme et sa taille
  for (let y = 2; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const c = L[y][x]; if (c === '.' || mur(c) || vu.has(x + ',' + y)) continue;
    const pts = [], pile = [[x, y]]; vu.add(x + ',' + y);
    while (pile.length) { const [a, b] = pile.pop(); pts.push([a, b]); for (const [u, v] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (u > 0 && u < W - 1 && v > 1 && v < H - 1 && L[v][u] === c && !vu.has(u + ',' + v)) { vu.add(u + ',' + v); pile.push([u, v]); } }
    const x0 = Math.min(...pts.map(p => p[0])), y0 = Math.min(...pts.map(p => p[1])), X = agX(s, x0), Y = agY(s, y0);
    for (const [a, b] of pts) {
      if (c === 'e') { const u = X + a - x0, v = Y + b - y0; if (u > 0 && u < NW - 1 && v > 1 && v < NH - 1) m[v][u] = c; continue; }   // escalier : une case (sa porte)
      for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) { const u = agX(s, a) + dx, v = agY(s, b) + dy; if (u > 0 && u < NW - 1 && v > 1 && v < NH - 1) m[v][u] = c; }   // 12/12 : meuble ×2
    }
  }
  LAYOUTS[s] = m.map(r => r.join(''));
  Sc.W = NW; Sc.H = NH;
  Sc.doors = Sc.doors.flatMap(d => { const o = { ...d }; let t = agT(s, d.x, d.y);
    if (L[d.y] && L[d.y][d.x] === 'e') { let x0 = d.x, y0 = d.y; while (L[y0 - 1] && L[y0 - 1][d.x] === 'e') y0--; while (L[d.y][x0 - 1] === 'e') x0--; t = { x: agX(s, x0) + d.x - x0, y: agY(s, y0) + d.y - y0 }; }   // l'escalier garde sa forme : sa porte suit sa case
    Object.assign(o, t); const wide = L[d.y] && L[d.y][d.x] === 'D' && d.x > 0 && d.x < W - 1; return wide ? [o, { ...o, x: t.x + 1 }] : [o]; });   // 12/12 : une porte de 2 cases en fait 4
}
Object.assign(SHOP_SPAWN, agC('shop_forge', { ...SHOP_SPAWN })); Object.assign(VENDOR_POS, agC('shop_forge', { ...VENDOR_POS }));   // 12/12 : arrivée dans une boutique et place du vendeur, sur le plan doublé (toutes les boutiques ont le même)
for (const [n, Sc] of Object.entries(SCENES)) for (const d of Sc.doors || []) if (AGRANDIS.has(d.to) && d.spawn && !d._ag) { d.spawn = agC(d.to, d.spawn); d._ag = 1; }
// 25/11 : chez un voisin, ses bâtiments (« house@2 »…) ont la même forme que les miens (12/12 : copiés après l'agrandissement).
for (const b of ['house', 'maison', 'grange', 'coop', 'barn', 'pigsty']) for (let l = 0; l < 4; l++) {
  if (SCENES[b]) SCENES[b + '@' + l] = { ...SCENES[b], doors: SCENES[b].doors.map(d => d.to === 'farm' ? { ...d, to: 'farm:' + l } : d) };
  if (LAYOUTS[b]) LAYOUTS[b + '@' + l] = LAYOUTS[b];
}
// 12/12 : la cachette de Manu (coffre en or) et les anciennes positions des pièces doublées (sauvegardes d'avant)
export const CACHE_CHEST_AT = agT('manu_cache', 3, 3);
export const INT_X2 = new Set([...Object.values(SHOP_OF).map(u => 'shop_' + u), 'shop_gare', 'clinique', 'resto', 'rouky', 'ranch_maison', 'ranch_etage', 'coop', 'pigsty', 'barn', 'manu_cache']);
export function intX2(sc, x, y) {   // ancienne position (plan simple) → plan doublé ; null si la scène n'a pas changé ou si la position est déjà au nouveau plan
  const b = typeof sc === 'string' ? sc.split('@')[0] : ''; if (!INT_X2.has(b) || !DIM0[b] || typeof x !== 'number' || typeof y !== 'number') return null;
  return x < DIM0[b].W && y < DIM0[b].H ? agC(b, { x, y }) : null;
}

// 08/12 (l'utilisateur : « les bâtiments du centre-ville sont petits ») : le centre-ville est agrandi deux fois (chaque case → 2 × 2).
// Les bâtiments, les rues et les places doublent ; le héros et les habitants gardent leur taille. Arbres, bancs, lampadaires et
// jardinières restent sur une case. Toutes les positions écrites pour l'ancien plan sont recalées une fois (TOWN_*, portes, arrivées ;
// places des habitants dans agrandir-npcs.js ; héros d'une ancienne sauvegarde : migrate).
export const TOWN_X2 = 2;
{
  const L = LAYOUTS.town, H = L.length, W = L[0].length, k = TOWN_X2, bat = new Set(Object.keys(TOWN_B)), seul = new Set(['T', 'f', 'b', 'L']);
  const m = Array.from({ length: H * k }, () => Array(W * k).fill('g'));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = L[y][x], v = [L[y][x - 1], L[y][x + 1], L[y - 1] && L[y - 1][x], L[y + 1] && L[y + 1][x]];
    const sol = seul.has(c) ? (v.includes('.') ? '.' : 'g') : c, garde = !(c === 'T' || c === 'f') || !v.includes('.');   // un arbre au bord d'une rue disparaît (la rue ne bute plus dessus)
    for (let dy = 0; dy < k; dy++) for (let dx = 0; dx < k; dx++) {
      let ch = dx === 0 && dy === 0 && garde ? c : sol;
      if (c === 'D') ch = (x === 0 && dx === 0) || (x === W - 1 && dx === k - 1) || (y === H - 1 && dy === k - 1) ? 'D' : (L[y][x + 1] === '=' || L[y][x - 1] === '=' ? '=' : '.');
      m[y * k + dy][x * k + dx] = ch;
    }
  }
  LAYOUTS.town = m.map(r => r.join(''));
  for (const b of Object.values(TOWN_B)) { b.x *= k; b.y *= k; b.w *= k; b.h *= k; }
  for (const a of [TOWN_STREET, TOWN_AVENUE, TOWN_SHOPS_ROW]) { a[0] *= k; a[1] = a[1] * k + k - 1; }
  TOWN_RING.cx *= k; TOWN_RING.cy *= k; TOWN_RING.r *= k;
  TOWN_PLAZA[0] *= k; TOWN_PLAZA[1] *= k; TOWN_PLAZA[2] = TOWN_PLAZA[2] * k + k - 1; TOWN_PLAZA[3] = TOWN_PLAZA[3] * k + k - 1;
  for (const p of [...TOWN_BENCHES, ...TOWN_LAMPS]) { p[0] *= k; p[1] *= k; }
  const Sc = SCENES.town; Sc.W = W * k; Sc.H = H * k;
  const neuves = [];
  for (const d of Sc.doors) {
    if (d.x === 0 || d.x === W - 1) { const X = d.x === 0 ? 0 : W * k - 1; d.x = X; const y0 = d.y * k; d.y = y0; neuves.push({ ...d, y: y0 + 1 }); }
    else if (d.y === H - 1) { const x0 = d.x * k; d.x = x0; d.y = H * k - 1; neuves.push({ ...d, x: x0 + 1 }); }
    else { d.x = d.x * k; d.y = d.y * k + k - 1; }   // porte d'un bâtiment : sur sa nouvelle rangée du bas
    if (d.spawn) d.spawn = { ...d.spawn };
  }
  Sc.doors.push(...neuves);
  const bord = (v, n) => v < 3 ? v : v > n - 3 ? v + n * (k - 1) : v * k;   // près d'un bord : même distance au bord ; ailleurs : ×2
  for (const S2 of Object.values(SCENES)) for (const d of S2.doors || []) if (d.to === 'town' && d.spawn && !d._x2) { d.spawn = { x: bord(d.spawn.x, W), y: bord(d.spawn.y, H) }; d._x2 = 1; }
  for (const d of Sc.doors) for (let y = d.y - 3; y <= d.y + 3; y++) for (let x = d.x - 3; x <= d.x + 3; x++) if (m[y] && m[y][x] === 'T') m[y][x] = 'h';   // pas d'arbre près d'une sortie
  // 18/12 : centre-ville resserré : chaque arrivée en ville se cale devant la porte de la ville qui mène à la scène d'où l'on vient
  for (const [nom, S2] of Object.entries(SCENES)) for (const d of S2.doors || []) if (d.to === 'town') {
    const ds = Sc.doors.filter(t => t.to === nom); if (!ds.length) continue;
    const t = ds.reduce((p, q) => (Math.abs(q.y - d.spawn.y) + Math.abs(q.x - d.spawn.x) < Math.abs(p.y - d.spawn.y) + Math.abs(p.x - d.spawn.x) ? q : p));
    d.spawn = t.x === 0 ? { x: 1.6, y: t.y + .6 } : t.x === W * k - 1 ? { x: W * k - 1.6, y: t.y + .6 } : t.y === H * k - 1 ? { x: t.x + .5, y: H * k - 1.8 } : { x: t.x + .5, y: t.y + 1.8 };
  }
  // 12/12 (l'utilisateur : « les routes du centre-ville doivent être deux fois moins larges ») : chaque route pavée est amincie de moitié
  // (largeur = la plus courte des deux longueurs de pavé qui traversent la case), centrée ; l'herbe qui prend la place se traverse comme avant ; les abords des sorties et les ponts ne changent pas.
  {
    const NH = m.length, NW = m[0].length, rt = (x, y) => m[y] && m[y][x] === '.', hr = [], vr = [], garde = m.map(r => r.slice());
    for (let y = 0; y < NH; y++) { hr[y] = []; for (let x = 0; x < NW; x++) { if (!rt(x, y) || (x && rt(x - 1, y))) continue; let e = x; while (rt(e + 1, y)) e++; for (let i = x; i <= e; i++) hr[y][i] = [i - x, e - x + 1]; } }
    for (let x = 0; x < NW; x++) { for (let y = 0; y < NH; y++) { if (!rt(x, y) || (y && rt(x, y - 1))) continue; let e = y; while (rt(x, e + 1)) e++; for (let i = y; i <= e; i++) (vr[i] ||= [])[x] = [i - y, e - y + 1]; } }
    for (let y = 6; y < NH - 6; y++) for (let x = 6; x < NW - 6; x++) {
      if (!rt(x, y) || Object.values(TOWN_B).some(b => y === b.y + b.h && x >= b.x - 1 && x <= b.x + b.w)) continue;   // le trottoir devant chaque porte reste pavé
      const h = hr[y][x], v = vr[y][x], [i, w] = h[1] <= v[1] ? h : v;
      if (w > 12) continue;   // les places (pavé large) ne changent pas
      const kp = Math.max(1, Math.ceil(w / 2)), d0 = Math.floor((w - kp) / 2);
      if (i < d0 || i >= d0 + kp) garde[y][x] = 'g';
    }
    for (let y = 0; y < NH; y++) m[y] = garde[y];
    // 14/12 : nettoyage des croisements (défauts vus en capture) : on comble les encoches (herbe entourée de pavé sur 3 côtés)
    // et on retire les bouts de pavé sans issue (moignons de 1 à 3 cases), sauf devant une porte et près des bords.
    const devant = (x, y) => Object.values(TOWN_B).some(b => y >= b.y + b.h && y <= b.y + b.h + 1 && x >= b.x - 1 && x <= b.x + b.w);
    const n4 = (x, y) => (m[y][x - 1] === '.') + (m[y][x + 1] === '.') + (m[y - 1][x] === '.') + (m[y + 1][x] === '.');
    for (let k = 0; k < 2; k++) for (let y = 6; y < NH - 6; y++) for (let x = 6; x < NW - 6; x++) if (m[y][x] === 'g' && n4(x, y) >= 3) m[y][x] = '.';
    for (let k = 0; k < 3; k++) { const o = []; for (let y = 6; y < NH - 6; y++) for (let x = 6; x < NW - 6; x++) if (m[y][x] === '.' && n4(x, y) <= 1 && !devant(x, y)) o.push([x, y]); for (const [x, y] of o) m[y][x] = 'g'; }
  }
  LAYOUTS.town = m.map(r => r.join(''));
}

// 08/12 (l'utilisateur : « les chemins de la zone résidentielle sont trop larges ») : rues de 2 cases, liaisons de 2 cases,
// une allée d'une case devant chaque porte. Les sorties (nord, sud) gardent leur largeur.
{
  const L = LAYOUTS.quartier.map(r => r.split('')), H = L.length, W = L[0].length, Q = QUARTIER;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (L[y][x] === '.') L[y][x] = 'g';
  const pave = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (L[y] && L[y][x] === 'g') L[y][x] = '.'; };
  pave(21, 1, 23, 2); pave(22, 3, 23, 6);                 // depuis la sortie nord
  pave(6, 7, 31, 8);                                       // rue du haut
  pave(18, 9, 19, 15);                                     // liaison haut ↔ milieu
  pave(3, 16, 36, 17);                                     // rue du milieu
  pave(14, 18, 15, 26);                                    // liaison milieu ↔ bas
  pave(3, 27, 33, 28);                                     // rue du bas
  pave(15, 29, 21, 29);                                    // devant la sortie sud
  for (const h of Object.values(Q)) if (h && h.door != null && h.w) {   // allée d'une case de chaque porte jusqu'à sa rue
    const y0 = h.y + (h.porch ? 4 : 3), rue = y0 <= 7 ? 7 : y0 <= 16 ? 16 : 27;
    pave(h.door, y0, h.door, rue);
  }
  LAYOUTS.quartier = L.map(r => r.join(''));
}

// 11/12 (l'utilisateur : « les portes du saloon et du restaurant sont légèrement décalées ») : chaque porte de bâtiment du
// centre-ville est sur la case du milieu (townDoorX), le dessin est centré sur cette case, et on ressort pile devant.
// Position de la porte DANS chaque dessin (0 = bord gauche, 1 = bord droit), relevée à l'œil sur chaque image le 11/12.
export const TOWN_PORTE = { E: .70, J: .53, G: .38, A: .40, I: .48, O: .33, V: .37, Y: .65, Q: .50, R: .68, W: .49, U: .47, Z: .42, P: .49, K: .41, B: .48, N: .35, M: .50 };
const LARGEUR_K = { Q: .72 };   // comme TOWN_BAT.k (decors.js)
export const townDoorX = b => {
  const k = Object.keys(TOWN_B).find(q => TOWN_B[q] === b), f = TOWN_PORTE[k];
  if (f == null) return b.x + Math.floor(b.w / 2);
  const W = (b.w + .6) * 16 * (LARGEUR_K[k] || 1), px = (b.x + b.w / 2) * 16 + (f - .5) * W;   // le dessin est centré sur le bâtiment
  return Math.max(b.x, Math.min(b.x + b.w - 1, Math.floor(px / 16)));
};
for (const b of Object.values(TOWN_B)) {
  const d = SCENES.town.doors.find(o => o.x >= b.x && o.x < b.x + b.w && o.y >= b.y && o.y < b.y + b.h); if (!d) continue;
  d.x = townDoorX(b);
  const back = SCENES[d.to] && (SCENES[d.to].doors || []).find(o => o.to === 'town');
  if (back && back.spawn) back.spawn = { x: d.x + .5, y: back.spawn.y };
}

// 14/12 (demande de l'utilisateur) : la tour de Merlin, au pied de la montagne (côté est du grand col), et la porte scellée
// des mines, dans le massif de l'ouest. La porte des mines ne s'ouvre qu'avec la magie (systems/magie.js, actions.js).
export const TOUR_MERLIN = { x: 50, y: 13, w: 4, h: 5 };       // emprise de la tour dans la montagne (porte au milieu du bas)
export const PORTE_MINES = { x: 13, y: 16, w: 2 };             // la porte de pierre (2 cases), roche au-dessus
LAYOUTS.tour_merlin = [
  '################',
  '#WWWWWWWWWWWWWW#',
  '#LL....LL....LL#',
  '#..............#',
  '#...P......P...#',
  '#......TT......#',
  '#......TT......#',
  '#..............#',
  '#LL..........LL#',
  '#..............#',
  '#######DD#######'
];
SCENES.tour_merlin = { W: 16, H: 11, doors: [7, 8].map(x => ({ x, y: 10, to: 'montagne', spawn: { x: TOUR_MERLIN.x + 2, y: TOUR_MERLIN.y + TOUR_MERLIN.h + .6 } })) };
{
  const L = LAYOUTS.montagne.map(r => r.split('')), T0 = TOUR_MERLIN, P = PORTE_MINES;
  // (« n » = neige épaisse, infranchissable ; « . » = chemin) : un chemin de la route jusqu'à la tour, et jusqu'à la porte des mines
  for (let y = T0.y + T0.h; y <= 20; y++) for (let x = T0.x + 1; x <= T0.x + 2; x++) L[y][x] = '.';
  for (let y = 19; y <= 20; y++) for (let x = 40; x <= T0.x + 2; x++) L[y][x] = '.';
  for (let y = P.y + 1; y <= 19; y++) for (let x = P.x; x < P.x + P.w; x++) L[y][x] = '.';
  for (let y = T0.y; y < T0.y + T0.h; y++) for (let x = T0.x; x < T0.x + T0.w; x++) L[y][x] = '^';
  for (let y = P.y - 3; y < P.y; y++) for (let x = P.x - 1; x <= P.x + P.w; x++) L[y][x] = '^';
  const dx = T0.x + 1; L[T0.y + T0.h - 1][dx] = 'D'; L[T0.y + T0.h - 1][dx + 1] = 'D';
  for (let k = 0; k < P.w; k++) L[P.y][P.x + k] = 'D';
  LAYOUTS.montagne = L.map(r => r.join(''));
  SCENES.montagne.doors.push({ x: dx, y: T0.y + T0.h - 1, to: 'tour_merlin', spawn: { x: 7.5, y: 9.2 } }, { x: dx + 1, y: T0.y + T0.h - 1, to: 'tour_merlin', spawn: { x: 8.5, y: 9.2 } });
  for (let k = 0; k < P.w; k++) SCENES.montagne.doors.push({ x: P.x + k, y: P.y, to: 'mines', spawn: { x: 1.8, y: 18.1 } });
}

// 20/12 : les deux foyers du flash-back de Myst (8 cœurs), copies de l'intérieur de sa maison
for (const k of ['foyer_a', 'foyer_b']) { SCENES[k] = { ...SCENES.myst, doors: SCENES.myst.doors.map(d => ({ ...d })) }; LAYOUTS[k] = LAYOUTS.myst.slice(); }
