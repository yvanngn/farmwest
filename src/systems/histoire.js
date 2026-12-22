import { ITEMS } from '../data/items.js';
import { MSG, fill } from '../data/messages.js';
// 19/12 : petites aides communes aux histoires des habitants (Igor, Ed ; même principe que Remy). Logique pure.
export const jourNo = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
export const aTout = (S, d) => !d || Object.entries(d).every(([k, n]) => (S.inv[k] || 0) >= n);
export const prend = (S, d) => { for (const [k, n] of Object.entries(d)) { S.inv[k] -= n; if (S.inv[k] <= 0) delete S.inv[k]; } };
// 22/12 (l'utilisateur) : les grosses demandes se livrent en plusieurs fois : ce qu'on a sur soi est déposé, le reste attend
// (la clinique de Hailey, 150 bois + 80 pierres + 15 fer, ne tenait pas dans le sac du début). true quand tout est livré.
export function livre(g, E, e) {
  const S = g.S, d = e.demande; if (!d) return true; const D = ((E.depot ||= {})[e.id] ||= {}), mis = [];
  for (const [k, n] of Object.entries(d)) { const x = Math.min((S.inv[k] || 0), n - (D[k] || 0)); if (x > 0) { D[k] = (D[k] || 0) + x; S.inv[k] -= x; if (S.inv[k] <= 0) delete S.inv[k]; mis.push(x + ' ' + ((ITEMS[k] && ITEMS[k].n) || k)); } }
  const reste = Object.entries(d).filter(([k, n]) => (D[k] || 0) < n).map(([k, n]) => (n - (D[k] || 0)) + ' ' + ((ITEMS[k] && ITEMS[k].n) || k));
  if (mis.length) { g.bus.emit('inv'); if (reste.length) g.bus.emit('toast', fill(MSG.histoire.depot, { mis: mis.join(', '), reste: reste.join(', ') })); }
  if (reste.length) return false; delete E.depot[e.id]; return true;
}
export const donne = (S, id, n = 1) => { S.inv[id] = (S.inv[id] || 0) + n; };
export const etapeDe = (E, etapes, coeurs) => etapes.find(e => coeurs >= e.h && !E.fait[e.id]) || null;
export const apprend = (S, ids = []) => { const R = (S.recipes ||= []); for (const id of ids) if (!R.includes(id)) R.push(id); };
export const pres = (S, o, r = 1.2) => Math.hypot(o.x + .5 - S.x, o.y + .6 - S.y) < r;
