// Habitants. story = répliques qui dévoilent leur vie, une nouvelle par jour au plus,
// débloquées par paliers d'amitié (h = cœurs requis). chat = petites phrases une fois tout dit.
// Toutes les répliques sont à faire valider par l'utilisateur (liste numérotée dans docs/CARNET.md).
export const LUNA = {
  id: 'luna', name: 'Luna', de: "d'elle", color: '#c9a0ff', voice: 'voiceLuna',
  look: { planche: 'luna_v3', folk: 'luna', body: 'f', bottom: 'pant', skin: '#f1c7a5', hair: 1, curly: true, hairC: '#7a4a2a', hat: 'cowboy', bandana: '#c0392b', shirt: '#a8432f', plaid: true, pants: '#d8cfc0', shoes: '#6a3a1e' },   // 18/11 : poupée dessinée par le code (src/render/paperdoll.js), tenue d'après son sprite
  home: 'luna', outScene: 'quartier', day: { x: 9.5, y: 7.4 }, inside: { x: 5.5, y: 4.6 },
  walks: [{ scene: 'foret', from: 960, to: 1020, every: 2, at: { x: 10.5, y: 7.5 } }],   // balade en forêt, un jour sur deux, 16 h – 17 h (💡)
  // Personnalité (💡 proposée par Claude, à valider) : ancienne télégraphiste (19/12, l'utilisateur), rêve d'une ferme, budget serré, bricole sa maison.
  traits: ['Ancienne télégraphiste', 'Rêve de sa propre ferme', 'Budget serré', 'Retape sa petite maison'],
  // Goûts par degré (💡 à valider) — tirés de la personnalité, pas d'une idée toute faite.
  taste: {
    adore: ['carrot_seed', 'wheat_seed'],      // de quoi commencer son potager
    aime: ['bread', 'croissant', 'wood'],      // un repas offert ; du bois pour bricoler
    naime: ['stone', 'hay'],
    deteste: ['slime']
  },
  // Questions (une seule fois chacune, effets faibles : l'amitié reste lente).
  questions: [
    { id: 'terre', h: 0, q: "Dis… tu crois qu'on peut vraiment vivre de la terre, aujourd'hui ?", a: [
      { t: 'Bien sûr, il faut juste de la patience.', pts: 12, r: "Tu as raison. La patience, ça s'apprend." },
      { t: 'Ça dépend de la météo… et de la chance.', pts: 5, r: 'Ha ! Alors je vais prier pour le soleil.' },
      { t: 'Franchement ? Non.', pts: -8, r: "Ah… merci pour l'encouragement." }] },
    { id: 'machines', h: 1, q: "Tu n'as jamais l'impression que les machines vont tout faire à notre place ?", a: [
      { t: 'Pas planter des carottes avec amour, en tout cas.', pts: 12, r: "Ha ! J'aime bien cette idée." },
      { t: 'Si, et ça me fait un peu peur aussi.', pts: 8, r: 'Au moins, on est deux.' },
      { t: 'Tant mieux, je ferai la sieste.', pts: -5, r: "Facile à dire quand on a encore son travail…" }] },
    { id: 'reve', h: 2, q: "Si tu avais une ferme de rêve, tu y mettrais quoi en premier ?", a: [
      { t: 'Des poules, évidemment.', pts: 12, r: "Pareil ! On est {faits|faites} pour s'entendre." },
      { t: 'Un grand potager.', pts: 10, r: 'Ah bon ? Faut qu\'il soit d\'accord pour ça ton ami haha.' },
      { t: 'Un hamac.', pts: 3, r: '… Je note. Le hamac.' }] }
  ],
  story: [
    { h: 0, t: "Oh, bonjour ! Je m'appelle Luna. Je viens d'emménager dans cette petite maison." },
    { h: 0, t: "Tout est encore dans les cartons. Je ne sais même plus où j'ai rangé la bouilloire." },
    { h: 0, t: "C'est toujours aussi calme, par ici ? Ça me change de la ville." },
    { h: 1, t: "Avant d'arriver, j'étais télégraphiste. Toute la journée à taper des messages en morse." },
    { h: 1, t: "Je n'avais jamais vu un vrai champ de blé de près. C'est beau, en fait." },
    { h: 2, t: "Et puis le téléphone est arrivé. Mon poste a disparu du jour au lendemain." },
    { h: 2, t: "Le pire, c'est que l'intelligence artificielle fait mon ancien travail mieux que moi et beaucoup plus rapidement ..." },
    { h: 3, t: "Alors j'ai décidé de tout recommencer ici. Mon rêve, ce serait d'avoir ma propre ferme." },
    { h: 3, t: "Des poules, un potager… quelque chose de vrai, que je fais de mes mains." },
    { h: 4, t: "Mais pour l'instant, je n'ai presque rien de côté. Il faut d'abord que je gagne un peu d'argent." },
    { h: 4, t: "Je prends tous les petits boulots que je trouve. Un jour, j'aurai ma ferme. Promis." }
  ],
  topics: [
    { t: "Comment se passe l'installation ?", lines: ["Doucement. J'ai déballé trois cartons… sur vingt.", 'Mais la maison commence à ressembler à quelque chose.'] },
    { t: "Tu t'en sors, pour l'argent ?", h: 3, lines: ['Pas vraiment. Je compte chaque pièce.', "Mais j'y arriverai. Il le faut."] }
  ],
  chat: ["Bonne journée ! Ne travaille pas trop, hein.", "Tu sens cette odeur d'herbe ? Je ne m'en lasse pas."],
  night: "Il est tard… on se voit demain ?"
};
// Manuel, dit Manu, le Maire (décrit par l'utilisateur ; « chef du village » avant Farmwest). Son ranch est à l'est du rond-point.
// : il raconte qu'il a été élu à l'unanimité et qu'il aime
// ses villageois. En secret, il fait payer cher les impôts et en profite pour passer du bon temps et partir
// en vacances ; les gens croient qu'il travaille dur pour eux. Une enquête sur lui viendra plus tard.
export const CHEF = {
  id: 'chef', name: 'Manuel', title: 'Maire', color: '#e8c26a', voice: 'voiceChef', de: 'de lui',
  look: { planche: 'manu_v3', folk: 'manu', body: 'h', bottom: 'pant', skin: '#e8a982', hair: 0, hairC: '#8a8480', beard: '#9a9490', hat: 'cowboy', shirt: '#f2efe8', vest: '#2f5a3a', pants: '#5a4030', shoes: '#7a3e1e', stout: true },   // 18/11 : poupée dessinée par le code (src/render/paperdoll.js), tenue d'après son sprite
  home: 'ranch_maison', inside: { x: 10.5, y: 8.6 }, outScene: 'town', day: { x: 23.5, y: 10.6 },
  // trajet villa → place (le matin) et retour (le soir), à pied : porte de la villa, allée est, place
  walks: [{ scene: 'foret', from: 780, to: 840, every: 3, at: { x: 19.5, y: 13.5 } }],  // promenade digestive, un jour sur trois, 13 h – 14 h (💡)
  traits: ['Maire élu à l\'unanimité', 'Surnommé Manu', 'Propriétaire du ranch du Maire', 'Dit aimer ses villageois', 'En secret : impôts élevés, bon temps et vacances'],
  taste: { adore: [], aime: ['bread', 'egg'], naime: [], deteste: ['slime'] },
  story: [
    { h: 0, t: "Ce village, c'est toute ma vie. J'aime chacun de mes villageois, sincèrement." },
    { h: 0, t: "J'ai été élu à l'unanimité, tu sais. Pas une seule voix contre !" },
    { h: 1, t: 'Je travaille jour et nuit pour eux. Enfin… surtout le jour.' },
    { h: 1, t: 'Les impôts ? Indispensables pour reconstruire le village, voyons.' },
    { h: 2, t: 'Je serai absent quelques jours. Un séminaire. Très fatigant, les séminaires.' },
    { h: 2, t: "Ce bronzage ? C'est… à force de travailler dehors, sur la place." }
  ],
  // 25/11 : la cachette (pièce cachée derrière la bibliothèque), au maximum d'amitié — 💡 textes à valider
  cachette: {
    livre: ["Tu sais… je crois que je peux te faire confiance, maintenant.", "Dans ma bibliothèque, chez moi, il y a un livre qui ne se lit pas. Prends-le. Tu verras bien."],
    avant: '📚 Une belle bibliothèque, pleine de livres de comptes. Manu n’aime pas qu’on y touche.',
    parler: '📚 Un livre dépasse un peu des autres… Mieux vaut d’abord en parler à Manu.',
    ouverte: '📖 Tu tires le vieux livre… un déclic ! La bibliothèque pivote : un passage secret !'
  },
  topics: [
    { t: 'Cette cachette, derrière la bibliothèque ?', h: 10, lines: ['Chut. Ça reste entre nous.', 'Tout le monde a besoin d’un endroit à soi, non ?'] },   // 25/11 : 💡 à valider
    { t: 'Tu y gardes quoi, au juste ?', h: 10, lines: ['Des souvenirs. Et deux ou trois choses qui ne regardent que moi.', 'Le coffre en or ? Garde-le. Tu l’as bien mérité.'] },
    { t: 'Parle-moi du village.', lines: ['Un village magnifique, avec des gens formidables. Il a juste besoin de quelques réparations.', 'Grâce aux demandes du panneau, on avance un peu chaque jour !'] },
    { t: 'Comment es-tu devenu maire ?', lines: ["Élu à l'unanimité ! Les gens m'ont fait confiance tout de suite.", "Et depuis, je me donne corps et âme pour eux. Corps et âme !"] },
    { t: 'Et les impôts, ça sert à quoi ?', h: 1, lines: ['À tout ! Les routes, les lampadaires, la fontaine…', '… Et quelques frais de représentation. Rien de bien important.'] }
  ],
  chat: ['Le village renaît un peu plus chaque jour.', "Tu as fouillé la grange ? On dit qu'elle s'enfonce loin sous la colline."],
};
// Franck (25/11, décrit par l'utilisateur) : le coursier de nuit, très dépensier, joue son salaire au saloon, a des dettes.
// Apparence, goûts, répliques et questions : 💡 propositions de Claude, à valider.
export const FRANCK = {
  id: 'franck', name: 'Franck', de: 'de lui', color: '#8ab4d8', voice: 'voiceFranck',
  // décrit par l'utilisateur : grand, cheveux mi-longs, l'air triste
  look: { planche: 'franck_v3', folk: 'franck', body: 'h', bottom: 'pant', skin: '#e8c4a4', hair: 0, curly: true, hairC: '#7a4a2a', hat: 'cowboy', shirt: '#a8432f', vest: '#6a4426', pants: '#6a4a2a', shoes: '#5a3a22', tall: true, sad: true },   // 18/11 : poupée dessinée par le code (src/render/paperdoll.js), tenue d'après son sprite
  // 25/11 (l'utilisateur) : Franck n'est plus le voisin timide. C'est le coursier de nuit : chaque nuit, il fait sa tournée et
  // apporte à chacun l'argent de ses ventes à l'étal. Très dépensier, il laisse son salaire au saloon (black jack) ; il a des
  // dettes, et il lui arrive de prendre un peu des sous qu'il doit distribuer (quête de l'an 2, à venir : ROADMAP).
  // Le jour, il dort (il travaille la nuit) ; il sort l'après-midi devant chez lui, et passe ses soirées au saloon.
  home: 'franck', outScene: 'quartier', inside: { x: 5.5, y: 2.7 }, day: { x: 11.5, y: 16.4 },
  traits: ['Coursier de nuit', 'Très dépensier', 'Passe ses soirées au saloon', 'Toujours un peu à court d’argent'],   // 💡 goûts ci-dessous
  taste: { adore: ['coca'], aime: ['croissant', 'limonade', 'bread'], naime: ['slime'], deteste: ['truffle'] },
  story: [
    { h: 0, t: 'Salut ! Moi c’est Franck. C’est moi qui t’apporte l’argent de tes ventes, la nuit.' },
    { h: 0, t: 'Je travaille de nuit, alors si j’ai l’air d’un zombie, c’est normal.' },
    { h: 1, t: 'Coursier de nuit, c’est tranquille : personne dans les rues. Juste des bruits étranges vers chez toi.' },
    { h: 1, t: 'Je suis souvent au saloon le soir, si ça te dit.' },
    { h: 2, t: 'Mon salaire ? Il ne fait pas long feu.' },
    { h: 3, t: 'Je dois un peu d’argent à des gens. Rien de grave. …' },
    { h: 4, t: 'C’est pas simple de joindre les deux bouts.' }
  ],
  topics: [
    { t: 'C’est comment, coursier de nuit ?', lines: ['C’est comme un coursier de jour. Je dépose les sous de l’étal chez tout le monde.', 'Le plus dur, c’est de ne pas m’arrêter au saloon en chemin.'] },
    { t: 'Tu joues souvent au saloon ?', h: 1, lines: ['Presque tous les soirs. Des fois je gagne et souvent je perds.'] }
  ],
  chat: ['Bien dormi ? Moi, je viens de me lever.', 'Tu as vendu des choses à l’étal ? Ça rapporte !!'],
  questions: [
    { id: 'argent', h: 0, q: 'Tu mets de l’argent de côté, toi ?', a: [
      { t: 'Oui, un peu chaque jour.', pts: 5, r: 'Ah. Tu ferais {un bon trésorier|une bonne trésorière}.' },
      { t: 'Non, je profite tant que je peux !', pts: 12, r: 'Voilà quelqu’un qui me comprend !' },
      { t: 'Ça ne te regarde pas.', pts: -5, r: 'Oh là, d’accord, d’accord.' }] },
    { id: 'cartes', h: 1, q: 'Tu crois à la chance, aux cartes ?', a: [
      { t: 'Oui, il suffit d’y croire.', pts: 12, r: 'Exactement ! Ce soir, c’est mon soir.' },
      { t: 'Non, à la fin c’est toujours la banque qui gagne.', pts: 5, r: 'Hm. Ne dis pas ça trop fort au saloon.' },
      { t: 'Tu devrais arrêter de jouer.', pts: 8, r: '… Peut-être. Un jour.' }] }
  ]
};
// Myst (décrit par l'utilisateur) : grand et mince, long manteau noir. Vit un peu à l'écart dans une vieille maison
// sombre (genre motel Bates). Sort le soir, parle peu mais écoute tout. Le village l'a toujours mis de côté
// (trop antisocial) : il est content qu'on arrive bousculer un peu les choses.
export const MYST = {
  id: 'myst', name: 'Myst', de: 'de lui', color: '#a99ad0', voice: 'voiceFranck',
  look: { planche: 'myst_v3', folk: 'myst', body: 'h', bottom: 'pant', skin: '#dcdcd6', hair: 2, hairC: '#1c1a20', shirt: '#1d1b22', pants: '#141218', shoes: '#2a2228', tall: true, coat: true },   // 18/11 : poupée dessinée par le code (src/render/paperdoll.js), tenue d'après son sprite
  home: null, mystic: true,
  // trajet du quartier jusqu'à la cabane : du portail sud de la ferme, on remonte le grand chemin
  route: [{ x: 16.5, y: 52.4 }, { x: 16.5, y: 27.6 }, { x: 3.6, y: 27.6 }],   // 27/11 : ferme 72 × 54   // de la gare au quartier par le grand chemin
  outScene: 'quartier', night: { from: 1140, to: 1380, at: { x: 6.5, y: 28.4 } },   // sort le soir devant chez lui (💡 19h-23h)
  // 25/11 (décrit par l'utilisateur) : renfermé, timide, peu sûr de lui ; semble avoir été abandonné petit (on l'entend en parler) ;
  // cherche du travail mais son comportement effraie les patrons ; aime les animaux ; finira par ouvrir le vétérinaire (src/systems/veto.js).
  traits: ['Grand et mince', 'Long manteau noir', 'Renfermé et timide, peu sûr de lui', 'Semble avoir été abandonné petit', 'Cherche du travail ; il effraie les patrons', 'Aime les animaux'],
  taste: { adore: [], aime: ['colchique', 'lavande'], naime: ['slime'], deteste: [] },   // 💡 fleurs calmes du soir
  // Accueil : il attend sur le quai de la gare, vient parler au joueur après ses premières pensées,
  // explique le plan, la tente (sac) et la liste des tâches, parle d'un outil pour couper les arbres, puis repart.
  waitAt: { x: 3.6, y: 19.6 },
  // 23/11 : l'ancien accueil de Myst devant la cabane est retiré (c'est le Maire qui accueille, à la gare)
  story: [
    { h: 0, t: '… Bonsoir. J\'aime bien sortir en soirée. C\'est calme.' },
    { h: 0, t: "Je parle peu mais j'aime écouter les gens." },
    { h: 1, t: 'Dans le quartier, on me considère un peu comme le voisin bizarre.' },
    { h: 2, t: "J'ai toujours eu du mal à m'intégrer dans les groupes." },
    { h: 3, t: "Ta présence fait un peu bouger les choses. J'aime bien." },
    { h: 3, t: "Je cherche du travail. Mais je perds toujours mes moyens." },
    { h: 4, t: "Petit, j'ai grandi chez des gens qui n'étaient pas mes parents." },
    { h: 4, t: "Les animaux, eux, ne me trouvent pas bizarre. Les chats du quartier viennent toujours me voir." }
  ],
  topics: [
    { t: 'Et comment sont les gens du village ?', lines: ['Ils parlent beaucoup mais sont plutôt sympathiques pour la plupart.'] },
    { t: 'Pourquoi tu vis à l\'écart ?', h: 1, lines: ['Au moins, on ne me dérange pas souvent. Ça me va.'] },
    { t: 'Tu as trouvé du travail ?', h: 3, lines: ['Non… Je dois faire peur.'] }
  ],
  chat: ['… Bonsoir.', "J'aime le silence de la nuit. I'm a creature of the night."],
  questions: []
};
// Hailey (décrite par l'utilisateur) : infirmière de la clinique, fraîchement diplômée, motivée ; elle découvre
// peu à peu qu'elle travaille beaucoup pour peu, que beaucoup viennent pour rien, que les vraies urgences sont
// saturées et qu'elle reçoit le surplus ; de longues journées… elle frise le burn-out. (Histoire dévoilée par cœurs.)
export const HAILEY = {
  id: 'hailey', name: 'Hailey', de: "d'elle", color: '#7cc8c0', voice: 'voiceLuna',
  look: { planche: 'hailey_v3', folk: 'hailey', body: 'f', bottom: 'pant', skin: '#f3d0b4', hair: 1, curly: true, hairC: '#9a5a2a', shirt: '#f4f0e8', stetho: true, pants: '#3a5a8a', shoes: '#6a3a1e' },   // 18/11 : poupée dessinée par le code (src/render/paperdoll.js), tenue d'après son sprite
  home: 'hailey', inside: { x: 3.5, y: 3.7 },

  // 02/12 (l'utilisateur) : c'est Hailey qui nous apprend l'étal (Suzie reste boulangère et passe lui acheter un pot)
  etalPose: ["Voyons… trois pots de confiture de mûres. Je les pose sur l'étalage de droite.", "Et le prix… pas trop cher. Comme ça, ils partiront vite."],
  etalVente: ["Bonjour Hailey ! Elles sont à combien, tes confitures ?", "Huit dollars le pot.", "Va pour un pot, avant d'ouvrir ma boulangerie. Merci !"],
  etalApres: ["Et d'un !"],
  // 07/12 (soir, l'utilisateur) : un ❓ au-dessus d'elle, elle nous accueille, pose ses pots, nous donne un bois et explique
  etalBienvenue: ["Ah, bienvenue ! Viens voir, je te montre ce que je suis en train de faire.", "Tu dois être {nom}. Moi, c'est Hailey, l'infirmière."],
  etalBois: ["Tiens, prends ce morceau de bois : on va le vendre ensemble."],
  etalSacPlein: ["Je voulais te donner un morceau de bois, mais ton sac est plein ! Pas grave : prends un objet de ton sac, on va le vendre ensemble."],
  etal: [
    "L'étal est à tout le monde : personne ne le tient, chacun y pose ce qu'il veut vendre. À gauche, ce que tu as dans ton sac ; à droite, les étalages. Tu choisis un objet, tu le poses et tu règles le prix.",
    "Le secret ? Moins c'est cher, plus ça part vite. Plus c'est cher, plus il faut être patient… mais ça rapporte davantage évidemment.",
    "Les sous, tu ne les touches pas tout de suite : la nuit, Franck, le coursier, fait sa tournée et rapporte à chacun son argent.",
    "Ici, tout finit par se vendre : à petit prix, ça part en quelques minutes et ta caisse se libère ; au prix fort, il faut patienter, parfois jusqu'au lendemain.",
    "À toi : pose-le sur l'étal et choisis ton prix."
  ],  // Routine quotidienne (16/11, 💡 à adapter par l'utilisateur) : elle varie un peu chaque jour (voir docs/CARNET.md).
  // Lieux nommés, puis la journée : [heure de début, lieu]. Les variantes sont choisies selon le jour.
  places: {
    maison: { scene: 'hailey', x: 3.5, y: 3.7 }, clinique: { scene: 'clinique', x: 10, y: 4.6 },   /* 23/11 : derrière son bureau */
    perron: { scene: 'quartier', x: 25.5, y: 15.8 }, place: { scene: 'town', x: 38.5, y: 34.5 },   /* (02/12 : devant la fontaine de la mairie, patch 0.5.0) */
    foret: { scene: 'foret', x: 19.5, y: 12.5 }
  },
  routine: {
    // jour de travail (6 jours sur 7) : déjeuner et fin de journée changent selon le jour
    travail: [[360, 'maison'], [420, 'clinique'], [720, ['place', 'perron', 'clinique']], [780, 'clinique'], [[1200, 1260, 1320], 'perron?'], [[1230, 1290, 1350], 'maison']],
    // jour de repos (1 jour sur 7) : grasse matinée, balade en forêt l'après-midi, soirée au calme
    repos: [[360, 'maison'], [840, 'foret'], [1020, 'perron'], [1110, 'maison']]
  },
  traits: ['Infirmière', 'Fraîchement diplômée', 'Motivée', 'Travaille beaucoup', 'Fatiguée'],
  taste: { adore: [], aime: ['berry_cooked', 'lavande'], naime: ['slime'], deteste: [] },   // 💡 un petit quelque chose qui réconforte
  story: [
    { h: 0, t: 'Bonjour ! Je suis Hailey. Je suis une infirmière fraîchement diplômée !' },
    { h: 0, t: "Si tu as le moindre bobo, je suis là. C'est pour ça que j'ai choisi ce métier." },
    { h: 1, t: "Aujourd'hui, j'ai eu deux personnes pour un rhume, une pour une écharde et une autre fausse alerte. Ca remplit les journées." },
    { h: 1, t: "Les urgences de la grande ville sont saturées. Alors on m'envoie ceux qu'elles ne peuvent pas prendre." },
    { h: 2, t: "J'ai des journées de 12H. Le salaire ne suit pas vraiment… disons que je ne suis pas là pour l'argent. Heureusement." },
    { h: 2, t: "Je croyais qu'un jour, j'aurais le temps de vraiment soigner les gens." },
    { h: 3, t: "Je m'endors en rentrant. Parfois en oubliant de manger." },
    { h: 3, t: "J'ai peur de ne plus avoir assez de forces un jour alors qu'on a besoin de moi dans le village." },
    { h: 4, t: "Je crois que je ne suis pas loin du burn-out. Je vais lever un peu le pied." },
    { h: 4, t: "Merci de passer me voir sans être malade. Ça me fait du bien, vraiment." }
  ],
  topics: [
    { t: 'Ça va, le travail ?', lines: ["Ça va ! Beaucoup de monde. Mais ça va !"] },
    { t: 'Tu prends des pauses ?', h: 2, lines: ['Des pauses ? Hm. La nuit parfois, je dors, ça compte ?'] }
  ],
  chat: ['Bonjour ! Pas de bobo, j\'espère ?', 'Pense à dormir la nuit, hein. C\'est important de travailler reposé(e).'],
  clinic: [
    "Ah, tu te réveilles, le veilleur de nuit t'a ramené(e) chez moi.",
    "Je t'ai gardé(e) un moment ici. Il faut se reposer.",
    "Pour les soins, il y a des frais malheureusement."
  ],
  // 16/11 : appelée en dehors de ses heures, elle soigne quand même, mais le tarif est doublé ()
  clinicRepos: [
    "Ah, tu te réveilles enfin. C'était mon jour de repos mais je me suis quand même occupée de toi.",
    "On m'a appelée en urgence, fais attention à toi.",
    "Je suis obligée d'appliquer le tarif max. Désolée."
  ],
  clinicNuit: [
    "Heureusement que je suis de garde !",
    "Je m'étais endormie. Evite de sortir le soir et de t'exposer aux dangers…",
    "Les soins de nuit, c'est le tarif double. Comme quand je suis en congé."
  ],
  questions: []
};

