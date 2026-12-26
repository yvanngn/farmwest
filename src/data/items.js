import { VEGGIES } from './veggies.js';
// Registre des objets. p = prix de vente, buy = prix boutique, seed = culture produite, eat = effets.
import { FURN } from './furniture_data.js';
export const ITEMS = {
  wood: { n: 'Bois', p: 2, i: '🪵' },
  stone: { n: 'Pierre', p: 2, i: '🪨' },
  wheat_seed: { n: 'Graine de blé', p: 1, i: '🌱', seed: 'wheat', buy: 5 },
  corn_seed: { n: 'Graine de maïs', p: 3, i: '🌱', seed: 'corn', buy: 15 },
  carrot_seed: { n: 'Graine de carotte', p: 2, i: '🌱', seed: 'carrot', buy: 10 },
  hay_seed: { n: 'Graine de foin', p: 1, i: '🌱', seed: 'hay', buy: 4 },
  wheat: { n: 'Blé', p: 6, i: '🌾' },
  straw: { n: 'Paille', p: 1, i: '🟫' },   // 18/11 : se vend 1 $ l'unité
  corn: { n: 'Maïs', p: 18, i: '🌽' },
  carrot: { n: 'Carotte', p: 12, i: '🥕', eat: { e: 15 } },
  egg: { n: 'Œuf', p: 25, i: '🥚', eat: { e: 20, h: 5 } },
  hay: { n: 'Foin', p: 1, i: '🟨', buy: 40, keep: true },   // cher exprès : mieux vaut le cultiver (graines 4 $ → 3 foins)
  wool: { n: 'Laine', p: 120, i: '🧶' },
  rabbit_wool: { n: 'Laine de lapin', p: 90, i: '🤍' },
  bread: { n: 'Pain', p: 30, i: '🍞', buy: 40, eat: { e: 32 } },
  pain_ble: { n: 'Pain de blé', p: 26, i: '🍞', eat: { e: 38, h: 4 } },   // 04/12 : fait soi-même au chaudron (3 blés)
  pain_mais: { n: 'Pain de maïs', p: 55, i: '🫓', eat: { e: 44, h: 6 } },   // 04/12 : 2 maïs
  poisson_grille: { n: 'Poisson grillé', p: 65, i: '🍢', eat: { e: 40, h: 25 } },   // 04/12 : n'importe quel poisson, au chaudron
  popcorn: { n: 'Pop-corn', p: 30, i: '🍿', eat: { e: 26 } },   // 04/12 : 1 maïs, au chaudron
  // 04/12 (patch 0.7, fêtes de l'année) : la pochette surprise (s'ouvre dans le sac : 100 $ et 4 objets) et les bonbons d'Halloween
  ghostbuster: { n: 'Ghostbuster', p: 0, i: '📡', unique: true },   // 04/12 : fabriqué par Igor (quête du fantôme)
  // 18/12 : l'histoire de Remy (data/remy.js)
  raiponce: { n: 'Raiponce', p: 0, i: '🌿', keep: true }, viande_dodo: { n: 'Viande de dodo', p: 0, i: '🍗', keep: true },
  veloute_raiponce: { n: 'Velouté de raiponce', p: 80, i: '🥣', eat: { e: 40 } }, plat_dodo: { n: 'Dodo rôti façon Gusto', p: 120, i: '🍖', eat: { e: 60 } },
  spaghetti_gusto: { n: 'Spaghettis du chef Gusto', p: 150, i: '🍝', eat: { e: 80 } },
  achillee: { n: 'Achillée des crêtes', p: 0, i: '🌼', keep: true }, tisane_hailey: { n: 'Tisane de Hailey', p: 60, i: '🍵', eat: { e: 50 } },   // 19/12 : l'histoire de Hailey
  squelette: { n: 'La robe et la pépite de Mélody', p: 0, i: '👗', unique: true },
  ticket_gratter: { n: 'Ticket à gratter', p: 0, i: '🎟️', buy: 10, gratter: true },   // 04/12 : 10 $ chez Michou, se gratte dans le sac (systems/grattage.js)
  petite_pochette: { n: 'Petite pochette surprise', p: 15, i: '🎁', pochette: true },   // 04/12 : Rouky, pour chaque nouveau poisson (30 $ dedans)
  pochette_surprise: { n: 'Pochette surprise', p: 50, i: '🎁', pochette: true },
  bonbons: { n: 'Bonbons d’Halloween', p: 40, i: '🍬', eat: { e: 100, h: 100 } },
  croissant: { n: 'Croissant', p: 30, i: '🥐', buy: 60, eat: { e: 46, h: 6 } },
  flour: { n: 'Farine', p: 15, i: '🥣', buy: 30 },
  beef: { n: 'Bœuf', p: 60, i: '🥩', buy: 120 },
  ham: { n: 'Jambon', p: 45, i: '🍖', buy: 90 },
  sausage: { n: 'Saucisse', p: 30, i: '🌭', buy: 60 },
  fish: { n: 'Poisson', p: 40, i: '🐟', buy: 80 },
  shrimp: { n: 'Crevettes', p: 55, i: '🦐', buy: 110 },
  salmon: { n: 'Saumon', p: 90, i: '🍣', buy: 180 },
  truffle: { n: 'Truffe', p: 160, i: '🍄' },
  campfire: { n: 'Feu de camp', p: 0, i: '🔥', keep: true },           // à poser par terre ; on y cuit en tenant l'aliment 5 s
  berry: { n: 'Baies', p: 2, i: '🫐', eat: { e: 1 } },
  berry_cooked: { n: 'Baies grillées', p: 6, i: '🍒', eat: { e: 5 } },
  airelle: { n: 'Airelles', p: 3, i: '🍒', eat: { e: 1 } },              // 20/12 : buissons de la montagne 💡 (fruits et prix)
  genievre: { n: 'Baies de genièvre', p: 4, i: '🫐', eat: { e: 1 } },
  cynorrhodon: { n: 'Cynorrhodons', p: 4, i: '🌹', eat: { e: 1 } },
  sureau: { n: 'Baies de sureau', p: 3, i: '🍇', eat: { e: 1 } },
  mure: { n: 'Mûres', p: 3, i: '🫐', eat: { e: 2 } },                     // 💡 un peu plus nourrissantes que les baies
  mure_grillee: { n: 'Mûres grillées', p: 8, i: '🍇', eat: { e: 6 } },
  chaudron: { n: 'Chaudron', p: 0, i: '🍲', keep: true },        // à poser ; on y cuisine à la louche
  louche: { n: 'Louche', p: 10, i: '🥄', keep: true, buy: 30 },   // 💡 prix ; vendue à la forge
  bague_cuivre: { n: 'Bague de cuivre', p: 90, i: '💍' },
  potion_vie: { n: 'Potion de vie', p: 90, i: '🧪', eat: { e: 5, h: 10 }, potion: true },   // 25/11 : niveau 9 (Luna) — 💡 prix
  tisane: { n: 'Tisane fleurie', p: 30, i: '🍵', eat: { e: 15, h: 10 } },
  bonnet: { n: 'Bonnet de laine', p: 420, i: '🧢', cloth: true },   // 04/12 : 300 $ (2 laines valent 240 $) 💡
  // 04/12 (décision de l'utilisateur) : vêtements du tisseur, à vendre (on ne les porte pas) 💡 prix
  chapeau_paille: { n: 'Chapeau de paille', p: 30, i: '👒', cloth: true },
  foulard: { n: 'Foulard', p: 60, i: '🧣', cloth: true },
  gilet_laine: { n: 'Gilet de laine', p: 950, i: '🦺', cloth: true },
  // 17/12 : virevoltants et batée (data/riviere.js) 💡 prix
  fibre: { n: 'Fibre sèche', p: 4, i: '🌾' },
  paillettes: { n: 'Paillettes d’or', p: 25, i: '✨' },
  vieux_bouton: { n: 'Vieux bouton de nacre', p: 30, i: '🔘' },
  vieille_piece: { n: 'Vieille pièce', p: 70, i: '🪙' },
  bague_perdue: { n: 'Bague perdue', p: 150, i: '💍' },
  // 17/12 : pièces de chariot, rares (data/chariots.js) 💡 prix
  chariot_fer: { n: 'Cerclage de roue', p: 150, i: '⚙️' },
  chariot_toile: { n: 'Toile de bâche', p: 150, i: '📜' },
  chariot_clous: { n: 'Clous de chariot', p: 150, i: '📌' },
  ragout: { n: 'Ragoût', p: 160, i: '🍲', eat: { e: 78, h: 13 } },
  soupe_poisson: { n: 'Soupe de poisson', p: 90, i: '🥣', eat: { e: 58 } },
  confiture_mures: { n: 'Confiture de mûres', p: 30, i: '🍯', eat: { e: 58 } },   // 16/11 : confitures (avant : soupes)
  confiture_baies: { n: 'Confiture de baies', p: 25, i: '🍯', eat: { e: 58 } },
  // 24/11 (demande de l'utilisateur) : le sucre, donné par Jade quand on attrape Bynou ; avec des baies ou des mûres,
  // une confiture sucrée qui rend un peu plus d'énergie (💡 +60 au lieu de +45).
  sucre: { n: 'Sucre', p: 6, i: '🍬' },
  // 29/11 (demande de l'utilisateur) : la plage : deux coquillages et des crabes (💡 prix et énergie)
  shell_spiral: { n: 'Coquillage spirale', p: 12, i: '🐚' },
  shell_fan: { n: 'Coquille en éventail', p: 15, i: '🦪' },
  crab: { n: 'Crabe', p: 30, i: '🦀' },
  crab_cooked: { n: 'Crabe grillé', p: 55, i: '🦞', eat: { e: 52 } },
  coconut: { n: 'Noix de coco', p: 18, i: '🥥', eat: { e: 20 } },   // 25/11 : tombe rarement des palmiers de la plage 💡
  // 25/11 (demande de l'utilisateur) : boissons d'Ed au saloon Baloon. Le coca est un peu plus cher mais donne un petit coup
  // de vitesse (+50 %) pendant 5 minutes réelles de jeu. 💡 prix et énergie.
  limonade: { n: 'Limonade', p: 5, i: '🍋', buy: 10, eat: { e: 15 } },
  jus: { n: 'Jus de fruits', p: 7, i: '🧃', buy: 15, eat: { e: 22 } },
  coca: { n: 'Coca', p: 10, i: '🥤', buy: 20, eat: { e: 15 }, boost: { speed: 0.5, ms: 5 * 60 * 1000 } },
  confiture_baies_sucree: { n: 'Confiture de baies sucrée', p: 40, i: '🍯', eat: { e: 78 } },
  confiture_mures_sucree: { n: 'Confiture de mûres sucrée', p: 45, i: '🍯', eat: { e: 78 } },
  chest: { n: 'Coffre', p: 0, i: '📦', keep: true },
  chest_gold: { n: 'Coffre en or', p: 1500, i: '🧰', keep: true },   // 25/11 : la cachette de Manu ; se pose comme un coffre, se vend cher (💡 1500 $)             // appris auprès d'Igor ; à poser plus tard
  bed_fancy: { n: 'Beau lit', p: 0, i: '🛏️', keep: true },   // 18/12 : la recette de Harry (3 cœurs)
  bed: { n: 'Lit', p: 0, i: '🛏️', keep: true },                 // 18/11 : plan acheté chez Harry, s'installe dans la cabane
  pepite: { n: 'Pépite d’or', p: 100, i: '✨' },                // 27/11 (nuit) : rare, en creusant un tas (3 % 💡)
  lettre_manu: { n: 'Lettre du Maire', p: 0, i: '✉️' },   // 19/12 : offres de rachat à porter à Ed et Michou
  bone: { n: 'Os', p: 2, i: '🦴' },                              // lot 12 : trouvé en creusant les petits tas ; Rox en raffole
  perdu_pince: { n: 'Pince de forge perdue', p: 0, i: '🔧', keep: true, perdu: true },   // 18/12 : objets perdus des chariots spéciaux (data/debut.js) 💡
  perdu_hamecons: { n: 'Boîte d’hameçons perdue', p: 0, i: '🪝', keep: true, perdu: true },
  perdu_louche: { n: 'Louche perdue', p: 0, i: '🥄', keep: true, perdu: true },
  perdu_montre: { n: 'Montre à gousset perdue', p: 0, i: '⏱️', keep: true, perdu: true },
  perdu_rabot: { n: 'Rabot perdu', p: 0, i: '🪚', keep: true, perdu: true },
  manteau: { n: 'Manteau d’hiver', p: 150, i: '🧥', keep: true, buy: 400, equip: 'corps' },
  bottes_vent: { n: 'Bottes de vent', p: 0, i: '👢', keep: true, equip: 'pieds', speed: 3, f: 1 },   // 20/11 : ×3 (avant ×4) en marchant (offertes à Yvan ; objet à gagner plus tard)   // protège du froid de la montagne (💡 vendu à l'étal du marché)
  barbe_papa: { n: 'Barbe à papa', p: 5, i: '🍭', eat: { e: 8 } },
  chouchou: { n: 'Chouchou', p: 4, i: '🍬', eat: { e: 6 } },
  peluche: { n: 'Peluche', p: 30, i: '🧸', keep: true },
  peluche_geante: { n: 'Peluche géante', p: 120, i: '🐻', keep: true },
  backpack: { n: 'Sac à dos', p: 0, i: '🎒', keep: true },            // apporté du voyage
  tent: { n: 'Tente', p: 60, i: '⛺', keep: true, tent: true },        // à poser à côté de la cabane (💡 revente 60)
  ruby: { n: 'Rubis', p: 250, i: '♦️' },
  emerald: { n: 'Émeraude', p: 300, i: '💚' },
  slime: { n: 'Gelée', p: 5, i: '🟢' },
  oak_wood: { n: 'Bois de chêne', p: 8, i: '🪵' },                       // lot 30b : bois plus robuste (dédale profond) 💡 prix
  griffe_marmotte: { n: 'Griffe de marmotte', p: 30, i: '🦴' },
  // 22/12 : trouvailles du pistage (💡 prix)
  bois_cerf: { n: 'Bois de cerf tombé', p: 40, i: '🦌' }, bois_cerf_royal: { n: 'Bois de cerf royal', p: 160, i: '🦌' },
  poils_ours: { n: 'Touffe de poils d’ours', p: 35, i: '🐻' }, griffe_ours: { n: 'Griffe d’ours perdue', p: 150, i: '🐾' },
  poils_coyote: { n: 'Poils de coyote', p: 25, i: '🐺' }, croc_coyote: { n: 'Croc de coyote perdu', p: 110, i: '🦷' },
  plume_aigle: { n: 'Plume d’aigle', p: 45, i: '🪶' }, plume_doree: { n: 'Plume dorée', p: 200, i: '🪶' },
  mue_serpent: { n: 'Mue de serpent', p: 30, i: '🐍' }, sonnette: { n: 'Sonnette de crotale', p: 120, i: '🐍' },
  laine_bison: { n: 'Laine de bison', p: 40, i: '🦬' }, corne_bison: { n: 'Corne de bison perdue', p: 170, i: '🦬' },
  nid_vide: { n: 'Nid abandonné', p: 20, i: '🪺' }, perle: { n: 'Perle', p: 220, i: '🫧' },
  // 22/12 : quête du train : lingots rares (gros four, appris auprès d'Igor) et pièces du train (non vendables 💡)
  lingot_cobalt: { n: 'Lingot de cobalt', p: 330, i: '🔷' }, lingot_nickel: { n: 'Lingot de nickel', p: 400, i: '⬜' }, lingot_argent: { n: 'Lingot d’argent', p: 500, i: '🥈' },
  chaudiere: { n: 'Chaudière de locomotive', p: 0, i: '🛢️' }, sifflet_vapeur: { n: 'Sifflet à vapeur', p: 0, i: '📯' }, piston: { n: 'Piston', p: 0, i: '🔩' },
  bielles: { n: 'Bielles', p: 0, i: '⚙️' }, roue_motrice: { n: 'Roue motrice', p: 0, i: '☸️' }, manometre: { n: 'Manomètre', p: 0, i: '⏱️' },
  // 22/12 : petits fossiles (fouilles) 💡 prix
  ammonite: { n: 'Ammonite', p: 60, i: '🐚' }, trilobite: { n: 'Trilobite', p: 70, i: '🪲' }, dent_requin: { n: 'Dent de requin fossile', p: 80, i: '🦷' }, feuille_fossile: { n: 'Feuille fossile', p: 45, i: '🍂' }, oeuf_fossile: { n: 'Œuf de dinosaure fossile', p: 150, i: '🥚' },
  tissu: { n: 'Tissu', p: 35, i: '🧵', buy: 40 },   // 27/11 (lot 9) : vendu par le troll 💡   // 25/11 : butin rare des monstres (forge d'Igor)
  pantalon_force: { n: 'Pantalon de forgeron', p: 120, i: '👖', keep: true, equip: 'jambes', atk: 3 },   // 25/11 : forgé chez Igor, +3 dégâts          // lot 30b : composant rare (fabrications à venir) 💡 prix
  viande_marmotte: { n: 'Viande de marmotte', p: 12, i: '🥩' },          // lot 30b : pour la cuisine (recettes à venir) 💡 prix
  fence: { n: 'Clôture', p: 4, i: '🚧' },
  potion: { n: 'Potion', p: 30, i: '🧪', eat: { h: 40 }, keep: true },
  // 27/11 (lot 9) : grande forêt — composants des sangliers, équipement du boss, boutique du troll des bois (💡 noms, prix, effets)
  cuir_sanglier: { n: 'Cuir de sanglier', p: 20, i: '🟫', buy: 45 },
  defense_sanglier: { n: 'Défense de sanglier', p: 35, i: '🦷', buy: 70 },
  cuirasse_sanglier: { n: 'Cuirasse du Grand Sanglier', p: 400, i: '🛡️', keep: true, equip: 'corps', atk: 5 },
  chapeau_fourrure: { n: 'Chapeau de fourrure', p: 70, i: '🧢', buy: 160, keep: true, equip: 'tete', atk: 1 },
  manteau_fourrure: { n: 'Manteau de fourrure', p: 100, i: '🧥', buy: 240, keep: true, equip: 'corps', atk: 2 },
  massue_troll: { n: 'Massue du troll', p: 300, i: '🏏', buy: 650, keep: true, equip: 'arme', atk: 6 },   // 14/12 : c'est une arme
  potion_force: { n: 'Potion de force', p: 60, i: '💪', buy: 120, eat: { e: 5 }, force: { atk: 8, ms: 5 * 60 * 1000 } }
};

