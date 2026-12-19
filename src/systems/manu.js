// 19/12 : l'histoire de Manu, le Maire (data/manu.js). État : S.manu = { fait, vu, ed, michou }.
import { MANU_ETAPES, MANU_TXT } from '../data/manu.js';
const st = S => (S.manu ||= { fait: {}, vu: {} });
const prend = (S, d) => { for (const [k, n] of Object.entries(d)) { S.inv[k] -= n; if (S.inv[k] <= 0) delete S.inv[k]; } };
const pret = (S, M, e) => e.id === 'offres' ? !!(M.ed && M.michou) : e.argent ? (S.money || 0) >= e.argent : !e.demande || Object.entries(e.demande).every(([k, n]) => (S.inv[k] || 0) >= n);
export function manuTalk(g, say, coeurs) {
  const S = g.S, M = st(S), e = MANU_ETAPES.find(x => coeurs >= x.h && !M.fait[x.id]); if (!e) return false;
  const attend = !!(e.demande || e.argent || e.fin);
  if (!M.vu[e.id]) { M.vu[e.id] = 1; say(e.lignes, { title: '💞 ' + e.titre }); if (e.id === 'offres') g.bus.emit('toast', MANU_TXT.lettres); if (attend) return true; M.fait[e.id] = 1; return true; }
  if (!pret(S, M, e)) { if (e.argent) { say([MANU_TXT.pasAssez.replace('{n}', e.argent)], { title: '💞 ' + e.titre }); return true; } return false; }
  if (e.demande) prend(S, e.demande); if (e.argent) S.money -= e.argent;
  M.fait[e.id] = 1; if (e.id === 'dettes') (S.franck ||= { fait: {}, vu: {} }).dettesEffacees = 1;
  say(e.fin, { title: '💞 ' + e.titre }); g.bus.emit('sfx', 'levelup'); return true;
}
// 5 cœurs : porter l'offre à Ed et à Michou (ils refusent)
export function offreTalk(g, say, id) {
  const M = g.S.manu; if (!M || !M.vu.offres || M.fait.offres || M[id] || !MANU_TXT[id]) return false;
  M[id] = 1; say(MANU_TXT[id], { title: '✉️ ' + MANU_ETAPES[1].titre }); return true;
}
export const dettesFranckEffacees = S => !!(S.franck && S.franck.dettesEffacees);
