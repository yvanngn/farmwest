// 25/12 : l'histoire de Harry (data/harry.js). État : S.harry = { fait, vu, depot, carnet, figurine, lilly }. Logique pure.
import { HARRY_ETAPES, HARRY_TXT, CARNET } from '../data/harry.js';
import { livre } from './histoire.js';
const etat = S => (S.harry ||= { fait: {}, vu: {} });
const donne = (S, id, n = 1) => { S.inv[id] = (S.inv[id] || 0) + n; };
export const etapeHarry = (S, coeurs) => HARRY_ETAPES.find(e => coeurs >= e.h && !etat(S).fait[e.id]) || null;
const finir = (g, e, say) => { const S = g.S; etat(S).fait[e.id] = 1; if (e.cadeau) donne(S, ...e.cadeau); say(e.fin || e.lignes, { title: '💞 ' + e.titre }); g.bus.emit('sfx', 'etape'); g.bus.emit('inv'); };
export function harryStory(g, say, coeurs) {
  const S = g.S, E = etat(S), e = etapeHarry(S, coeurs); if (!e) return false;
  if (!E.vu[e.id]) { E.vu[e.id] = 1;
    if (e.id === 'rabot') { finir(g, e, say); return true; }
    if (e.id === 'coeur') { donne(S, 'figurine_lilly'); g.bus.emit('toast', HARRY_TXT.figurine); g.bus.emit('inv'); }
    say(e.lignes, { title: '💞 ' + e.titre }); return true; }
  if (e.id === 'coeur') { if (E.lilly) { finir(g, e, say); return true; } say([HARRY_TXT.attente]); return true; }
  if (e.demande && livre(g, E, e)) { finir(g, e, say); return true; }
  return false;
}
// Mme Lilly reçoit la figurine
export function lillyFigurine(g, say) {
  const S = g.S, E = S.harry; if (!E || !E.vu || !E.vu.coeur || E.lilly || !(S.inv.figurine_lilly > 0)) return false;
  S.inv.figurine_lilly--; if (S.inv.figurine_lilly <= 0) delete S.inv.figurine_lilly; E.lilly = 1; say(HARRY_TXT.lilly, { title: '🪆' }); g.bus.emit('sfx', 'etape'); g.bus.emit('inv'); return true;
}
export const harryIci = S => { const E = etat(S); return S.scene === CARNET.scene && E.vu.carnet && !E.fait.carnet && !(S.inv.carnet_fordson > 0) ? [CARNET] : []; };
export function harryTick(g) {
  const S = g.S; for (const o of harryIci(S)) if (Math.hypot(o.x + .5 - S.x, o.y + .6 - S.y) < 1.2) { donne(S, 'carnet_fordson'); g.bus.emit('sfx', 'collect'); g.bus.emit('toast', HARRY_TXT.carnet); g.bus.emit('inv'); return true; }
  return false;
}
