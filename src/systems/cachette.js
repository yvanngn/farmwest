// 25/11 (demande de l'utilisateur) : la première pièce cachée, chez Manu (maison du ranch). Quand on atteint le maximum
// d'amitié avec lui (10 cœurs aujourd'hui ; la limite pourra monter : MANU_CACHE_HEARTS), il dit qu'on peut prendre un
// livre de sa bibliothèque : ça ouvre sa cachette. Avant, impossible d'y entrer. Dedans : un coffre en or, rempli
// d'ingrédients rares ; on peut le vider, l'emporter (objet « Coffre en or »), le vendre cher ou le poser chez soi.
// Logique pure.
import { hearts } from './social.js';
import { CHEF } from '../data/npcs.js';
import { CACHE_CHEST_AT, agC } from '../world/scenes.js';

export const MANU_CACHE_HEARTS = 10;
export const CACHE_SCENE = 'manu_cache', CACHE_CHEST = { ...CACHE_CHEST_AT };   // 12/12 : plan doublé
export const CACHE_SPAWN = agC('manu_cache', { x: 3.5, y: 4.6 });                    // en entrant dans la cachette
export const GOLD_LOOT = { emerald: 2, ruby: 2, truffe_blanche_l: 1, gold_ore: 5, vanille: 5, griffe_marmotte: 2 };   // 💡 ingrédients rares
const C = S => (S.cachette ||= { told: false, open: false, taken: false });
export const manuFriend = S => !!(S.social && S.social.chef) && hearts(S.social.chef) >= MANU_CACHE_HEARTS;
export const cacheOpen = S => !!(S.cachette && S.cachette.open);

// Parler à Manu : au maximum d'amitié, la 1re fois, il parle du livre (une fois).
export function manuCacheTalk(g, n) {
  const S = g.S; if (!manuFriend(S) || C(S).told) return false;
  C(S).told = true;
  g.bus.emit('say', { name: n.name, title: n.title, color: n.color, voice: n.voice, lines: CHEF.cachette.livre });
  return true;
}
// Toucher la bibliothèque de Manu.
export function bookshelf(g, enter) {
  const S = g.S, c = C(S);
  if (!manuFriend(S)) { g.bus.emit('toast', CHEF.cachette.avant); return 'shelf'; }
  if (!c.told) { g.bus.emit('toast', CHEF.cachette.parler); return 'shelf'; }
  if (!c.open) { c.open = true; c.chest = { ...CACHE_CHEST, items: { ...GOLD_LOOT }, color: 'or', title: 'Coffre en or', gold: true }; g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', CHEF.cachette.ouverte); }
  enter(g, CACHE_SCENE, CACHE_SPAWN);
  return 'cache';
}
// Entrer dans la cachette sans avoir ouvert la bibliothèque : refusé (sécurité si une porte y menait).
export const goldChestAt = (S, x, y) => S.scene === CACHE_SCENE && S.cachette && !S.cachette.taken && S.cachette.chest && x === CACHE_CHEST.x && y === CACHE_CHEST.y ? S.cachette.chest : null;
