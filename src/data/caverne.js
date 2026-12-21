// 17/12 (demande de l'utilisateur) : le chemin principal de la Caverne sombre est fixe et court ; on reconnaît ses salles. Sur le côté
// (passage au nord de chaque salle), des galeries tirées au hasard, pour le butin. prof = difficulté des monstres. 💡 plan et valeurs
export const CHEMIN = [
  { id: 'entree', n: 'L’entrée', type: 'monstres', seed: 1207, prof: 0 },
  { id: 'billy', n: 'Le camp aux tartes', type: 'monstres', seed: 4421, prof: 1, repaire: 'billy', lieu: true },
  { id: 'roi', n: 'L’antre du Roi des slimes', type: 'monstres_boss', seed: 9043, prof: 2, boss: 'roi_slime', lieu: true },
  { id: 'racines', n: 'La galerie des racines', type: 'pierre_arbres', seed: 15331, prof: 4 },
  { id: 'rosa', n: 'Le camp de Calamity', type: 'monstres', seed: 20011, prof: 5, repaire: 'rosa', lieu: true },
  { id: 'golem', n: 'L’antre du Golem', type: 'monstres_boss', seed: 27103, prof: 7, boss: 'golem', lieu: true },
  { id: 'rocs', n: 'La galerie des rocs', type: 'monstres_pierre', seed: 33029, prof: 8 },
  { id: 'vautour', n: 'Le repaire de Jessie', type: 'monstres', seed: 41017, prof: 10, repaire: 'vautour', lieu: true },
  { id: 'balton', n: 'Le campement des Balton', type: 'monstres', seed: 2718, prof: 11, repaire: 'balton', lieu: true },
  { id: 'reine', n: 'L’antre de la Reine araignée', type: 'monstres_boss', seed: 48271, prof: 12, boss: 'reine_araignee', lieu: true },
  { id: 'cristal', n: 'Le gouffre de cristal', type: 'monstres_boss', seed: 55109, prof: 14, boss: 'millepattes', lieu: true }   // 22/12 : quête du train
];
export const CAVERNE_TXT = {
  entre: '🗡️ {n} ({i} / {total})', cote: '🕯️ Une galerie inconnue… ({n})', fond: 'Le fond de la caverne. On ne va pas plus loin.', raccourci: '🛗 Le monte-charge s’arrête maintenant ici !',
  ascenseur: ['Un vieux monte-charge de mineur grince dans l’ombre. Où veux-tu descendre ?'], titre: '🛗 Le monte-charge', entree: 'L’entrée (à pied)', repos: 'Le maître des lieux n’est pas là. Il reviendra demain.'
};
