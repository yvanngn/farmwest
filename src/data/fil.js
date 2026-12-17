// 17/12 (histoire de l'utilisateur) : le fil rouge, Mélodie, fantôme de Farmwest. Son père voulait la marier de force ; elle voulait
// chercher de l'or. Déguisée en homme, « Mel », elle prospectait en secret. Amoureuse d'un fermier, elle joua double jeu ; il le
// découvrit et la dénonça à son père, qui l'enferma dans la cave de la maison (celle du joueur). Sept chapitres, niveaux 1 à 10.
// 🆕 Textes écrits par Claude d'après cette histoire, à valider dans ✏️ Textes. Sa mort est suggérée, jamais montrée.
export const CHAPITRES = [   // quête, niveau à partir duquel le chapitre s'ouvre (💡)
  { id: 'cabane', niv: 1 }, { id: 'fil2', niv: 2 }, { id: 'fil3', niv: 4 }, { id: 'fil4', niv: 6 }, { id: 'fil5', niv: 7 }, { id: 'fil6', niv: 9 }, { id: 'fil7', niv: 10 }
];
// Qui sait quoi. ch 3 : deux vieilles affaires (f = la jeune femme, h = le prospecteur), 2 témoins de chaque ; ch 5 : 4 indices sur 5.
export const TEMOINS = { jade: 'f', hailey: 'f', franck: 'f', ed: 'h', harry: 'h', jojo: 'h' };
export const ENQUETEURS = ['luna', 'mary', 'igor', 'cuistot', 'suzie'];
export const BESOIN = { f: 2, h: 2, enquete: 4 };
export const TRAPPES = { house: { x: 2, y: 11 }, maison: { x: 7, y: 16 } };   // la trappe, sous le tapis usé de la maison
export const CAVE = 'cave_melodie', CAVE_SPAWN = { x: 6, y: 6.6 }, CAVE_COFFRE = { x: 5, y: 3 };

export const FIL = {
  reveil: 'J’ai mal dormi. Cette nuit, dans mon sommeil, il m’a semblé entendre quelque chose…',
  suite: '📖 La suite de l’histoire au niveau {n}.',
  histoire: '📖 L’histoire', autres: '📜 Les autres quêtes', suiteTitre: 'À suivre…', piste: '🔎 Un indice de plus pour ton enquête ({n} / {max}).',
  // chapitre 3 : ce que le village raconte
  temoin_jade: ['Ma maman dit qu’une dame pleure, la nuit… Une dame avec une longue robe.', 'Moi je crois qu’elle cherche quelqu’un.'],
  temoin_hailey: ['Dans les vieux dossiers de la clinique, il y a une jeune femme, Mélodie. Elle vivait dans une ferme du Nord.', 'Elle est venue se faire soigner des mains pleines d’ampoules. Et puis, plus rien. Comme si elle s’était envolée.'],
  temoin_franck: ['Les anciens parlent d’une fiancée… Le mariage était prêt, la robe aussi. Elle n’est jamais venue.', 'Son père a dit qu’elle était partie en ville. Personne n’a posé de questions.'],
  temoin_ed: ['Au saloon, on racontait l’histoire d’un jeune prospecteur, Mel. Discret, la voix douce, jamais un verre d’alcool.', 'Il payait en poussière d’or ! Et un soir, il n’est plus venu.'],
  temoin_harry: ['Mon grand-père a fabriqué une malle pour un prospecteur, un certain Mel. Avec une serrure solide.', 'Il n’est jamais revenu la faire réparer. On n’a plus jamais parlé de lui.'],
  temoin_jojo: ['J’ai une vieille affaire jamais résolue : Mel, un chercheur d’or disparu du côté de la mer.', 'Pas de corps, pas de témoin. Le dossier prend la poussière.'],
  deuxAffaires: ['Une fiancée disparue, et un prospecteur disparu… Deux vieilles histoires que tout le monde a oubliées.', 'Et ce fantôme, au cimetière. Il faudrait que je puisse lui parler.'],
  // chapitre 5 : l'enquête
  indice_luna: ['Regarde ce vieux registre de la mairie : « Mariage de Mélodie, annulé. »', 'Et juste en dessous, le même jour : « Concession d’or de Mel, abandonnée. » Drôle de hasard, non ?'],
  indice_mary: ['J’ai retrouvé un carnet caché dans un livre. Pas de nom, mais une phrase revient : « Le jour, je suis celle qu’ils veulent. La nuit, je suis libre. »', 'C’est beau… et un peu triste.'],
  indice_igor: ['Mon grand-père a ferré des bottes pour un prospecteur. Toutes petites, les bottes.', 'Il disait toujours : « Ce Mel avait des pieds de jeune fille. »'],
  indice_cuistot: ['Ma grand-mère servait un chercheur d’or qui fredonnait tout le temps. Une voix de rossignol !', 'Elle disait qu’il portait mal son nom. Ou peut-être trop bien…'],
  indice_suzie: ['Dans la famille, on se transmet un ruban de mariée, retrouvé dans la poche d’un manteau d’homme.', 'Personne n’a jamais su ce qu’il faisait là.'],
  compris: ['Mel… Mélodie. La même année, le même jour. Les petites bottes, la voix douce, le ruban dans le manteau…', 'Ce n’étaient pas deux personnes ! Mélodie se déguisait en homme pour chercher de l’or !', 'Quelqu’un a dû découvrir son secret. Le vieux Rouky connaît toutes les histoires de la côte… Il sait sûrement quelque chose.'],
  // chapitre 6 : le secret de Rouky
  rouky: ['Mélodie… Ça fait longtemps que je n’ai pas entendu ce nom.', 'Le fermier qu’elle aimait, c’était mon ancêtre. Quand il a compris qu’elle et Mel ne faisaient qu’un, il s’est cru trahi. Alors il a tout raconté à son père.',
    'Son père l’a enfermée. Après, plus personne ne l’a revue. Mon ancêtre a gardé sa malle, et il a eu honte toute sa vie. Nous aussi.',
    'J’ai bâti mon abri par-dessus, pour ne plus y penser. Si tu veux le démolir, vas-y… mais il faudra me payer de quoi le rebâtir : 1 000 $.'],
  malle: ['Sous les planches, une vieille malle ! Des habits d’homme, une batée usée par la rivière…', 'Et une clé, avec une étiquette : « La cave ». Attends… je connais cette trappe. C’est chez moi !'],
  // chapitre 7 : la cave
  trappe: ['Une vieille trappe, sous le tapis usé. Elle est fermée à clé, et la serrure est rouillée.'],
  trappeTropTot: ['La clé entre dans la serrure… mais ma main tremble. Pas encore. (niveau {n})'],
  cave: ['Il fait froid. Pas de fenêtre. Sur le mur, quelqu’un a gravé des petits traits, les uns à côté des autres.', 'Elle pleurait sous mes pieds, depuis le premier jour…'],
  reste: ['Une robe de mariée, pliée avec soin. Et dans un coffret, une pépite d’or, gravée : « Libre. »', 'C’est fini, Mélodie. Je te ramène.'],
  caveVide: ['La cave est vide, maintenant. Il y fait presque doux.'],
  fin_chef: ['Mes amis ! Pendant des années, on a eu peur d’elle. Aujourd’hui, on lui demande pardon.', 'Et toi, {prénom}… Je croyais avoir trouvé un petit pigeon pour retaper une ruine. Tu as rendu la vie à toute la vallée !'],
  fin_rouky: ['Mélodie… Au nom de ma famille, je te demande pardon. C’est peu, après tout ce temps. Mais c’est dit.'],
  fin_melodie: ['On m’a appelée Mel, on m’a appelée la fiancée, on m’a appelée le fantôme…', 'Ce soir, pour la première fois, tout le monde m’appelle Mélodie.', 'Merci. Prends soin de ma ferme. Elle est entre de bonnes mains.'],
  fin_myst: ['… Les fermes du Nord ne sont plus hantées, alors.', 'Enfin, si. Mais par une amie.'],
  finToast: '📖 Fin de la première partie. La vallée continue de vivre : à toi de jouer !'
};