// Champignons de saison (forêt) : une espèce courante et une rare par saison, en 3 tailles.
// Le gros est rare et vaut bien plus ; l'espèce rare est chère. (💡 espèces et prix proposés par Claude)
// 04/12 (décision de l'utilisateur) : plats × 1,3 (énergie et vie) ; les champignons se mangent et rendent un peu de vie.
export const MUSHROOMS = [
  [{ id: 'mousseron', n: 'Mousseron', p: 15, c: '#e8dcc0' }, { id: 'morille', n: 'Morille', p: 80, c: '#8a6a4a', rare: true }],
  [{ id: 'girolle', n: 'Girolle', p: 20, c: '#f2b33a' }, { id: 'oronge', n: 'Oronge', p: 90, c: '#e8602a', rare: true }],
  [{ id: 'cepe', n: 'Cèpe', p: 30, c: '#8a5a32' }, { id: 'truffe_blanche', n: 'Truffe blanche', p: 150, c: '#e8e0c8', rare: true }],
  [{ id: 'pied_mouton', n: 'Pied-de-mouton', p: 18, c: '#f0d8b0' }, { id: 'trompette', n: 'Trompette-de-la-mort', p: 70, c: '#3a3036', rare: true }]
];
export const SIZES = { s: { n: 'petit', k: 1 }, m: { n: 'moyen', k: 1.6 }, l: { n: 'gros', k: 3 } };
for (const season of MUSHROOMS) for (const m of season) for (const [sz, S] of Object.entries(SIZES))
  ITEMS[`${m.id}_${sz}`] = { n: `${m.n} (${S.n})`, p: Math.round(m.p * S.k), i: '🍄', mush: m.id, eat: { e: 2, h: Math.round(4 * S.k) } };   // 04/12 : un peu de vie (4 / 6 / 12) 💡

