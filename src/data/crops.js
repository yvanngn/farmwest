import { VEGGIES } from './veggies.js';
// Cultures façon Hay Day : grow = secondes réelles, yield = quantité récoltée.
export const CROPS = {
  wheat: { grow: 1200, days: 1, yield: 2, extra: { straw: 3 }, c: '#e6c34a' },   // 18/11 : 1 jour (≈ 20 min, ou le lendemain matin) ; 💡 + 3 pailles par carré
  corn: { grow: 180, yield: 2, c: '#f2d13b' },
  carrot: { grow: 120, yield: 2, c: '#ef7b2a' },
  hay: { grow: 90, yield: 3, c: '#c9b04a' }   // foin : nourriture des animaux
};
for (const v of VEGGIES) if (v.n) CROPS[v.id] = { grow: v.grow, yield: 2, c: v.c };
CROPS.carrot.grow = VEGGIES.find(v => v.id === 'carrot').grow;   // 04/12 : la carotte suit la règle des niveaux d'agriculture
// 04/12 : l'arbre fruitier (agriculture niveau 5) : 3 jours pour grandir, puis des pommes tous les 2 jours, sans le replanter
CROPS.pommier = { grow: 3600, regrow: 2400, yield: 4, fruit: 'pomme', tree: true, c: '#3a8a3a' };   // 27/11 : légumes de saison (data/veggies.js)