// 17/12 : le journal de Mélodie, dix pages à des endroits précis ; la quête dit où chercher et il faut les lire pour avancer. 🆕
export const JOURNAL = [
  { id: 'j1', ch: 'cabane', scene: 'house', x: 10, y: 6, ou: 'Fouiller la cabane retapée : une page dépasse du plancher', t: 'Père dit que je me marierai au printemps. Il a déjà choisi la robe. À moi, il n’a rien demandé.' },
  { id: 'j2', ch: 'fil2', scene: 'cimetiere', x: 26, y: 9, ou: 'Ramasser la page au fond du cimetière', t: 'Au bord de la rivière, personne ne me demande qui je suis. L’eau s’en moque bien.' },
  { id: 'j3', ch: 'fil2', scene: 'carriere_haut', x: 37, y: 49, ou: 'Chercher une autre page à l’entrée de la carrière, au nord de la ferme', t: 'Aujourd’hui, ma première paillette ! Minuscule. Je l’ai regardée jusqu’au soir. Elle est à moi. Rien qu’à moi.' },
  { id: 'j4', ch: 'fil3', scene: 'ranch', x: 15, y: 9, ou: 'Chercher une page au ranch du Maire', t: 'Le fermier d’à côté m’a souri. Je n’avais pas prévu ça. Vraiment pas.' },
  { id: 'j5', ch: 'fil3', scene: 'montagne', x: 51, y: 20, ou: 'Chercher une page à la montagne, au bout du chemin, vers la rivière', t: 'Il fait froid, là-haut, mais je chante pour me réchauffer. Les mains en sang, et le cœur léger.' },
  { id: 'j6', ch: 'fil4', scene: 'route_est', x: 30, y: 3, ou: 'Chercher une page sur la route de l’est, après la place', t: 'Si je lui dis tout, je perds l’or. Si je me tais, c’est lui que je perds. Alors je ne dors plus.' },
  { id: 'j7', ch: 'fil5', scene: 'town', x: 66, y: 25, ou: 'Chercher une page au centre-ville, sur la grande avenue', t: 'Ils parlaient de Mel, au saloon, juste devant moi. « Un drôle de gars ! » J’ai bu ma limonade. J’ai failli rire.' },
  { id: 'j8', ch: 'fil5', scene: 'quartier', x: 10, y: 27, ou: 'Chercher une page dans la zone résidentielle', t: 'J’ai fait fabriquer une malle, avec une bonne serrure. J’y range l’autre moi quand le soleil se lève.' },
  { id: 'j9', ch: 'fil6', scene: 'plage', x: 14, y: 6, ou: 'Chercher une page près de la cabane du pêcheur', t: 'Il m’a vue au bord de l’eau, les cheveux défaits, la batée à la main. Il n’a rien dit. C’est son silence qui me fait peur.' },
  { id: 'j10', ch: 'fil7', scene: 'cave_melodie', x: 9, y: 5, ou: 'Lire la dernière page, dans la cave', t: 'Si quelqu’un lit ces lignes un jour : ne sois pas triste. J’ai été libre, un moment. Et c’était beau.' }
];
export const JOURNAL_TXT = { titre: '📖 Page de journal', trouve: '📖 Une page de journal ({n} / {max}).', onglet: '📖 Le journal de Mélodie', anonyme: '📖 Un vieux journal' };