export const TOOLS = [
  { id: 'hand', n: 'Main', i: '✋' },
  { id: 'axe', n: 'Hache', i: '🪓' },
  { id: 'pick', n: 'Pioche', i: '⛏️' },
  { id: 'sickle', n: 'Faucille', i: '🔪' },
  { id: 'shovel', n: 'Pelle', i: '🪏' },
  { id: 'sword', n: 'Épée', i: '🗡️' },
  { id: 'rod', n: 'Canne à pêche', i: '🎣' },
  { id: 'hammer', n: 'Marteau', i: '🔨' },
  { id: 'knife', n: 'Couteau', i: '🔪' }   // Farmwest (lot 5) : récompense du cuistot ; fleurs et champignons
];

// Fleurs sauvages (💡 espèces et prix) : 3 par saison, la 3e plus rare. Serviront aux potions et à l'alchimie.
export const FLOWERS = [
  [{ id: 'paquerette', n: 'Pâquerette', p: 4, c: '#ffffff' }, { id: 'violette', n: 'Violette', p: 8, c: '#8a5ad0' }, { id: 'muguet', n: 'Muguet', p: 20, c: '#f2f6e0' }],
  [{ id: 'coquelicot', n: 'Coquelicot', p: 5, c: '#e0402a' }, { id: 'bleuet', n: 'Bleuet', p: 9, c: '#4a7ae8' }, { id: 'lavande', n: 'Lavande', p: 22, c: '#a07ae0' }],
  [{ id: 'bruyere', n: 'Bruyère', p: 5, c: '#d070b0' }, { id: 'souci', n: 'Souci', p: 9, c: '#f0a020' }, { id: 'colchique', n: 'Colchique', p: 24, c: '#c890e8' }],
  [{ id: 'perce_neige', n: 'Perce-neige', p: 8, c: '#ffffff' }, { id: 'hellebore', n: 'Hellébore', p: 14, c: '#e8b8c8' }, { id: 'edelweiss', n: 'Edelweiss', p: 35, c: '#e8e8d8' }]
];
import { RELICS, COLLECTIONS, TREX_COL } from './relics.js';
import { RAOUL_GOODS, RAOUL_UNIQUES } from './raoul.js';
for (const [id, r] of Object.entries({ ...RAOUL_GOODS, ...RAOUL_UNIQUES })) ITEMS[id] = { n: r.n, p: r.p, i: r.i, ...(r.eat ? { eat: r.eat } : {}), ...(r.unique ? { keep: true } : {}) };   // 25/11 : Raoul le voyageur
for (const [id, r] of Object.entries(RELICS)) ITEMS[id] = { n: r.n, p: 0, i: r.i, relic: true };
for (const [id, n, i] of TREX_COL.items) ITEMS[id] = { n, p: 0, i, relic: true };   // 22/12 : pièces du T-rex (fouilles)
ITEMS.deco_trex = { n: TREX_COL.n, p: 0, i: TREX_COL.i, deco: true };
for (const C of COLLECTIONS) ITEMS['deco_' + C.id] = { n: C.n, p: 0, i: C.i, deco: true };   // 06/12 (niveau 8) : copie de la vitrine complète, décor pour la ferme   // 25/11 : objets volés du musée (niveau 8)
for (const season of FLOWERS) for (const f of season) ITEMS[f.id] = { n: f.n, p: f.p, i: '🌸', flower: true };
// 27/11 (lot 4, [6]) : légumes de saison et leurs graines (magasin général de Michou) ; bois, pierre et fleurs communes en vente
for (const v of VEGGIES) if (v.n) { ITEMS[v.id] = { n: v.n, p: v.p, i: v.i, eat: { e: Math.round(v.p * 1.2) }, veg: true }; ITEMS[v.id + '_seed'] = { n: 'Graine : ' + v.n.toLowerCase(), p: Math.max(1, Math.round(v.buy / 3)), i: '🌱', seed: v.id, buy: v.buy, season: v.s }; }
ITEMS.carrot_seed.season = 0;
// 04/12 : l'arbre fruitier (agriculture niveau 5) et ses pommes
ITEMS.pommier_jeune = { n: 'Jeune pommier', p: 60, i: '🌳', seed: 'pommier', buy: 200, agri: 5 };
ITEMS.pomme = ITEMS.pomme || { n: 'Pomme', p: 12, i: '🍎', eat: { e: 14 }, veg: true };
for (const v of VEGGIES) if (v.n || v.id === 'carrot') ITEMS[v.id + '_seed'].agri = v.lvl;
Object.assign(ITEMS.wood, { buy: 6 }); Object.assign(ITEMS.stone, { buy: 6 });   // 💡 prix d'achat chez Michou
for (const f of ['paquerette', 'coquelicot', 'bleuet']) if (ITEMS[f]) ITEMS[f].buy = ITEMS[f].p * 3;   // 💡 fleurs communes

