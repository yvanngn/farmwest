// 04/12 (demande de l'utilisateur) : la quête de l'année 2 : RED RHUM, jeune homme plein de vie qui cherche une vie rustique,
// arrive au niveau 10 (21/12 ; avant : au début de l'année 2) et veut s'installer… sur NOTRE ferme. On lui indique la place libre de la zone résidentielle.
// Vexé, il nous parle mal, puis répand des rumeurs sur nous (les habitants les répètent, l'amitié baisse un peu), puis passe au
// sabotage : le train finit inutilisable, à quai (la diligence ne part plus de la gare). Il reste ensuite notre RIVAL (décision
// du 04/12 : pas de réconciliation pour l'instant).
// Logique pure.
import { MSG, fill } from '../data/messages.js';
import { levelOf } from './level.js';   // 21/12

export const RR_TENTE = { x: 34, y: 6 };              // sa tente, dans le coin libre en haut à droite de la zone résidentielle
export const RR_FERME = { x: 12.5, y: 8.6 };          // le jour de son arrivée, il attend sur notre ferme
export const PHASES = { rumeurs: 7, sabotage: 21 };    // 💡 jours après qu'on l'a envoyé dans la zone résidentielle
const dayNo = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
export const rrQ = S => ((S.quests ||= {}).redrhum ||= {});
export const RR_NIVEAU = 10;   // 21/12 (l'utilisateur) : il arrive au niveau 10 (plus au début de l'année 2) ; son sabotage du train lance la grande quête de fin (réparer le train → zone des Indiens)
export const rrArrive = S => levelOf(S.pxp || 0) >= RR_NIVEAU || !!rrQ(S).vu;   // une fois arrivé, il reste
export function rrPhase(S) {
  const q = rrQ(S); if (!rrArrive(S)) return 'absent'; if (!q.envoye) return 'ferme';
  const d = dayNo(S) - q.envoye; return d >= PHASES.sabotage ? 'sabotage' : d >= PHASES.rumeurs ? 'rumeurs' : 'mepris';
}
// Où il se tient
export function rrPlace(S) {
  const p = rrPhase(S); if (p === 'absent') return { scene: 'none' };
  if (p === 'ferme') return { scene: 'farm', ...RR_FERME };
  if (p === 'sabotage' && S.minute >= 1260) return { scene: 'gare', x: 6.5, y: 6.6 };   // le soir, il rôde à la gare…
  return { scene: 'quartier', x: RR_TENTE.x + .5, y: RR_TENTE.y + 1.6 };
}
// Le sabotage a eu lieu (le train reste à quai)
export function trainSabote(S) { const q = rrQ(S); if (rrPhase(S) === 'sabotage' && !q.sabotage) q.sabotage = dayNo(S); return !!q.sabotage && !(S.quests.train && S.quests.train.fini); }   // 22/12 : jusqu'à la réparation (quête du train, Igor)
// Lui parler
export function rrTalk(g, n) {
  const S = g.S, q = rrQ(S), p = rrPhase(S), say = (lines, extra) => g.bus.emit('say', { name: n.name, color: n.color, voice: n.voice, lines, ...extra });
  q.vu ||= dayNo(S);
  if (p === 'ferme') { say(MSG.redrhum.arrivee, { choices: [MSG.redrhum.choixQuartier], onChoose: () => { q.envoye = dayNo(S); say(MSG.redrhum.vexe); } }); return true; }
  const L = { mepris: MSG.redrhum.mepris, rumeurs: MSG.redrhum.rumeursLui, sabotage: MSG.redrhum.sabotageLui }[p] || MSG.redrhum.mepris;
  say([L[dayNo(S) % L.length]]); return true;
}
// Pendant la phase des rumeurs (et après), un habitant sur trois répète une rumeur au lieu de sa réplique (une fois par jour) :
// renvoie la ligne, ou null
export function rumeurRed(S, id) {
  const p = rrPhase(S); if ((p !== 'rumeurs' && p !== 'sabotage') || id === 'redrhum') return null;
  let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  if ((dayNo(S) + h) % 3) return null; const R = MSG.redrhum.rumeurs; return fill(R[(dayNo(S) + h) % R.length], { nom: S.name || '' });
}
// Dessin : sa tente ; le train à quai, en panne
export function decorsRed(S) {
  const out = [];
  if (S.scene === 'quartier' && rrArrive(S) && rrQ(S).envoye) out.push({ x: RR_TENTE.x, y: RR_TENTE.y, e: '⛺', grand: true });
  if (S.scene === 'gare' && trainSabote(S)) out.push({ x: 3, y: 4, e: '🚂', grand: true }, { x: 5, y: 3, e: '💥' });
  return out;
}
