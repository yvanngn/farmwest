// 17/12 : hors-la-loi (data/horslaloi.js). S.primes = { id: 'avis' | 'pris' | 'livre' } ; S.prison = [ids], du plus ancien au plus récent. Logique pure.
import { HORS_LA_LOI, CELLULES, PRIMES_TXT } from '../data/horslaloi.js';
import { fill } from '../data/messages.js';
export const primes = S => S.primes || {};
export const prison = S => S.prison || [];
export const nbPrises = S => Object.keys(primes(S)).filter(id => primes(S)[id] === 'livre').reduce((n, id) => n + (HORS_LA_LOI[id].bande || [0]).length, 0);   // les Balton comptent pour quatre (pénitencier : vers 10)
export const recherche = (S, id) => primes(S)[id] === 'avis';
export const aLivrer = S => Object.keys(primes(S)).find(id => primes(S)[id] === 'pris') || null;
export function avis(S, id) { if (!HORS_LA_LOI[id] || primes(S)[id]) return false; (S.primes ||= {})[id] = 'avis'; return true; }
// Battu dans son repaire : il se rend (jamais de mort).
export function capture(g, type) {
  const id = String(type).replace(/^hl_/, ''), H = HORS_LA_LOI[id], S = g.S; if (!H || !recherche(S, id)) return false;
  S.primes[id] = 'pris'; g.rendu = id; return true;
}
// Après l'écran de combat : il parle, puis on sait quoi faire.
export function apresCombat(g) {
  const id = g.rendu; if (!id) return; g.rendu = null; const H = HORS_LA_LOI[id];
  g.bus.emit('say', { name: H.n, color: '#e0a060', lines: H.rend, onEnd: () => g.bus.emit('toast', fill(PRIMES_TXT.pris, { n: H.n })) });
}
export function primeTalk(g, n) {
  const S = g.S, id = aLivrer(S); if (!id) return false; const H = HORS_LA_LOI[id];
  S.primes[id] = 'livre'; S.money += H.prime; const P = (S.prison ||= []); P.push(id);
  const lines = PRIMES_TXT.jojo.map(l => fill(l, { n: H.n, prime: H.prime })); if (P.length > CELLULES) lines.push(fill(PRIMES_TXT.transfert, { n: HORS_LA_LOI[P.shift()].n }));
  g.bus.emit('sfx', 'coin'); g.bus.emit('say', { name: n.name, title: n.title, color: n.color, voice: n.voice, lines, onEnd: () => g.bus.emit('sfx', 'levelup') });
  return true;
}
// Les quatre cellules de la prison (une moitié de chaque bloc) : où se tient chaque prisonnier.
export const PLACES = [{ x: 2.5, y: 4.6 }, { x: 5.5, y: 4.6 }, { x: 14.5, y: 4.6 }, { x: 26.5, y: 4.6 }];
export const prisonniers = S => S.scene === 'shop_prison' ? prison(S).slice(-CELLULES).map((id, i) => ({ id, ...PLACES[i] })) : [];
export function prisonAct(g, tx, ty) {
  const S = g.S; if (S.scene !== 'shop_prison' || ty < 2 || ty > 5 || (tx > 6 && tx < 11) || tx < 1 || tx > 16) return null;
  const p = prisonniers(S).find(o => Math.abs(o.x - (tx + .5)) <= 1.5); if (!p) { g.bus.emit('toast', PRIMES_TXT.vide); return 'cellule'; }
  const H = HORS_LA_LOI[p.id]; g.bus.emit('say', { name: H.n, color: '#e0a060', lines: H.cellule }); return 'prisonnier';
}
