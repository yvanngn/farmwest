import { genre } from '../core/genre.js';
import { drinkPotion, buffTick } from './alchemy.js';
import { toClinic } from './clinic.js';
import { ITEMS } from '../data/items.js';
import { SPAWN } from '../world/map.js';
import { add, has } from './inventory.js';
import { energyFactor } from './level.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export function useEnergy(g, n) {
  n *= energyFactor(g.S);
  if (g.S.zen && !(g.S.game && g.S.game.mode === 'multi')) n = 0;   // 25/12 : mode sans pression (solo) : les efforts ne fatiguent pas   // 25/11 : moins d'énergie par effort quand le niveau monte
  if (g.S.energy < n) {
    if (g.S.energy <= 0) { toClinic(g); return false; }
    g.bus.emit('toast', MSG.player.tropFatigueDormir); g.bus.emit('sfx', 'denied'); return false;
  }
  g.S.energy -= n;
  if (g.S.energy <= 0) toClinic(g);   // vidé : on s'effondre
  return true;
}

export function damage(g, n) {
  const S = g.S;
  S.hp -= n;
  g.bus.emit('sfx', 'hurt');
  g.bus.emit('pop', { t: '-' + n, x: S.x, y: S.y - 1, c: '#f44' });
  if (S.hp <= 0) knockout(g);
}

export function knockout(g) {
  const S = g.S;
  S.hp = Math.round(S.maxHp / 2);
  S.money = Math.round(S.money * 0.9);
  S.x = SPAWN.x; S.y = SPAWN.y; S.scene = 'farm';
  g.enemies.length = 0; if (g.shots) g.shots.length = 0;
  if (g.player) g.player.iframe = 0;   // pas de clignotement après le K.O.
  g.bus.emit('toast', MSG.player.rameneMaisonArgent);
}

// Manger / boire un objet consommable.
// 19/11 : manger prend un petit moment (animation) : impossible d'enchaîner les bouchées.
export const EAT_MS = 900;
export const eating = g => g.eating && g.now() - g.eating.t0 < EAT_MS ? g.eating : null;
export function consume(g, id) {
  const e = ITEMS[id] && ITEMS[id].eat;
  if (!e || !has(g.S, id) || eating(g)) return false;
  g.eating = { id, t0: g.now() };
  add(g, id, -1);
  g.S.energy = Math.min(g.S.maxE, g.S.energy + (e.e || 0));
  g.S.hp = Math.min(g.S.maxHp, g.S.hp + (e.h || 0));
  if (ITEMS[id].potion) drinkPotion(g, id);   // niveau 9
  { const f = ITEMS[id].force; if (f) { g.S.force = { atk: f.atk, left: f.ms }; g.bus.emit('toast', genre(`💪 Tu te sens fort(e) : +${f.atk} dégâts pendant 5 minutes.`, g.S)); } }   // 27/11 (lot 9)
  const b = ITEMS[id].boost; if (b) { g.S.boost = { speed: b.speed, left: b.ms }; g.bus.emit('toast', MSG.player.coupFouetVas); }   // 25/11 : le coca
  return true;
}
// 25/11 (demande de l'utilisateur) : en mode outil automatique, la barre du bas montre les objets choisis par le joueur
// (nourriture, graines, objets à poser…), pour s'en servir vite. 8 au plus.
export const QUICK_MAX = 8;
export function toggleQuick(g, id) {
  const S = g.S, q = (S.quick ||= []), i = q.indexOf(id);
  if (i >= 0) q.splice(i, 1);
  else { if (q.length >= QUICK_MAX) { g.bus.emit('toast', fill(MSG.player.barreRapideEst, { QUICK_MAX })); return false; } q.push(id); }
  g.bus.emit('inv'); return true;
}
// Toucher un objet de la barre rapide : on le mange s'il se mange, sinon on le prend en main (ou on le repose).
export function useQuick(g, id) {
  const S = g.S; if (!(S.inv[id] > 0)) return 'none';
  const it = ITEMS[id];
  if (it && it.eat && !it.seed) return consume(g, id) ? 'eat' : 'none';
  S.sel = S.sel === id ? 'hand' : id; g.bus.emit('inv'); return 'hold';
}
// 25/11 : le coup de vitesse du coca s'use en temps réel de jeu (pas pendant les pauses : appelé par la boucle de jeu).
export function boostTick(g, dtMs) { buffTick(g, dtMs); { const F = g.S.force; if (F) { F.left -= dtMs; if (F.left <= 0) { g.S.force = null; g.bus.emit('toast', MSG.player.effetPotionForce); } } } const B = g.S.boost; if (!B) return; B.left -= dtMs; if (B.left <= 0) { g.S.boost = null; g.bus.emit('toast', MSG.player.effetCocaEst); } }