// Minerais des filons (💡 prix) : du cuivre (courant) à l'or (rare).
Object.assign(ITEMS, {
  copper_ore: { n: 'Minerai de cuivre', p: 15, i: '🟠' },
  tin_ore: { n: "Minerai d'étain", p: 25, i: '⚪' },   // (anciennes parties : plus de filon d'étain)
  zinc_ore: { n: 'Minerai de zinc', p: 20, i: '⚪' },   // 20/11 💡 prix
  cobalt_ore: { n: 'Minerai de cobalt', p: 55, i: '🔵' },
  nickel_ore: { n: 'Minerai de nickel', p: 70, i: '⚪' },
  silver_ore: { n: "Minerai d'argent", p: 90, i: '⚪' },
  iron_ore: { n: 'Minerai de fer', p: 40, i: '⚫', buy: 45 },   // 22/12 (l'utilisateur) : en vente à la forge 💡 (plus cher que le rachat, 30 $)
  gold_ore: { n: "Minerai d'or", p: 100, i: '🟡' }
});

import { FISH } from './fish.js';
for (const f of FISH) ITEMS[f.id] = { n: f.n, p: f.p, i: f.i, eat: { e: Math.max(6, Math.round(f.p / 8)), h: Math.max(3, Math.round(f.p / 12)) }, fishItem: true };   // 04/12 : tout poisson rend de l'énergie et de la vie (cru ; cuit, bien plus)

