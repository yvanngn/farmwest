// 19/12 : l'histoire d'Igor (data/igor.js). État dans S.igor = { fait: { id: 1 }, vu: { id: 1 } }.
import { IGOR_ETAPES, IGOR_TXT as T, IGOR_LANCER } from '../data/igor.js';
import { genre } from '../core/genre.js';
import { primes } from './primes.js';
import { aTout, prend, etapeDe, apprend, livre } from './histoire.js';
const etat = S => (S.igor ||= { fait: {}, vu: {} });
export const etapeIgor = (S, coeurs) => etapeDe(etat(S), IGOR_ETAPES, coeurs);
// L'avis de recherche de Jessie Jade (« vautour ») n'est publié dans la Gazette qu'après la scène des 8 cœurs.
export const jessieOk = S => !!(S.igor && S.igor.fait && S.igor.fait.jessie);
// Le petit jeu (src/ui/coupjeux.js, geste « lancer »)
export const COUP_LANCER = { id: 'igor_lancer', qui: 'igor', g: 'lancer', aide: T.aide, fond: 'plage', p: { nb: 3, verbe: T.lancer, adv: IGOR_LANCER, lui: T.lui, toi: T.toi, battu: T.battu } };
export function gagneDefi(g, say) {
  const S = g.S, E = etat(S), e = IGOR_ETAPES.find(x => x.id === 'fers'); if (E.fait.fers) return false;
  E.fait.fers = 1; apprend(S, e.recettes); say(e.fin, { title: '💞 ' + e.titre }); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', T.fondre); return true;
}
function defi(g, say, e, premier) {
  say(premier ? e.lignes : e.revanche, { title: '💞 ' + e.titre, choices: [T.relever, T.plusTard], onChoose: i => { if (i !== 0) return;
    g.bus.emit('minijeu', { jeu: 'coup', titre: T.titreJeu, coup: COUP_LANCER, npcs: g.npcs, scene: g.S.scene, hero: g.S.look, tr: t => genre(t, g.S), son: s => g.bus.emit('sfx', s),
      onFin: ok => { if (ok) gagneDefi(g, say); else say(e.perdu); } }); } });
}
// Parler à Igor : true s'il a dit quelque chose de son histoire (sinon, la discussion habituelle)
export function igorTalk(g, say, coeurs) {
  const S = g.S, E = etat(S), e = etapeIgor(S, coeurs); if (!e) return false;
  const titre = { title: '💞 ' + e.titre };
  if (e.jeu) { defi(g, say, e, !E.vu[e.id]); E.vu[e.id] = 1; return true; }
  if (!e.demande) { E.vu[e.id] = E.fait[e.id] = 1; say(e.id === 'jessie' && primes(S).vautour === 'livre' ? [...e.lignes.slice(0, 2), ...e.dejaPrise] : e.lignes, titre); g.bus.emit('sfx', 'levelup'); return true; }
  if (E.vu[e.id] && livre(g, E, e)) { E.fait[e.id] = 1;   // 22/12 : en plusieurs fois
    say(e.fin, titre); g.bus.emit('sfx', 'levelup'); g.bus.emit('inv'); return true; }
  if (!E.vu[e.id]) { E.vu[e.id] = 1; apprend(S, e.recettes); say(e.lignes, titre); return true; }
  return false;
}
