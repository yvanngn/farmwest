import { FISH } from '../data/fish.js';   // 04/12 : la collection de Rouky
// Quêtes principales. Les étapes se déduisent de l'état de la partie (rien de plus à sauvegarder).
import { WEEK1 } from './week1.js';
import { hearts } from './social.js';
import { isRepaired } from './repair.js';
import { XP, level } from './level.js';
import { stats } from './stats.js';
import { CHAPITRES } from '../data/fil.js';
import { CH_STEPS, nuitEntendue, PAGE_CABANE, brancheChapitres, brancheFini } from './fil.js';
import { ghostQ } from './ghost.js';
import { HORS_LA_LOI, PRIMES_TXT } from '../data/horslaloi.js';
import { fill } from '../data/messages.js';
import { COUPURES } from '../data/gazette.js';
import { vetoUnlocked, VETO_COST, VETO_HEARTS } from './veto.js';

// 24/11 : est-on vraiment allé à la fête ? (les parties d'avant le 24/11 : on y a parlé à quelqu'un)
const feteWent = S => { const q = S.quests?.fete; return !!q && (!!q.attended || (!!q.done && (q.met || []).length > 0)); };
export const QUESTS = {
  // 04/12 (demande de l'utilisateur) : Red Rhum, l'année 2 (src/systems/redrhum.js)
  redrhum: {
    n: 'Red Rhum, le nouveau venu', i: '🧣', unlock: S => (S.year || 1) >= 2,
    steps: [
      { id: 'rencontre', t: 'Un jeune homme attend sur ta ferme : aller lui parler', done: S => !!S.quests?.redrhum?.envoye },
      { id: 'mepris', t: 'Red Rhum s’est installé dans la zone résidentielle… et il t’en veut', done: S => !!S.quests?.redrhum?.envoye },
      { id: 'rumeurs', t: 'Des rumeurs courent sur toi au village', done: S => !!S.quests?.redrhum?.envoye && ((S.year - 1) * 120 + S.season * 30 + S.day) - S.quests.redrhum.envoye >= 7 },
      { id: 'sabotage', t: 'Le train est saboté : il reste à quai', done: S => !!S.quests?.redrhum?.sabotage },
      { id: 'rival', t: 'Red Rhum est désormais ton rival… méfie-toi de lui', done: S => !!S.quests?.redrhum?.sabotage }   // 04/12 (l'utilisateur) : pas de réconciliation pour l'instant
    ]
  },
  // 06/12 (niveau 9, demande de l'utilisateur) : l'enfant mystérieux (src/systems/ecole.js)
  lony: {
    n: 'L’enfant mystérieux', i: '🐰', unlock: S => !!S.quests?.lony?.parle,
    steps: [
      { id: 'parle', t: 'Parler au nouvel enfant de l’école, qui a un petit lapin', done: S => !!S.quests?.lony?.parle },
      { id: 'enquete', t: 'Demander aux habitants qui il est (3 habitants)', done: S => (S.quests?.lony?.asked || []).length >= 3 },
      { id: 'suivre', t: 'L’attendre à 16 h devant l’école et le suivre', done: S => !!S.quests?.lony?.suivi },
      { id: 'buisson', t: 'Entrer dans le gros buisson de la clairière', done: S => !!S.quests?.lony?.entre },
      { id: 'maison', t: 'Bâtir sa maison dans la zone résidentielle : 5 étapes de 100 bois et 100 pierres, au marteau', done: S => (S.quests?.lony?.etapes || 0) >= 5 }
    ]
  },
  // 03/12 (l'utilisateur) : au jour 2, Igor apporte le marteau et apprend à retaper la cabane (igorvisit.js)
  // 17/12 (l'utilisateur) : chapitre 1 du fil rouge (data/fil.js) : la cabane est la toute première quête
  cabane: {
    n: 'Chapitre 1 — La ferme dont personne ne voulait', i: '📖', main: true, fil: 1, order: 101,
    unlock: S => !(S.intro && S.intro.step && S.intro.step !== 'done'),
    steps: [
      { id: 'marteau', t: 'S’installer, et recevoir le marteau d’Igor', done: S => S.igorVisit !== 'wait' && !!(S.tools && S.tools.hammer) || isRepaired(S, 'house') },
      { id: 'cabane', t: 'Retaper la cabane au marteau (bois et pierres)', done: S => isRepaired(S, 'house') },
      { id: 'nuit', t: 'Tendre l’oreille, trois nuits, sur ta ferme', done: S => nuitEntendue(S) },
      ...PAGE_CABANE
    ]
  },
  // 03/12 (l'utilisateur) : deux suites après la semaine du Maire. Un objectif déjà fait avant est coché d'office.
  agri: {
    n: 'Les premières cultures', i: '🌾', main: true, order: 7, unlock: S => !!(S.tools && S.tools.shovel),   // grange retapée (la pelle)
    steps: [
      { id: 'becher', t: 'Bêcher 6 carrés de terre (mode labour 🟫)', done: S => Object.keys(S.tilled || {}).length + Object.keys(S.plots || {}).length >= 6 || Object.values(stats(S).harvest || {}).some(n => n > 0) },
      { id: 'semer', t: 'Semer des graines', done: S => Object.keys(S.plots || {}).length > 0 || Object.values(stats(S).harvest || {}).some(n => n > 0) },
      { id: 'recolter', t: 'Récolter quelque chose', done: S => Object.values(stats(S).harvest || {}).some(n => n > 0) },
      { id: 'vendre', t: 'Vendre 3 objets à l’étal', done: S => !!(S.stand && S.stand.log && S.stand.log.length >= 3) },
    ]
  },
  chezsoi: {
    n: 'Chez soi', i: '🏠', main: true, order: 7.5, unlock: S => isRepaired(S, 'house'),   // cabane retapée
    steps: [
      { id: 'etabli', t: 'Fabriquer un objet à l’établi', done: S => Object.values(stats(S).crafted || {}).some(n => n > 0) },
      { id: 'etal', t: 'Mettre un objet en vente à l’étal', done: S => !!(S.stand && ((S.stand.lots || []).length || (S.stand.log || []).length)) },
      { id: 'niveau', t: 'Atteindre le niveau 4', done: S => level(S) >= 4 },
    ]
  },
  debut: {
    n: 'Premiers pas', i: '🌱', main: true, order: 9, unlock: () => false, hidden: true,   // 03/12 (l'utilisateur) : doublon avec « La semaine du Maire » (week1.js) : cachée ; ses étapes servent encore en interne   // 03/12 (l'utilisateur) : lancée par la lettre du Maire (boîte aux lettres) ; vieilles parties : déjà commencée   // Farmwest (lots 4-5) : cabane, coffre, pioche, hache, couteau (four du cuistot), grange + pelle
    steps: [
      { id: 'tente', t: 'Ouvrir le sac 🎒, choisir la tente et « Déployer » à côté de la cabane', done: S => !!S.tent || isRepaired(S, 'house') },
      { id: 'nuit', t: 'Dès 18h il fait nuit : dormir sous la tente (attention à être couché(e) à 1h du matin)', done: S => !!S.quests?.debut?.dormi || isRepaired(S, 'house') },
      { id: 'pioche', t: 'Trouver la pioche', done: S => !!S.tools?.pick },
      { id: 'hache', t: 'Trouver la hache', done: S => !!S.tools?.axe },
      { id: 'four', t: 'Aider Rémy le cuistot à réparer son four', done: S => !!S.resto?.knife || !!S.tools?.knife },
      { id: 'grange', t: 'Rafistoler la grange', done: S => !!S.tools?.shovel }
    ]
  },
  // 22/11 : le premier soir, la fête d'accueil chez le Maire
  fete: {
    n: 'Se présenter au Maire', i: '🎉', main: true, xp: XP.fete, unlock: S => !!S.quests?.fete?.invited,   // 24/11 : 40 XP, et seulement si on est allé à la fête
    steps: [
      { id: 'aller', t: 'Ce soir, aller au ranch du Maire', done: S => feteWent(S) },
      { id: 'saluer', t: 'Faire connaissance avec les habitants', done: S => (S.quests?.fete?.met || []).length >= 5 || (!!S.quests?.fete?.done && feteWent(S)) },
      { id: 'partir', t: 'Quitter le ranch quand tu veux : le temps reprendra', done: S => !!S.quests?.fete?.done && feteWent(S) }
    ]
  },
  // 18/11 : le courrier des graines (le lendemain de la pelle) lance le premier champ
  champ: {
    n: 'Le premier champ', i: '🌾', main: true, unlock: S => !!S.mail?.seedsRead,
    steps: [
      { id: 'courrier', t: 'Lire le courrier dans la boîte aux lettres de la ferme (graines de blé en pièce jointe)', done: S => !!S.mail?.seedsRead },
      { id: 'outils', t: 'Avoir la pelle 🪏 : elle est dans la grange (rafistole-la avec du bois et des pierres)', done: S => !!S.tools?.shovel },   // 18/12 : la faucille arrive avec le premier blé mûr (debut.js)   // 25/11 : la quête du niveau 3 explique d'abord où trouver les outils
      { id: 'becher', t: 'Bêcher des carrés de terre à la pelle 🪏, sur l’herbe de la ferme', done: S => Object.keys(S.tilled || {}).length > 0 },
      { id: 'semer', t: 'Choisir les graines de blé dans le sac et glisser sur les carrés pour semer', done: S => Object.values(S.plots || {}).some(p => p.crop === 'wheat') || !!S.quests?.champ?.recolte },
      { id: 'recolter', t: 'Le lendemain, récolter le champ (à la main, ou d’un coup avec la faucille)', done: S => !!S.quests?.champ?.recolte }
    ]
  },
  // 20/11 : Suzie, à l'étal de la place, apprend à vendre
  etal: {
    n: 'Le premier étal', i: '🧺', main: true, unlock: S => !!S.quests?.etal?.met,
    steps: [
      { id: 'suzie', t: "Rencontrer Hailey à l'étal de la place du panneau", xp: 0, done: S => !!S.quests?.etal?.met },   // 05/12 : pas d'XP pour la rencontre
      { id: 'vendre', t: "Mettre un objet en vente à l'étal", done: S => !!(S.stand && (S.stand.lots.length || S.stand.log.length)) },
      { id: 'vendu', t: 'Attendre que quelqu’un l’achète', done: S => !!(S.stand && S.stand.log.length) }
    ]
  },
  // 20/11 : Remy offre le plan du chaudron et apprend à cuisiner (23/11 : dès le lendemain de la fête, avant le four)
  cuisine: {
    n: 'La cuisine du chef', i: '🍲', main: true, unlock: () => false,   // 25/11 (l'utilisateur) : quête peu claire au début → retirée de la liste (Remy donne toujours le plan du chaudron)
    unlockOld: S => !!S.resto?.knife || !!S.quests?.fete?.done,   // 23/11 : dès le lendemain de la fête
    steps: [
      { id: 'plan', t: 'Passer voir Remy au restaurant : il veut t’apprendre à cuisiner', done: S => (S.recipes || []).includes('chaudron') },
      { id: 'fabriquer', t: 'Fabriquer le chaudron', done: S => (S.inv?.chaudron || 0) > 0 || (S.pots || []).length > 0 },
      { id: 'poser', t: 'Le poser sur la ferme', done: S => (S.pots || []).length > 0 },
      { id: 'cuire', t: 'Y faire cuire des baies ou des mûres', done: S => (S.recipes || []).some(r => r === 'confiture_baies' || r === 'confiture_mures') }
    ]
  },
  // Lot 13 : la lettre de Golgolas (dès le niveau 5) ouvre la zone cachée au sud de la gare
  golgolas: {
    n: 'Le centre de Golgolas', i: '🧙', xp: XP.questMain + 3 * XP.step, unlock: S => !!S.golgo?.read,
    steps: [
      { id: 'lettre', t: 'Lire la lettre de Golgolas (boîte aux lettres de la ferme)', done: S => !!S.golgo?.read },
      { id: 'meteorite', t: 'Casser la météorite devant son centre, au sud de la gare', done: S => (S.golgo?.hits || 0) >= 5000 },
      { id: 'materiaux', t: 'Apporter à Golgolas 500 bois, 500 pierres et 200 champignons', done: S => (S.golgo?.lvl || 0) >= 1 }
    ]
  },
  // 04/12 (demande de l'utilisateur) : la pêche. Avec la canne de Rouky : attraper son premier poisson ; puis, sur le long terme,
  // lui apporter un poisson de chaque sorte (série 1 ; chaque nouvelle sorte : une petite pochette surprise de 30 $).
  premierpoisson: {
    n: 'Mon premier poisson', i: '🎣', unlock: S => !!(S.tools && S.tools.rod),
    steps: [{ id: 'premier', t: 'Lancer sa ligne dans l’eau, attendre que le bouchon plonge et ferrer aussitôt', done: S => !!S.quests?.peche?.premier || Object.keys(S.fishLog || {}).length > 0 }]
  },
  collectionrouky: {
    n: 'La collection de Rouky', i: '🐟', unlock: S => !!(S.tools && S.tools.rod),
    steps: [{ id: 'tous', t: 'Apporter à Rouky un poisson de chaque sorte (étang, rivière, lac, mer, port ; chaque saison a les siens)', done: S => (S.quests?.rouky?.poissons || []).length >= FISH.filter(f => f.serie === 1).length }]
  },
  // Lot 29 : la lettre de l'inconnu, envoyée par le mineur au niveau 5 (quête secondaire ; 04/12 : mène au dédale profond)
  grosrocher: {
    n: 'Le rocher du centre', i: '🪨', unlock: S => !!S.bigRock?.read,
    steps: [
      { id: 'lettre', t: 'Lire la lettre envoyée par Simplet, le mineur', done: S => !!S.bigRock?.read },
      { id: 'casser', t: "Casser l'énorme rocher au centre de la carrière (un peu chaque jour, quand tu as le temps)", done: S => (S.bigRock?.hits || 0) >= 10000 },
      { id: 'dedale', t: 'Descendre dans le dédale profond, sous le rocher', done: S => !!S.dedale?.day }   // 04/12 : objectif secondaire de fin
    ]
  },
  // 03/12 (l'utilisateur) : quête de l'escalier retirée (l'escalier est déjà là, stair.js)

  // 29/11 : le livre de la cabane : 100 pages égarées dans les trous (2 % par tas creusé)
  pages: {   // 17/12 : la gazette (clé gardée pour les sauvegardes)
    n: 'La Gazette de Farmwest', i: '📰', unlock: S => !!S.gazette?.on,
    steps: [{ id: 'pages', t: `Retrouver les ${COUPURES} coupures de la gazette (petits tas de terre, vieux chariots)`, done: S => ((S.gazette && S.gazette.found) || []).length >= COUPURES }]
  },
  // 25/11 (niveau 7) : la forge d'Igor
  forge: {
    n: 'La forge d’Igor', i: '⚒️', xp: XP.questMain + 5 * XP.step, unlock: S => !!S.mail?.forgeRead,
    steps: [
      { id: 'lettre', t: 'Lire la lettre d’Igor (boîte aux lettres de la ferme)', done: S => !!S.mail?.forgeRead },
      { id: 'igor', t: 'Aller voir Igor à son comptoir, dans la forge du centre-ville', done: S => !!S.forge?.asked },
      { id: 'four', t: 'Bâtir le gros four au fond de la forge, au marteau (60 pierres, 30 bois)', done: S => !!S.forge?.four },
      { id: 'patron', t: 'Acheter le patron du pantalon de forgeron au comptoir de la forge', done: S => (S.recipes || []).includes('pantalon_force') },
      { id: 'forger', t: 'Forger le pantalon au gros four (50 pierres, 10 tissus : le tissu tombe parfois sur les monstres)', done: S => !!(S.forge?.made || []).length }
    ]
  },
  // 25/11 (niveau 5) : Franck a vu des monstres ; Jojo le shérif donne l'épée et la clé de la caverne
  // 14/12 (demande de l'utilisateur) : la magie de Merlin, puis les mines et le dragon
  magie: {
    n: 'La magie de Merlin', i: '🪄', xp: XP.questMain + 7 * XP.step, unlock: S => !!S.mail?.merlinRead,
    steps: [
      { id: 'tour', t: 'Rendre visite à Merlin, dans sa tour au pied de la montagne', done: S => !!S.quests?.magie?.demande },
      { id: 'gelee', t: 'Rapporter la gelée royale du Roi des slimes (Caverne sombre)', done: S => (S.inv?.gelee_royale || 0) > 0 || !!S.magie?.on },
      { id: 'coeur', t: 'Rapporter le cœur du Golem de pierre (plus profond dans la Caverne sombre)', done: S => (S.inv?.coeur_golem || 0) > 0 || !!S.magie?.on },
      { id: 'soie', t: 'Rapporter la soie de la Reine araignée (tout au fond de la Caverne sombre)', done: S => (S.inv?.soie_reine || 0) > 0 || !!S.magie?.on },
      { id: 'potion', t: 'Boire la potion de Merlin : la magie se réveille', done: S => !!S.magie?.on },
      { id: 'porte', t: 'Ouvrir la porte scellée de la montagne, à l’ouest', done: S => !!S.quests?.magie?.porte },
      { id: 'dragon', t: 'Traverser les mines et vaincre le dragon', done: S => !!S.quests?.magie?.dragon },
    ]
  },
  monstres: {
    n: 'Des monstres à la caverne', i: '🗡️', main: true, unlock: S => !!S.mail?.monstresRead,
    steps: [
      { id: 'lettre', t: 'Lire la lettre du shérif (boîte aux lettres de la ferme)', done: S => !!S.mail?.monstresRead },
      { id: 'jojo', t: 'Aller voir Jojo, devant son bureau au sud-ouest du centre-ville', done: S => !!S.wildOpen },
      { id: 'caverne', t: 'Entrer dans la caverne avec l’épée (la grille est tout à l’est de ta ferme)', done: S => !!S.quests?.monstres?.entered }
    ]
  },
  // Lot 12 : se débloque en allant voir Rouky (25/11 : seulement après sa lettre, au niveau 4)
  rouky: {
    n: 'La canne de Rouky', i: '🎣', xp: XP.questMain + 3 * XP.step, unlock: S => !!S.quests?.rouky?.met,
    steps: [
      { id: 'voir', t: 'Aller voir Rouky, le vieux pêcheur, à la cabane du pêcheur', done: S => !!S.quests?.rouky?.met },
      { id: 'os', t: 'Trouver l’os de Rox : il est caché dans un des petits tas de terre de ta ferme (creuse-les à la pelle 🪏)', done: S => (S.inv?.bone || 0) > 0 || !!S.tools?.rod },
      { id: 'donner', t: "Donner l'os à Rox : il te donnera sa canne à pêche", done: S => !!S.tools?.rod }
    ]
  },
  // 25/11 : le poulailler avec Harry (après la cabane)
  poulailler: {
    n: 'Le poulailler', i: '🐔', unlock: S => !!S.coopJob,
    steps: [
      { id: 'acheter', t: 'Acheter le poulailler chez Harry, à son atelier du centre-ville (1 500 $)', done: S => !!(S.built && S.built.coop) },   // 04/12 (décision de l'utilisateur)
      { id: 'poule', t: 'Acheter une poule à Sara, à l’animalerie du centre-ville', done: S => (S.animals || []).some(a => a.type === 'chicken') }
    ]
  },
  // 18/11 : premières quêtes secondaires, visibles une fois la cabane retapée
  cabane2: {
    n: 'Agrandir la cabane', i: '🏠',
    steps: [
      { id: 'agrandir', t: "L'intérieur est tout petit et vide : agrandir la cabane, 80 bois et 30 pierres", done: S => isRepaired(S, 'house2') }
    ]
  },
  // 27/11 (lot 8) : la maison qui grandit (🆕 textes)
  maison: {
    n: 'La maison qui grandit', i: '🏡', unlock: S => isRepaired(S, 'house2'),
    steps: [
      { id: 'etage', t: "Au marteau 🔨 devant la maison, l'agrandir jusqu'au niveau 5 : un étage !", done: S => ((S.home && S.home.lvl) || 0) >= 5 },
      { id: 'cave', t: "Continuer jusqu'au niveau 10 : une cave sous la maison", done: S => ((S.home && S.home.lvl) || 0) >= 10 }
    ]
  },
  lit: {
    n: 'Un vrai lit', i: '🛏️',
    steps: [
      { id: 'plan', t: 'Recevoir le plan du lit (cadeau du niveau 2)', done: S => (S.recipes || []).includes('lit') || S.bed === true },
      { id: 'fabriquer', t: 'Fabriquer le lit', done: S => (S.inv?.bed || 0) > 0 || S.bed === true },
      { id: 'installer', t: "L'installer dans la cabane", done: S => S.bed === true }
    ]
  },
  coffre: {
    n: 'Un coffre pour ranger', i: '📦',
    steps: [
      { id: 'plan', t: 'Recevoir le plan du coffre (quand ton sac déborde)', done: S => (S.recipes || []).includes('chest') },
      { id: 'fabriquer', t: 'Fabriquer un coffre', done: S => (S.chests || []).length > 0 || (S.inv?.chest || 0) > 0 }
    ]
  },
  // 25/11 (demande de l'utilisateur) : à 5 cœurs, Myst parle de son rêve ; on bâtit le cabinet sur le terrain réservé
  veto: {
    n: 'Le cabinet vétérinaire de Myst', i: '🐾', unlock: S => vetoUnlocked(S),
    steps: [
      { id: 'coeurs', t: `Devenir très ami avec Myst (${VETO_HEARTS} cœurs)`, done: S => vetoUnlocked(S) },
      { id: 'parler', t: 'Écouter Myst : il veut devenir le vétérinaire de la ville', done: S => !!S.veto?.asked },
      { id: 'batir', t: `Bâtir le cabinet sur le terrain réservé du centre-ville, au marteau (${VETO_COST.wood} bois, ${VETO_COST.stone} pierres)`, done: S => !!S.veto?.built },
      { id: 'annoncer', t: 'Annoncer la nouvelle à Myst', done: S => !!S.veto?.told }
    ]
  },
  // 25/11 : la quête « Aider Franck à sortir » est retirée (Franck n'est plus le voisin timide, c'est le coursier de nuit)
};
// Les quêtes secondaires sont cachées au début : elles apparaissent une fois la cabane retapée (confirmé le 18/11).
export const questVisible = (S, id) => !!QUESTS[id] && (QUESTS[id].unlock ? QUESTS[id].unlock(S) : (QUESTS[id].main || isRepaired(S, 'house')));
export function questProgress(S, id) {
  const q = QUESTS[id], done = q.steps.map(s => s.done(S));
  const cur = done.indexOf(false);
  return { q, done, cur: cur < 0 ? q.steps.length : cur };
}

