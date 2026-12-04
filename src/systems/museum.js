import { counterClosed } from './counters.js';
// 25/11 (demande de l'utilisateur) — niveau 8 : le musée, à l'est du ranch. On rapporte les objets volés trouvés
// dans les petits tas ; chaque vitrine montre sa collection. Logique pure.
import { COLLECTIONS, RELICS } from '../data/relics.js';
import { level } from './level.js';
import { add, has, museumDone, MUSEUM_PILES } from './inventory.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)
export const MUSEUM_LEVEL = 8, RELIC_CHANCE = .01;   // 1 % par tas (validé le 25/11)
export const museum = S => (S.museum ||= { found: [], given: [] });
// Un tas peut cacher un objet volé (après le niveau 8, jamais deux fois le même).
export function rollRelic(g) {
  const S = g.S; if (level(S) < MUSEUM_LEVEL || g.rnd() >= RELIC_CHANCE) return null;
  const M = museum(S), left = Object.keys(RELICS).filter(id => !M.found.includes(id));
  if (!left.length) return null;
  const id = left[g.rnd() * left.length | 0];
  M.found.push(id); add(g, id, 1);
  g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(MSG.museum.objetVoleMusee, { id: RELICS[id].i, id2: RELICS[id].n }));
  return id;
}
export const CURATOR = [
  "Bienvenue au musée de Farmwest… enfin, ce qu'il en reste.",
  "Une nuit, des voleurs ont tout emporté, puis ont enterré leur butin un peu partout dans la région.",
  "Si tu trouves un de nos trésors en creusant, rapporte-le ici. Chaque vitrine attend sa collection."
];
// Comptoir : on donne tout ce qu'on a trouvé.
export function giveRelics(g) {
  const S = g.S, M = museum(S), ids = Object.keys(RELICS).filter(id => has(S, id));
  if (!ids.length) { g.bus.emit('say', { name: 'Le musée', color: '#c9b28a', lines: level(S) < MUSEUM_LEVEL ? CURATOR : ["Pas de nouvel objet pour le musée. Continue de creuser les petits tas !"] }); return 'curator'; }
  const before = museumDone(S);
  for (const id of ids) { add(g, id, -1); M.given.push(id); }
  if (!before && museumDone(S)) { g.bus.emit('toast', fill(MSG.museum.uneCollectionComplete, { MUSEUM_PILES })); g.bus.emit('sfx', 'levelup'); }
  g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(MSG.museum.merciRetrouveVitrine, { id: ids.map(id => RELICS[id].n).join(', ') })); g.bus.emit('museum'); g.bus.emit('inv');
  return 'give';
}
// Vitrines (2 cases de large chacune) → collections 0 à 4.
export const CASE_X = [[1, 2], [4, 5], [7, 8], [13, 14], [16, 17], [19, 20]];   // 03/12 : six vitrines
export function showCase(g, tx) {
  const k = CASE_X.findIndex(([a, b]) => tx >= a && tx <= b); if (k < 0) return null;
  const C = COLLECTIONS[k], M = museum(g.S), n = C.items.filter(([id]) => M.given.includes(id)).length;
  g.bus.emit('say', { name: `${C.i} ${C.n}`, color: '#c9b28a', lines: [`${n} / ${C.items.length} pièces.`, C.items.map(([id, nm]) => M.given.includes(id) ? `✅ ${nm}` : '❔ ???').slice(0, 4).join(' · '), C.items.map(([id, nm]) => M.given.includes(id) ? `✅ ${nm}` : '❔ ???').slice(4).join(' · ')] });
  return 'case';
}
export function museumAct(g, tx, ty) {
  if (g.S.scene !== 'musee_int') return null;
  if (ty === 2) return showCase(g, tx);
  if (ty === 5 && tx >= 9 && tx <= 12) { const shut = counterClosed(g.S, 'museum', g.npcs); if (shut) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', shut); return 'closed'; } return giveRelics(g); }   // 27/11 : Ivan, 9 h – 18 h
  return null;
}
// Compteur affiché dans le menu des quêtes.
export const museumCount = S => `🏛️ Musée : ${museum(S).given.length} / ${Object.keys(RELICS).length} objets rapportés`;
