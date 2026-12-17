// 17/12 (demande de l'utilisateur) : les chariots cassés qu'on démonte dans le décor. Pièces rares : vente assez chère, ou
// agrandissement du sac. 💡 = valeur proposée par Claude, à régler.
export const CHARIOT_ZONES = ['route', 'route_ville', 'route_est', 'ranch', 'rondpoint'];   // 💡 bords de route
export const CHARIOT_CHANCE = 1 / 3;    // 💡 chaque matin, s'il n'y en a pas
export const CHARIOT_DAYS = 3;          // 💡 il reste 3 jours
export const CHARIOT_FROM = 3;          // 💡 le tout premier est là au jour 3
export const CHARIOT_W = 3;             // cases au sol
export const CHARIOT_HP = 4;            // 💡 coups de marteau par étape
// Les trois étapes, dans l'ordre : la pièce obtenue et le bois récupéré en plus.
export const CHARIOT_STEPS = [
  { id: 'roues', part: 'chariot_fer', wood: 1 },
  { id: 'bache', part: 'chariot_toile', wood: 0 },
  { id: 'caisse', part: 'chariot_clous', wood: 4 }
];
export const PARTS = CHARIOT_STEPS.map(s => s.part);
// Agrandir le sac : +2 places à chaque palier ; le palier n demande n pièces de chaque sorte.
export const SAC_STEP = 2, SAC_PALIERS = 6;   // 💡 de 12 à 24 places