// Igor (décrit par l'utilisateur) : forgeron. Ancien sportif de haut niveau ; une cheville tordue a brisé ses rêves
// de Jeux olympiques. Il s'est reconverti en forgeron, et il est plutôt bon : il fait de bons outils et aimerait
// apprendre à faire des armes. Il traîne dans le quartier (sa quête du bijou a été retirée le 17/11).
export const IGOR = {
  id: 'igor', name: 'Igor', de: 'de lui', color: '#e0884a', voice: 'voiceChef',
  look: { planche: 'igor_v3', folk: 'igor', body: 'h', bottom: 'pant', skin: '#d9a07a', bald: true, hat: 'bandeau', beard: '#4a4048', shirt: '#8a8a8a', tank: true, muscle: true, apron: '#7a4a2a', gloves: '#3a2a20', pants: '#5a4a3a', shoes: '#3a2a20', tall: true },   // 18/11 : poupée dessinée par le code (src/render/paperdoll.js), tenue d'après son sprite
  home: null, dayScene: 'quartier', day: { x: 18.5, y: 13.5 },   // il traîne dans la ruelle du quartier 💡
  traits: ['Forgeron', 'Ancien sportif de haut niveau', 'Cheville abîmée', 'Fait de bons outils', 'Rêve de forger des armes'],
  taste: { adore: [], aime: ['copper_ore', 'iron_ore'], naime: ['berry'], deteste: [] },   // 💡 un forgeron aime le minerai
  story: [
    { h: 0, t: "Salut. Moi, c'est Igor. Je suis le forgeron du village." },
    { h: 1, t: "Avant, j'étais sportif de haut niveau." },
    { h: 2, t: "Je m'entraînais pour les Jeux olympiques. Mais je me suis tordu la cheville." },
    { h: 3, t: "Depuis mon accident, je me suis mis à la forge. Et j'aime ça." },
    { h: 4, t: "Les outils que je fabrique sont de bonnes qualités. Attends de voir l'équipement que je pourrai te faire." }
  ],
  topics: [{ t: 'Tu fabriques quoi à la forge ?', lines: ['Des outils principalement mais je me spécilise en armes.'] },
    { t: 'Je peux t\'acheter quoi ?', lines: ['Des patrons pour que les gens puissrnt fabriquer des choses eux memes. Mais aussi des articles uniques parfois.'], open: 'igorShop' }],
  chat: ['La cheville tient le coup, aujourd’hui. Peut etre que je vais me remettre à courir !', "La forge, c'est un art."],
  questions: []
};

