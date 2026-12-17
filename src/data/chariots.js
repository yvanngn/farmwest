// 17/12 (demande de l'utilisateur) : les chariots cassés qu'on démonte dans le décor. Pièces rares : vente assez chère, ou
// agrandissement du sac. 💡 = valeur proposée par Claude, à régler.
// Zones et chances : plus c'est isolé, plus on a de chances d'en croiser un (17/12, l'utilisateur). 💡 poids
export const CHARIOT_POIDS = { montagne: 4, port: 4, route_est: 3, plage: 3, route: 2, ranch: 2, route_ville: 1, rondpoint: 1 };
export const CHARIOT_ZONES = Object.keys(CHARIOT_POIDS);
export const CHARIOT_MAX = 3;           // 17/12 (l'utilisateur) : trois à la fois sur toute la carte, un seul par zone ; à augmenter si la carte grandit
export const CHARIOT_PERDU = .12;        // 18/12 (l'utilisateur : rare) : 💡 un chariot sur huit environ cache un objet perdu (data/debut.js)
export const CHARIOT_CHANCE = .4;       // chaque matin : un nouveau tous les 2 ou 3 jours
export const CHARIOT_DAYS = 6;          // 💡 il reste 6 jours
export const CHARIOT_FROM = 3;          // 💡 le tout premier arrive au jour 3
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
export const SAC_STEP = 2, SAC_PALIERS = 2;   // 17/12 (l'utilisateur) : de 12 à 16 places pour l'instant, d'autres paliers plus tard
