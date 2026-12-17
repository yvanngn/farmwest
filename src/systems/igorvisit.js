// 03/12 (demande de l'utilisateur) : plus de marteau au départ. Au réveil du jour 2, Igor vient sur la ferme, donne le marteau,
// explique comment retaper la cabane (quête « Reconstruire la cabane »), puis repart à pied chez lui (trajet de placeSmooth).
// S.igorVisit : 'wait' (après l'intro) → 'due' (jour 2) → 'talk' (il parle) → 'done'. Logique pure.
import { IGOR_VISIT } from '../data/igorvisit.js';
import { genre } from '../core/genre.js';
import { debut2, CABANE_NEED } from './week1.js';
// 18/12 (l'utilisateur) : partie au rythme du joueur : Igor vient quand la 6e lettre du Maire est lue et qu'on a de quoi retaper la cabane.
export const igorReady = S => !debut2(S) ? (S.day || 1) >= 2 : S.week1.read >= 6 && Object.entries(CABANE_NEED).every(([k, n]) => ((S.inv || {})[k] || 0) >= n);
export function igorDayStart(S) { if (S.igorVisit === 'wait' && igorReady(S)) S.igorVisit = 'due'; }
// À appeler souvent : lance la visite quand on est sur sa ferme, sans bulle ni scène en cours.
export function igorTick(g, busy) {
  const S = g.S; igorDayStart(S);
  if (S.igorVisit !== 'due' || busy || (S.scene || 'farm') !== 'farm' || g.cutscene) return false;
  S.igorVisit = 'talk';
  g.bus.emit('say', { name: 'Igor', color: '#e0884a', voice: 'voiceChef', lines: IGOR_VISIT.lines.map(l => genre(l, S)), onEnd: () => igorDone(g) });
  return true;
}
export function igorDone(g) {
  const S = g.S; if (S.igorVisit === 'done') return;
  (S.tools ||= {}).hammer = 1; S.igorVisit = 'done';
  g.bus.emit('toast', IGOR_VISIT.toast); g.bus.emit('sfx', 'levelup');
}
// Pendant qu'il parle, Igor se tient à côté du héros, tourné vers lui (après le placement normal des habitants).
export function igorPlace(g, t) {
  const S = g.S, n = g.npcs && g.npcs.igor; if (!n || S.igorVisit !== 'talk') return;
  n.scene = 'farm'; n.x = S.x + 1.1; n.y = S.y; n.dir = 1; n.walking = false; n.sleeping = false; n.glide = null;
  n._last = { scene: n.scene, x: n.x, y: n.y, t };
}
