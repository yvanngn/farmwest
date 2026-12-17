// 17/12 (demande de l'utilisateur) : la vieille gazette de Farmwest remplace les 100 pages égarées. Une trentaine de coupures courtes,
// rares et jamais obligatoires, trouvées dans les petits tas (et parfois dans un chariot cassé). 🆕 textes à valider, 💡 valeurs.
// k : annonce, ragot, recette (apprend un patron), carte (un trésor à déterrer), avis (un hors-la-loi à capturer).
export const GAZETTE_CHANCE = .04, GAZETTE_CHARIOT = .5;   // 💡 par tas creusé ; par chariot démonté
export const GAZETTE_LINES = {
  intro: ['Sur la table, une vieille pile de journaux : « La Gazette de Farmwest ». Il n’en reste que des trous : on a découpé tous les articles !', 'Les coupures doivent traîner un peu partout, enfouies dans les petits tas de terre, ou au fond des vieux chariots.'],
  trouve: 'Une coupure de la gazette !', fini: 'La gazette est complète !', vide: 'Aucune coupure pour l’instant. Creuse les petits tas, et fouille les vieux chariots.',
  patron: '🧵 Patron appris : {n}', carte: '🗺️ Une croix, sur la carte… Il y a un trésor à déterrer !', avis: '🤠 Un avis de recherche ! Jojo, le shérif, paiera la prime.', tresor: '💰 Le trésor de la gazette : {n} $ !', pelle: '⛏️ Une croix dans la terre. Il me faudrait une pelle.'
};
export const GAZETTE_SORTES = { annonce: '📣 Petite annonce', ragot: '🗣️ Ragot', recette: '🧵 Patron', carte: '🗺️ Carte au trésor', avis: '🤠 Avis de recherche' };
export const GAZETTE_X = {   // effets, par numéro de coupure
  17: { k: 'avis', id: 'balton' }, 1: { k: 'avis', id: 'billy' }, 9: { k: 'avis', id: 'rosa' }, 18: { k: 'avis', id: 'vautour' },
  4: { k: 'recette', id: 'chapeau_paille' }, 13: { k: 'recette', id: 'foulard' }, 22: { k: 'recette', id: 'gilet_laine' },
  6: { k: 'carte', scene: 'plage', x: 40, y: 12, money: 200 }, 15: { k: 'carte', scene: 'ranch', x: 38, y: 12, money: 300 }, 25: { k: 'carte', scene: 'montagne', x: 41, y: 47, money: 500 },
  2: { k: 'ragot' }, 7: { k: 'ragot' }, 11: { k: 'ragot' }, 16: { k: 'ragot' }, 20: { k: 'ragot' }, 24: { k: 'ragot' }, 28: { k: 'ragot' }
};
export const GAZETTE = [
  'Vends cheval, presque neuf. Il recule très bien.',
  'RECHERCHÉ : Billy the Kick, voleur de tartes. Vu pour la dernière fois non loin de l’entrée de la caverne sombre. Prime : 150 $.',
  'On raconte que le coq du ranch chante à midi parce qu’il fait la grasse matinée.',
  'Perdu : un éperon. Le gauche. Trouvé : un éperon. Le droit.',
  'Le coin couture : un beau chapeau de paille, douze brins, et voilà l’été !',
  'Le saloon rappelle que le piano n’est pas une table. Ni un lit.',
  'Vieille carte : « De la passerelle, marche vers l’est, jusqu’à la baleine. Creuse avant d’y arriver. »',
  'Il paraîtrait que le forgeron chante des berceuses à son enclume.',
  'Cherche associé pour chercher de l’or. Doit aimer le silence et les haricots.',
  'RECHERCHÉE : Calamity Jade, pilleuse de diligences. Séparée de Jessie Jade, elle travaille seule. Son camp serait au cœur de la caverne, après l’antre du Roi. Prime : 250 $.',
  'Le train de 10 h arrivera à 11 h. Celui de 11 h ne sait pas encore.',
  'Quelqu’un a encore repeint la vache du Maire. Elle a l’air contente.',
  'Échange trois poules contre une nuit de sommeil. Le coq est offert.',
  'Le coin couture : un foulard pour la poussière. Deux tissus suffisent.',
  'Concours du plus gros potiron : le gagnant ne passe plus la porte de sa grange.',
  'Vieille carte : « Au ranch, à droite de l’enclos des chevaux, là où l’herbe pousse mal. »',
  'La bibliothécaire aurait dit « chut » à un orage. Il se serait arrêté.',
  'RECHERCHÉS : les quatre frères Balton, du plus petit au plus grand. À quatre, ils se croient invincibles. Ils campent presque au bout de la caverne sombre, plus loin que Jessie Jade. Prime : 500 $ les quatre.',
  'RECHERCHÉ : Jessie Jade, bandit solitaire depuis sa séparation (aucun lien avec la petite Jade). Il se terre tout au fond de la caverne, là où personne ne revient. Prime : 300 $.',
  'À vendre : parapluie. N’a jamais servi, il ne pleut pas assez.',
  'Deux cow-boys se sont battus en duel. Tous les deux ont perdu leur chapeau.',
  'Avis aux voyageurs : le pont est solide. Enfin, il l’était hier.',
  'Le coin couture : le gilet de laine de grand-mère, celui qui gratte mais qu’on garde.',
  'Remerciements à la personne qui a rendu ma brouette. Et les légumes ?',
  'On murmure qu’un elfe vivrait au sud de la gare. Le chef de gare dément. Il a les oreilles rouges.',
  'Vieille carte : « À la montagne, descends le chemin du sud, presque jusqu’au bout. Creuse au milieu. Et patience. »',
  'La mairie cherche un crieur public. Se présenter en criant.',
  'Recette du café du shérif : café, café, et un peu de café.',
  'Le plus vieux cactus de la région aurait fêté ses cent ans. Personne n’a voulu l’embrasser.',
  'Dernière page : « La Gazette s’arrête, faute de nouvelles. Merci à vous, gens de Farmwest. Il se passera bien quelque chose un jour. »'
];
export const COUPURES = GAZETTE.length;
export const AVIS_AU = { 2: 1, 8: 9, 15: 18, 22: 17 };   // 💡 la 2e, la 8e, la 15e et la 22e (au plus tôt : après les trois autres captures) coupure trouvées sont les avis de recherche
