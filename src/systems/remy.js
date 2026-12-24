import { RIV_TXT } from '../data/riviere.js';   // 24/12
// 18/12 : l'histoire de Remy (data/remy.js). État dans S.remy = { fait: { id: 1 }, vu: { id: 1 }, raiponce: jour, dodo: jour }.
import { REMY_ETAPES, REMY_TXT, RAIPONCE, DODO } from '../data/remy.js';
const etat = S => (S.remy ||= { fait: {}, vu: {} });
const jour = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
import { livre } from './histoire.js';   // 22/12 : livraisons en plusieurs fois
const prend = (S, d) => { for (const [k, n] of Object.entries(d)) S.inv[k] -= n; for (const k of Object.keys(d)) if (S.inv[k] <= 0) delete S.inv[k]; };
const donne = (S, [id, n]) => { S.inv[id] = (S.inv[id] || 0) + n; };
export const etapeRemy = (S, coeurs) => REMY_ETAPES.find(e => coeurs >= e.h && !etat(S).fait[e.id]) || null;
// Parler à Remy : true s'il a dit quelque chose de son histoire (sinon, la discussion habituelle)
export function remyTalk(g, say, coeurs) {
  const S = g.S, E = etat(S), e = etapeRemy(S, coeurs);
  if (!e) { if (E.fait.dodo && (S.inv.viande_dodo || 0) > 0) { prend(S, { viande_dodo: 1 }); donne(S, ['plat_dodo', 1]); say([REMY_TXT.refaire]); return true; } return false; }
  const ok = !e.demande || (E.vu[e.id] && livre(g, E, e));   // 22/12 : en plusieurs fois
  if (ok && (E.vu[e.id] || !e.demande)) {
    E.fait[e.id] = 1; if (e.cadeau) donne(S, e.cadeau);
    say(e.demande ? e.fin : e.lignes, { title: '💞 ' + e.titre }); g.bus.emit('sfx', 'levelup'); return true;
  }
  if (!E.vu[e.id]) { E.vu[e.id] = 1; if (e.demande && e.demande.tissu && !(S.recipes || []).includes('tissu_fibre')) { S.recipes = [...(S.recipes || []), 'tissu_fibre']; g.bus.emit('toast', RIV_TXT.tresse); }   /* 24/12 (l'utilisateur) : la recette du tissu dès que Remy en demande */
    say(e.lignes, { title: '💞 ' + e.titre }); return true; }
  return false;
}
// La raiponce et le dodo, dans la montagne, une fois l'étape demandée
export const remyIci = S => { const E = etat(S), L = [];
  if (S.scene === RAIPONCE.scene && E.vu.raiponce && !E.fait.raiponce && !(S.inv.raiponce > 0) && E.raiponce !== jour(S)) L.push({ ...RAIPONCE, k: 'raiponce' });
  if (S.scene === DODO.scene && E.vu.dodo && !(S.inv.viande_dodo > 0) && !(E.dodo && jour(S) - E.dodo < DODO.tousLes)) L.push({ ...DODO, k: 'dodo' });
  return L; };
export function remyTick(g) {
  const S = g.S; for (const o of remyIci(S)) if (Math.hypot(o.x + .5 - S.x, o.y + .6 - S.y) < 1.2) {
    const E = etat(S); E[o.k] = jour(S); donne(S, [o.k === 'dodo' ? 'viande_dodo' : 'raiponce', 1]); g.bus.emit('sfx', 'collect'); g.bus.emit('toast', REMY_TXT[o.k]); return o.k; }
  return null;
}