// 20/11 (demande de l'utilisateur) : toute nourriture rend un peu d'énergie ET un peu de vie. Un aliment qui ne rendait
// que de l'énergie rend désormais aussi le tiers en vie (au moins 1). Les remèdes (potion : `keep`) ne changent pas.
export const FOOD_HP_SHARE = 1 / 3;
for (const it of Object.values(ITEMS)) if (it.eat && !it.keep) {
  if (!it.eat.h && it.eat.e) it.eat.h = Math.max(1, Math.round(it.eat.e * FOOD_HP_SHARE));
  if (!it.eat.e && it.eat.h) it.eat.e = Math.max(1, Math.round(it.eat.h * FOOD_HP_SHARE));
}

// 27/11 (soir) : les meubles (src/systems/furniture.js) sont des objets du sac (keep : ne se mangent pas, se posent)
for (const [id, f] of Object.entries(FURN)) ITEMS[id] ||= { n: f.n, i: f.i, p: Math.round(Object.values(f.in).reduce((a, n) => a + n, 0) * 1.5), keep: true, furni: true };

// 14/12 (demande de l'utilisateur) : équipement du héros (arme, casque, armure, brassières, jambières) pour la Caverne sombre et les mines,
// composants de la potion de Merlin, potion de magie. Valeurs 💡 ; dessins des icônes par le code (émoji) en attendant Gemini.
Object.assign(ITEMS, {
  dague_cuivre: { n: 'Dague de cuivre', p: 60, i: '🗡️', keep: true, equip: 'arme', atk: 4, f: 1 },
  epee_acier: { n: 'Épée d’acier', p: 400, i: '⚔️', keep: true, equip: 'arme', atk: 12, f: 1 },
  epee_dragon: { n: 'Lame du dragon', p: 2000, i: '🗡️', keep: true, equip: 'arme', atk: 25, f: 1 },
  casque_cuir: { n: 'Casque de cuir', p: 50, buy: 120, i: '🪖', keep: true, equip: 'tete', def: 1 },
  casque_fer: { n: 'Casque de fer', p: 250, i: '🪖', keep: true, equip: 'tete', def: 3 },
  armure_cuir: { n: 'Armure de cuir', p: 120, buy: 300, i: '🦺', keep: true, equip: 'corps', def: 2, f: 1 },
  armure_fer: { n: 'Armure de fer', p: 500, i: '🛡️', keep: true, equip: 'corps', def: 5, f: 1 },
  lapin_sauvage: { n: 'Lapin sauvage', p: 0, i: '🐇', keep: true },   // 25/12 : histoire de Sara 🆕
  cobaye: { n: 'Monstre en cage', p: 0, i: '🪤', keep: true },
  carnet_fordson: { n: 'Carnet des Fordson', p: 0, i: '📒', keep: true, unique: true },   // 25/12 : histoire de Harry 🆕
  figurine_lilly: { n: 'Figurine sculptée', p: 0, i: '🪆', keep: true, unique: true },
  rabot_fordson: { n: 'Rabot des Fordson', p: 0, i: '🪚', keep: true, unique: true },   // 💡 souvenir
  // 26/12 (validé par l'utilisateur) : recettes de milieu de partie 🆕 (noms, prix 💡)
  salade: { n: 'Salade du jardin', p: 55, i: '🥗', eat: { e: 30, h: 8 } },
  omelette: { n: 'Omelette', p: 80, i: '🍳', eat: { e: 45, h: 10 } },
  puree: { n: 'Purée', p: 50, i: '🥣', eat: { e: 40, h: 6 } },
  carottes_roties: { n: 'Carottes rôties', p: 60, i: '🥕', eat: { e: 38, h: 8 } },
  soupe_citrouille: { n: 'Soupe de citrouille', p: 65, i: '🎃', eat: { e: 45, h: 10 } },
  poelee_girolles: { n: 'Poêlée de girolles', p: 90, i: '🍄', eat: { e: 45, h: 12 } },
  omelette_cepes: { n: 'Omelette aux cèpes', p: 140, i: '🍳', eat: { e: 60, h: 15 } },
  gratin: { n: 'Gratin', p: 95, i: '🧀', eat: { e: 55, h: 12 } },
  tourte: { n: 'Tourte du chasseur', p: 180, i: '🥧', eat: { e: 70, h: 20 } },
  fricassee_morilles: { n: 'Fricassée de morilles', p: 300, i: '🍲', eat: { e: 75, h: 25 } },
  ceinture_cuir: { n: 'Ceinture de cuir', p: 110, i: '🪢', cloth: true },
  sac_cuir: { n: 'Sac en cuir fin', p: 0, i: '🎒', keep: true },   // +2 cases, une seule fois (inventory.js)
  lanterne_fer: { n: 'Lanterne de fer', p: 320, i: '🏮' },
  medaillon_rose: { n: 'Médaillon de Rose', p: 0, i: '📿', keep: true, unique: true },   // 24/12 : histoire de Jojo 🆕
  etoile_adjoint: { n: 'Étoile d’adjoint', p: 0, i: '⭐', keep: true, unique: true, equip: 'tete', def: 1, atk: 2 },   // 💡 se porte (slot tête)
  armure_nickel: { n: 'Armure de nickel', p: 1300, i: '🛡️', keep: true, equip: 'corps', def: 7, f: 1 },   // 24/12 (demande de l'utilisateur) : 2 armures entre le fer et les écailles 💡
  armure_cobalt: { n: 'Armure de cobalt', p: 2600, i: '🛡️', keep: true, equip: 'corps', def: 9, f: 1 },
  armure_ecailles: { n: 'Armure d’écailles de dragon', p: 2500, i: '🐉', keep: true, equip: 'corps', def: 10, f: 1 },
  brassieres_cuir: { n: 'Brassières de cuir', p: 40, buy: 100, i: '🧤', keep: true, equip: 'bras', def: 1, f: 1 },
  brassieres_fer: { n: 'Brassières de fer', p: 200, i: '🧤', keep: true, equip: 'bras', def: 2, f: 1 },
  jambieres_cuir: { n: 'Jambières de cuir', p: 50, buy: 120, i: '🦵', keep: true, equip: 'jambes', def: 1, f: 1 },
  jambieres_fer: { n: 'Jambières de fer', p: 220, i: '🦵', keep: true, equip: 'jambes', def: 3, f: 1 },
  gelee_royale: { n: 'Gelée royale', p: 0, i: '🟢', keep: true, f: 1 },
  coeur_golem: { n: 'Cœur de golem', p: 0, i: '💎', keep: true },
  soie_reine: { n: 'Soie de la Reine araignée', p: 0, i: '🕸️', keep: true, f: 1 },
  ecaille_dragon: { n: 'Écaille de dragon', p: 300, i: '🐉', f: 1 },
});
// 19/12 : histoires d'Igor et d'Ed (data/igor.js, data/ed.js). Valeurs 💡 ; icônes émoji en attendant Gemini.
Object.assign(ITEMS, {
  lingot_fer: { n: 'Lingot de fer', p: 230, i: '🔩' },   // 5 minerais de fer fondus au gros four
  lingot_or: { n: 'Lingot d’or', p: 560, i: '🪙' },      // 5 minerais d'or fondus au gros four
  sabre_cuivre: { n: 'Sabre de cuivre', p: 300, i: '🗡️', keep: true, equip: 'arme', atk: 9 },   // 22/12 : armes de la forge 💡
  epee_cobalt: { n: 'Épée de cobalt', p: 1200, i: '⚔️', keep: true, equip: 'arme', atk: 20, f: 1 },
  hache_guerre: { n: 'Hache de guerre', p: 3500, i: '🪓', keep: true, equip: 'arme', atk: 32, f: 1 },
  epee_igor: { n: 'Épée d’Igor', p: 900, i: '⚔️', keep: true, equip: 'arme', atk: 16, f: 1 },
  remede_cheval: { n: 'Remède pour cheval', p: 0, i: '🧪', keep: true },
  cheval: { n: 'Cheval', p: 0, i: '🐴', keep: true, monture: true }
});
