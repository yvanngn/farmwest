// 27/11 (soir) : les meubles de la maison (voir src/systems/furniture.js). 💡 formes, coûts, niveaux.
// 12/12 : cabane doublée, meubles ×2 : w × h en cases (sans rotation ; 2 cases = ce qu'était 1 case avant) ; walk : on marche dessus (tapis) ; lvl : niveau qui ouvre la recette à l'établi
export const FURN = {
  tabouret: { n: 'Tabouret', i: '🪑', w: 2, h: 2, in: { wood: 4 }, lvl: 1, col: '#a8774a' },
  caisse: { n: 'Caisse en bois', i: '📦', w: 2, h: 2, in: { wood: 6 }, lvl: 1, col: '#8a5a32' },
  plante: { n: 'Plante en pot', i: '🪴', w: 2, h: 2, in: { wood: 2, stone: 2 }, lvl: 1, col: '#3e8a34' },
  table: { n: 'Table en bois', i: '🍽️', w: 4, h: 2, in: { wood: 12 }, lvl: 2, col: '#9a6a3a' },
  chaise: { n: 'Chaise', i: '🪑', w: 2, h: 2, in: { wood: 6 }, lvl: 2, col: '#8a5a32' },
  armoire: { n: 'Armoire', i: '🚪', w: 4, h: 2, in: { wood: 20 }, lvl: 3, col: '#6b4226' },
  etagere: { n: 'Étagère à livres', i: '📚', w: 4, h: 2, in: { wood: 10 }, lvl: 3, col: '#7a4e2a' },
  tapis: { n: 'Tapis de paille', i: '🟨', w: 6, h: 4, walk: true, in: { hay: 4 }, lvl: 3, col: '#d8b860' },
  lanterne: { n: 'Lanterne', i: '🏮', w: 2, h: 2, in: { stone: 4, wood: 2 }, lvl: 4, col: '#e8a040' },
  cheminee: { n: 'Cheminée', i: '🔥', w: 4, h: 2, in: { stone: 30, wood: 10 }, lvl: 4, col: '#8a8078' }
};
