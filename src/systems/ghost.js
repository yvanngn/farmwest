// Quête « Ghostbuster » : 1re nuit un hululement, 2e nuit un « hoooou », 3e nuit on va voir sur la ferme :
// l'esprit d'une vieille femme qui pleure, qui disparaît quand on s'approche. Lui parler viendra plus tard (objet à venir).
import { GHOST, GHOST_LINES } from '../data/npcs.js';
import { FIL } from '../data/fil.js';
import { MSG } from '../data/messages.js';

const dayNo = S => (S.year - 1) * 120 + S.season * 30 + S.day;
export const ghostQ = S => ((S.quests ||= {}).ghost ||= {});
const think = (g, lines) => g.bus.emit('say', { name: g.S.name, color: '#ffdf8a', lines });
const night = S => S.minute >= GHOST.from;
// Visible : 3e nuit (ou après), sur la ferme, la nuit, tant qu'on ne l'a pas fait fuir.
export const ghostVisible = () => false;   // 04/12 : le fantôme n'apparaît plus sur la ferme : il erre au cimetière (fantome.js)

// 17/12 : on dort souvent avant 22 h : les pleurs s'entendent alors dans le sommeil, et on y repense au matin (sinon l'histoire bloquerait).
export function ghostNuit(S) { const q = ghostQ(S), hier = dayNo(S) - 1; if (hier < FIL_DEBUT && !q.n1) return; if (!q.n3 && (q.n2 || q.n1 || 0) < hier) q.ratee = hier; }
export const FIL_DEBUT = 8;   // 25/12 (l'utilisateur) : les pleurs du cimetière (début du fil) à partir du jour 8
export function ghostTick(g) {
  const S = g.S, q = ghostQ(S), d = dayNo(S); if (d < FIL_DEBUT && !q.n1) return null;
  if (q.ratee && !night(S)) {
    const k = !q.n1 ? 'n1' : !q.n2 ? 'n2' : 'n3', j = q.ratee; delete q.ratee; if (q.n3) return null;
    q[k] = j; think(g, [FIL.reveil, ...(k === 'n3' ? MSG.fantome.n3 : GHOST_LINES[k])]); return k;
  }
  if (q.vanish || !night(S) || (S.quests && S.quests.fete && S.quests.fete.on)) return null;   // 22/11 : pas pendant la fête d'accueil
  if (!q.n1) { q.n1 = d; think(g, GHOST_LINES.n1); return 'n1'; }
  if (!q.n2) { if (d > q.n1) { q.n2 = d; think(g, GHOST_LINES.n2); return 'n2'; } return null; }
  if (!q.n3) { if (d > q.n2 && (S.scene || 'farm') === 'farm') { q.n3 = d; think(g, MSG.fantome.n3); return 'n3'; } return null; }   // 04/12
  if (!ghostVisible(S)) return null;
  const dist = Math.hypot(GHOST.x + .5 - S.x, GHOST.y + .5 - S.y);
  if (!q.seen && dist < 7) { q.seen = true; think(g, [GHOST_LINES.pleure]); return 'seen'; }
  if (q.seen && dist < GHOST.near) { q.vanish = true; g.bus.emit('sfx', 'stars'); think(g, GHOST_LINES.vanish); return 'vanish'; }
  return null;
}