// Lot 9 : demandes de fabrication des habitants (une par semaine). {objet} = « 2 × Confiture de baies ». à valider (💡 Claude).
export const CRAFT_LINES = {
  ask: "Dis, tu saurais me préparer {objet} ? Je te le revaudrai.",
  wait: "Toujours partant pour {objet} ? Rien ne presse, la semaine n'est pas finie.",
  give: "Oh, tu l'as ! Merci, ça me rend bien service.",
  done: "Merci encore pour ce que tu m'as apporté. Repasse la semaine prochaine, j'aurai sûrement autre chose à te demander.",
  none: "Pour l'instant, je n'ai besoin de rien !"
};
// Lot 8 : rêves et prémonitions du héros pendant la nuit (💡 écrits par Claude, à valider). Restent vagues :
// ils évoquent seulement ce que l'utilisateur a décrit (ferme hantée, caverne, grand arbre, forêt, cabane à rebâtir).
export const DREAMS = [
  "Je rêve que la cabane est entièrement reconstruite… et que tout le monde m'applaudisse.",
  "Une vieille femme pleure au bout du champ. Quand je m'approche, elle disparait.",
  "Je marche dans la forêt. Les arbres se referment derrière moi… ca me fait peur.",
  "J'entends un grondement sous la terre, très loin, du côté de la caverne. Comme si elle m'attendait.",
  "Le grand arbre de la ferme me parle. Je ne comprends pas, mais sa voix me réconforte.",
  "Je vois mes champs couverts d'épis dorés jusqu'à l'horizon. Je me sens riche.",
  "Un train siffle dans la nuit. C'est celui qui m'a emmené(e).",
  "Ma grange veut être plus grande",
  "Des pas dans la poussière autour de la cabane. Au matin, je saurai peut-être à qui ils sont.",
  "Rien. Une nuit noire et paisible, sans aucun rêve."
];
// Arrivée en train (pensées du héros,) : après un licenciement, il cherche un sens à sa vie.
export const INTRO_LINES = [
  "Après mon licenciement, j'ai voulu redonner un sens à ma vie.",
  "J'ai toujours rêvé de construire ma propre maison. Alors, quand j'ai vu l'annonce qui disait que cette cabane abandonnée était offerte à la personne qui voulait s'en occuper…",
  "Il paraît que peu de gens sont venus essayer, à cause de la fameuse rumeur comme quoi la ferme serait hantée !",
];
// Ed, le barman (décrit par l'utilisateur le 16/11 ; 19/12 : ancien cocher, plus routier) : 20/12 (l'utilisateur) : ancien cow-boy chasseur de primes, il a raccroché par amour pour Suzie ; devenu barman
// des gens. Rêve d'ouvrir un jour un magasin en ville (future quête). Marié à Suzie, papa de Jade. Répliques à valider.
export const ED = {
  id: 'ed', name: 'Ed', de: 'de lui', color: '#e0a84a', voice: 'voiceChef',
  look: { planche: 'ed_v3', folk: 'ed', body: 'h', bottom: 'pant', skin: '#e8b48c', hair: 0, hairC: '#5a3a22', hat: 'cap', beard: '#6a3a1e', shirt: '#9a9aa0', suspenders: '#6a4426', towel: true, pants: '#6a4a2a', shoes: '#5a3a22', stout: true, tall: true },   // 18/11 : poupée dessinée par le code (src/render/paperdoll.js), tenue d'après son sprite
  home: 'ed', inside: { x: 5.5, y: 4.6 },   // 04/12 (I9) : plus debout sur la table (3, 4)
  worker: { scene: 'bar', at: { x: 10.5, y: 4.4 }, from: 660, to: 1410 },   // 💡 au bar de 11 h à 23 h 30
  traits: ['Barman du saloon', 'Ancien chasseur de primes', 'Aime le contact des gens', 'Rêve d’ouvrir un magasin en ville', 'Mari de Suzie, papa de Jade', 'Le chat de la famille s’appelle Bynou'],
  taste: { adore: [], aime: ['berry_cooked', 'confiture_baies'], naime: ['slime'], deteste: [] },   // 💡 en attendant les boissons
  story: [
    { h: 0, t: "Bienvenue au saloon ! Moi c'est Ed.", away: "Salut ! Moi c'est Ed, je tiens le saloon du centre-ville. Passe me voir un de ces soirs !" },   // 19/11 : hors du saloon
    { h: 1, t: "Avant, j'étais sur la route toute la sainte journée. Maintenant je ne bouge plus." },
    { h: 2, t: "J'en avais un peu marre d'être seul alors j'ai troqué la diligence pour ce saloon." }
  ],
  topics: [
    { t: 'Tu as besoin d’aide ?', lines: ["Ne t'inquiète pas, ma femme Suzie m'aide parfois.", "Si jamais je me blesse un jour, oui avec plaisir."] },
    { t: 'Tu vis seul ?', lines: ["Non, il y a Suzie, ma femme, et notre petite Jade. On habite la grande maison au bout du quartier."] },
    { t: 'Qu’est-ce que tu sers ?', lines: ["Limonade, jus de fruits, et du coca pour ceux qui ont besoin d’un coup de fouet ! Bienvenue au saloon Baloon."], open: 'saloonShop' }   // 25/11
  ],
  chat: ["Qu'est-ce que je te sers ?", "Un jour, j'aurai le plus grand saloon de la région.", "J'aimerai que mon saloon soit un lieu de rassemblement paisible."],
  chatAway: ["Une journée de repos sans comptoir, ça fait du bien.", "Tu penses qu'il y a des clients qui attendent devant mon saloon ?", "Jade a encore dessiné sur les murs… Que vais-je faire d'elle ?"],   // 19/11 : quand il n'est pas au saloon
  questions: []
};
// Suzie (femme d'Ed) et Jade (leur enfant) : histoire à écrire plus tard (voir le carnet). Elles restent à la maison pour l'instant.
export const SUZIE = {
  id: 'suzie', name: 'Suzie', de: "d'elle", color: '#d88ab0', voice: 'voiceLuna',
  look: { planche: 'suzie_v3', folk: 'suzie', body: 'f', bottom: 'robe', skin: '#f1c7a5', hair: 4, braid: true, hairC: '#8a4a2a', shirt: '#8aa0d8', pants: '#8aa0d8', apron: '#f4eee0', apronFlowers: true, shoes: '#6a3a1e' },   // 18/11 : poupée dessinée par le code (src/render/paperdoll.js), tenue d'après son sprite
  home: 'ed', stay: true, inside: { x: 2.5, y: 3.6 },
  traits: ['Femme d’Ed', 'Maman de Jade', 'Tient la boulangerie (27/11)', 'Très amie avec Mikou', 'Messagère de l’étal, avec ses pigeons (01/12)'], taste: {},
  topics: [   // 01/12 (patch 0.4.0) : Suzie, messagère de l'étal
    { t: 'Les pigeons ?', lines: ["Ce sont mes pigeons voyageurs ! Les gens n'ont pas le temps de passer à l'étal, alors je note ce qu'ils cherchent.", "Quand un de tes lots trouve preneur, un pigeon le leur porte. Et la nuit, Franck rapporte l'argent.", "Regarde le panneau d'affichage : j'y épingle les demandes du jour. Ce qui est demandé part plus vite et rapporte plus."] },
    { t: 'Le prix juste ?', lines: ["Les prix bougent tous les jours. Si tout le monde vend des œufs, les œufs baissent.", "Je te dirai si ton prix est bon. Et le samedi, c'est jour de marché : il y a du monde !"] }
  ],
  chat: ["Bonjour toi ! N'hésite pas à passer au saloon.", "Jade joue en haut. Je pense qu'elle prépare des bêtises."],
  // 20/11 : quête « Le premier étal » — elle tient l'étal voisin et apprend à vendre
  // 22/11 : scène de l'étal — elle vend un pot à Hailey en commentant, puis nous voit et nous montre comment faire
  questions: []
};
export const JADE = {
  id: 'jade', name: 'Jade', de: "d'elle", color: '#8ad0a0', voice: 'voiceLuna',
  look: { planche: 'jade_v3', folk: 'jade', body: 'f', bottom: 'pant', skin: '#f3c9a6', eye: '#4a2a1c', hair: 5, hairC: '#2a2234', ribbons: '#e0405a', shirt: '#f8f6f0', puffy: true, overalls: '#3a6ab0', pants: '#3a6ab0', shorts: true, socks: true, pocket: 'heart', shoes: '#d0402e', kid: true },   // 18/11 : poupée dessinée par le code (src/render/paperdoll.js), tenue d'après son sprite
  home: 'ed_etage', inside: { x: 3.5, y: 4.6 }, worker: { scene: 'ecole', at: { x: 4, y: 4.6 }, from: 600, to: 960 },   // 06/12 (niveau 9) : Jade va à l'école de 10 h à 16 h (la seule élève)
  traits: ['Fille d’Ed et Suzie'], taste: {},
  chat: ["T'es qui, toi ? Moi c'est Jade !", "Papa, il dit qu'un jour son saloon sera le plus grand.", "C'est moi qui ai coupé les moustaches du chat mais chut."],
  questions: []
};

