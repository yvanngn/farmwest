// 22/12 (l'utilisateur) : Ackbar, le vieux trappeur. Il arrive de la montagne au début de l'année 2 (indépendant des niveaux et
// des liens), veut s'installer sur la plage à côté du pêcheur ; on l'aide à bâtir sa cabane (étapes au marteau), puis il nous
// apprend le pistage. Logique pure.
import { ACKBAR_TXT as T } from '../data/npcs.js';
import { fill } from '../data/messages.js';
import { add } from './inventory.js';
export const CABANE = { x: 24, y: 2, w: 5, h: 3 };           // 💡 sur la plage, à droite de la cabane du pêcheur (10-14, 2-4)
export const ATTENTE = { x: 26.5, y: 6.4 };                   // devant son terrain
export const ETAPE_COUT = { wood: 80, stone: 40 }, ETAPES = 3;   // 💡
export const ackQ = S => ((S.quests ||= {}).ackbar ||= { parle: false, etapes: 0, pistage: false });
export const ackLa = S => (S.year || 1) >= 2;
export const cabaneFinie = S => ackQ(S).etapes >= ETAPES;
export const pistageAppris = S => !!ackQ(S).pistage;
const dans = (x, y, R) => x >= R.x && x < R.x + R.w && y >= R.y && y < R.y + R.h;
// Où il se tient : absent avant l'année 2 ; la journée sur la plage, devant son terrain ; la nuit dans sa cabane (une fois bâtie)
export function placeAckbar(S) {
  if (!ackLa(S)) return { scene: 'none' };
  const m = S.minute ?? 600, nuit = m < 420 || m >= 1260;
  if (nuit && cabaneFinie(S)) return { scene: 'none' };
  return { scene: 'plage', ...ATTENTE };
}
// Lui parler : la rencontre lance la quête ; la cabane finie, il apprend le pistage (une fois)
export function ackbarTalk(g, n) {
  const S = g.S, q = ackQ(S), say = lines => g.bus.emit('say', { name: n.name, color: n.color, voice: n.voice, lines });
  if (!ackLa(S)) return false;   // 24/12 : pas là avant l'année 2 (la quête ne peut pas se lancer plus tôt)
  if (!q.parle) { q.parle = true; say(T.rencontre); g.bus.emit('toast', T.queteLancee); return true; }
  if (cabaneFinie(S) && !q.pistage) { q.pistage = true; say(T.fini); g.bus.emit('toast', T.pistageAppris); g.bus.emit('sfx', 'levelup'); return true; }
  if (!cabaneFinie(S)) { say(T.attente); return true; }
  return false;
}
// Toucher le terrain : bâtir une étape (marteau + matériaux)
export function ackbarAct(g, tx, ty) {
  const S = g.S, q = ackQ(S);
  if (S.scene !== 'plage' || !ackLa(S) || !dans(tx, ty, CABANE) || cabaneFinie(S)) return null;
  if (!q.parle) { g.bus.emit('toast', T.terrain); return 'terrain'; }
  if (!(S.tools && S.tools.hammer)) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', T.terrain); return 'needHammer'; }
  if (Object.entries(ETAPE_COUT).some(([k, v]) => ((S.inv && S.inv[k]) || 0) < v)) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', fill(T.manque, { wood: ETAPE_COUT.wood, stone: ETAPE_COUT.stone, n: q.etapes + 1, total: ETAPES })); return 'missing'; }
  for (const [k, v] of Object.entries(ETAPE_COUT)) add(g, k, -v);
  q.etapes++; g.bus.emit('sfx', cabaneFinie(S) ? 'levelup' : 'hammer');
  g.bus.emit('toast', fill(T.etape, { n: q.etapes, total: ETAPES }));
  g.bus.emit('say', { name: 'Ackbar', color: '#a8743a', lines: [T.etapes[q.etapes - 1]] });
  return 'ackbarEtape';
}
// La cabane est un obstacle une fois commencée
export const ackbarSolide = (S, x, y) => S.scene === 'plage' && ackLa(S) && ackQ(S).etapes > 0 && dans(x, y, CABANE);
// Décor : chantier puis cabane
export function decorsAckbar(S) {
  if (S.scene !== 'plage' || !ackLa(S)) return [];
  const q = ackQ(S), cx = CABANE.x + CABANE.w / 2;
  if (cabaneFinie(S)) return [{ x: cx, y: CABANE.y + 2.6, e: '🛖', grand: true, sprite: 'bat_cabane', w: CABANE.w }];
  const out = [{ x: cx, y: CABANE.y + 1.5, e: '🚧', moyen: true }];
  if (q.etapes) out.push({ x: cx, y: CABANE.y + 2.6, e: '🪵'.repeat(q.etapes), petit: true });
  return out;
}
