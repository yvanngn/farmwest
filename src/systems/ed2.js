// 20/12 : l'histoire d'Ed, ancien chasseur de primes (data/ed2.js). État : S.ed2 = { fait, vu, servis, combat, annonce }.
import { ED2_ETAPES, ED2_RUSH, ED2_BANDITS, ED2_TXT as T } from '../data/ed2.js';
import { startBattle } from './battle.js';
const st = S => (S.ed2 ||= { fait: {}, vu: {}, servis: [] });
const jour = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
// les clients du rush : des tables du saloon 💡
const CLIENTS = [[3, 5], [8, 5], [12, 4], [3, 8], [10, 8], [13, 9]];
export const clientsIci = S => { const E = S.ed2; if (!E || !E.vu.rush || E.fait.rush || S.scene !== 'ed') return [];
  return CLIENTS.slice(0, ED2_RUSH).map(([x, y], i) => ({ x, y, i, e: T.clients })).filter(c => !E.servis.includes(c.i)); };
export function ed2Tick(g) {
  const S = g.S; for (const c of clientsIci(S)) if (Math.hypot(c.x + .5 - S.x, c.y + .6 - S.y) < 1.3) { const E = st(S); E.servis.push(c.i); g.bus.emit('sfx', 'collect');
    g.bus.emit('toast', E.servis.length >= ED2_RUSH ? T.rushFini : T.servi.replace('{n}', E.servis.length).replace('{t}', ED2_RUSH)); return c.i; }
  return null;
}
let ecoute = false;
function bagarre(g) {
  const S = g.S, E = st(S), f = () => ({ type: 'bandit', hp: 110, x: S.x + 1, y: S.y });
  if (!ecoute) { ecoute = true; g.bus.on('battle', w => { const D = g.S.ed2; if (!D || D.combat !== 'en cours') return;
    if (w === 'win') { D.combat = 'gagne'; g.bus.emit('toast', T.banditsVaincus); } else D.combat = null; }); }
  E.combat = 'en cours'; startBattle(g, f(), Array.from({ length: ED2_BANDITS - 1 }, f));
}
// l'annonce au panneau de la place (10 cœurs)
export function afficheAnnonce(g) { const E = g.S.ed2; if (!E || !E.vu.equilibre || E.fait.equilibre || E.annonce) return false; E.annonce = jour(g.S); g.bus.emit('toast', T.annonce); return true; }
const pret = (S, E, e) => e.id === 'rush' ? E.servis.length >= ED2_RUSH : e.id === 'bagarre' ? E.combat === 'gagne' : e.id === 'equilibre' ? !!E.annonce && jour(S) > E.annonce : true;
export function edBarTalk(g, say, coeurs) {
  const S = g.S, E = st(S), e = ED2_ETAPES.find(x => coeurs >= x.h && !E.fait[x.id]); if (!e) return false;
  if (!E.vu[e.id]) { E.vu[e.id] = 1; say(e.lignes, { title: '💞 ' + e.titre, onEnd: e.id === 'bagarre' ? () => bagarre(g) : undefined }); if (!e.fin) E.fait[e.id] = 1; return true; }
  if (e.id === 'bagarre' && !E.combat) { say([e.lignes[1]], { title: '💞 ' + e.titre, onEnd: () => bagarre(g) }); return true; }   // perdu ou fui : on recommence
  if (!pret(S, E, e)) { if (e.id === 'equilibre') { say([E.annonce ? T.annonceFaite : T.pasAnnonce], { title: '💞 ' + e.titre }); return true; } return false; }
  E.fait[e.id] = 1; if (e.id === 'rush') S.money = (S.money || 0) + 60;   // 💡 pourboires
  say(e.fin, { title: '💞 ' + e.titre }); g.bus.emit('sfx', 'levelup'); return true;
}
export const edMiTemps = S => !!(S.ed2 && S.ed2.fait.equilibre);
