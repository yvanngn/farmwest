// 24/12 : l'histoire de Jojo (data/jojo.js). État : S.jojo = { fait, vu, depot, medaillon, fleurs, lincoln }. Logique pure.
import { JOJO_ETAPES, JOJO_TXT, MEDAILLON, TOMBE_ROSE, CACHE_LINCOLN } from '../data/jojo.js';
import { livre } from './histoire.js';
import { MOBS } from '../data/wild.js';
import { startBattle } from './battle.js';
let ecoute = false;
const etat = S => (S.jojo ||= { fait: {}, vu: {} });
const donne = (S, [id, n]) => { S.inv[id] = (S.inv[id] || 0) + n; };
export const etapeJojo = (S, coeurs) => JOJO_ETAPES.find(e => coeurs >= e.h && !etat(S).fait[e.id]) || null;
const finir = (g, e, say) => { const S = g.S, E = etat(S); E.fait[e.id] = 1; if (e.cadeau) donne(S, e.cadeau); say(e.fin || e.lignes, { title: '💞 ' + e.titre }); g.bus.emit('sfx', 'levelup'); g.bus.emit('inv'); };
// Parler à Jojo : true s'il a parlé de son histoire
export function roseTalk(g, say, coeurs) {
  const S = g.S, E = etat(S), e = etapeJojo(S, coeurs); if (!e) return false;
  if (!E.vu[e.id]) { E.vu[e.id] = 1;
    if (e.id === 'tir') { say(e.lignes, { title: '💞 ' + e.titre, onEnd: () => lancerTir(g, say, e) }); return true; }
    if (e.id === 'paix') { finir(g, e, say); return true; }
    say(e.lignes, { title: '💞 ' + e.titre }); return true; }
  if (e.id === 'medaillon' && livre(g, E, e)) { finir(g, e, say); return true; }
  if (e.id === 'fleurs') { if (E.fleursOk) { finir(g, { ...e, fin: [JOJO_TXT.tombeDeja] }, say); return true; } if (!E.fleursDonnees && livre(g, E, e)) { E.fleursDonnees = 1; say(e.fin, { title: '💞 ' + e.titre }); return true; } }
  if (e.id === 'tir') { lancerTir(g, say, e); return true; }
  if (e.id === 'lincoln' && E.lincoln) { finir(g, e, say); return true; }
  return false;
}
function lancerTir(g, say, e) {
  g.bus.emit('minijeu', { jeu: 'bouteilles', titre: e.titre, contre: 'Jojo', onFin: gagne => { if (gagne) finir(g, e, say); else say([JOJO_TXT.plusTard]); } });
}
// Le médaillon, la tombe de Rose et la cache de Lincoln, une fois l'étape demandée
export const jojoIci = S => { const E = etat(S), L = [];
  if (S.scene === MEDAILLON.scene && E.vu.medaillon && !E.fait.medaillon && !(S.inv.medaillon_rose > 0)) L.push({ ...MEDAILLON, k: 'medaillon' });
  if (S.scene === TOMBE_ROSE.scene && E.fleursDonnees && !E.fleursOk) L.push({ ...TOMBE_ROSE, k: 'tombe' });
  if (S.scene === CACHE_LINCOLN.scene && E.vu.lincoln && !E.lincoln) L.push({ ...CACHE_LINCOLN, k: 'lincoln' });
  return L; };
export function jojoTick(g) {
  const S = g.S; if (g.battle) return null;
  for (const o of jojoIci(S)) if (Math.hypot(o.x + .5 - S.x, o.y + .6 - S.y) < 1.2) { const E = etat(S);
    if (o.k === 'medaillon') { donne(S, ['medaillon_rose', 1]); g.bus.emit('sfx', 'collect'); g.bus.emit('toast', JOJO_TXT.medaillon); g.bus.emit('inv'); }
    if (o.k === 'tombe') { E.fleursOk = 1; g.bus.emit('sfx', 'collect'); g.bus.emit('toast', JOJO_TXT.tombe); }
    if (o.k === 'lincoln' && (E.essai || 0) !== S.day) { E.essai = S.day; g.bus.emit('toast', JOJO_TXT.lincoln);
      if (!ecoute) { ecoute = true; g.bus.on('battle', w => { const K = g.S.jojo; if (!K || K.combat !== 'en cours') return; if (w === 'win') { K.combat = null; K.lincoln = 1; } else if (w === 'lose' || w === 'fled') { K.combat = null; g.bus.emit('toast', JOJO_TXT.lincolnPerdu); } }); }
      E.combat = 'en cours'; startBattle(g, { type: 'lincoln', hp: MOBS.lincoln.hp, x: o.x, y: o.y }); }
    return o.k; }
  return null;
}
