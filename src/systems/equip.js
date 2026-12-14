// 19/11 (demande de l'utilisateur) : équipement (menu → 🎽 Équipement). Emplacements : tête, corps, pieds, accessoire.
// Un objet équipable a `equip: '<emplacement>'` dans data/items.js ; il quitte le sac quand on l'équipe, il y revient
// quand on le retire. Bottes de vent : marche 4 fois plus vite (offertes à Yvan, objet à gagner plus tard). Logique pure.
import { ITEMS } from '../data/items.js';
import { add, has } from './inventory.js';
import { levelOf } from './level.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)
export const SPEED_LEVEL = 11, SPEED_BONUS = 1.05;   // 25/11 (l'utilisateur) : +5 % de vitesse au niveau 11
// 14/12 (demande de l'utilisateur) : arme, casque, armure, brassières, jambières (pour la Caverne sombre et les mines), + pieds et accessoire
export const SLOTS = { arme: '⚔️ Arme', tete: '🪖 Casque', corps: '🛡️ Armure', bras: '🧤 Brassières', jambes: '🦵 Jambières', pieds: '👢 Pieds', accessoire: '💍 Accessoire' };   // 25/11 : jambes (pantalon de la forge)
const E = S => { const e = (S.equip ||= {}); for (const k of Object.keys(SLOTS)) if (!(k in e)) e[k] = null; return e; };
// Défense : somme des « def » des objets portés ; chaque point retire 1 dégât à chaque coup reçu (au moins 1 dégât).
export const equipDef = S => Object.values(S.equip || {}).reduce((d, id) => d + ((id && ITEMS[id] && ITEMS[id].def) || 0), 0);
export const equipped = (S, slot) => (S.equip || {})[slot] || null;
export const equippable = S => Object.keys(S.inv || {}).filter(id => ITEMS[id] && ITEMS[id].equip && S.inv[id] > 0);
export function equip(g, id) {
  const S = g.S, it = ITEMS[id]; if (!it || !it.equip || !has(S, id)) return false;
  const slot = it.equip, old = E(S)[slot]; add(g, id, -1); if (old) add(g, old, 1);
  E(S)[slot] = id; g.bus.emit('sfx', 'ui'); g.bus.emit('toast', fill(MSG.equip.equipe, { it: it.i, it2: it.n, f: it.f ? 'es' : '' })); g.bus.emit('inv'); return true;
}
export function unequip(g, slot) {
  const S = g.S, id = E(S)[slot]; if (!id) return false;
  E(S)[slot] = null; add(g, id, 1); g.bus.emit('sfx', 'ui'); g.bus.emit('inv'); return true;
}
// Vitesse de marche : produit des bonus des objets portés.
export const speedMult = S => Object.values(S.equip || {}).reduce((m, id) => m * ((id && ITEMS[id] && ITEMS[id].speed) || 1), 1) * (S.boost && S.boost.left > 0 ? 1 + S.boost.speed : 1) * (levelOf(S.pxp || 0) >= SPEED_LEVEL ? SPEED_BONUS : 1);   // 25/11 : + le coca ; + niveau 11
// 26/11 (l'utilisateur) : plus de bottes de vent pour Yvan (téléportation et course suffisent) : on reprend celles offertes, une fois.
export function yvanGift(g) {
  const S = g.S, f = S.flags || {}; if (!f.yvanBoots || f.yvanBootsOff) return false;
  f.yvanBootsOff = true; for (const k in E(S)) if (E(S)[k] === 'bottes_vent') E(S)[k] = null;
  if (S.inv.bottes_vent) delete S.inv.bottes_vent; g.bus.emit('inv'); return true;
}
