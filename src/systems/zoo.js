// 25/11 (demande de l'utilisateur) — niveau 12 : le zoo, au sud du musée. Fermé avant le niveau 12 ; une lettre du Maire
// annonce l'ouverture. Sept enclos ; chaque animal mange une fois par jour ce qu'il aime (on touche sa clôture) :
// un peu d'XP, et son affection monte (💡 récompenses plus tard). Logique pure.
import { level, gainPxp, XP } from './level.js';
import { add, has } from './inventory.js';
import { ENCLOS } from '../data/zoo.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)
export { ENCLOS };
export const ZOO_LEVEL = 12;
export const ZOO_MAIL = [
  "« Bonjour ! Ici le Maire.",
  "Grande nouvelle : le zoo de Farmwest ouvre ses portes, juste au sud du musée !",
  "Les soigneurs manquent de bras : passe nourrir les animaux, ils t'attendent. — Le Maire »"
];
const dayNum = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
export const zoo = S => (S.zoo ||= { fed: {}, love: {} });
export const enclosAt = (x, y) => ENCLOS.find(E => x >= E.x && x < E.x + E.w && y >= E.y && y < E.y + E.h) || null;
export const zooOpen = S => level(S) >= ZOO_LEVEL;
export function feedAnimal(g, tx, ty) {
  const S = g.S; if (S.scene !== 'zoo') return null;
  const E = enclosAt(tx, ty); if (!E) return null;
  const Z = zoo(S), d = dayNum(S);
  if (Z.fed[E.id] === d) { g.bus.emit('toast', fill(MSG.zoo.dejaMangeAujourd, { E: E.i, E2: E.n })); return 'fed'; }
  const food = E.eats.find(id => has(S, id));
  if (!food) { g.bus.emit('toast', fill(MSG.zoo.aimerait, { E: E.i, E2: E.n, food: E.food })); return 'hungry'; }
  add(g, food, -1); Z.fed[E.id] = d; Z.love[E.id] = (Z.love[E.id] || 0) + 1;
  gainPxp(g, XP.small, 'zoo'); g.bus.emit('sfx', 'levelup'); g.bus.emit('inv');
  g.bus.emit('toast', fill(MSG.zoo.regale, { E: E.i, E2: E.n, id: Z.love[E.id] }));
  return 'feed';
}
