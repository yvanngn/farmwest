// 25/11 (niveau 7, demande de l'utilisateur) : la forge d'Igor. Un courrier invite à aller le voir ; il explique qu'il faut
// d'abord bâtir un GROS FOUR dans sa forge (comme une réparation, au marteau) ; ensuite on y fabrique de l'équipement :
// on choisit la recette (il faut en avoir le patron, vendu chez Igor) et avoir les composants. Logique pure.
import { has, add } from './inventory.js';
import { ITEMS } from '../data/items.js';
import { IGOR_FORGE_RECETTES } from '../data/igor.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const FORGE_LEVEL = 7;
export const FOUR_COST = { stone: 60, wood: 30 };   // 💡 le gros four
export const FOUR_POS = { x: 8, y: 2 };   // 19/12 : nouvelle forge (petite pièce du fond)             // dans la forge (scène shop_forge)
// Équipements de la forge : composants (le patron s'achète chez Igor).
export const FORGE_RECIPES = {
  pantalon_force: { in: { stone: 50, tissu: 10 } },   // pantalon +3 dégâts ; le tissu tombe rarement sur les monstres
  ...IGOR_FORGE_RECETTES   // 19/12 : lingots et épée, appris auprès d'Igor (data/igor.js)
};
export const forgeQ = S => (S.forge ||= { asked: false, four: false, made: [] });
export const IGOR_FORGE = [
  "Ah, te voilà ! Tu as eu ma lettre. J'aimerais t'apprendre à forger ton propre équipement.",
  "Mais mon vieux four est trop petit. Il faut en bâtir un gros, là, au fond de la forge : 60 pierres et 30 bois, et un bon coup de marteau.",
  "Ensuite, il te faudra des patrons. Je commence par celui d'un pantalon renforcé : 50 pierres et 10 tissus. Le tissu, on le trouve parfois sur les monstres."
];
export const IGOR_FOUR = ["Le voilà, ton gros four ! Choisis un patron, apporte les composants, et à toi de forger."];

// Parler à Igor : la quête prend la main la première fois après le courrier (true), sinon false.
export function igorForgeTalk(g, n) {
  const S = g.S, q = forgeQ(S);
  if (!(S.mail && S.mail.forgeRead) || q.asked) return false;
  q.asked = true;
  g.bus.emit('say', { name: n.name, title: n.title, color: n.color, voice: n.voice, lines: IGOR_FORGE });
  return true;
}
// Toucher le gros four : bâtir (marteau + matériaux), puis forger.
export function useFour(g) {
  const S = g.S, q = forgeQ(S);
  if (!q.asked) { g.bus.emit('toast', MSG.forge.tasVieillesBriques); return 'ruine'; }
  if (!q.four) {
    if (S.sel !== 'hammer') { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', fill(MSG.forge.prendsMarteauPour, { stone: FOUR_COST.stone, wood: FOUR_COST.wood })); return 'need'; }
    if (Object.entries(FOUR_COST).some(([k, n]) => !has(S, k, n))) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', fill(MSG.forge.pourGrosFour, { stone: FOUR_COST.stone, wood: FOUR_COST.wood, stone2: S.inv.stone || 0, wood2: S.inv.wood || 0 })); return 'missing'; }
    for (const [k, n] of Object.entries(FOUR_COST)) add(g, k, -n);
    q.four = true; g.bus.emit('swing', 'hammer'); g.bus.emit('sfx', 'craft'); g.bus.emit('toast', MSG.forge.grosFourEst);
    g.bus.emit('say', { name: 'Igor', color: '#e0884a', lines: IGOR_FOUR });
    return 'built';
  }
  const known = Object.keys(FORGE_RECIPES).filter(id => (S.recipes || []).includes(id));
  if (!known.length) { g.bus.emit('toast', MSG.forge.fautPatronEquipement); return 'nopattern'; }
  const label = id => `${ITEMS[id].i} ${ITEMS[id].n} (${Object.entries(FORGE_RECIPES[id].in).map(([k, n]) => `${n} ${ITEMS[k] ? ITEMS[k].n.toLowerCase() : k}`).join(', ')})`;
  g.bus.emit('say', { name: 'Le gros four', color: '#e0884a', lines: ['Que veux-tu forger ?'], choices: [...known.map(label), 'Rien.'], onChoose: i => known[i] && forge(g, known[i]) });
  return 'menu';
}
export function forge(g, id) {
  const S = g.S, r = FORGE_RECIPES[id];
  if (!r || !(S.recipes || []).includes(id) || !forgeQ(S).four) return false;
  const miss = Object.entries(r.in).filter(([k, n]) => !has(S, k, n));
  if (miss.length) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', fill(MSG.forge.manque, { miss: miss.map(([k, n]) => `${n - (S.inv[k] || 0)} ${ITEMS[k] ? ITEMS[k].n.toLowerCase() : k}`).join(', ') })); return false; }
  for (const [k, n] of Object.entries(r.in)) add(g, k, -n);
  add(g, id, 1); forgeQ(S).made.push(id);
  g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(MSG.forge.forgeMenuEquipement, { id: ITEMS[id].n })); g.bus.emit('inv');
  return true;
}
// Bonus de dégâts de l'équipement porté (pantalon +3…).
export const equipAtk = S => Object.values(S.equip || {}).reduce((a, id) => a + ((id && ITEMS[id] && ITEMS[id].atk) || 0), 0);
