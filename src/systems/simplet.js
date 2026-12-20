// 20/12 : l'histoire de Simplet (data/simplet.js). État : S.simplet = { fait, vu, descendu }.
import { SIMPLET_ETAPES, SIMPLET_TXT } from '../data/simplet.js';
import { rockDone } from './bigrock.js';
let enterScene = () => {}; export const setEnterSceneSimplet = f => { enterScene = f; };
const st = S => (S.simplet ||= { fait: {}, vu: {} });
export const SIMPLET_ROCHER = 8;
export const rocherPermis = (S, coeurs) => coeurs >= SIMPLET_ROCHER || rockDone(S);
export const enClasse = S => !!(S.simplet && S.simplet.flash);
const pret = (S, M, e) => e.id === 'classe' ? !!M.classeFinie : e.id === 'rocher' ? rockDone(S) : e.id === 'dedale' ? !!M.descendu : true;
export function simpletTalk(g, say, coeurs) {
  const S = g.S, M = st(S), e = SIMPLET_ETAPES.find(x => coeurs >= x.h && !M.fait[x.id]); if (!e) return false;
  if (!M.vu[e.id]) { M.vu[e.id] = 1; say(e.lignes, { title: '💞 ' + e.titre, onEnd: e.flash ? () => classeDebut(g) : undefined });
    if (e.id === 'dedale' && M.descendu) M.fait[e.id] = 1; return true; }
  if (!pret(S, M, e)) return false;
  M.fait[e.id] = 1; say(e.fin || e.lignes, { title: '💞 ' + e.titre }); g.bus.emit('sfx', 'levelup'); return true;
}
// Le flash-back de la classe : sépia, la salle de classe, puis la rêverie (mini-jeu façon Digger)
export function classeDebut(g) {
  const S = g.S, M = st(S); M.flash = { retour: { scene: S.scene, x: S.x, y: S.y } };
  g.bus.emit('flashback', true); enterScene(g, 'ecole', { x: 10.5, y: 8.5 }); g.bus.emit('toast', SIMPLET_TXT.debut);
  g.bus.emit('minijeu', { jeu: 'digger', titre: SIMPLET_TXT.titreJeu, txt: SIMPLET_TXT, onFin: ok => classeFin(g, ok) });
}
export function classeFin(g, ok) {
  const S = g.S, M = st(S), R = M.flash && M.flash.retour; g.bus.emit('toast', SIMPLET_TXT.reveil);
  if (ok) M.classeFinie = 1; else delete M.vu.classe;   // abandonné : on pourra recommencer en lui reparlant
  delete M.flash; g.bus.emit('flashback', false); if (R) enterScene(g, R.scene, { x: R.x, y: R.y });
}
export const notePassageDedale = S => { if (S.scene === 'dedale' && S.simplet && S.simplet.fait.rocher) S.simplet.descendu = 1; };
