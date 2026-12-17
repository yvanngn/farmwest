// Bâtiments délabrés au début : on les rafistole en déposant bois et pierres (jauges).
export const REPAIRS = {
  house: { n: 'La cabane', need: { wood: 40, stone: 15 }, x0: 18, y0: 4, x1: 24, y1: 8 },   // 07/12 : à droite ; 05/12 : cabane 7 × 5, plus au sud
  house2: { n: 'Agrandir la cabane', need: { wood: 80, stone: 30 }, x0: 18, y0: 4, x1: 24, y1: 7, after: 'house' },   // sans la rangée de la porte (on doit pouvoir entrer)   // 18/11 : quête secondaire, le double de la cabane ; 19/11 : coûts divisés par 2
  home: { n: 'Agrandir la maison', need: {}, x0: 18, y0: 4, x1: 24, y1: 7, after: 'house2' },   // 27/11 (lot 8) : la maison qui grandit (coût par niveau : systems/home.js)
  grange: { n: 'La grange', need: { wood: 60, stone: 30 }, x0: 29, y0: 4, x1: 34, y1: 8 }   // 07/12 (soir) : à l'est de la cabane   // 💡 quantités ; 04/12 (chantier 4, U1, accord de l'utilisateur) : 100 bois / 60 pierres → 60 / 30 (rafistolée au jour 13 en médiane : la pelle et le premier champ arrivaient trop tard)
};
export const REPAIR_STEP = 5;   // 05/12 (l'utilisateur) : 5 par 5 (jamais plus que ce qu'on a ni que ce qui manque)   // 1 bois et 1 pierre par coup de marteau : c'est long au début (demande de l'utilisateur)
// Outils posés dehors au début : la pioche contre la grange, la hache au pied du grand arbre de la ferme (Farmwest).
export const FIELD_TOOLS = [
  { tool: 'pick', x: 35, y: 6, n: 'la pioche', i: '⛏️' },   // 07/12 (soir) : contre le mur est de la grange, à l'est de la cabane
  { tool: 'axe', x: 7, y: 10, n: 'la hache', i: '🪓' }   // lot 8 : plantée dans le tronc du grand arbre (case d'action à droite du tronc)
];
export const AXE_GROVE = [[3, 8], [10, 8], [4, 13], [10, 13], [2, 12], [11, 6]];   // 17/12 : 4 cases plus bas, avec l'arbre   // 08/12 : au nord-ouest
// Farmwest : chaque ferme a un grand arbre incassable ; la hache est plantée dans son tronc (lot 8).
export const BIG_TREE = { x: 6, y: 9 };   // 17/12 (l'utilisateur) : 4 cases plus bas, le cadre du haut à gauche le cachait   // 08/12 (l'utilisateur) : au nord-ouest de la ferme, facile à trouver (il comble le coin vide)
// Arrivée en train : quai de la gare, à l'ouest de la ferme.
const ARRIVAL = { x: 2.0, y: 20.6 };
