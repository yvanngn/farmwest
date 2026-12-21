// 22/12 (l'utilisateur) : les fossiles. Sites du jour (même tirage pour tous), fouille au pinceau (mini-jeu « fouille »).
// Réussie : un petit fossile, ou une pièce du T-rex du musée (jamais deux fois la même). Ratée : l'os est brisé. Logique pure.
import { SITES_PAR_JOUR, FOSSILE_ZONES, PIECE_TREX, PETITS_FOSSILES, FOUILLE_TXT as T } from '../data/fossiles.js';
import { TREX_COL } from '../data/relics.js';
import { ITEMS } from '../data/items.js';
import { rng } from '../world/map.js';
import { casesLibres } from './fetes.js';
import { add } from './inventory.js';
import { gainPxp, XP } from './level.js';
import { fill } from '../data/messages.js';
const jourN = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
export const TREX = TREX_COL.items.map(([id]) => id);
// Le squelette de T-rex (22/12 : hors du musée) : S.fossiles = { trex: [ids trouvés] } ; complet → décor pour la ferme
export const squelette = S => ((S.fossiles ||= { trex: [] }).trex ||= []);
const etat = S => { const d = jourN(S); if (!S.fouille || S.fouille.jour !== d) S.fouille = { jour: d, faits: [] }; return S.fouille; };
const CACHE = new Map();
export function sitesDuJour(S) {
  const d = jourN(S); if (CACHE.has(d)) return CACHE.get(d);
  const r = rng(d * 3571 + 77), out = [];
  for (let k = 0; k < 30 && out.length < SITES_PAR_JOUR; k++) {
    const sc = FOSSILE_ZONES[(r() * FOSSILE_ZONES.length) | 0]; if (out.some(o => o.sc === sc)) continue;
    const C = casesLibres(sc); if (!C || !C.length) continue; const [x, y] = C[(r() * C.length) | 0]; out.push({ id: d + ':' + sc, sc, x, y });
  }
  CACHE.clear(); CACHE.set(d, out); return out;
}
const ici = S => sitesDuJour(S).filter(o => o.sc === S.scene && !etat(S).faits.includes(o.id));
export const sitePres = (S, tx, ty) => ici(S).find(o => Math.abs(o.x - tx) <= 1 && Math.abs(o.y - ty) <= 1) || null;
export function fossileAct(g, tx, ty) {
  const S = g.S, o = sitePres(S, tx, ty); if (!o) return null;
  g.bus.emit('minijeu', { jeu: 'fouille', titre: T.titre, onFin: ok => finFouille(g, o, ok) }); return 'fouille';
}
export function finFouille(g, o, ok) {
  const S = g.S, E = etat(S); if (E.faits.includes(o.id)) return null; E.faits.push(o.id);
  if (!ok) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', T.rate); return 'rate'; }
  gainPxp(g, XP.small * 4, 'fossile');
  const Q = squelette(S), reste = TREX.filter(id => !Q.includes(id));
  if (reste.length && g.rnd() < PIECE_TREX) { const id = reste[(g.rnd() * reste.length) | 0]; Q.push(id); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(T.piece, { objet: ITEMS[id].n, n: Q.length, total: TREX.length }));
    if (Q.length === TREX.length) { add(g, 'deco_trex', 1); g.bus.emit('toast', T.complet); } return id; }
  const [id] = PETITS_FOSSILES[(g.rnd() * PETITS_FOSSILES.length) | 0]; add(g, id, 1); g.bus.emit('sfx', 'getOre'); g.bus.emit('toast', fill(T.trouve, { objet: ITEMS[id].n })); return id;
}
export const decorsFossiles = S => ici(S).map(o => ({ x: o.x + .5, y: o.y + .6, e: '🦴', petit: true, sol: true }));