// 24/11 (demande de l'utilisateur) : Jade court après Bynou dans le quartier ; si on attrape le chat pour elle, elle donne du sucre.
export const JADE_BYNOU = {
  merci: ["Tu l'as attrapé ! T'es trop fort(e) !", "Tiens, c'est du sucre. J'en ai plein !"]
};
// 25/11 (demande de l'utilisateur) : Sara tient l'animalerie (marchand d'animaux) du centre-ville. Passionnée d'animaux,
// végétarienne ; quatre chats chez elle, dans la zone résidentielle. (Idée pour plus tard : Myst finira par tomber sous son charme.)
export const SARA = {
  id: 'sara', name: 'Sara', title: 'animalerie', de: "d'elle", color: '#e0a060', voice: 'voiceLuna',
  look: { planche: 'sara_v3', folk: 'sara', body: 'f', bottom: 'pant', skin: '#e8b890', hair: 2, hairC: '#c0602a', shirt: '#6aa86a', pants: '#5a6a8a', apron: '#e8d8a8', shoes: '#5a3a22' },
  home: 'sara', stay: true, inside: { x: 5.5, y: 4.6 },   // 27/11 (lot 4) : à l'animalerie de 9 h à 18 h (counters.js), chez elle le reste du temps
  traits: ['Passionnée d’animaux', 'Végétarienne', 'Quatre chats'], taste: { adore: ['carrot'], aime: ['berry', 'tisane'], naime: ['fish'], deteste: ['viande_marmotte'] },   // 💡
  chat: ["Bienvenue à l'animalerie ! Toutes mes bêtes sont choyées, tu sais.", "Moi ? Je ne mange pas de viande. Je ne pourrais pas, en les regardant dans les yeux.", "J'ai quatre chats à la maison : Moka, Biscotte, Pirate et Duchesse. Ils règnent sur tout.", "Une poule bien soignée pond tous les jours. Pense à leur donner du foin !"],
  questions: []
};
export const NPCS = { sara: SARA, luna: LUNA, chef: CHEF, franck: FRANCK, myst: MYST, hailey: HAILEY, igor: IGOR, ed: ED, suzie: SUZIE, jade: JADE };
// Luna est dehors de 8 h à 19 h, chez elle le reste du temps.
export const OUT_FROM = 480, OUT_TO = 1140;

// Quête « Ghostbuster » (décrite par l'utilisateur) : la ferme serait hantée. Pensées du héros, à valider.
export const GHOST = { x: 22, y: 14, from: 1320, near: 2.2 };   // 💡 où et dès quelle heure (22h) l'esprit apparaît, la 3e nuit
export const GHOST_LINES = {
  n1: ['… Hou-hou… Hou-hou…', "Un hululement, dans la nuit. Sûrement une chouette… j'espère."],
  n2: ['… Hoooooou…', "Ça, ce n'était pas une chouette. On aurait dit… des pleurs."],
  n3: ['… Hoooooou…', "Encore ce bruit. Cette fois, je vais voir ce qui se passe sur la ferme."],
  pleure: "On dirait… une vieille femme. Transparente. Elle pleure.",
  vanish: ["Elle a disparu dès que je me suis approché(e)…", "Il me faudrait un moyen de lui parler. Mais lequel ?"]
};

// Farmwest, lot 3 : nouveau début (répliques de Myst). Gare → diligence à travers le centre-ville → rond-point → choix de la ferme.
// Chaque arrêt de la diligence (x, en cases, dans le centre-ville) dure le temps que le guide parle.
// 23/11 (demande de l'utilisateur) : c'est le Maire qui accueille le héros (Myst n'aime pas trop sortir). Le nom INTRO_MYST est gardé.
export const INTRO_MYST = {
  gare: [
    "Bienvenue à Farmwest ! Tu dois être la personne de l'annonce. Moi, c'est Myst.",   // 05/12 (l'utilisateur) : Myst accueille de nouveau (textes repris du Maire, à adapter dans l'éditeur)
    "La diligence nous attend. Monte, je t'accompagne jusqu'aux fermes."
  ],
  legende: [
    "Tu sais pourquoi les fermes du Nord sont vides ? On raconte qu'un fantôme rôde là-haut, la nuit.",
    "Depuis, personne n'a osé s'y installer. Moi, je n'y crois pas trop."
  ],
  ville: [   // 20/11 : plus d'arrêt devant chaque bâtiment
    "Voilà le centre-ville. Tu y trouveras de tout : le magasin général, la forge, le charpentier… et le saloon d'Ed, pour boire un coup après une longue journée."
  ],
  arrets: [],
  route: [   // 20/11 : sur la route du rond-point, un peu d'histoire
    "Farmwest est née avec le chemin de fer. Les premiers colons ont planté du blé à perte de vue, et la ville a poussé autour de la gare.",
    "Puis la mine de la carrière a fermé, les jeunes sont partis… Aujourd'hui, on compte sur les nouveaux venus comme toi pour faire revivre la vallée."
  ],
  place: [   // 20/11 : la place du panneau, juste au sud de ta ferme
    "Ici, c'est la place du panneau. Le grand panneau donne la météo des prochains jours et les événements à venir.",
    "Et là, c'est l'étal de la place : mets-y tes récoltes, ton bois, tes minerais… Les habitants passent acheter. C'est comme ça que tu gagneras de l'argent."
  ],
  rond: [
    "Ta ferme est juste au-dessus. Il y en a 3 autres mais elles sont aussi abandonnées."
  ],
  choix: [   // 25/11 : partie à plusieurs, on choisit sa ferme
    "Il y a 4 fermes par ici, toutes abandonnées. Choisis la tienne : une fois prise, elle est à toi, personne d'autre ne pourra la prendre."
  ],
  prise: [
    "Celle-là vient d'être prise par quelqu'un d'autre. Choisis-en une autre."
  ],
  fin: [
    "Le cocher va te déposer devant chez toi.",
    "Tu devrais utiliser ta tente pour les premiers jours. Ouvre ton sac 🎒, choisis la tente et appuie sur « Déployer », juste à côté de la cabane.",
    "Ta liste des tâches ⭐ te dira quoi faire. Et le plan est dans 🗺️.",
    "Ah, et le Maire donne une petite fête pour toi ce soir, à son ranch. Tout le monde sera là.",
    "Si tu entends des bruits la nuit, ce n'est sûrement rien. Je te laisse. À plus tard.",
    "Le Maire n'était pas disponible pour t'accueillir : il t'a laissé un courrier dans la boîte aux lettres, en haut de la ferme."
  ]
};