// 17/12 : le fil rouge, un seul chapitre ouvert à la fois. 18/12 (l'utilisateur) : 10 chapitres, au rythme du joueur :
// le suivant s'ouvre « apres » jours après la fin du précédent (jour noté la première fois qu'on le voit fini), plus un niveau minimum.
const TITRES = { fil2: 'La dame du cimetière', fil3: 'Ce que le village raconte', fil4: 'Le Ghostbuster', fil5: 'L’enquête', dale: 'Sur les traces de Dale', fil6: 'Le secret de Rouky', preuve: 'La preuve', pere: 'Le père', fil7: 'La cave' };
const finie = (S, id) => QUESTS[id].steps.every(s => s.done(S));
const jourNo = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
// Jour où ce chapitre a été fini (noté une fois), ou null.
export function finiLe(S, id) {
  if (!finie(S, id)) return null; const q = ghostQ(S), f = (q.fin ||= {}); if (f[id] == null) f[id] = jourNo(S); return f[id];
}
const pret = (S, i) => { const c = CHAPITRES[i], d = finiLe(S, CHAPITRES[i - 1].id); return d != null && jourNo(S) >= d + c.apres; };
CHAPITRES.forEach((c, i) => { if (!i) return; const avant = CHAPITRES[i - 1].id;
  QUESTS[c.id] = { n: `Chapitre ${i + 1} — ${TITRES[c.id]}`, i: '📖', main: true, fil: i + 1, order: 100, xp: 60, steps: CH_STEPS[c.id], unlock: S => QUESTS[avant].unlock(S) && pret(S, i) && level(S) >= c.niv }; });
