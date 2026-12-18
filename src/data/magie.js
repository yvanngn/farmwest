// 14/12 (demande de l'utilisateur) : Merlin le magicien, sa tour près de la montagne, la quête de la magie (niveau 8),
// la barre de mana, les 4 sorts (glace, feu, terre, vent), les mines de la montagne et leur dragon.
// Textes écrits par Claude (🆕, à valider dans ✏️ Textes) ; valeurs chiffrées 💡.
export const MERLIN = {
  id: 'merlin', name: 'Merlin', title: 'magicien', de: 'de lui', color: '#8a6aaa', voice: 'voiceChef',
  look: { planche: 'merlin_v3', folk: 'merlin', body: 'h' },   // 18/12 : sa planche (Gemini)
  home: 'tour_merlin', stay: true, inside: { x: 7.5, y: 3.6 },
  traits: ['sage', 'distrait', 'curieux'],
  taste: { adore: ['emerald', 'ruby'], aime: ['tisane', 'potion_vie'], naime: ['slime'], deteste: ['viande_marmotte'] },
  presentation: 'Ah ! Un visiteur ! Merlin, magicien de son état. Ne touche à rien, la moitié de ces fioles explose.',
  chat: ['Les étoiles m’ont annoncé ta venue. Ou alors c’était la soupe d’hier.', 'La magie, c’est de la patience et un peu de folie.'],
};
export const MAGIE_LEVEL = 8;   // 💡 l'utilisateur : niveau 8 ou 9, « celui où il y a le moins de choses à faire » : le 8 (seulement le musée)
export const MERLIN_MAIL = [
  '« Bonjour à toi ! Merlin, magicien, depuis ma tour au pied de la montagne.',
  'On m’a parlé de toi. Si tu veux apprendre la magie, viens me voir. Attention à la troisième marche, elle grince. — Merlin »'
];
// Les composants à rapporter : un sur chaque boss de la Caverne sombre
export const COMPOS = { gelee_royale: 'roi_slime', coeur_golem: 'golem', soie_reine: 'reine_araignee' };
export const MERLIN_QUETE = [
  'La magie dort en chacun de nous. Pour la réveiller, il me faut une potion très spéciale.',
  'Rapporte-moi trois composants : la gelée royale du Roi des slimes, le cœur du Golem de pierre et la soie de la Reine araignée.',
  'Tous trois vivent dans la Caverne sombre. Plus tu descends, plus ils sont redoutables. Bonne chance !'
];
export const MERLIN_ATTENTE = 'Il me manque encore : {reste}. Les boss de la Caverne sombre les gardent jalousement.';
export const MERLIN_POTION = [
  'Les trois composants ! Magnifique. Un peu de ceci, un peu de cela… voilà !',
  'Bois cette potion. Tu sens ce picotement ? C’est la magie qui se réveille.',
  'Ta barre de mana se remplit doucement avec le temps. En combat, tu peux lancer la glace, le feu, la terre et le vent.',
  'Et cette magie ouvre aussi la vieille porte scellée de la montagne. Derrière : les mines… et, dit-on, un dragon.'
];
export const MERLIN_APRES = ['Alors, cette magie ? N’oublie pas : le mana revient doucement, ne le gaspille pas.', 'Le dragon des mines… sois prudent(e). Même moi, je n’y suis jamais allé.'];
// Mana 💡 : 100 au plus, +1 toutes les 2 minutes de jeu
export const MANA = { max: 100, minParPoint: 2 };
// Sorts 💡 : coût en mana, dégâts × attaque du héros, effet
export const SORTS = {
  glace: { n: 'Glace', i: '❄️', cout: 20, mult: 1.4, effet: 'lent' },
  feu: { n: 'Feu', i: '🔥', cout: 30, mult: 2.2 },
  terre: { n: 'Terre', i: '🪨', cout: 25, mult: 0, effet: 'bouclier' },
  vent: { n: 'Vent', i: '🌪️', cout: 35, mult: 1.1, all: true },
};
export const MAGIE_TEXTES = {
  porteScellee: 'Une lourde porte de pierre couverte de signes. Elle ne s’ouvre pas… Il faudrait de la magie.',
  porteOuverte: 'Les signes s’illuminent, la porte de pierre s’ouvre en grondant !',
  pasAssezMana: 'Pas assez de mana ({cout} 💧).',
  bouclier: '🪨 Un mur de terre te protège : les prochains coups te font moitié moins mal.',
  mines: 'Les mines — couloir {n} sur {total}.',
  dragonVaincu: 'Le dragon est vaincu ! Les mines sont libérées.',
  composTrouve: '{nom} ! Merlin en aura besoin.',
  manaPlein: 'Ta magie est au maximum.',
  equipe: 'Équipement',
  magieBouton: '✨ Magie',
  tourCarte: 'Tour de Merlin',
  mana: 'Mana',
  finMines: 'Le couloir s’arrête ici : c’est l’antre du dragon.',
};
export const MINE_ROOMS = 6;   // 💡 couloirs avant l'antre du dragon
