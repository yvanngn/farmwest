import { counterClosed } from './counters.js';
import { isPath, isSolid, key } from '../world/map.js';
// 25/11 (demande de l'utilisateur) — niveau 8 : le musée, à l'est du ranch. On rapporte les objets volés trouvés
// dans les petits tas ; chaque vitrine montre sa collection. Logique pure.
import { LETTRES, GOLDEN_TXT } from '../data/golden.js';   // 22/12
import { COLLECTIONS, RELICS } from '../data/relics.js';
import { level } from './level.js';
import { add, has, museumDone, MUSEUM_PILES } from './inventory.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)
export const MUSEUM_LEVEL = 8, RELIC_CHANCE = .01;   // 1 % par tas (validé le 25/11)
export function museum(S) {
  const M = (S.museum ||= { found: [], given: [] });
  if (!M.trex22 && (M.found.some(id => id.startsWith('rx_')) || M.given.some(id => id.startsWith('rx_')))) {   // 22/12 : le T-rex quitte le musée → ses pièces passent aux fossiles
    const F = ((S.fossiles ||= { trex: [] }).trex ||= []); for (const id of [...M.found, ...M.given]) if (id.startsWith('rx_') && !F.includes(id)) F.push(id);
    M.found = M.found.filter(id => !id.startsWith('rx_')); M.given = M.given.filter(id => !id.startsWith('rx_'));
  }
  M.trex22 = 1; return M;
}
// 06/12 (niveau 8, l'utilisateur) : vitrine complète → sa copie en décor pour la ferme, un succès (succes.js), et au hasard 100 $ ou une pochette surprise.
export const PRIME_VITRINE = 100;
export function recompensesVitrines(g) {
  const S = g.S, M = museum(S), R = (M.recomp ||= []), out = [];
  for (const C of COLLECTIONS) {
    if (R.includes(C.id) || !C.items.every(([id]) => M.given.includes(id))) continue;
    R.push(C.id); add(g, 'deco_' + C.id, 1);
    const argent = g.rnd() < .5; if (argent) S.money += PRIME_VITRINE; else add(g, 'pochette_surprise', 1);
    g.bus.emit('toast', fill(MSG.museum.vitrineRecompense, { n: C.n, i: C.i, cadeau: argent ? MSG.museum.cadeauArgent : MSG.museum.cadeauPochette }));
    out.push({ id: C.id, argent });
  }
  return out;
}
// Un tas peut cacher un objet volé (après le niveau 8, jamais deux fois le même).
export function rollRelic(g) {
  const S = g.S; if (level(S) < MUSEUM_LEVEL || g.rnd() >= RELIC_CHANCE) return null;
  const M = museum(S), left = Object.keys(RELICS).filter(id => !M.found.includes(id));
  if (!left.length) return null;
  const id = left[g.rnd() * left.length | 0];
  M.found.push(id); add(g, id, 1);
  g.bus.emit('sfx', 'levelup');
  const L = LETTRES.find(l => l.id === id);   // 22/12 (l'utilisateur) : les bouteilles du Golden Richard se trouvent aussi dans les petits tas
  if (L) { g.bus.emit('toast', GOLDEN_TXT.bouteille); g.bus.emit('say', { name: L.de, color: '#e8d8a8', lines: [fill(GOLDEN_TXT.lettre, L), ...L.t] }); return id; }
  g.bus.emit('toast', fill(MSG.museum.objetVoleMusee, { id: RELICS[id].i, id2: RELICS[id].n }));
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
  recompensesVitrines(g);
  g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(MSG.museum.merciRetrouveVitrine, { id: ids.map(id => RELICS[id].n).join(', ') })); g.bus.emit('museum'); g.bus.emit('inv');
  return 'give';
}
// Vitrines (2 cases de large chacune) → collections 0 à 4.
export const CASE_X = [[1, 2], [4, 5], [7, 8], [13, 14], [16, 17], [19, 20]];   // 03/12 : six vitrines
const ox = t => t < 1 ? t : Math.floor((t - 1) / 2) + 1;   // 12/12 : musée doublé : case du plan d'origine
export function showCase(g, tx) {
  tx = ox(tx); const k = CASE_X.findIndex(([a, b]) => tx >= a && tx <= b); if (k < 0) return null;
  const C = COLLECTIONS[k], M = museum(g.S), n = C.items.filter(([id]) => M.given.includes(id)).length;
  g.bus.emit('say', { name: `${C.i} ${C.n}`, color: '#c9b28a', lines: [`${n} / ${C.items.length} pièces.`, C.items.map(([id, nm]) => M.given.includes(id) ? `✅ ${nm}` : '❔ ???').slice(0, 4).join(' · '), C.items.map(([id, nm]) => M.given.includes(id) ? `✅ ${nm}` : '❔ ???').slice(4).join(' · ')] });
  return 'case';
}
// 22/12 : le mur des lettres du Golden Richard (relire celles rapportées)
export function murGolden(g) {
  const M = museum(g.S), L = LETTRES.filter(l => M.given.includes(l.id));
  g.bus.emit('say', { name: '⚓ Le Golden Richard', color: '#c9b28a', lines: [GOLDEN_TXT.musee, fill(GOLDEN_TXT.mur, { n: L.length, total: LETTRES.length })], choices: L.length ? [...L.map(l => '📜 ' + l.n), 'Rien.'] : undefined, onChoose: i => L[i] && g.bus.emit('say', { name: L[i].de, color: '#e8d8a8', lines: L[i].t }) });
  return 'mur';
}
export function museumAct(g, tx, ty) {
  if (g.S.scene !== 'musee_int') return null;
  const oy = ty < 2 ? ty : Math.floor((ty - 2) / 2) + 2, ux = ox(tx);
  if (oy === 1) return murGolden(g);   // 22/12 : le mur du Golden Richard
  if (oy === 2) return showCase(g, tx);
  if (oy === 5 && ux >= 9 && ux <= 12) { const shut = counterClosed(g.S, 'museum', g.npcs); if (shut) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', shut); return 'closed'; } return giveRelics(g); }   // 27/11 : Ivan, 9 h – 18 h
  return null;
}
// Compteur affiché dans le menu des quêtes.
export const museumCount = S => `🏛️ Musée : ${museum(S).given.length} / ${Object.keys(RELICS).length} objets rapportés`;

// 06/12 : poser un décor du musée (tenu en main) sur une case libre de la ferme ; les mains vides, le toucher le range dans le sac.
export function poseDeco(g, x, y) {
  const S = g.S, id = S.sel, C = COLLECTIONS.find(c => 'deco_' + c.id === id);
  if (!C || !(S.inv[id] > 0)) return false;
  const k = key(x, y);
  if ((S.scene || 'farm') !== 'farm' || isPath(x, y) || isSolid(S, x, y) || (S.objs && S.objs[k]) || (S.tilled && S.tilled[k]) || (S.plots && S.plots[k])) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.museum.decoPasIci); return false; }
  add(g, id, -1); (S.objs ||= {})[k] = { t: 'deco', id: C.id };
  if (!(S.inv[id] > 0)) S.sel = 'hand';
  g.bus.emit('sfx', 'place'); g.bus.emit('toast', fill(MSG.museum.decoPose, { i: C.i })); g.bus.emit('inv');
  return true;
}
export function reprendDeco(g, x, y) {
  const S = g.S, k = key(x, y), o = S.objs && S.objs[k]; if (!o || o.t !== 'deco') return false;
  const C = COLLECTIONS.find(c => c.id === o.id); delete S.objs[k]; add(g, 'deco_' + o.id, 1);
  g.bus.emit('sfx', 'pickup'); g.bus.emit('toast', fill(MSG.museum.decoRepris, { i: C ? C.i : '🏛️' })); g.bus.emit('inv');
  return true;
}
