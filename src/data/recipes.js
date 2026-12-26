// Recettes qu'on connaît et qu'on fabrique n'importe où (onglet « Recettes »). Au début : seulement le feu.
// lot 8 : lvl = niveau du joueur requis (recettes du début : niveau 1 ; les autres 💡 en attendant les choix de l'utilisateur)
export const HAND_RECIPES = {
  campfire: { out: 'campfire', q: 1, in: { wood: 5, stone: 2 }, cat: 'feu', lvl: 1 },
  chest: { out: 'chest', q: 1, in: { wood: 80, stone: 20 }, cat: 'rangement', job: 'charpentier', lvl: 3 },   // 07/12 (l'utilisateur) : trop tôt au niveau 1 → offert au niveau 3   // 18/11 : plan acheté chez Harry Fordson (quête secondaire)
  beau_lit: { out: 'bed_fancy', q: 1, in: { wood: 120, stone: 20 }, cat: 'deco', job: 'charpentier', lvl: 2 },   // 18/12 (l'utilisateur) : la recette de Harry, offerte à 3 cœurs (💡 120 bois + 20 pierres)
  lit: { out: 'bed', q: 1, in: { wood: 50, stone: 10 }, cat: 'deco', job: 'charpentier', lvl: 2 },   // 07/12 (l'utilisateur) : offert au niveau 2   // 18/11 : plan acheté chez Harry (💡 50 bois + 10 pierres)
  chaudron: { out: 'chaudron', q: 1, in: { stone: 10, wood: 5 }, cat: 'feu', job: 'forgeron', lvl: 5 },   // 💡 patron acheté à la forge   // 25/12 (l'utilisateur) : on cuisine vers le niveau 5 (chaudron), pas avant
  bague_cuivre: { out: 'bague_cuivre', q: 1, in: { copper_ore: 3, stone: 2 }, cat: 'bijoux', job: 'joaillier', lvl: 4 },
  tisane: { out: 'tisane', q: 1, in: { berry: 2, paquerette: 2 }, cat: 'potions', job: 'alchimiste', lvl: 2 },   // 25/11 : patron au magasin général dès le niveau 3
  bonnet: { out: 'bonnet', q: 1, in: { wool: 2 }, cat: 'couture', job: 'couturier', lvl: 3 },
  // 04/12 (décision de l'utilisateur) : métier de tisseur 💡 ingrédients
  chapeau_paille: { out: 'chapeau_paille', q: 1, in: { straw: 12 }, cat: 'couture', job: 'couturier', lvl: 3 },
  // 26/12 (validé par l'utilisateur) : recettes de milieu de partie 💡 niveaux
  salade: { out: 'salade', q: 1, libre: true, in: { laitue: 2, tomate: 1 }, cat: 'feu', job: 'cuisinier', lvl: 3 },
  ceinture_cuir: { out: 'ceinture_cuir', q: 1, libre: true, in: { cuir_sanglier: 3 }, cat: 'couture', job: 'couturier', lvl: 6 },
  sac_cuir: { out: 'sac_cuir', q: 1, libre: true, in: { cuir_fin: 4, tissu: 2 }, cat: 'couture', job: 'couturier', lvl: 7, unique: 'sacCuir' },   // une seule fois : +2 cases
  foulard: { out: 'foulard', q: 1, in: { tissu: 2 }, cat: 'couture', job: 'couturier', lvl: 5 },
  tissu_fibre: { out: 'tissu', q: 1, in: { fibre: 6 }, cat: 'couture', job: 'couturier', lvl: 1 },   // 17/12 : appris avec le premier virevoltant
  gilet_laine: { out: 'gilet_laine', q: 1, in: { wool: 4, tissu: 2 }, cat: 'couture', job: 'couturier', lvl: 7 },
};
const START_RECIPES = [];   // 20/11 : plus de feu de camp (la cuisine se fait au chaudron)
// Onglets des recettes, par type d'objet (les autres types viendront avec les nouvelles recettes).
export const RECIPE_CATS = { feu: '🔥 Feu et cuisine', rangement: '📦 Rangement', outils: '🛠️ Outils', armes: '⚔️ Armes', bijoux: '💍 Bijoux', potions: '⚗️ Potions', couture: '🧵 Couture', deco: '🪴 Décoration' };
// Cuisson au feu de camp : objet en main → objet cuit, en 5 secondes.
export const COOK = { berry: 'berry_cooked', mure: 'mure_grillee', crab: 'crab_cooked' };   // 29/11 : le crabe de la plage se grille
export const COOK_MS = 5000;
// Buissons à baies de la ferme (fixes) : les baies repoussent tous les 2 jours.
// 3e valeur : 'mure' = ronce à mûres (sinon baies). 16/11 : plus de buissons et des mûres (demande de l'utilisateur, 💡 emplacements).
export const BUSHES = [[8, 16], [12, 17], [4, 27], [11, 34], [13, 29], [21, 22], [26, 17], [6, 15], [18, 26], [29, 22], [31, 15],
  [14, 32, 'mure'], [27, 32, 'mure'], [20, 30, 'mure'], [33, 27, 'mure'], [6, 22, 'mure']];
export const BERRY_DAYS = 2, BERRY_PICK = [3, 5];   // 04/12 (décision de l'utilisateur) : 3 à 5 fruits par buisson (avant 2 à 4)
export const MAX_FIRES = 3;
import { FURN } from './furniture_data.js';
export const RECIPES = [
  { out: 'hay', q: 3, in: { wheat: 1 }, lvl: 1 },
  { out: 'fence', q: 1, in: { wood: 2 }, lvl: 1 },
  { out: 'potion', q: 1, in: { carrot: 2, egg: 1 }, lvl: 2 },
  ...Object.entries(FURN).map(([id, f]) => ({ out: id, q: 1, in: f.in, lvl: f.lvl, furni: true }))   // 27/11 (soir) : les meubles, à l'établi (niveaux 1 à 4)
];
