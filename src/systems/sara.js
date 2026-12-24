// 25/12 : l'histoire de Sara (data/sara.js). État : S.sara = { fait, vu, depot, fleurs, tombe, cage, semaine }. Logique pure.
import { SARA_ETAPES, SARA_TXT, TOMBE_AMY, LAPIN, COBAYES_SEMAINE, RECOMPENSES } from '../data/sara.js';
import { livre } from './histoire.js';
import { fill } from '../data/messages.js';
const etat = S => (S.sara ||= { fait: {}, vu: {} });
const donne = (S, id, n = 1) => { if (id === 'money') S.money = (S.money || 0) + n; else S.inv[id] = (S.inv[id] || 0) + n; };
const jour = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
export const etapeSara = (S, coeurs) => SARA_ETAPES.find(e => coeurs >= e.h && !etat(S).fait[e.id]) || null;
let ecoute = false;
const ecouter = g => { if (ecoute) return; ecoute = true;
  g.bus.on('battle', w => { const S = g.S, E = S.sara; if (w !== 'win' || !E || !E.cage || (g.battle && g.battle.duel)) return; donne(S, 'cobaye'); g.bus.emit('toast', SARA_TXT.cobaye); g.bus.emit('inv'); }); };
const finir = (g, e, say) => { const S = g.S, E = etat(S); E.fait[e.id] = 1; for (const c of e.cadeau || []) donne(S, ...c);
  say(e.fin || e.lignes, { title: '💞 ' + e.titre }); g.bus.emit('sfx', 'etape'); g.bus.emit('inv'); };
export function saraStory(g, say, coeurs) {
  const S = g.S, E = etat(S); if (E.cage) ecouter(g);
  const e = etapeSara(S, coeurs);
  if (!e) return E.fait.fin ? semaine(g, say) : false;
  if (!E.vu[e.id]) { E.vu[e.id] = 1;
    if (e.id === 'fin') { finir(g, e, say); return true; }
    if (e.cage) { E.cage = 1; ecouter(g); g.bus.emit('toast', SARA_TXT.cage); }
    say(e.lignes, { title: '💞 ' + e.titre }); return true; }
  if (e.id === 'amy') { if (E.tombe) { finir(g, { ...e, fin: [SARA_TXT.merciAmy] }, say); return true; } if (!E.fleurs && livre(g, E, e)) { E.fleurs = 1; say(e.fin, { title: '💞 ' + e.titre }); return true; } return false; }
  if (e.demande && livre(g, E, e)) { finir(g, e, say); return true; }
  return false;
}
// Après l'histoire : chaque semaine, quelques cobayes contre une récompense (un peu de tout, à tour de rôle)
function semaine(g, say) {
  const S = g.S, E = etat(S), sem = Math.floor((jour(S) - 1) / 7);
  if (E.semaine === sem) return false;
  if ((S.inv.cobaye || 0) < COBAYES_SEMAINE) { if (!E.annonce || E.annonce !== sem) { E.annonce = sem; say([fill(SARA_TXT.semaine, { n: COBAYES_SEMAINE })], { title: '🪤' }); return true; } return false; }
  S.inv.cobaye -= COBAYES_SEMAINE; if (S.inv.cobaye <= 0) delete S.inv.cobaye;
  for (const c of RECOMPENSES[(E.n || 0) % RECOMPENSES.length]) donne(S, ...c); E.n = (E.n || 0) + 1; E.semaine = sem;
  say([SARA_TXT.merciSemaine], { title: '🪤' }); g.bus.emit('sfx', 'coin'); g.bus.emit('inv'); return true;
}
export const saraIci = S => { const E = etat(S), L = [];
  if (S.scene === TOMBE_AMY.scene && E.fleurs && !E.tombe) L.push({ ...TOMBE_AMY, k: 'tombe' });
  if (S.scene === LAPIN.scene && E.vu.lapin && !E.fait.lapin && !(S.inv.lapin_sauvage > 0)) L.push({ ...LAPIN, k: 'lapin' });
  return L; };
export function saraTick(g) {
  const S = g.S; if (S.sara && S.sara.cage) ecouter(g);
  for (const o of saraIci(S)) if (Math.hypot(o.x + .5 - S.x, o.y + .6 - S.y) < 1.2) {
    if (o.k === 'tombe') { S.sara.tombe = 1; g.bus.emit('toast', SARA_TXT.tombe); }
    else { donne(S, 'lapin_sauvage'); g.bus.emit('toast', SARA_TXT.lapin); g.bus.emit('inv'); }
    g.bus.emit('sfx', 'collect'); return o.k; }
  return null;
}
