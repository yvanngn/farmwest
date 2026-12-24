import { livre } from './histoire.js';   // 24/12
// 19/12 : l'histoire de Manu, le Maire (data/manu.js). État : S.manu = { fait, vu, ed, michou }.
import { MANU_ETAPES, MANU_TXT, ENCLOS_MANU as E } from '../data/manu.js';
const st = S => (S.manu ||= { fait: {}, vu: {} });
const prend = (S, d) => { for (const [k, n] of Object.entries(d)) { S.inv[k] -= n; if (S.inv[k] <= 0) delete S.inv[k]; } };
const pret = (S, M, e) => e.id === 'ranch' ? !!M.enclos : e.id === 'offres' ? !!(M.ed && M.michou) : e.argent ? (S.money || 0) >= e.argent : !e.demande || Object.entries(e.demande).every(([k, n]) => (S.inv[k] || 0) >= n);
export function manuTalk(g, say, coeurs) {
  const S = g.S, M = st(S), e = MANU_ETAPES.find(x => coeurs >= x.h && !M.fait[x.id]); if (!e) return false;
  const attend = !!(e.demande || e.argent || e.fin);
  if (!M.vu[e.id] && e.id === 'offres') S.inv.lettre_manu = (S.inv.lettre_manu || 0) + 2;   // les deux lettres, dans le sac
  if (!M.vu[e.id]) { M.vu[e.id] = 1; say(e.lignes, { title: '💞 ' + e.titre }); if (e.id === 'offres') g.bus.emit('toast', MANU_TXT.lettres); if (attend) return true; M.fait[e.id] = 1; return true; }
  if (!pret(S, M, e)) { if (e.argent) { say([MANU_TXT.pasAssez.replace('{n}', e.argent)], { title: '💞 ' + e.titre }); return true; } return false; }
  if (e.demande) prend(S, e.demande); if (e.argent) S.money -= e.argent;
  M.fait[e.id] = 1; if (e.id === 'dettes') (S.franck ||= { fait: {}, vu: {} }).dettesEffacees = 1;
  say(e.fin, { title: '💞 ' + e.titre }); g.bus.emit('sfx', 'levelup'); return true;
}
// 5 cœurs : porter l'offre à Ed et à Michou (ils refusent)
export function offreTalk(g, say, id) {
  const M = g.S.manu; if (!M || !M.vu.offres || M.fait.offres || M[id] || !MANU_TXT[id]) return false;
  if (!(g.S.inv.lettre_manu > 0)) { g.bus.emit('toast', MANU_TXT.plusDeLettre); return false; }
  if (!--g.S.inv.lettre_manu) delete g.S.inv.lettre_manu;
  M[id] = 1; say(MANU_TXT[id], { title: '✉️ ' + MANU_ETAPES[1].titre }); return true;
}
export const dettesFranckEffacees = S => !!(S.franck && S.franck.dettesEffacees);
// Le chantier de l'enclos : sa clôture (le pourtour), tant qu'il n'est pas bâti
export const enclosOuvert = S => !!(S.manu && S.manu.vu.ranch && !S.manu.enclos);
export const enclosBati = S => !!(S.manu && S.manu.enclos);
export const enclosAt = (S, tx, ty) => (S.scene === 'ranch') && enclosOuvert(S) && tx >= E.x0 && tx <= E.x1 && ty >= E.y0 && ty <= E.y1 && (tx === E.x0 || tx === E.x1 || ty === E.y0 || ty === E.y1);
export function hammerEnclos(g) {
  const S = g.S, M = S.manu; if (!enclosOuvert(S)) return false;
  /* 24/12 : le bois et les pierres se déposent en plusieurs fois (320 objets ne tiennent pas dans le sac), comme les grosses demandes des histoires */
  if (!M.materiaux) { const avant = JSON.stringify(M.depot || {}); if (!livre(g, M, { id: 'enclos', demande: E.besoin })) { if (JSON.stringify(M.depot || {}) === avant) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MANU_TXT.manque); } return false; } M.materiaux = 1; }
  M.coups = (M.coups || 0) + 1; g.bus.emit('sfx', 'hit');
  if (M.coups < E.coups) return true;
  M.enclos = 1; g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MANU_TXT.fini); return true;
}
export const clotureManu = (S, x, y) => enclosBati(S) && x >= E.x0 && x <= E.x1 && y >= E.y0 && y <= E.y1 && (x === E.x0 || x === E.x1 || y === E.y0 || (y === E.y1 && Math.abs(x - (E.x0 + E.x1) / 2) > 1));
