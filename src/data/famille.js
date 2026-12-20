// 20/12 (histoires de l'utilisateur, à la voix) : Suzie et Jade, la femme et la fille d'Ed. 🆕 textes de Claude ; 💡 lieux et quantités.
// Suzie, boulangère : 3 l'aider à faire son pain plus facilement (un pétrin) · 5 elle demande de surveiller Ed, elle croit qu'il la trompe
// (c'est sa vie de cow-boy qui lui manque) · 8 le trop-plein : Ed ailleurs, la boulangerie, Jade qui grandit et la réclame · 10 elle veut se séparer d'Ed.
// Jade, 7 ans et demi, pleine d'énergie, adore les bêtises et fatigue ses parents (on reste simple et les parents toujours dans la boucle) :
// 3 elle a coupé les vibrisses de Bynou : le rattraper, puis la défendre auprès de Suzie · 5 triste des disputes : l'encourager à en parler à sa maman
// · 8 le spectacle de l'école : répéter avec elle, son costume, inviter ses deux parents · 10 la fugue : perdue dans la forêt, des monstres l'attaquent, on la sauve.
export const SUZIE_ETAPES = [
  { id: 'petrin', h: 3, titre: 'Le pain de Suzie', demande: { wood: 60, stone: 20 },
    lignes: ['Je pétris tout à la main, depuis cinq heures du matin. J’ai les bras en compote.', 'Harry m’a dessiné un pétrin à manivelle. Il faudrait 60 bois et 20 pierres.', 'Tu me les apporterais ?'],
    fin: ['Regarde-le tourner ! La pâte se fait toute seule.', 'Je vais gagner une heure de sommeil. Merci, vraiment.'] },
  { id: 'filature', h: 5, titre: 'Ce que cache Ed',
    lignes: ['Je peux te demander un service… discret ?', 'Ed n’est plus le même. Il rentre tard, il a la tête ailleurs. Je crois qu’il voit quelqu’un.', 'Suis-le, s’il te plaît. Je veux savoir.'],
    fin: ['Alors ? … Il regardait les avis de recherche ? Il écoutait les histoires du cocher ?', 'Il ne me trompe pas… Il s’ennuie. Sa vie d’avant lui manque.', 'Je ne sais pas si c’est mieux ou pire.'] },
  { id: 'tropplein', h: 8, titre: 'Le trop-plein', demande: { tisane: 1 },
    lignes: ['… Excuse-moi. Je n’en peux plus.', 'Ed qui rêve d’ailleurs, la boulangerie qui me prend tout, et Jade qui grandit et me réclame… et moi je n’ai jamais le temps.', 'Je crois que je vais craquer.'],
    fin: ['Une tisane… Merci. Ça fait du bien qu’on pense à moi, pour une fois.', 'Il faut que je prenne une décision. Pour moi, et pour Jade.'] },
  { id: 'separation', h: 10, titre: 'La décision de Suzie',
    lignes: ['J’ai parlé avec Ed. Il veut repartir sur les pistes, au moins à moitié.', 'Moi, je ne veux plus attendre quelqu’un qui a la tête ailleurs.', 'On va se séparer. Jade vivra un peu chez moi, un peu chez lui. On l’aime tous les deux.', 'Merci d’avoir été là. Tu as été un(e) vrai(e) ami(e).'] }
];
// la filature (5 cœurs) : trois endroits où l'on surprend Ed
export const SUZIE_INDICES = [
  { sc: 'place', x: 20, y: 8, e: '👣', t: 'Ed lit longuement les avis de recherche du panneau.' },
  { sc: 'gare', x: 13, y: 8, e: '👣', t: 'Ed écoute Eastwood raconter ses voyages, les yeux qui brillent.' },
  { sc: 'town', x: 30, y: 40, e: '👣', t: 'Ed regarde le bureau du shérif, et une vieille étoile dans sa main.' }
];
export const JADE_ETAPES = [
  { id: 'vibrisses', h: 3, titre: 'Les moustaches de Bynou',
    lignes: ['Chut ! J’ai fait une bêtise…', 'J’ai coupé les moustaches de Bynou avec les ciseaux de maman. Maintenant il se cogne partout et il s’est sauvé !', 'Tu m’aides à le rattraper ? Et après… tu pourras parler à maman ? Elle va me gronder.'],
    fin: ['Maman ne m’a presque pas grondée ! Tu lui as dit quoi ?', 'Les moustaches vont repousser, elle a dit. Bynou, pardon !'] },
  { id: 'disputes', h: 5, titre: 'Jade est triste',
    lignes: ['Papa et maman se disputent tout le temps.', 'Quand ils crient, je vais me cacher avec Bynou.', 'Je ne sais pas quoi faire…'],
    fin: ['J’ai parlé à maman. Elle m’a fait un gros câlin.', 'Elle a dit que ce n’est pas ma faute. Jamais.'] },
  { id: 'spectacle', h: 8, titre: 'Le spectacle de l’école',
    lignes: ['Il y a un spectacle à l’école ! Je vais être la reine des cow-boys !', 'Mais il faut répéter, et il me faut un costume. Et je veux que papa ET maman viennent.', 'Tu m’aides ?'],
    fin: ['Tu as vu ? Papa et maman étaient assis côte à côte !', 'Ils ont applaudi très fort. Le plus beau jour de ma vie !'] },
  { id: 'fugue', h: 10, titre: 'La fugue de Jade',
    lignes: ['… (Jade n’est pas là. Suzie et Ed la cherchent partout.)'],
    fin: ['Papa ! Maman ! … Pardon, je voulais pas qu’on se sépare.', '(Ed et Suzie la serrent fort, tous les deux.)', 'Merci de m’avoir sauvée. Tu es mon héros préféré !'] }
];
export const JADE_REPETITIONS = 3;   // 💡 trois répétitions, un jour chacune
export const JADE_COSTUME = { tissu: 2 };   // 💡
export const JADE_BYNOU_SPOTS = [{ sc: 'quartier', x: 26, y: 12 }, { sc: 'quartier', x: 12, y: 20 }, { sc: 'quartier', x: 34, y: 24 }];
export const JADE_FUGUE = { sc: 'foret', x: 30, y: 20 };   // 💡 au fond de la forêt
export const FAMILLE_TXT = {
  indice: '👣 {t} ({n}/3)', indicesFinis: '👣 Tu en sais assez. Va voir Suzie.',
  bynou: '🐈 Tu attrapes Bynou… il t’échappe encore ! ({n}/3)', bynouPris: '🐈 Bynou est rattrapé ! Va parler à Suzie pour défendre Jade.',
  suzieDefend: ['Elle a coupé les moustaches du chat ?!', '… Bon. Elle voulait « le rendre plus beau », c’est ça ? D’accord, je ne la gronderai pas trop. Pour cette fois.'],
  suzieParle: ['Jade est venue me parler. Elle a peur quand on se dispute.', 'Merci de lui avoir dit de venir me voir. Je vais faire attention.'],
  repetition: '🎭 Répétition avec Jade ({n}/{t}). Elle se trompe de réplique et éclate de rire.', repetitionDeja: 'Jade a déjà répété aujourd’hui. Demain !',
  costume: '🧵 Tu donnes le tissu : Suzie va coudre le costume de reine des cow-boys.', pasCostume: 'Pour le costume, il faut 2 tissus.',
  invite: '🎟️ Tu as invité {nom} au spectacle de Jade.', inviteEd: ['Le spectacle de Jade ? Bien sûr que je viendrai. Je ne raterais ça pour rien au monde.'], inviteSuzie: ['Ed vient aussi ? … Alors je m’assiérai à côté de lui. Pour Jade.'],
  disparue: '⚠️ Jade a fugué ! Suzie et Ed la cherchent partout. On l’a vue partir vers la forêt…',
  trouvee: '👧 Jade est là, cachée sous un arbre avec Bynou ! Des sangliers approchent !',
  sauvee: '👧 Jade est sauvée ! Ramène-la à ses parents (parle à Suzie).'
};
