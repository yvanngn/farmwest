// 04/12 (demande de l'utilisateur) : succès et trophées. Des objectifs à long terme (collections, records, amitiés…),
// rangés par famille et affichés dans le menu (📓 Carnet → 🏆 Succès). Chaque succès lit l'état du jeu (rien n'est
// recompté à part) et renvoie [où on en est, le but]. Obtenu une fois, il reste obtenu (S.succes : id → jour).
// 💡 liste et paliers proposés par Claude (à valider). Logique pure.
import { FISH } from '../data/fish.js';
import { POT_RECIPES } from '../data/patterns.js';
import { stats } from './stats.js';
import { museum } from './museum.js';
import { hearts } from './social.js';
import { skillLevel } from './skills.js';
import { level } from './level.js';
import { questProgress, QUESTS } from './quests.js';
import { RELICS, COLLECTIONS } from '../data/relics.js';
import { MSG, fill } from '../data/messages.js';

const somme = o => Object.values(o || {}).reduce((a, n) => a + (+n || 0), 0);
const poissons = S => somme(Object.fromEntries(Object.entries(S.fishLog || {}).map(([k, e]) => [k, e.n])));
const plusGros = S => Math.max(0, ...Object.values(S.fishLog || {}).map(e => e.best || 0));
const amis = (S, n) => Object.values(S.social || {}).filter(r => hearts(r) >= n).length;
const meilleurAmi = S => Math.max(0, ...Object.values(S.social || {}).map(r => hearts(r)));
const quete = (S, id) => QUESTS[id] ? [Math.min(questProgress(S, id).cur, QUESTS[id].steps.length), QUESTS[id].steps.length] : [0, 1];
const serie1 = () => FISH.filter(f => f.serie === 1).length;
const nbReliques = () => (Array.isArray(RELICS) ? RELICS.length : Object.keys(RELICS || {}).length) || 40;

