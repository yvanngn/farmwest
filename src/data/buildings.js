// Bâtiments vendus par le charpentier. 27/11 (lot 7 du patch 0.3.0, choix de l'utilisateur) : plus d'emplacement imposé : on les
// place soi-même sur sa ferme (mode placement), construits avec le menuisier contre du bois et de la pierre (💡 quantités).
// x0..x1 = largeur (et emplacement d'origine, pour les anciennes parties) ; 2 rangées de haut ; la porte au milieu du bas.
// x0..x1 = colonnes occupées (lignes 6 et 7). Chaque bâtiment a un intérieur avec sa mangeoire.
export const BUILDINGS = {
  // 04/12 (décision de l'utilisateur) : les bâtiments s'achètent chez Harry, en argent (poulailler 1 500 $ dès le niveau 3 ; les autres 💡)
  coop: { n: 'Poulailler', un: 'un poulailler', plein: 'Poulailler complet', i: '🐔', x0: 8, x1: 10, cost: { money: 1500, wood: 0, stone: 0 }, lvl: 3, inSpawn: { x: 4.5, y: 5.4 }, cap: 8, for: 'poules et lapins', door: true },
  pigsty: { n: 'Porcherie', un: 'une porcherie', plein: 'Porcherie complète', i: '🐷', x0: 12, x1: 14, cost: { money: 2500, wood: 0, stone: 0 }, lvl: 4, inSpawn: { x: 5.5, y: 5.4 }, cap: 6, for: 'cochons', door: true },
  kennel: { n: 'Chenil', un: 'un chenil', plein: 'Chenil complet', i: '🐕', x0: 37, x1: 38, cost: { money: 1000, wood: 0, stone: 0 }, lvl: 3, cap: 3, for: 'chiens' },   // 07/12 (soir) : places par défaut hors de la grange
  barn: { n: 'Bergerie', un: 'une bergerie', plein: 'Bergerie complète', i: '🐑', x0: 2, x1: 5, cost: { money: 3500, wood: 0, stone: 0 }, lvl: 5, inSpawn: { x: 5.5, y: 6.4 }, cap: 6, for: 'moutons', door: true }
};
export const BUILD_Y0 = 6, BUILD_Y1 = 7;

// Établi de la maison : cassé au début, le charpentier le répare (💡 coût proposé par Claude).
export const WORKBENCH = { n: "Réparer l'établi", i: '🛠️', cost: { money: 800, wood: 20, stone: 5 } };

// Emplacements de ferme de départ autour du village : un par joueur (multijoueur).
// En solo, les autres restent « libres » mais sont déjà visibles sur la carte de la région.
// Les 4 fermes des joueurs, côte à côte en haut à gauche de la région, séparées par des chemins en croix.
export const FARM_LOTS = [
  // 19/11 : nouvelle disposition (voir docs/ROADMAP.md, lot 23) : la ferme principale au nord de la place du panneau,
  // la ferme du Sud-Ouest à l'ouest de la place, la ferme de l'Ouest à l'ouest de la principale, la ferme du Nord-Ouest au-dessus.
  { id: 0, n: 'La ferme principale', c: 1, r: 1 },
  { id: 1, n: 'Ferme du Sud-Ouest', c: 0, r: 2 },
  { id: 2, n: 'Ferme de l’Ouest', c: 0, r: 1 },
  { id: 3, n: 'Ferme du Nord-Ouest', c: 0, r: 0 }
];
// 19/11 : sorties de chaque ferme (N, S, E, O) : n° de ferme voisine ou zone ; absent = fermé (haie, barrière, falaise)
export const FARM_LINKS = {
  0: { N: 'sentier', S: 'rondpoint', E: 'clairiere', W: 2 },   // 04/12 : à l'est, la grande clairière (puis la forêt)   // 04/12 : au nord, le sentier (carrière et cimetière)
  1: { N: 2, E: 'rondpoint' },   // 05/12 : la place et le rond-point ont échangé leur place
  2: { N: 3, S: 1, E: 0 },
  3: { S: 2 }   // 29/11 : plus de porte vers la carrière : le seul chemin part du nord de la ferme principale
};
