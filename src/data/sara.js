// 25/12 (histoire de l'utilisateur) : Sara. Petite, elle voulait devenir soigneuse animalière. Farmwest cherchait une soigneuse pour
// remplacer Amy, malade ; la maladie était plus grave, Sara s'est attachée à Amy, qui est morte. Le soir, Sara étudie la médecine avec
// Hailey et fait des essais ; à contrecœur, un essai sur un lapin, qui finit mal : elle arrête les essais sur les animaux. Elle hésite
// à les faire sur les prisonniers, puis demande au héros des monstres comme cobayes ; ensuite, elle en redemande régulièrement.
// 🆕 textes de Claude, à valider ; 💡 lieux, quantités, récompenses.
export const SARA_ETAPES = [
  { id: 'amy', h: 2, titre: 'Amy', demande: { bleuet: 3 },
    lignes: ['Quand je suis arrivée à Farmwest, c’était pour remplacer Amy, la soigneuse. Elle était malade… juste pour quelques semaines, on m’avait dit.', 'C’était plus grave. J’ai eu le temps de m’attacher à elle, et puis elle est partie.', 'Elle adorait les bleuets. Tu m’en trouverais 3 ? Je n’ai pas le courage d’aller au cimetière.'],
    fin: ['Merci. Pose-les sur sa tombe, s’il te plaît. Au milieu, dans la rangée du bas.'] },
  { id: 'etudes', h: 4, titre: 'Les leçons de Hailey', demande: { berry: 10, tisane: 2 },
    lignes: ['Le soir, j’étudie la médecine avec Hailey. Si j’avais su soigner, peut-être qu’Amy…', 'On prépare un remède. Il nous manque 10 baies et 2 tisanes fleuries. Tu nous aiderais ?'],
    fin: ['Le remède est prêt. Maintenant, il faudrait l’essayer… et ça, ça me fait peur.'] },
  { id: 'lapin', h: 6, titre: 'L’essai', demande: { lapin_sauvage: 1 },
    lignes: ['Hailey dit qu’il faut essayer le remède sur un animal avant de le donner à quelqu’un. Je déteste ça.', 'Il y a des lapins sauvages dans la prairie de la montagne. Ramène-m’en un… je ferai très attention.'],
    fin: ['…', 'Il n’a pas tenu. Le remède était trop fort. C’est ma faute.', 'C’est fini. Plus jamais d’essais sur les animaux. Plus jamais.'] },
  { id: 'cobayes', h: 8, titre: 'Les cobayes', demande: { cobaye: 5 },
    lignes: ['Il faut quand même que quelqu’un essaie le remède. J’ai pensé… aux prisonniers du shérif. Ils ont fait du mal, après tout.', 'Non. Tu as raison, ce serait horrible. Je ne suis pas comme ça.', 'Mais les monstres, eux… Tiens, prends cette cage. Ramène-m’en 5 que tu as vaincus, comme cobayes.'],
    fin: ['Ça marche ! Le remède les soigne sans leur faire de mal.', 'Grâce à toi, je vais enfin pouvoir soigner pour de vrai.'], cage: true },
  { id: 'fin', h: 10, titre: 'La soigneuse de Farmwest', demande: null,
    lignes: ['Tu sais, je crois qu’Amy serait fière de moi.', 'Tiens, mes meilleurs remèdes. Et si tu croises des monstres, pense à moi : j’aurai toujours besoin de cobayes.'],
    cadeau: [['potion_vie', 2], ['potion', 3]] }
];
export const SARA_TXT = {
  tombe: '💐 Tu poses les bleuets sur la tombe d’Amy, la soigneuse.',
  lapin: '🐇 Tu attrapes un lapin sauvage, tout doux et tout tremblant.',
  cage: '🪤 Sara te donne une cage : chaque combat gagné te donne un cobaye.',
  cobaye: '🪤 Un monstre de plus dans la cage de Sara.',
  semaine: 'Cette semaine, tu m’amènerais {n} cobayes ? J’ai de quoi te remercier.',
  merciSemaine: 'Merci ! Tiens, pour ta peine.',
  merciAmy: 'Merci d’y être allé(e). Elle aurait aimé ces bleuets.',
  attente: 'Toujours partant(e) pour me trouver des cobayes ?'
};
export const TOMBE_AMY = { scene: 'cimetiere', x: 9, y: 14 };   // 💡 devant une tombe de la rangée du bas
export const LAPIN = { scene: 'mont_prairie', x: 30, y: 20 };    // 💡
export const COBAYES_SEMAINE = 3;   // 💡
export const RECOMPENSES = [[['money', 200]], [['potion', 2]], [['potion_vie', 1]], [['hay', 15]], [['rabbit_wool', 1], ['money', 60]], [['tisane', 3]]];   // 💡 un peu de tout, chaque semaine la suivante