brancheChapitres((S, ch) => ch === 'cabane' ? isRepaired(S, 'house') : QUESTS[ch].unlock(S));
brancheFini((S, id) => finie(S, id));
// 17/12 : une quête secondaire par avis de recherche trouvé dans la gazette
for (const [id, H] of Object.entries(HORS_LA_LOI)) QUESTS['prime_' + id] = { n: fill(PRIMES_TXT.quete, { n: H.n }), i: '🤠', unlock: S => !!(S.primes && S.primes[id]), steps: [
  { id: 'capturer', t: fill(PRIMES_TXT.capturer, { n: H.n, ou: H.ou }), done: S => !!(S.primes && ['pris', 'livre'].includes(S.primes[id])) },
  { id: 'livrer', t: fill(PRIMES_TXT.livrer, { prime: H.prime }), done: S => !!(S.primes && S.primes[id] === 'livre') }] };
// Où en est l'histoire : { fait, total, attend, bientot } ; attend = niveau minimum qui manque ; bientot = la suite vient dans quelques jours.
export function filEtat(S) {
  const i = CHAPITRES.findIndex(c => !finie(S, c.id)); if (i < 0) return { fait: CHAPITRES.length, total: CHAPITRES.length, attend: null };
  const ouvert = QUESTS[CHAPITRES[i].id].unlock(S);
  return { fait: i, total: CHAPITRES.length, attend: !ouvert && level(S) < CHAPITRES[i].niv ? CHAPITRES[i].niv : null, bientot: !ouvert && level(S) >= CHAPITRES[i].niv };
}

// 27/11 (soir, chantier « début du jeu ») : la semaine du Maire — une quête par lettre (jour 1 à 7), objectifs du jour.
for (const [i, L] of WEEK1.entries()) QUESTS['semaine' + (i + 1)] = {
  n: `Les lettres du Maire — n° ${i + 1}`, i: '✉️', main: true, order: 1, xp: 20,
  unlock: S => !!S.week1 && S.week1.read > i,
  steps: L.goals.map((x, k) => ({ id: 'g' + k, t: x.t, done: S => !!S.week1 && S.week1.read > i && x.done(S, S.week1.base[i]) }))
};