// Remy Gusto, le cuistot du restaurant (décrit par l'utilisateur le 17/11). Fils abandonné d'un cuisinier renommé : partout,
// on ne voyait en lui que « le fils de », il a perdu beaucoup de concours à cause de son nom. Il est venu à Farmwest, loin de tout,
// pour vivre de sa passion. Il déteste son père ; quand celui-ci sera mort, il essaiera de percer à nouveau. Maison : zone résidentielle.
// Son four est en panne : le réparer (marteau, 30 pierres + 15 bois) rapporte le couteau (quête principale). Répliques.
export const CUISTOT = {
  id: 'cuistot', name: 'Remy Gusto', title: 'cuistot', de: 'de lui', color: '#f2a03a', voice: 'voiceFranck',
  look: { planche: 'remy_v3', folk: 'remy', body: 'h', bottom: 'pant', skin: '#e8b48c', hair: 0, hairC: '#3a2a20', hat: 'toque', shirt: '#f4f4f0', buttons: true, bandana: '#c0392b', beard: '#a8582a', checkPants: true, pants: '#4a4a56', shoes: '#2a2a2a', stout: true },   // 18/11 : poupée dessinée par le code (src/render/paperdoll.js), tenue d'après son sprite
  home: 'remy', inside: { x: 6.5, y: 4.6 },   // 04/12 (I9) : plus sur la table
  worker: { scene: 'resto', at: { x: 11.5, y: 4.6 }, from: 420, to: 1320 },   // 💡 en cuisine de 7 h à 22 h
  traits: ['Cuisinier du restaurant', 'Fils abandonné d’un cuisinier renommé', 'On ne voyait en lui que « le fils de »', 'Vit de sa passion, loin de tout', 'Déteste son père'],
  taste: { adore: [], aime: ['confiture_baies', 'confiture_mures'], naime: ['slime'], deteste: [] },   // 💡
  story: [
    { h: 0, t: "Je m'présente, je m'appelle Remy. J'aimerai bien réussir ma vie. Etre aimé !" },
    { h: 1, t: "Mon père est un cuisinier très connu, Linguini Gusto, tu as sûrement entendu parler de lui." },
    { h: 2, t: "Comme mon pèren j'ai essayé de percer. Mais pour tout le monde, je n'étais que « le fils de ». Alors j'ai travaillé, encore et encore." },
    { h: 3, t: "J'ai perdu beaucoup de concours à cause de mon nom. Alors je suis venu à Farmwest, loin de tout, pour cuisiner en paix." },
    { h: 4, t: "Je me demande si je ne devrais pas tout simplement changer de nom..." }
  ],
  topics: [{ t: 'Pourquoi être venu ici, à Farmwest ?', h: 1, lines: ["Je fais juste à manger pour rendre les gens heureux, je veux refaire ma réputation de zéro."] }],
  ask: [
    "Désolé, la cuisine est fermée… Mon four a rendu l'âme ce matin.",
    "Si tu sais manier un marteau, tu pourrais le réparer ? Il faudrait 30 pierres et 15 bois.",
    "En échange, je te donne un beau cadeau."
  ],
  reminder: "Le four, c'est au fond de la cuisine. 30 pierres et 15 bois, et un bon coup de marteau !",
  thanks: [
    "Il chauffe !!! Merci beaucoup!",
    "Comme promis, je t'offre mon couteau. Pour les fleurs et les champignons, rien de mieux : une coupe nette, ça repousse mieux."
  ],
  chat: ["Le four chauffe comme au premier jour.", "Un jour, je ferai une carte avec les légumes de ta ferme."],
  // 20/11 : quête « La cuisine du chef » — il offre le plan du chaudron et explique la cuisine
  chaudron: [
    "Tiens, je me disais qu'il te faudrait un chaudron !",
    "Voici le plan pour en fabriquer un. (📜 Recettes : 10 pierres et 5 bois), puis pose-le sur ta ferme.",
    "Ensuite, c'est simple : tu mets des ingrédients dedans, tu fais cuire, et tu vois ce que ça donne.",
    "Essaye avec des baies ou des mûres, par exemple… tu verras bien ! Chaque plat découvert s'ajoute à tes recettes."
  ],
  questions: []
};
// Harry Fordson, le charpentier (décrit par l'utilisateur le 17/11) : charpentier de père en fils, très doué. Il a une maladie
// dont on ne sait rien, sans symptôme visible. Il aimerait se marier un jour, mais il travaille beaucoup et a beaucoup de dettes
// envers Manu, le Maire. C'est lui qui apprend à faire le coffre (quête principale). Répliques.
export const HARRY = {
  id: 'harry', name: 'Harry Fordson', title: 'charpentier et menuisier', de: 'de lui', color: '#c99560', voice: 'voiceChef',
  look: { planche: 'harry_v3', folk: 'harry', body: 'h', bottom: 'pant', skin: '#e8b48c', hair: 0, hairC: '#a86a32', hat: 'plat', shirt: '#c0392b', plaid: true, toolbelt: true, pants: '#3a5a8a', shoes: '#5a3a22', tall: true },   // 18/11 : poupée dessinée par le code (src/render/paperdoll.js), tenue d'après son sprite
  home: null, dayScene: 'town', day: { x: 10.5, y: 25.6 },   // devant son atelier (25/11 : ville agrandie)
  traits: ['Charpentier de père en fils', 'Très doué', 'Malade, sans symptôme visible', 'Aimerait se marier un jour', 'Beaucoup de dettes envers Manu, le Maire'],
  taste: { adore: [], aime: ['wood'], naime: ['slime'], deteste: [] },   // 💡
  story: [
    { h: 0, t: "Harry Fordson, charpentier de père en fils." },
    { h: 1, t: "J'ai toujours eu le travail du bois dans le sang." },
    { h: 2, t: "Je travaille beaucoup pour payer mes dettes envers le Maire…" },
    { h: 3, t: "Un jour, j'aimerais me marier. Encore faudrait-il que je lève le nez de mon établi." },
    { h: 4, t: "J'ai une maladie rare. Les médecins n'arrivent pas à mettre un nom dessus." }
  ],
  topics: [{ t: 'Tu construis quoi ?', lines: ['Des bâtiments pour les fermes, et des meubles quand j’ai le temps. N\'hésite pas à venir jeter un coup d\'oeil de temps en temps.'], open: 'carpenter' }],
  chest: [
    "Tu as réussi à construire ta cabane ? Joli travail, pour un(e) débutant(e).",
    "Tiens, je te montre comment faire un coffre. Tu pourras y ranger tes affaires."
  ],
  chat: ["Le travail du bois, ça se respecte !", "Encore une commande pour Manu… Elles ne finissent jamais."],
  questions: []
};
// Lot 12 (décrit par l'utilisateur le 18/11) : Rouky, vieux monsieur qui vit de la pêche avec son chien Rox, à la cabane du pêcheur
// (ancienne station balnéaire). On ne sait pas grand-chose de lui : il semble être né ici et avoir travaillé dans les chemins de fer.
// Peu de gens viennent le voir. Le jour, il dort à côté de sa cabane ; le soir, il est chez lui. Répliques (💡 Claude).
export const ROUKY = {
  id: 'rouky', name: 'Rouky', title: 'pêcheur', de: 'de lui', color: '#7aa6c8', voice: 'voiceChef',
  look: { planche: 'rouky_v3', folk: 'rouky', body: 'h', bottom: 'pant', skin: '#e2b08a', hair: 0, hairC: '#e8e4dc', beard: '#e8e4dc', hat: 'cap', shirt: '#5a7aa8', overalls: '#6a5a3a', pants: '#6a5a3a', shoes: '#4a3a2a', stout: true },
  home: 'rouky', inside: { x: 5.5, y: 4.6 },   // 04/12 (I9) : plus sur la table
  worker: { scene: 'plage', at: { x: 16.5, y: 4.6 }, from: 360, to: 1080 }, napping: true,   // dort dehors le jour, chez lui le soir
  traits: ['Vieux pêcheur, vit de la pêche', 'Son chien s’appelle Rox', 'Semble être né ici', 'A travaillé dans les chemins de fer', 'Peu de gens viennent le voir'],
  taste: { adore: [], aime: [], naime: ['slime'], deteste: [] },   // 💡 à décrire
  story: [
    { h: 0, t: "On pêche, on dort, on regarde la mer. La belle vie." },
    { h: 2, t: "J'aime le calme de la mer. J'ai détesté voir se développer le port à coté. Ils me dérangent !" },
    { h: 4, t: "Je suis né ici, et j'y ai passé toute ma vie" }
  ],
  intro: [
    "Hm ? … Ah. De la visite. Ça faisait longtemps.",
    "Moi, c'est Rouky. Le vieux toutou, là, c'est Rox. Donne lui un os et il sera le plus heureux des chiens.",
    "Si tu lui en trouves un, je te donnerai ma vieille canne à pêche. Elle n'est pas toute jeune, mais elle attrape encore du poisson."
  ],
  need: ["Toujours pas d'os pour Rox ? Paraît qu'on en trouve en creusant les petits tas de terre, un peu partout."],
  rod: [
    "Regarde-le, il est tout content, il remue la queue !",
    "Une promesse est une promesse : voilà ma canne. Elle m'a beaucoup servi."
  ],
  chat: ["La mer est calme, aujourd'hui.", "Rox ronfle plus fort que moi. Ne le lui dis pas."],
  questions: []
};
// 20/12 (l'utilisateur) : le cocher de la diligence devient un habitant ; il reprend l'histoire du vieux cheval (data/ed.js). Il attend à la gare.
export const COCHER = {
  id: 'cocher', name: 'Eastwood', title: 'cocher',   // 20/12 : nommé par l'utilisateur
  de: 'de lui', color: '#b08a5a', voice: 'voiceChef',
  look: { planche: 'cocher_v3', folk: 'cocher', body: 'h' }, home: 'gare', stay: true, inside: { x: 15.5, y: 4.6 },
  traits: ['Conduit la diligence de la gare', 'Ancien cocher des grandes pistes', 'Aime les chevaux'],
  taste: { adore: [], aime: ['carrot', 'apple'], naime: [], deteste: [] },   // 💡
  story: [{ h: 0, t: "La diligence part quand les voyageurs arrivent. En attendant, je soigne mes bêtes." }],
  intro: ["Bonjour ! Tu te souviens de moi ? C'est moi qui t'ai conduit(e) jusqu'à ta ferme.", "Si tu as besoin de parler chevaux, je suis toujours à la gare."],
  chat: ["Les pistes me manquent, parfois.", "Un bon cheval, ça vaut tous les trésors."],
  questions: []
};
// Lot 13 (décrit par l'utilisateur le 18/11) : Golgolas, vieil elfe ermite, dans son centre caché au sud de la gare, écrasé par une
// météorite. Il a entendu parler de nos talents de bâtisseur. Répliques (💡 Claude).
export const GOLGOLAS = {
  id: 'golgolas', name: 'Golgolas', title: 'elfe', de: 'de lui', color: '#a8c88a', voice: 'voiceFranck',
  look: { planche: 'golgolas_v3', folk: 'golgolas', body: 'h' }, home: 'golgolas', stay: true, inside: { x: 21.5, y: 9.6 },
  traits: ['Vieil elfe ermite', 'Vit dans un centre caché au sud de la gare', 'Une météorite a écrasé son centre'],
  taste: { adore: [], aime: [], naime: ['slime'], deteste: [] },
  story: [{ h: 0, t: "On m'appelle Golgolas. Ce centre a une sacrée histoire et mérite d'être remise en état." }],
  meteor: ["Te voilà ! Regarde ce rocher venu des étoiles : il bouche l'entrée de mon centre.", "Prends ta pioche. C'est du travail mais ça vaudra le coup."],
  need: ["Pour remettre le centre debout, il me faut beaucoup de matériaux : 500 bois, 500 pierres et 200 champignons."],
  merci: ["Merci, c'est précieux."],
  thanks: ["Le centre tient de nouveau debout ! C'est un miracle.", "En remerciement, mes vieux sortilèges de rangement sont à toi : tes piles tiendront plus d'objets."],
  chat: ["Le vent du sud porte l'odeur des pins."], questions: []
};
// Lot 29 (décrit par l'utilisateur le 20–21/11) : Simplet, mineur qui étudie la carrière ; pas très malin mais très gentil.
// Ses amis l'ont toujours appelé Simplet ; son vrai nom est Timide (on l'apprend plus tard). Toujours plein de suie, la pioche
// sur l'épaule, costaud et chauve. Il adore son métier et cherche à percer un mystère, à cause d'une lettre trouvée à l'entrée ;
// il l'enverra au joueur au niveau 5. Répliques 💡.
export const MINEUR = {
  id: 'mineur', name: 'Simplet', title: 'mineur', de: 'de lui', color: '#c8a878', voice: 'voiceChef',
  look: { planche: 'simplet_v2', folk: 'mineur', body: 'h' }, home: 'carriere', stay: true, inside: { x: 25.5, y: 37.6 },
  traits: ['Mineur, étudie la carrière', 'Pas très malin, mais très gentil', 'Toujours plein de suie, la pioche sur l’épaule', 'Costaud et chauve', 'Cherche à percer un mystère'],
  taste: { adore: [], aime: [], naime: ['slime'], deteste: [] },   // ⏳ à décrire
  intro: [
    "Ah, {un visiteur|une visiteuse} ! Bienvenue dans la carrière. Moi, c'est Simplet. Je suis mineur, et j'étudie ces galeries, c'est un vrai labyrinthe. On appelle ce lieu le dédale de pierre.",
    "J'adore ce métier : chaque coup de pioche raconte une histoire.",
    "Et puis il y a ce mystère… J'ai trouvé une lettre, à l'entrée. Je n'arrive pas à la comprendre mais c'est à moi ! Je ne te laisse pas la lire"
  ],
  // 29/11 : la carrière actuelle est le premier sous-sol ; la vraie carrière est au-dessus (escalier à creuser). 🆕
  stairIntro: [
    "Tu es passé(e) par le grand trou, c'est ça ? Ouf, quel tour il faut faire depuis le haut de la carrière !",
    "J'ai une idée : si on creusait un escalier tout droit, du plateau jusqu'au fond ? Vingt marches. Vingt coups de pioche par marche.",
    "Va sur le plateau, tout en haut, et creuse la roche devant la première marche. Une fois fini, on descendra directement !"
  ],
  stairWait: ["Alors, cet escalier ? Une marche après l'autre, avec la pioche en main. Vingt coups par marche, tu verras, ça va vite."],
  stairDone: ["Ton escalier est magnifique ! Plus besoin de faire le tour : on descend tout droit. Merci, vraiment !"],
  story: [
    { h: 0, t: "Le dédale ne change pas, mais les cailloux repoussent chaque jour. La roche est vivante, ici." },
    { h: 1, t: "Mes amis m'ont toujours appelé Simplet. Je ne suis pas le plus malin… mais je sais où taper." },
    { h: 5, t: "Je peux te dire un secret ? Simplet, c'est un surnom. Mon vrai nom, c'est Timide." }   // ❓ à quel cœur ?
  ],
  chat: ["Les allées sont larges : on s'y perd quand même.", "Il y a des coins où les filons sont plus nombreux."], questions: []
};
// 25/11 (décrit par l'utilisateur) : Jojo, le shérif. Vieux mais juste et sage, très bon tireur et très malin.
// Il est veuf et aimait sa femme. Il se tient devant le bureau du shérif, au sud-ouest du centre-ville.
// Apparence, horaires, goûts et répliques : 💡 propositions de Claude.
export const JOJO = {
  id: 'jojo', name: 'Jojo', title: 'shérif', de: 'de lui', color: '#d8b04a', voice: 'voiceChef',
  look: { planche: 'jojo_v3', folk: 'jojo', body: 'h', bottom: 'pant', skin: '#e2b08a', hair: 0, hairC: '#d8d4cc', hat: 'cowboy', shirt: '#c8b48a', vest: '#6a4426', pants: '#4a4a5a', shoes: '#4a3020' },
  home: null, dayScene: 'town', day: { x: 62.5, y: 25.6 },   // 07/12 : devant le bureau du shérif (TOWN_B.E, x 62-66) ; avant (8.5, 47.4), reste de l'ancienne ville   // devant le bureau du shérif 💡 (25/11 : ville agrandie) ; 27/11 : DANS son bureau aux heures d'ouverture (counters.js)
  traits: ['Shérif de Farmwest', 'Vieux mais juste et sage', 'Très bon tireur', 'Très malin', 'Veuf, il aimait sa femme', 'Papa de Mary, la bibliothécaire'],
  taste: { adore: [], aime: ['tisane', 'bread'], naime: ['slime'], deteste: [] },   // 💡
  story: [
    { h: 0, t: "Jojo, shérif de Farmwest. Tant que je porte cette étoile, personne ne fera la loi à ma place." },
    { h: 1, t: "On me dit vieux. C'est vrai. Mais je n'ai jamais raté une cible, et je ne vais pas commencer maintenant." },
    { h: 2, t: "Un bon shérif tire peu. Il écoute, il observe… et il comprend avant les autres. Et il tire !" },
    { h: 3, t: "Ma femme me trouvait trop sérieux. Elle avait raison, comme toujours." },
    { h: 4, t: "Elle me manque chaque jour. Mais je crois qu'elle serait contente de voir le village revivre." }
  ],
  topics: [
    { t: 'Il se passe des choses, au village ?', lines: ["Pas grand-chose. Des disputes, des poules envolées…", "Mais je garde l'œil ouvert. On ne sait jamais."] },
    { t: 'Tu tires bien, alors ?', h: 1, lines: ["Une pièce lancée en l'air, à trente pas. Mais je préfère ne pas avoir à le prouver."] }
  ],
  chat: ["La justice, c'est d'abord du bon sens.", "Rien à signaler. C'est comme ça que j'aime mes journées."],
  questions: []
};
NPCS.cuistot = CUISTOT; NPCS.harry = HARRY; NPCS.jojo = JOJO; NPCS.rouky = ROUKY; NPCS.golgolas = GOLGOLAS; NPCS.cocher = COCHER; NPCS.mineur = MINEUR;

