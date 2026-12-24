// 24/12 (histoire validée par l'utilisateur) : « L'étoile de Rose », l'histoire de Jojo, le shérif veuf.
// Rose, sa femme, est morte il y a des années dans l'attaque d'une diligence ; le coupable : Lincoln, un vieux cow-boy qui a
// toujours échappé à la justice (bandit ajouté par l'utilisateur). 2 : le médaillon · 4 : les fleurs sur la tombe ·
// 6 : l'entraînement au tir (bouteilles) · 8 : Lincoln, caché dans le dédale · 10 : la paix, et l'étoile d'adjoint.
// 🆕 textes de Claude, à valider ; 💡 lieux, quantités, chiffres.
export const JOJO_ETAPES = [
  { id: 'medaillon', h: 2, titre: 'Le médaillon', demande: { medaillon_rose: 1 },
    lignes: ['J’ai perdu quelque chose de précieux pendant ma dernière patrouille. Un médaillon, avec le portrait de ma femme, Rose.', 'Ça a dû tomber sur le sentier de la montagne. Mes yeux ne sont plus ce qu’ils étaient… Tu jetterais un œil ?'],
    fin: ['Mon médaillon ! Tu l’as retrouvé…', 'Regarde-la. Rose. Elle riait tout le temps. Merci, vraiment.'] },
  { id: 'fleurs', h: 4, titre: 'Des fleurs pour Rose', demande: { coquelicot: 5 },
    lignes: ['Chaque printemps, je fleuris la tombe de Rose, au cimetière. Mais mes genoux ne veulent plus monter jusque-là.', 'C’étaient ses fleurs préférées, les coquelicots. Tu m’en apporterais 5 ? Je te dirai où les poser.'],
    fin: ['Elles sont belles. Pose-les sur sa tombe, la première en haut à gauche, celle sous le vieil arbre.', 'Et dis-lui… dis-lui que le vieux Jojo pense à elle.'] },
  { id: 'tir', h: 6, titre: 'Les leçons du shérif', demande: null,
    lignes: ['Tu sais, j’étais le meilleur tireur du territoire. Il serait temps que je transmette tout ça.', 'Viens, j’ai aligné des bouteilles sur la barrière. Touches-en cinq, et je t’apprends à viser juste.'],
    fin: ['Pas mal du tout ! Garde le poignet souple, et regarde au-delà de la cible.', 'Tes coups toucheront plus souvent leur point faible maintenant.'] },
  { id: 'lincoln', h: 8, titre: 'La vieille affaire', demande: null,
    lignes: ['Il faut que je te dise. Rose n’est pas morte de maladie. Elle était dans la diligence que Lincoln a attaquée, il y a quinze ans.', 'Lincoln… un vieux cow-boy qui a toujours filé entre les doigts de la justice. Hier, on l’a vu entrer dans le dédale.', 'Je suis trop vieux pour le courser. Toi, tu peux. Ramène-le-moi.'],
    fin: ['Tu l’as eu… Lincoln, enfin derrière les barreaux.', 'Quinze ans. Quinze ans que j’attendais ce jour. Merci.'] },
  { id: 'paix', h: 10, titre: 'L’étoile de Rose', demande: null,
    lignes: ['Depuis que Lincoln est en cellule, je dors mieux. Je crois que Rose peut se reposer, elle aussi.', 'Tiens. C’est mon ancienne étoile d’adjoint. Rose l’avait astiquée le jour où je l’ai eue.', 'Porte-la. Et viens avec moi au cimetière, un de ces jours. On lui portera des fleurs, tous les deux.'],
    cadeau: ['etoile_adjoint', 1] }
];
export const JOJO_TXT = {
  medaillon: '💛 Un médaillon dans l’herbe… le portrait d’une femme souriante.',
  tombe: '🌸 Tu poses les fleurs sur la tombe de Rose.',
  tombeDeja: 'Les fleurs de Rose sont toujours là.',
  lincoln: 'Lincoln : « Le vieux Jojo t’envoie ? Personne ne m’a jamais attrapé, gamin(e). »',
  lincolnPerdu: 'Lincoln s’enfuit plus loin dans le dédale… Reviens plus fort(e).',
  plusTard: 'Reviens me voir quand tu veux.',
  // le jeu des bouteilles
  jeuInfo: 'Le viseur glisse le long de la barrière : tire quand il est sur une bouteille. 5 bouteilles, 7 balles.',
  jeuTirer: '🔫 Tirer',
  jeuEtat: 'Bouteilles : {b} / 5 · balles : {m}',
  jeuTouche: '💥 Touché !', jeuRate: 'Raté…'
};
// Lieux (💡) : le médaillon sur le sentier de la montagne, la tombe de Rose (la première en haut à gauche du cimetière), la cache de Lincoln dans le dédale
export const MEDAILLON = { scene: 'mont_sentier', x: 31, y: 15 };
export const TOMBE_ROSE = { scene: 'cimetiere', x: 4, y: 4 };
export const CACHE_LINCOLN = { scene: 'dedale', x: 57, y: 26 };
export const PRECISION = 0.08;   // 💡 +8 % de coups critiques après les leçons de Jojo
