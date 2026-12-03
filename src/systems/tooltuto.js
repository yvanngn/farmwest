// 03/12 (patch 0.6.0, lot 6, demande de l'utilisateur) : à chaque nouvel outil, un conseil explique comment s'en servir et le
// sac s'ouvre sur l'onglet 🛠️ Outils. S.toolTuto : outils déjà expliqués (null sur une vieille partie : tout ce qu'on a
// déjà est noté comme expliqué, pour ne pas tout réexpliquer).
import { OUTILS_TXT } from '../data/outils.js';
import { genre } from '../core/genre.js';
export const toolsOwned = S => Object.keys(S.tools || {}).filter(id => id !== 'hand' && S.tools[id] > 0 && OUTILS_TXT.aide[id]);
export function nextToolTuto(S) {
  if (!S.toolTuto) { S.toolTuto = {}; for (const id of toolsOwned(S)) S.toolTuto[id] = 1; return null; }
  const id = toolsOwned(S).find(t => !S.toolTuto[t]); if (!id) return null;
  S.toolTuto[id] = 1; return id;
}
export const toolTutoLines = (S, id) => OUTILS_TXT.tuto.map(l => genre(l.replace('{aide}', OUTILS_TXT.aide[id]), S));
// 03/12 (l'utilisateur) : rappel à 14 h le jour 1 si la hache n'est pas trouvée (une fois).
export function axeHint(g, busy) {
  const S = g.S;
  if (busy || g.cutscene || S.axeHint || (S.day || 1) !== 1 || (S.season || 0) !== 0 || S.minute < 840 || (S.tools && S.tools.axe) || (S.intro && S.intro.step !== 'done')) return false;
  S.axeHint = true; g.bus.emit('say', { name: 'Conseil', color: '#ffdf8a', lines: OUTILS_TXT.rappelHache.map(l => genre(l, S)) }); return true;
}