// 22/11 (demande de l'utilisateur) : la fête d'accueil chez le Maire, le premier soir.
export const FETE = {
  invite: ["18 h… Le Maire m'a fait dire qu'il m'attendait ce soir à son ranch. La carte devrait me montrer où c'est.", "Je ferais bien d'aller me présenter. Ce serait mal vu de ne pas y aller."],
  refuse: ["Non, il faut d'abord que j'aille au ranch.", "Le Maire m'attend au ranch. Je verrai ça plus tard.", "Pas maintenant : je dois aller au ranch."],
  sleep: ["Dormir maintenant ? Je dois d'abord aller me présenter au ranch absolument."],
  fetch: ["Ah, te voilà enfin ! Il est minuit passé, tout le monde t'attend !", "Allez, suis-moi au ranch. On ne fait pas attendre une fête donnée en ton honneur !"],
  welcome: [
    "Te voilà, {nom} ! Bienvenue parmi nous !",
    "J'ai invité tout Farmwest pour t'accueillir : il y a à manger sur les tables, de la musique… Fais comme chez toi !",
    "Va donc saluer les habitants, ils sont tous là. Et ne te gêne pas pour emporter un petit quelque chose du buffet.",
    "Ce soir, on ne regarde pas l'heure : la fête dure tant que tu restes au ranch."
  ],
  chifoumi: {
    ask: "Une partie de chifoumi ? Si tu gagnes, je t'offre un petit quelque chose.",
    egal: "Égalité ! On recommence ?",
    perdu: "Perdu ! Tu peux retenter ta chance quand tu veux.",
    gagne: "Bien joué ! Tiens, c'est pour toi : {cadeau}."
  },
  // 23/11 : avant la fête, chacun en parle
  avant: {
    chef: "Ah, {notre nouvel habitant|notre nouvelle habitante} ! Ce soir, à mon ranch dans le sud, une petite fête t'attend à partir de 18 heures. Ne sois pas en retard !",
    luna: "Tu viens ce soir, chez le Maire ? Il paraît qu'il y aura de la musique. Ça va nous changer !",
    hailey: "Ce soir, tout le monde va au ranch du Maire, pour toi. Moi, j'essaierai de m'échapper de la clinique.",
    jade: "Ce soir, c'est la fête ! Le Maire a dit qu'il y aurait des gâteaux. Tu viens, hein ?",
    suzie: "J'ai préparé des confitures pour la fête de ce soir. Le Maire fait les choses en grand pour toi !",
    igor: "Une fête ce soir, chez Manu. Moi, j'y vais pour le buffet.",
    ed: "Ce soir, je ferme le saloon un peu plus tôt : on est tous invités au ranch du Maire, pour toi.",
    myst: "N'oublie pas : ce soir, au ranch du Maire. Il aime qu'on vienne quand il invite.",
    franck: "Tu viens à la fête du Maire, ce soir ? Moi, je n’y reste pas trop : j’ai ma tournée après."
  },
  // ce que chacun dit à la fête (on fait connaissance)
  lines: {
    chef: "Profite, profite ! Ce soir, tout est offert par la mairie.",
    luna: "Salut ! Je retape une petite maison pas loin, et un jour j'aurai ma ferme à moi aussi. J'espère qu'on se croisera souvent !",
    hailey: "Bonsoir ! Si tu tombes de fatigue au milieu de la nuit, c'est chez moi qu'on t'amènera… alors couche-toi tôt !",
    jade: "Tu es la personne nouvelle ? Moi, c'est Jade ! Mon papa, c'est Ed, et ma maman, c'est Suzie. Tu sais jouer au chifoumi ?",
    suzie: "Contente de te revoir ! Goûte ma confiture de mûres, sur la table : c'est la même que celle de l'étal.",
    cuistot: "Le ragoût, c'est moi. Passe me voir à l'occasion au restaurant : je t'apprendrai à cuisiner, ça te redonnera des forces.",
    igor: "Si un jour tes outils te lâchent, passe à la forge.",
    harry: "Je joue de la guitare pour l'occasion. Pour les meubles, c'est chez moi, au centre-ville.",
    jojo: "Jojo, le shérif. Bienvenue à Farmwest. Si quelqu'un t'embête, tu sais où me trouver : au bureau du centre-ville.",
    rouky: "Je pêche, d'habitude. Ce soir, je joue du banjo. Rox est resté garder la cabane.",
    ed: "Ce soir, je tiens la caisse… celle qui fait boum-boum, pas celle de l'argent. Passe boire un coup au saloon, un de ces jours.",
    myst: "Tu t'en sors ? Je ne suis pas trop fêtes, mais je ne voulais pas manquer ton arrivée.",
    franck: "Salut ! C’est moi, Franck, le coursier de nuit. Si tu vends à l’étal, c’est moi qui t’apporte les sous.",
    mineur: "La carrière, au nord de ta ferme, j'y passe mes journées. Il y a un mystère là-dedans, j'en suis sûr."
  }
};

