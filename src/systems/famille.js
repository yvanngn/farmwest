// 20/12 : les histoires de Suzie et de Jade (data/famille.js). États : S.suzie = { fait, vu, indices }, S.jade2 = { fait, vu, … }.
import { SUZIE_ETAPES, SUZIE_INDICES, JADE_ETAPES, JADE_REPETITIONS, JADE_COSTUME, JADE_BYNOU_SPOTS, JADE_FUGUE, FAMILLE_TXT as T } from '../data/famille.js';
import { isSolid } from '../world/map.js';
import { startBattle } from './battle.js';
const st = (S, k) => (S[k] ||= { fait: {}, vu: {} });
const jour = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
const a = (S, d) => Object.entries(d).every(([k, n]) => (S.inv[k] || 0) >= n);
import { livre } from './histoire.js';   // 22/12 : livraisons en plusieurs fois
const prend = (S, d) => { for (const [k, n] of Object.entries(d)) { S.inv[k] -= n; if (S.inv[k] <= 0) delete S.inv[k]; } };
const libre = {}; function spot(p) { const k = p.sc + p.x + ',' + p.y; if (libre[k]) return libre[k]; const S0 = { scene: p.sc, objs: {} };
  for (let r = 0; r < 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (!isSolid(S0, p.x + dx, p.y + dy)) return (libre[k] = { x: p.x + dx, y: p.y + dy });
  return (libre[k] = { x: p.x, y: p.y }); }
// ce qu'il y a à trouver dans la zone (indices sur Ed, Bynou, Jade fuguée)
export function familleIci(S) {
  const out = [], Z = S.suzie, J = S.jade2;
  if (Z && Z.vu.filature && !Z.fait.filature) SUZIE_INDICES.forEach((p, i) => { if (p.sc === S.scene && !(Z.indices || []).includes(i)) out.push({ ...p, ...spot(p), k: 'indice', i }); });
  if (J && J.vu.vibrisses && !J.fait.vibrisses && (J.bynou || 0) < 3) { const p = JADE_BYNOU_SPOTS[J.bynou || 0]; if (p.sc === S.scene) out.push({ ...p, ...spot(p), e: '🐈', k: 'bynou' }); }
  if (J && J.vu.fugue && !J.trouvee && JADE_FUGUE.sc === S.scene) out.push({ ...JADE_FUGUE, ...spot(JADE_FUGUE), e: '👧', k: 'jade' });
  return out;
}
let ecoute = false;
export function familleTick(g) {
  const S = g.S; for (const p of familleIci(S)) if (Math.hypot(p.x + .5 - S.x, p.y + .6 - S.y) < 1.3) {
    if (p.k === 'indice') { const Z = S.suzie; (Z.indices ||= []).push(p.i); g.bus.emit('toast', Z.indices.length >= 3 ? T.indicesFinis : T.indice.replace('{t}', p.t).replace('{n}', Z.indices.length)); }
    if (p.k === 'bynou') { const J = S.jade2; J.bynou = (J.bynou || 0) + 1; g.bus.emit('toast', J.bynou >= 3 ? T.bynouPris : T.bynou.replace('{n}', J.bynou)); }
    if (p.k === 'jade') { const J = S.jade2; J.trouvee = 1; g.bus.emit('toast', T.trouvee);
      if (!ecoute) { ecoute = true; g.bus.on('battle', w => { const K = g.S.jade2; if (!K || K.combat !== 'en cours') return; if (w === 'win') { K.combat = 'gagne'; g.bus.emit('toast', T.sauvee); } else { K.combat = null; K.trouvee = 0; } }); }
      J.combat = 'en cours'; const f = () => ({ type: 'sanglier', hp: 140, x: S.x + 1, y: S.y }); startBattle(g, f(), [f(), f()]); }
    g.bus.emit('sfx', 'collect'); return p.k;
  }
  return null;
}
const etape = (E, L, c) => L.find(x => c >= x.h && !E.fait[x.id]);
// Suzie
const suziePret = (g, E, e) => e.id === 'filature' ? (E.indices || []).length >= 3 : e.demande ? livre(g, E, e) : true;   // 22/12 : en plusieurs fois
export function suzieTalk(g, say, coeurs) {
  const S = g.S, J = S.jade2;
  if (J && J.bynou >= 3 && !J.defendue) { J.defendue = 1; say(T.suzieDefend, { title: '🐈 Les moustaches de Bynou' }); return true; }
  if (J && J.vu.disputes && !J.fait.disputes && !J.parle) { J.parle = 1; say(T.suzieParle, { title: '💬 Jade est triste' }); return true; }
  if (J && J.vu.spectacle && !J.fait.spectacle && !(J.invites || []).includes('suzie') && (J.rep || 0) >= JADE_REPETITIONS) { (J.invites ||= []).push('suzie'); say(T.inviteSuzie, { title: '🎟️ Le spectacle' }); return true; }
  if (J && J.combat === 'gagne' && !J.fait.fugue) { J.fait.fugue = 1; say(JADE_ETAPES[3].fin, { title: '💞 ' + JADE_ETAPES[3].titre }); g.bus.emit('sfx', 'levelup'); return true; }
  const E = st(S, 'suzie'), e = etape(E, SUZIE_ETAPES, coeurs); if (!e) return false;
  if (!E.vu[e.id]) { E.vu[e.id] = 1; say(e.lignes, { title: '💞 ' + e.titre }); if (!e.fin) { E.fait[e.id] = 1; if (e.id === 'separation') E.separee = jour(S); } return true; }
  if (!suziePret(g, E, e)) return false;
  E.fait[e.id] = 1; say(e.fin, { title: '💞 ' + e.titre }); g.bus.emit('sfx', 'levelup'); return true;
}
// Ed, pour l'invitation au spectacle de Jade
export function edInviteTalk(g, say) {
  const J = g.S.jade2; if (!J || !J.vu.spectacle || J.fait.spectacle || (J.rep || 0) < JADE_REPETITIONS || (J.invites || []).includes('ed')) return false;
  (J.invites ||= []).push('ed'); say(T.inviteEd, { title: '🎟️ Le spectacle' }); return true;
}
// Jade
export function jadeTalk(g, say, coeurs) {
  const S = g.S, E = st(S, 'jade2'), e = etape(E, JADE_ETAPES, coeurs); if (!e) return false;
  if (e.id === 'fugue' && !(S.suzie && S.suzie.fait.separation)) return false;   // la fugue suit la séparation
  if (!E.vu[e.id]) { E.vu[e.id] = 1; say(e.lignes, { title: '💞 ' + e.titre }); if (e.id === 'fugue') g.bus.emit('toast', T.disparue); return true; }
  if (e.id === 'vibrisses') { if (!E.defendue) return false; }
  if (e.id === 'disputes') { if (!E.parle) return false; }
  if (e.id === 'spectacle') {
    if ((E.rep || 0) < JADE_REPETITIONS) { if (E.repJour === jour(S)) { g.bus.emit('toast', T.repetitionDeja); return true; } E.repJour = jour(S); E.rep = (E.rep || 0) + 1; g.bus.emit('toast', T.repetition.replace('{n}', E.rep).replace('{t}', JADE_REPETITIONS)); return true; }
    if (!E.costume) { if (!a(S, JADE_COSTUME)) { g.bus.emit('toast', T.pasCostume); return true; } prend(S, JADE_COSTUME); E.costume = 1; g.bus.emit('toast', T.costume); return true; }
    if ((E.invites || []).length < 2) return false;
  }
  if (e.id === 'fugue') return false;   // on la ramène en parlant à Suzie
  E.fait[e.id] = 1; say(e.fin, { title: '💞 ' + e.titre }); g.bus.emit('sfx', 'levelup'); return true;
}
// pendant la fugue, Jade n'est plus à sa place
export const jadeFuguee = S => !!(S.jade2 && S.jade2.vu.fugue && !S.jade2.fait.fugue);
