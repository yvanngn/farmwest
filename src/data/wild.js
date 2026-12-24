// Zone de combat façon Zelda Game Boy : « la Caverne sombre » (la « mine »), étage 1.
// 5 × 3 salles de 10 × 8 cases ; la caméra reste dans la salle du joueur. D'autres étages viendront.
const ROOM_W = 10, ROOM_H = 8, ROOMS_X = 5, ROOMS_Y = 3;
const CAVE_FLOOR = 1;
export const MOBS = {
  // 21/11 (lot 30a) : combat au tour par tour avec jauge — atk (dégâts d'un coup), spd (vitesse de la jauge), xp, butin 💡
  slime_v: { n: 'Slime vert', hp: 60, speed: 1.1, dmg: 10, drop: 'slime', color: '#56c45a', atk: 7, spd: 0.8, xp: 3, loot: [['tissu', 0.08, 1]] },
  slime_b: { n: 'Slime bleu', hp: 100, speed: 1.7, dmg: 15, drop: 'slime', color: '#4a8ae0', atk: 11, spd: 1.1, xp: 5, loot: [['tissu', 0.1, 1]] },
  pig: { n: 'Cochon qui tire', hp: 90, speed: 1.0, dmg: 10, shot: 12, reload: 2.2, money: [5, 15], atk: 9, spd: 0.95, xp: 5, loot: [['tissu', 0.1, 1]] },
  // lot 30b (décrit par l'utilisateur) : la marmotte à grandes griffes, dans le dédale profond. Butin : griffes (rare) et viande 💡 chances
  // 27/11 (lot 9) : grande forêt — sangliers (ils foncent sur le joueur) et le Grand Sanglier, boss des bois 💡 valeurs
  bandit: { n: 'Bandit de passage', hp: 110, speed: 1.4, atk: 11, spd: 1.0, xp: 10, loot: [['tissu', 0.3, 1]] },   // 20/12 : la bagarre du saloon (histoire d'Ed) 💡
  sanglier: { n: 'Sanglier', hp: 130, speed: 2.1, atk: 12, spd: 1.0, xp: 8, loot: [['cuir_sanglier', 0.7, 1], ['defense_sanglier', 0.3, 1], ['tissu', 0.08, 1]] },
  grand_sanglier: { n: 'Grand Sanglier', boss: true, hp: 700, speed: 1.2, atk: 22, spd: 0.9, xp: 80, money: [80, 150], loot: [['cuirasse_sanglier', 1, 1], ['defense_sanglier', 1, 3], ['cuir_sanglier', 1, 4]] },
  roi_slime: { n: 'Roi des slimes', boss: true, hp: 520, speed: 1.0, atk: 18, spd: 0.85, xp: 60, money: [100, 180], loot: [['gelee_royale', 1, 1], ['ruby', .5, 1], ['emerald', .5, 1], ['slime', 1, 5], ['tissu', .6, 2]] },   // 27/11 (lot 10) ; 14/12 : gelée royale pour Merlin : boss de la caverne 💡
  // 14/12 : boss plus profonds de la Caverne sombre (composants de Merlin) et monstres des mines 💡
  golem: { n: 'Golem de pierre', boss: true, hp: 900, speed: .8, atk: 24, spd: .7, xp: 90, money: [150, 250], loot: [['coeur_golem', 1, 1], ['stone', 1, 10], ['casque_fer', .5, 1]] },
  reine_araignee: { n: 'Reine araignée', boss: true, hp: 1200, speed: 1.4, atk: 28, spd: 1.1, xp: 120, money: [200, 320], loot: [['soie_reine', 1, 1], ['tissu', 1, 4], ['brassieres_fer', .5, 1]] },
  chauve_souris: { n: 'Chauve-souris', hp: 110, speed: 2.2, atk: 16, spd: 1.3, xp: 10, loot: [['tissu', .15, 1]] },
  squelette: { n: 'Squelette mineur', hp: 200, speed: 1.1, atk: 22, spd: 1.0, xp: 16, money: [10, 30], loot: [['dague_cuivre', .05, 1], ['jambieres_cuir', .06, 1], ['armure_cuir', .04, 1]] },
  golem_mine: { n: 'Golem des mines', hp: 320, speed: .8, atk: 28, spd: .8, xp: 22, loot: [['stone', 1, 4], ['iron_ore', .4, 1], ['jambieres_fer', .05, 1]] },
  // 22/12 : boss de la quête du train 💡
  grizzly: { n: 'Vieux Grizzly des cimes', boss: true, hp: 1350, speed: 1.0, atk: 30, spd: .9, xp: 160, money: [250, 400], loot: [['chaudiere', 1, 1], ['sifflet_vapeur', 1, 1], ['poils_ours', 1, 3]] },
  millepattes: { n: 'Mille-pattes de cristal', boss: true, hp: 1400, speed: 1.3, atk: 27, spd: 1.15, xp: 200, money: [300, 500], loot: [['piston', 1, 1], ['bielles', 1, 1], ['ruby', .5, 1]] },
  dragon: { n: 'Dragon des mines', boss: true, hp: 3000, speed: 1.0, atk: 45, spd: 1.0, xp: 400, money: [800, 1200], loot: [['ecaille_dragon', 1, 3], ['epee_dragon', 1, 1], ['armure_ecailles', 1, 1]] },
  marmotte: { n: 'Marmotte à grandes griffes', hp: 140, speed: 1.3, atk: 13, spd: 1.05, xp: 9, loot: [['griffe_marmotte', 0.35, 1], ['viande_marmotte', 0.8, 1], ['tissu', 0.12, 1]] }   // 25/11 : tissu rare (forge)
};
// Monstres de chaque salle (index = y * 3 + x), réapparaissent quand on revient dans la salle.
const ROOM_MOBS = [
  ['slime_v'], ['slime_v', 'slime_v'], ['slime_v', 'slime_b'], ['pig', 'slime_v'], ['slime_b', 'slime_b'],
  ['slime_v', 'slime_v', 'slime_b'], ['pig', 'slime_b'], ['slime_b', 'slime_b', 'slime_v'], ['pig', 'pig'], ['slime_b', 'pig', 'slime_b'],
  ['slime_v', 'pig'], ['slime_b', 'slime_b', 'pig'], ['pig', 'pig', 'slime_v'], ['slime_b', 'slime_b', 'slime_b'], ['pig', 'pig', 'slime_b', 'slime_b']
];
// Cailloux : 3 types (le 2 est rare, le 3 encore plus) ; minerais rares, plus fréquents sur 2 et 3.
export const ZROCKS = {
  zrock1: { n: 'Caillou', hp: 6, stone: 1, ore: 0.02 },
  zrock2: { n: 'Caillou veiné', hp: 9, stone: 2, ore: 0.08 },
  zrock3: { n: 'Caillou cristallin', hp: 12, stone: 3, ore: 0.2 }
};
const ZROCK_COUNT = 34, ZROCK_P3 = 0.06, ZROCK_P2 = 0.25;
export const ORES = ['ruby', 'emerald'];
// Entrée : l'entrée de la caverne, tout à l'est de la ferme (fermée au début).
export const GATE = { x: 29, y: 9 };   // au bout de la forêt (scène « foret »)

// 17/12 : les hors-la-loi (data/horslaloi.js)
import { HORS_LA_LOI } from './horslaloi.js';
MOBS.lincoln = { n: 'Lincoln', hp: 520, atk: 20, speed: .8, xp: 70, loot: [] };   // 24/12 : le vieux cow-boy de l'histoire de Jojo (💡 chiffres)
for (const [id, H] of Object.entries(HORS_LA_LOI)) (H.bande || [[H.n]]).forEach(([n], i) => { MOBS['hl_' + id + (i ? i + 1 : '')] = { n, horsLaLoi: id, bande: H.bande && id, speed: .9, loot: [], ...H.mob }; });