// 23/11 (demande de l'utilisateur) : Franck, un peu accro au jeu, à la table du saloon le soir (black jack, 5 manches).
export const FRANCK_JEU = {
  salut: "… Ah. C'est toi. Tu t'assois ? Une petite partie, ça ne se refuse pas.",
  pauvre: "Il faut 5 $ pour jouer. Reviens quand tu les auras.",
  assez: "Cinq parties, ça suffit pour aujourd'hui. Reviens demain soir.",   // 25/11 : 5 parties par jour
  mancheGagnee: "… Celle-là est pour moi.",
  manchePerdue: "Hm. Bien joué.",
  egalite: "Égalité. On rejoue la suivante.",
  gagne: "Tu as gagné… Tiens, 10 $. Encore une ? … Non, je plaisante. Enfin, si tu veux.",
  perdu: "J'ai gagné. … Désolé. C'est plus fort que moi, ce jeu.",
  nul: "Match nul. Je te rends tes 5 $."
};

// ---------------------------------------------------------------------------------------------------------------------
// 27/11 (lot 4 du patch 0.3.0, [6], décisions de l'utilisateur) : les comptoirs du centre-ville ont chacun leur habitant.
// Descriptions de l'utilisateur ; goûts 💡 (proposés par Claude) ; répliques 🆕 (à relire).
export const GERALD = {
  id: 'gerald', name: 'Gérald', title: 'boucher', de: 'de lui', color: '#c86a5a', voice: 'voiceChef',
  look: { planche: 'gerald_v3', folk: 'gerald', body: 'h', bottom: 'pant', skin: '#e8b48c', hair: 0, hairC: '#5a3a22', shirt: '#e8e4dc', apron: '#e8d8d0', pants: '#4a4a5a', shoes: '#3a2a20', tall: true },
  home: null, offDuty: 'none',   // à la boucherie de 9 h à 18 h (counters.js), chez lui le reste du temps
  traits: ['Boucher', 'Grand gaillard au tablier taché', 'Végétarien', 'N’aime pas son métier : il le fait pour vivre', 'Essaie de convaincre les gens d’arrêter la viande… pour pouvoir fermer sa boutique'],
  taste: { adore: ['carrot'], aime: ['bread', 'berry'], naime: [], deteste: ['viande_marmotte'] },   // 💡
  chat: ["Bienvenue à la boucherie… Tu sais, les légumes, c'est très bon aussi.", "Je vends de la viande, mais je n'en mange pas. Si tout le monde arrêtait, je pourrais enfin fermer boutique.", "Tu as déjà goûté une bonne soupe de carottes ? Rien à envier à un steak, crois-moi."],
  questions: []
};
export const MIKOU = {
  id: 'mikou', name: 'Mikou', title: 'poissonnière', de: "d'elle", color: '#6aa8d8', voice: 'voiceLuna',
  look: { planche: 'mikou_v3', folk: 'mikou', body: 'f', bottom: 'pant', skin: '#f4c8a8', hair: 1, hairC: '#f0d070', shirt: '#6a9ad0', apron: '#e8f0f4', pants: '#3a4a6a', shoes: '#5a3a22', stout: true },
  home: null, offDuty: 'none',   // à la poissonnerie de 9 h à 18 h
  traits: ['Poissonnière', 'Grosse blonde qui aime rire', 'Parle fort', 'Très amie avec Suzie', 'Aimerait avoir des enfants', 'Cherche un mari, mais personne en ville n’est à son goût'],
  taste: { adore: ['confiture_baies'], aime: ['bread', 'paquerette'], naime: ['slime'], deteste: [] },   // 💡
  chat: ["HA ! Bonjour toi ! Du poisson frais, pêché ce matin, approche !", "Suzie et moi, on se connaît depuis toujours. Si tu la vois, dis-lui que je passe ce soir !", "Un mari ? Ha ! Encore faudrait-il trouver quelqu'un à mon goût dans ce village !", "Des enfants, j'en voudrais une ribambelle. Une maison qui rit, voilà mon rêve."],
  questions: []
};
export const MICHOU = {
  id: 'michou', name: 'Michou', title: 'magasin général', de: 'de lui', color: '#d8a84a', voice: 'voiceChef',
  look: { planche: 'michou_v3', folk: 'michou', body: 'h', bottom: 'pant', skin: '#e8b898', hair: 0, hairC: '#d8d4cc', shirt: '#3a3a40', apron: '#8a6a44', pants: '#4a4036', shoes: '#2a2220' },
  home: null, offDuty: 'none',   // au magasin général de 9 h à 18 h ; 3 jours par semaine, il joue du ukulélé devant sa boutique et rentre quand il nous voit
  traits: ['Tient le magasin général', 'Petit vieux au tablier', 'Très aimable', 'Fan de rock', 'Joue du ukulélé devant sa boutique quand il s’ennuie'],
  taste: { adore: [], aime: ['tisane', 'jus'], naime: [], deteste: [] },   // 💡
  chat: ["Bonjour, bonjour ! Entre donc, fais comme chez toi !", "Le rock'n'roll, mon petit, ça conserve. Regarde-moi !", "Le ukulélé, c'est une guitare qui a pris le soleil. J'en joue quand les clients se font rares.", "Graines, bois, pierres, fleurs… Si ça pousse ou si ça se bâtit, Michou l'a !"],
  ukulele: ["Oh ! Un client ! J'arrive, j'arrive !"],
  questions: []
};
// 04/12 (demande de l'utilisateur) : Red Rhum arrive l'année 2 (quête src/systems/redrhum.js). Jeune homme plein de vie,
// blond aux cheveux longs, yeux clairs, foulard ; il voulait s'installer sur notre ferme, nous en veut et cherche à nous chasser.
export const REDRHUM = {
  id: 'redrhum', name: 'Red Rhum', title: 'nouveau venu', de: 'de lui', color: '#e0b850', voice: 'voiceFranck',
  look: { planche: 'redrhum_v3', folk: 'redrhum', body: 'h', bottom: 'pant', skin: '#f2cfae', hair: 2, hairC: '#f0d070', shirt: '#f4ecd8', vest: '#5a7a4a', pants: '#4a5a7a', shoes: '#6a4a2a' },
  home: null, offDuty: 'none',
  traits: ['Jeune et plein de vie', 'Cherche une vie rustique', 'Rancunier', 'Arrivé l’année 2'],
  taste: { adore: [], aime: ['coca'], naime: [], deteste: ['tisane'] },   // 💡
  chat: ['…', 'Qu’est-ce que tu veux, toi ?'],
  questions: []
};
export const IVAN = {
  id: 'ivan', name: 'Ivan', title: 'musée', de: 'de lui', color: '#8a7ac8', voice: 'voiceFranck',
  look: { planche: 'ivan_v3', folk: 'ivan', body: 'h', bottom: 'pant', skin: '#f0d0b0', hair: 0, hairC: '#4a3a2a', shirt: '#5a6a8a', vest: '#3a3a4a', pants: '#3a3a44', shoes: '#2a2220' },
  home: null, offDuty: 'none',   // au musée de 9 h à 18 h ; le soir à la bibliothèque, il lit (pour voir Mary)
  traits: ['Dit « le sage »', 'Gère le musée', 'Connaît tout, sait beaucoup de choses', 'Aime lire', 'Une vingtaine d’années', 'Amoureux de Mary'],
  taste: { adore: [], aime: ['tisane'], naime: [], deteste: ['slime'] },   // 💡
  chat: ["Bienvenue au musée. Chaque objet ici raconte une histoire… quand on sait l'écouter.", "On m'appelle « le sage ». Je crois surtout que j'ai beaucoup lu.", "Le soir, je vais lire à la bibliothèque. Pour les livres, bien sûr. Surtout pour les livres."],
  questions: []
};
export const MARY = {
  id: 'mary', name: 'Mary', title: 'bibliothèque', de: "d'elle", color: '#c88ab0', voice: 'voiceLuna',
  look: { planche: 'mary_v3', folk: 'mary', body: 'f', bottom: 'robe', skin: '#f4d0b8', hair: 1, hairC: '#4a2e1e', shirt: '#b88aa8', pants: '#b88aa8', shoes: '#4a3020' },
  home: null, offDuty: 'none',   // à la bibliothèque de 12 h à 23 h
  traits: ['Bibliothécaire', 'Fille du shérif', 'Timide', 'Jolie petite brune', 'Une vingtaine d’années'],
  taste: { adore: [], aime: ['paquerette', 'tisane'], naime: [], deteste: ['slime'] },   // 💡
  chat: ["Oh… bonjour. Chut, on parle doucement ici.", "Mon père ? C'est le shérif. Il veille sur tout le monde, moi je veille sur les livres.", "Ivan vient lire presque tous les soirs. Il… il lit beaucoup."],
  questions: []
};
Object.assign(NPCS, { gerald: GERALD, mikou: MIKOU, michou: MICHOU, ivan: IVAN, mary: MARY });
Object.assign(NPCS, { redrhum: REDRHUM });
// 06/12 (niveau 9, demande de l'utilisateur) : l'école du centre-ville (10 h – 16 h), sa maîtresse Mme Lilly Mytooth (maison dans la
// zone résidentielle) et Jade, la seule élève. Au niveau 9, du jour au lendemain, Lony arrive à l'école avec son petit lapin,
// Mister Bunny ; personne ne sait d'où il vient (src/systems/ecole.js).
export const LILLY = {
  id: 'lilly', name: 'Mme Lilly Mytooth', de: "d'elle", color: '#a88ac0', voice: 'voiceLuna',
  look: { planche: 'lilly_v3', folk: 'lilly', body: 'f', bottom: 'robe', skin: '#f2d2b8', hair: 1, hairC: '#6a4a3a', shirt: '#7a5a8a', pants: '#7a5a8a', shoes: '#3a2a22' },
  home: 'lilly', inside: { x: 3.5, y: 5.6 }, worker: { scene: 'ecole', at: { x: 7.5, y: 2.9 }, from: 600, to: 960 },   // 07/12 : à côté du tableau et de la table (elle était posée dessus)
  traits: ['La maîtresse de l’école'], taste: { adore: [], aime: [], naime: ['slime'], deteste: [] },
  chat: ["Bonjour ! Je suis Mme Mytooth, la maîtresse de l'école.", "L'école est ouverte de 10 h à 16 h.", "Jade est ma seule élève."],
  questions: []
};
export const LONY = {
  id: 'lony', name: 'Lony', de: "de lui", color: '#d8b060', voice: 'voiceLuna',
  look: { planche: 'lony_v3', folk: 'lony', body: 'h', bottom: 'pant', skin: '#f0c8a0', hair: 0, hairC: '#8a5a2a', shirt: '#d8b060', pants: '#5a6a4a', shoes: '#5a3a22', kid: true },
  home: 'buisson', inside: { x: 1.5, y: 2.6 }, worker: { scene: 'ecole', at: { x: 8, y: 4.6 }, from: 600, to: 960 },
  traits: ['Un enfant arrivé de nulle part, avec son petit lapin'], taste: { adore: [], aime: [], naime: ['slime'], deteste: [] },
  chat: ["Je m'appelle Lony. Et lui, c'est Mister Bunny.", "Mister Bunny n'aime pas trop le bruit.", "Je suis arrivé ici, c'est tout."],
  questions: []
};
NPCS.lilly = LILLY; NPCS.lony = LONY;
import { MERLIN } from './magie.js';
export { MERLIN };
NPCS.merlin = MERLIN;
// 21/12 (l'utilisateur) : Ed à mi-temps (10 cœurs, systems/ed2.js) : le matin il est aux mines (introuvable), l'après-midi et le soir au bar.
// Le matin, le bar est tenu par l'apprenti, qui a répondu à l'annonce d'Ed. N'existe qu'une fois Ed à mi-temps. Répliques 🆕.
export const APPRENTI = {
  id: 'apprenti', name: 'Junior', title: 'apprenti barman', de: 'de lui', color: '#8aa86a', voice: 'voiceFranck',
  look: { planche: 'junior_v3', folk: 'apprenti', body: 'h' }, spots: { transat: { scene: 'port', x: 30.5, y: 7.4 }, quai: { scene: 'port', x: 19.5, y: 16.6 } }, worker: { scene: 'bar', at: { x: 10.5, y: 4.4 }, from: 660, to: 780 },
  traits: ['Apprenti barman du saloon', 'Marin du port', 'Vit sur une île au sud', 'A répondu à l’annonce d’Ed', 'Tient le bar le matin', 'L’après-midi sur son transat au port', 'Rentre chez lui en barque, vers le sud'],
  taste: { adore: [], aime: ['berry_cooked', 'bread'], naime: ['slime'], deteste: [] },   // 💡
  story: [{ h: 0, t: "Salut ! Moi c'est Junior. C'est moi qui tiens le bar le matin, Ed revient après midi." }],
  chat: ["Ed m'apprend le métier. Il dit que je sers trop doucement.", "Le matin, c'est calme. Ed est aux mines, je crois.", "Qu'est-ce que je te sers ?"],
  chatAway: ["Rien de mieux qu'un transat après le service.", "Ma barque ? Désolé, personne n'y monte à part moi.", "Le soir, je rentre par la mer, vers le sud."],
  questions: []
};
NPCS.apprenti = APPRENTI;   // 14/12 : Merlin le magicien, dans sa tour au pied de la montagne
export const LONY_TXT = {
  rencontre: ["Je m'appelle Lony. Et lui, c'est mon lapin, Mister Bunny.", "D'où je viens ? … Je préfère ne pas en parler."],
  sujet: '🐰 Le nouvel enfant de l’école ?',
  habitants: ["Le petit avec le lapin ? Je ne sais pas qui c'est.", "Aucune idée d'où il vient. Personne ne l'a vu arriver.", "Je ne sais pas où il dort. Après l'école, il part tout seul.", "Ses parents ? Je ne les ai jamais vus."],
  lilly: ["Il est arrivé un matin, tout seul avec son lapin. Je ne sais rien de lui.", "Il part dès que l'école ferme, à 16 h."],
  assez: "Personne ne sait rien… Et si je l'attendais à 16 h, devant l'école, pour le suivre ?",
  suivi: "Il entre dans le gros buisson de la clairière… C'est là qu'il dort ?",
  buisson: "Un gros buisson, bien touffu.",
  dedans: ["Tu m'as suivi… Oui, je dors ici, avec Mister Bunny.", "Tu veux bien m'aider à construire une vraie maison ? Il y a un terrain libre dans la zone résidentielle."],
  etapes: [
    "Mes parents et moi, on devait venir vivre ici, tous les trois.",
    "On était en route… et des bandits nous ont arrêtés.",
    "Ils ont emmené papa et maman. Je ne sais pas où ils sont.",
    "Et moi, je me suis retrouvé ici, du jour au lendemain. Je ne sais même pas comment.",
    "Merci. Maintenant, Mister Bunny et moi, on a une vraie maison."
  ]
};   // 04/12 : Red Rhum (année 2)
// 22/12 (l'utilisateur) : ACKBAR, le vieux trappeur. Il arrive de la montagne au début de l'année 2 : il était perdu et veut
// s'installer sur la plage, à côté du pêcheur. On l'aide à construire sa cabane ; ensuite il nous apprend le pistage.
// Barbu, cheveux marron, très longue barbe, chapeau, chemise canadienne. Répliques 🆕 (à valider), étapes et coûts 💡.
export const ACKBAR = {
  id: 'ackbar', name: 'Ackbar', title: 'le vieux trappeur', de: "d'Ackbar", color: '#a8743a', voice: 'voiceRouky',
  look: { planche: 'ackbar_v3', folk: 'ackbar', body: 'h' },   // 22/12 : planche Gemini
  traits: ['Vieux trappeur', 'Arrivé de la montagne, il s’était perdu', 'S’installe sur la plage, à côté du pêcheur', 'Connaît les pistes des animaux'],
  taste: { adore: [], aime: ['fish_cooked', 'berry_cooked'], naime: ['slime'], deteste: [] },   // 💡
  story: [{ h: 0, t: 'Les bêtes laissent toujours une trace. Il suffit de savoir regarder.' }],
  chat: ['Là-haut, dans la montagne, la neige efface tout. Ici, au moins, le sable garde les traces.', 'Je ne chasse plus. J’ai posé mes pièges il y a longtemps.', 'Le pêcheur, à côté, il ne parle pas beaucoup. Ça me va.'],
  questions: []
};
NPCS.ackbar = ACKBAR;
export const ACKBAR_TXT = {
  rencontre: ['Hé… Toi, là. Tu es d’ici ?', 'Je suis Ackbar. Je descends de la montagne. Je me suis perdu, là-haut, des jours et des jours…', 'Je ne veux plus repartir. Cette plage, à côté du pêcheur, ça me plairait bien pour poser ma cabane.', 'Tu m’aiderais à la construire ?'],
  queteLancee: '🪵 Nouvelle quête : la cabane d’Ackbar',
  terrain: 'Le terrain d’Ackbar, à côté de la cabane du pêcheur. Il faut un marteau pour bâtir.',
  manque: '🪵 Étape {n}/{total} : il faut {wood} bois et {stone} pierres dans le sac.',
  etape: '🔨 Cabane d’Ackbar : étape {n}/{total}',
  etapes: ['Les fondations ! On dirait que ça va tenir.', 'Les murs montent. Comme au bon vieux temps, dans les bois.', 'Un toit sur ma tête. Je n’en demandais pas plus. Merci, l’ami(e).'],
  fini: ['Ma cabane… Je n’arrive pas à y croire.', 'Pour te remercier, je vais t’apprendre ce que je sais faire de mieux : suivre les pistes des animaux.', 'Sans leur faire de mal, hein. Je ne chasse plus. Les bêtes laissent toujours quelque chose derrière elles.'],
  pistageAppris: '🐾 Ackbar t’a appris le pistage',
  attente: ['Alors, ma cabane ? Le bois et les pierres, c’est toi qui les as !']
};