export const FAMILLES = { collections: '🗃️ Collections', records: '🏅 Records', amities: '💞 Amitiés', ferme: '🌾 Ferme', aventure: '🧭 Aventure' };
export const SUCCES = [
  // Collections
  { id: 'peche10', f: 'collections', i: '🎣', n: 'Pêcheur du dimanche', d: 'Attraper 10 poissons', v: S => [poissons(S), 10] },
  { id: 'peche100', f: 'collections', i: '🐟', n: 'Vieux loup de mer', d: 'Attraper 100 poissons', v: S => [poissons(S), 100] },
  { id: 'sortes', f: 'collections', i: '📓', n: 'Carnet de pêche complet', d: 'Attraper une fois chaque sorte de poisson', v: S => [Object.keys(S.fishLog || {}).filter(id => FISH.some(f => f.id === id && f.serie === 1)).length, serie1()] },
  { id: 'rouky', f: 'collections', i: '🧓', n: 'La collection de Rouky', d: 'Apporter à Rouky un poisson de chaque sorte', v: S => [(S.quests?.rouky?.poissons || []).length, serie1()] },
  { id: 'musee20', f: 'collections', i: '🏛️', n: 'Conservateur', d: 'Retrouver 20 objets volés du musée', v: S => [museum(S).found.length, 20] },
  { id: 'musee', f: 'collections', i: '🏺', n: 'Le musée au complet', d: 'Retrouver tous les objets volés du musée', v: S => [museum(S).found.length, nbReliques()] },
  ...COLLECTIONS.map(C => ({ id: 'vitrine_' + C.id, f: 'collections', i: C.i, n: C.n, d: 'Compléter cette vitrine du musée', v: S => [C.items.filter(([id]) => museum(S).given.includes(id)).length, C.items.length] })),   // 06/12 (niveau 8) : un succès par vitrine
  { id: 'recettes', f: 'collections', i: '📜', n: 'Grand chef', d: 'Connaître 12 recettes du chaudron', v: S => [(S.recipes || []).filter(id => POT_RECIPES[id]).length, 12] },
  // Records
  { id: 'gros', f: 'records', i: '📏', n: 'Le monstre du lac', d: 'Attraper un poisson d’au moins 100 cm', v: S => [Math.min(plusGros(S), 100), 100] },
  { id: 'gagne10k', f: 'records', i: '💰', n: 'Bourse bien remplie', d: 'Gagner 10 000 $ au total', v: S => [stats(S).earned, 10000] },
  { id: 'gagne100k', f: 'records', i: '🤑', n: 'Baron du Far West', d: 'Gagner 100 000 $ au total', v: S => [stats(S).earned, 100000] },
  { id: 'ticket', f: 'records', i: '🎟️', n: 'Main chanceuse', d: 'Gagner 500 $ avec un ticket à gratter', v: S => [(S.records?.ticket || 0) >= 500 ? 1 : 0, 1] },
  { id: 'monstres', f: 'records', i: '⚔️', n: 'Chasseur de monstres', d: 'Vaincre 100 monstres', v: S => [stats(S).monsters, 100] },
  // Amitiés
  { id: 'ami', f: 'amities', i: '🤝', n: 'Un ami à Farmwest', d: 'Atteindre 5 cœurs avec un habitant', v: S => [Math.min(meilleurAmi(S), 5), 5] },
  { id: 'coeur', f: 'amities', i: '💖', n: 'Meilleurs amis', d: 'Atteindre 10 cœurs avec un habitant', v: S => [Math.min(meilleurAmi(S), 10), 10] },
  { id: 'village', f: 'amities', i: '🏘️', n: 'Tout le village vous aime', d: 'Atteindre 5 cœurs avec 10 habitants', v: S => [amis(S, 5), 10] },
  { id: 'cadeaux', f: 'amities', i: '🎁', n: 'Le cœur sur la main', d: 'Offrir 100 cadeaux', v: S => [stats(S).gifts, 100] },
  // Ferme
  { id: 'recolte100', f: 'ferme', i: '🌾', n: 'Main verte', d: 'Récolter 100 fois', v: S => [somme(stats(S).harvest), 100] },
  { id: 'recolte1000', f: 'ferme', i: '🚜', n: 'Grand fermier', d: 'Récolter 1 000 fois', v: S => [somme(stats(S).harvest), 1000] },
  { id: 'agri5', f: 'ferme', i: '🍎', n: 'Maître du potager', d: 'Atteindre le niveau 5 d’agriculture', v: S => [Math.min(skillLevel(S, 'farm'), 5), 5] },
  { id: 'bois10', f: 'ferme', i: '🪓', n: 'Bûcheron accompli', d: 'Atteindre le niveau 10 de bûcheron', v: S => [skillLevel(S, 'wood'), 10] },
  { id: 'mine10', f: 'ferme', i: '⛏️', n: 'Mineur accompli', d: 'Atteindre le niveau 10 de minage', v: S => [skillLevel(S, 'mining'), 10] },
  { id: 'cuisine', f: 'ferme', i: '🍳', n: 'Cuisine western', d: 'Faire construire la cuisine de la cabane', v: S => [S.cuisine ? 1 : 0, 1] },
  // Aventure
  { id: 'niveau10', f: 'aventure', i: '⭐', n: 'Légende de Farmwest', d: 'Atteindre le niveau 10', v: S => [level(S), 10] },
  { id: 'fantome', f: 'aventure', i: '👻', n: 'Repose en paix', d: 'Terminer la quête du fantôme du cimetière', v: S => quete(S, 'ghost') },
  { id: 'rocher', f: 'aventure', i: '🪨', n: 'Plus dure sera la chute', d: 'Casser l’énorme rocher de Simplet', v: S => [Math.min(S.bigRock?.hits || 0, 10000), 10000] },
  { id: 'fetes', f: 'aventure', i: '🎉', n: 'Toujours à la fête', d: 'Gagner la pochette surprise de 4 fêtes', v: S => [Object.values(S.fetes || {}).filter(e => e.pochette).length, 4] }
];

export const obtenu = (S, id) => !!(S.succes && S.succes[id]);
export function etatSucces(S) {
  return SUCCES.map(s => { let [cur, but] = s.v(S); cur = Math.max(0, Math.min(cur, but)); return { ...s, cur, but, ok: obtenu(S, s.id) || cur >= but }; });
}
// À appeler de temps en temps : note les succès nouvellement obtenus et les annonce. Renvoie leurs ids.
export function succesTick(g) {
  const S = g.S, T = (S.succes ||= {}), neufs = [];
  for (const s of SUCCES) { if (T[s.id]) continue; const [cur, but] = s.v(S); if (cur >= but) { T[s.id] = { day: S.day, season: S.season, year: S.year }; neufs.push(s); } }
  for (const s of neufs) { g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(MSG.succes.obtenu, { i: s.i, n: s.n })); }
  return neufs.map(s => s.id);
}
