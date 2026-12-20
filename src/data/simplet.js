// 20/12 (histoire de l'utilisateur, à la voix) : Simplet, enfant qui a toujours eu un peu de retard sur les autres et dont on se moquait ;
// « Simplet » est le surnom qu'on lui a collé, son vrai nom est Timide (5 cœurs, réplique déjà en place).
// 3 cœurs : flash-back en classe, il rêvasse au fond : mini-jeu façon Digger, 2 niveaux, un boss ; la maîtresse le réveille.
// 8 cœurs : casser ensemble l'énorme rocher de la carrière (impossible avant). 10 cœurs : descendre avec lui dans le dédale. 🆕 textes de Claude.
export const SIMPLET_ETAPES = [
  { id: 'classe', h: 3, titre: 'Au fond de la classe', flash: true,
    lignes: ['Tu sais, à l’école, j’étais toujours au fond.', 'La maîtresse parlait, parlait… et moi, ma tête partait ailleurs. Sous la terre.', 'Attends, je te montre.'],
    fin: ['… Et là, elle me tapait sur l’épaule. « Encore dans la lune, Simplet ? »', 'Toute la classe rigolait. C’est là qu’ils ont commencé à m’appeler comme ça.', 'Mais moi, sous la terre, j’étais bien. C’est pour ça que je suis devenu mineur.'] },
  { id: 'rocher', h: 8, titre: 'Le rocher de Simplet',
    lignes: ['Le gros rocher, au milieu de la carrière… Ça fait des années que je rêve de savoir ce qu’il y a dessous.', 'Tout seul, je n’y arriverai jamais. Mais toi et moi… Tu veux bien taper avec moi ?'],
    fin: ['On l’a fait ! On l’a vraiment fait !', 'Il y a un trou… et ça descend loin. Reviens me voir, on descendra ensemble.'] },
  { id: 'dedale', h: 10, titre: 'Ce qu’il y avait dessous',
    lignes: ['Tu es descendu(e) dans le dédale ? C’est encore plus beau que dans ma tête.', 'Les galeries, les cristaux, les arbres sous la terre… Tout ce que j’imaginais au fond de la classe.', 'Merci de ne t’être jamais moqué(e) de moi. Pour toi, je serai toujours Timide.'] }
];
export const SIMPLET_TXT = {
  debut: '🕰️ Souvenir… Simplet a 9 ans, au fond de la classe. La maîtresse parle de fractions. Ses yeux se ferment à moitié…',
  n1: 'Creuse et ramasse toutes les émeraudes ! (flèches ou boutons ; Espace ou ● : boule de feu)',
  n2: 'Deuxième galerie : un gros monstre ! Touche-le 5 fois et ramasse les émeraudes.',
  touche: 'Aïe ! On recommence la galerie.',
  gagne: 'Le monstre est vaincu !',
  reveil: '« SIMPLET ! Tu dors encore ? » La maîtresse frappe sur sa table. Toute la classe éclate de rire.',
  rocherTot: 'Ce rocher est énorme. Simplet rêve de le casser avec un ami : il faudra être très proche de lui (8 cœurs).',
  titreJeu: '⛏️ La rêverie de Simplet'
};
