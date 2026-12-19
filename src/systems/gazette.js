// 17/12 : les coupures de la gazette (data/gazette.js). S.gazette = { on, found: [numéros], tresors: [numéros déterrés] }. Logique pure.
import { jessieOk } from './igor.js';
import { GAZETTE, COUPURES, GAZETTE_CHANCE, GAZETTE_LINES, GAZETTE_X, AVIS_AU } from '../data/gazette.js';
import { HAND_RECIPES } from '../data/recipes.js';
import { ITEMS } from '../data/items.js';
import { avis, primes } from './primes.js';
import { HORS_LA_LOI } from '../data/horslaloi.js';
import { fill } from '../data/messages.js';
import { hasTool } from './skills.js';

const G = S => (S.gazette ||= { on: false, found: [], tresors: [] });
export const gazetteOn = S => !!(S.gazette && S.gazette.on);
export const coupures = S => (S.gazette && S.gazette.found) || [];
export const gazetteFinie = S => coupures(S).length >= COUPURES;
export function startGazette(g) {
  const p = G(g.S); if (p.on) return false;
  p.on = true; g.bus.emit('say', { name: 'La Gazette de Farmwest', color: '#c8a060', lines: GAZETTE_LINES.intro }); return true;
}
// Une chance de trouver une coupure (tas creusé, chariot démonté). Renvoie son numéro, ou -1.
export function rollCoupure(g, p = GAZETTE_CHANCE) {
  const S = g.S; if (!gazetteOn(S) || gazetteFinie(S) || g.rnd() >= p) return -1;
  const have = new Set(coupures(S)), rang = have.size + 1, pret = n => ((HORS_LA_LOI[GAZETTE_X[n].id] || {}).apres || []).every(id => primes(S)[id] === 'livre') && (GAZETTE_X[n].id !== 'vautour' || jessieOk(S));   // 19/12 : Jessie Jade attend la scène des 8 cœurs d'Igor
  // Les avis de recherche tombent à leur rang, dans l'ordre ; celui des Balton attend en plus que les trois autres soient en prison.
  const A = Object.entries(AVIS_AU).filter(([, n]) => !have.has(n)), du = A.find(([r, n]) => +r <= rang && pret(n)); let n = du && du[1];
  if (n == null) { const reserve = new Set(A.map(([, k]) => k)), left = GAZETTE.map((_, i) => i).filter(i => !have.has(i) && !reserve.has(i)); if (!left.length) return -1; n = left[g.rnd() * left.length | 0]; }
  G(S).found.push(n); lire(g, n); if (gazetteFinie(S)) g.bus.emit('toast', '📰 ' + GAZETTE_LINES.fini);
  return n;
}
function lire(g, n) {
  const S = g.S, X = GAZETTE_X[n] || {}; g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', `📰 ${GAZETTE_LINES.trouve} (${coupures(S).length}/${COUPURES})`);
  g.bus.emit('say', { name: 'La Gazette de Farmwest', color: '#c8a060', lines: [GAZETTE[n]] });
  if (X.k === 'avis' && avis(S, X.id)) g.bus.emit('toast', GAZETTE_LINES.avis);
  if (X.k === 'carte') g.bus.emit('toast', GAZETTE_LINES.carte);
  if (X.k === 'recette' && !(S.recipes || []).includes(X.id)) { S.recipes = [...(S.recipes || []), X.id]; g.bus.emit('toast', fill(GAZETTE_LINES.patron, { n: (ITEMS[HAND_RECIPES[X.id].out] || {}).n || X.id })); }
}
// Les croix à déterrer dans cette zone : [{ n, x, y, money }]
export const croix = S => coupures(S).filter(n => (GAZETTE_X[n] || {}).k === 'carte' && GAZETTE_X[n].scene === S.scene && !(S.gazette.tresors || []).includes(n)).map(n => ({ n, ...GAZETTE_X[n] }));
export function creuseCroix(g, tx, ty) {
  const S = g.S, c = croix(S).find(o => o.x === tx && o.y === ty); if (!c) return null;
  if (!hasTool(S, 'shovel')) { g.bus.emit('toast', GAZETTE_LINES.pelle); return 'noshovel'; }
  (S.gazette.tresors ||= []).push(c.n); S.money += c.money; g.bus.emit('swing', 'shovel'); g.bus.emit('sfx', 'coin'); g.bus.emit('toast', fill(GAZETTE_LINES.tresor, { n: c.money })); return 'tresor';
}
