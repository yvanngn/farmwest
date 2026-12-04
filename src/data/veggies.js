// 27/11 (lot 4 du patch 0.3.0, [6], demande de l'utilisateur) : légumes de saison vendus en graines au magasin général de Michou
// (5 paquets de graines par saison). Choix des légumes, prix et temps de pousse : 💡 (proposés par Claude, à valider).
// Saisons : 0 printemps, 1 été, 2 automne, 3 hiver. grow : secondes réelles (comme le maïs et la carotte).
export const VEGGIES = [
  // printemps
  { id: 'carrot', s: 0 },   // (existait déjà)
  { id: 'radis', n: 'Radis', i: '🔴', s: 0, p: 8, buy: 6, grow: 90, c: '#d8404a' },
  { id: 'petits_pois', n: 'Petits pois', i: '🫛', s: 0, p: 10, buy: 8, grow: 150, c: '#6ab04a' },
  { id: 'laitue', n: 'Laitue', i: '🥬', s: 0, p: 10, buy: 8, grow: 120, c: '#8ac85a' },
  { id: 'epinard', n: 'Épinard', i: '🌿', s: 0, p: 11, buy: 9, grow: 150, c: '#3a8a3a' },
  // été
  { id: 'tomate', n: 'Tomate', i: '🍅', s: 1, p: 14, buy: 12, grow: 200, c: '#e0402a' },
  { id: 'courgette', n: 'Courgette', i: '🥒', s: 1, p: 12, buy: 10, grow: 180, c: '#4a8a3a' },
  { id: 'poivron', n: 'Poivron', i: '🫑', s: 1, p: 15, buy: 12, grow: 220, c: '#4ab04a' },
  { id: 'concombre', n: 'Concombre', i: '🥒', s: 1, p: 12, buy: 10, grow: 180, c: '#5aa04a' },
  { id: 'haricot', n: 'Haricot vert', i: '🫘', s: 1, p: 11, buy: 9, grow: 160, c: '#6aa84a' },
  // automne
  { id: 'citrouille', n: 'Citrouille', i: '🎃', s: 2, p: 22, buy: 16, grow: 300, c: '#e8842a' },
  { id: 'pomme_de_terre', n: 'Pomme de terre', i: '🥔', s: 2, p: 10, buy: 8, grow: 180, c: '#c8a06a' },
  { id: 'poireau', n: 'Poireau', i: '🌱', s: 2, p: 12, buy: 10, grow: 200, c: '#9ac86a' },
  { id: 'betterave', n: 'Betterave', i: '🟣', s: 2, p: 12, buy: 10, grow: 180, c: '#8a2a4a' },
  { id: 'chou', n: 'Chou', i: '🥦', s: 2, p: 14, buy: 11, grow: 240, c: '#6aa04a' },
  // hiver
  { id: 'navet', n: 'Navet', i: '⚪', s: 3, p: 10, buy: 8, grow: 160, c: '#e8e0e8' },
  { id: 'panais', n: 'Panais', i: '🥕', s: 3, p: 12, buy: 10, grow: 200, c: '#e8d8a0' },
  { id: 'oignon', n: 'Oignon', i: '🧅', s: 3, p: 9, buy: 7, grow: 150, c: '#c88a4a' },
  { id: 'ail', n: 'Ail', i: '🧄', s: 3, p: 10, buy: 8, grow: 150, c: '#f0ece0' },
  { id: 'chou_frise', n: 'Chou frisé', i: '🥬', s: 3, p: 13, buy: 10, grow: 220, c: '#3a7a4a' }
];
// 04/12 (demande de l'utilisateur) : la compétence 🌾 Agriculture. Au niveau 1 : blé et maïs. Chaque niveau de 2 à 5 débloque
// des légumes (un nouveau par saison, deux au niveau 5, + l'arbre fruitier), chacun un peu plus long à pousser que le maïs,
// et un peu plus long à chaque niveau. Ils ne se sèment toujours qu'à leur saison. 💡 répartition proposée par Claude.
export const AGRI_GROW = { 2: 200, 3: 240, 4: 280, 5: 320 };   // secondes (le maïs : 180)
for (let s = 0; s < 4; s++) VEGGIES.filter(v => v.s === s).sort((a, b) => (a.grow || 120) - (b.grow || 120)).forEach((v, i) => { v.lvl = [2, 3, 4, 5, 5][i]; v.grow = AGRI_GROW[v.lvl]; });
export const vegLevel = id => (VEGGIES.find(v => v.id === id) || {}).lvl || 1;
export const seedOf = id => id + '_seed';
export const seasonSeeds = season => VEGGIES.filter(v => v.s === season).map(v => seedOf(v.id));
