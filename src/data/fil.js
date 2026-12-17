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
