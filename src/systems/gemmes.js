// 22/12 (l'utilisateur) : des minerais rares (rubis, émeraude) dans la carrière et les dédales en dessous, à un taux très faible.
// Une chance par caillou cassé (💡 0,5 %), même tirage pour le rubis ou l'émeraude. Logique pure.
import { add } from './inventory.js';
import { ITEMS } from '../data/items.js';
import { fill } from '../data/messages.js';
import { GEMME_ZONES, GEMME_CHANCE, GEMMES, GEMME_TXT, FER_CHANCE, GEMME_APRES } from '../data/gemmes.js';
export { GEMME_CHANCE };
export function gemmeRare(g) {
  if (!GEMME_ZONES.includes(g.S.scene)) return null;
  const jour = ((g.S.year || 1) - 1) * 120 + (g.S.season || 0) * 30 + (g.S.day || 1);   // 25/12 (l'utilisateur) : pas de pierres précieuses la première semaine (trop de nouveautés au début)
  if (jour <= GEMME_APRES) { const r0 = g.rnd(); if (r0 < FER_CHANCE) { add(g, 'iron_ore', 1); g.bus.emit('toast', GEMME_TXT.fer); return 'iron_ore'; } return null; }
  const r = g.rnd(); if (r >= GEMME_CHANCE) { if (r < GEMME_CHANCE + FER_CHANCE) { add(g, 'iron_ore', 1); g.bus.emit('toast', GEMME_TXT.fer); return 'iron_ore'; } return null; }
  const id = GEMMES[(g.rnd() * GEMMES.length) | 0]; add(g, id, 1); g.bus.emit('sfx', 'etape'); g.bus.emit('toast', fill(GEMME_TXT.trouve, { objet: ITEMS[id].n.toLowerCase() })); return id;
}
