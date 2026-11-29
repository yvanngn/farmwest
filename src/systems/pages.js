// 29/11 : les 100 pages égarées du livre de la cabane (quête). Logique pure : g.rnd(), g.bus.emit.
import { PAGES_TOTAL, PAGES_CHANCE, PAGES_LINES } from '../data/pages.js';

const P = S => (S.pages ||= { on: false, found: [] });
export const pagesOn = S => !!(S.pages && S.pages.on);
export const pagesFound = S => (S.pages && S.pages.found) || [];
export const pagesCount = S => pagesFound(S).length;
export const pagesDone = S => pagesCount(S) >= PAGES_TOTAL;
// Premier contact avec le livre : la quête démarre (une seule fois).
export function startPages(g) {
  const p = P(g.S); if (p.on) return false;
  p.on = true; g.bus.emit('say', { name: 'Le vieux livre', color: '#c8a060', lines: PAGES_LINES.intro });
  return true;
}
// En creusant un trou : 2 % de trouver une page qu'on n'a pas encore. Renvoie le numéro (0 à 99) ou -1.
export function rollPage(g) {
  const S = g.S; if (!pagesOn(S) || pagesDone(S) || g.rnd() >= PAGES_CHANCE) return -1;
  const have = new Set(pagesFound(S)), left = []; for (let i = 0; i < PAGES_TOTAL; i++) if (!have.has(i)) left.push(i);
  const n = left[g.rnd() * left.length | 0]; P(S).found.push(n); P(S).found.sort((a, b) => a - b);
  g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', `📄 ${PAGES_LINES.trouve} (${pagesCount(S)}/${PAGES_TOTAL})`);
  if (pagesDone(S)) g.bus.emit('toast', `📖 ${PAGES_LINES.fini}`);
  return n;
}
