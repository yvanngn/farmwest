// 29/11 (demande de l'utilisateur) : l'escalier de la carrière du haut. Simplet propose de creuser, en ligne droite, 20 marches
// (20 coups de pioche chacune) du plateau jusqu'au fond de la carrière : ensuite on descend directement, sans faire le tour de la
// spirale. Partagé : tous les joueurs de la partie creusent le même escalier (comme l'énorme rocher). Récompense : 150 XP, une fois.
// Logique pure : pas de DOM ni de hasard.
import { gainPxp } from './level.js';
import { useEnergy } from './player.js';
import { gainXp, toolTier, hasTool } from './skills.js';
import { energyCost, hitReady, MINING_GAIN } from '../data/tools.js';
import { HAUT_STAIR_X, HAUT_STAIR_Y } from '../world/scenes.js';

export const STAIR_STEPS = 20, STAIR_HITS = 20, STAIR_XP = 150;
const R = S => (S.stair ||= { on: false, hits: Array(STAIR_STEPS).fill(0), paid: false });
export const stair = S => S.stair || { on: false, hits: Array(STAIR_STEPS).fill(0), paid: false };
export const STAIR_BUILT = true;   // 03/12 (l'utilisateur) : l'escalier est déjà construit ; plus de quête de Simplet
export const stepDone = (S, i) => STAIR_BUILT || (stair(S).hits[i] || 0) >= STAIR_HITS;
export const stepsDone = S => stair(S).hits.filter(h => h >= STAIR_HITS).length;
export const stairDone = S => stepsDone(S) >= STAIR_STEPS;
// La marche (0 = côté plateau, 19 = côté fond) dont la case (x, y) fait partie, ou -1.
export const stepAt = (sc, x, y) => sc === 'carriere_haut' && HAUT_STAIR_X.includes(x) ? HAUT_STAIR_Y.indexOf(y) : -1;
export const isStep = (sc, x, y) => stepAt(sc, x, y) >= 0;
// Une case de marche déjà creusée se traverse.
export const stepOpen = (S, sc, x, y) => { const i = stepAt(sc, x, y); return i >= 0 && stepDone(S, i); };
// Multijoueur : on garde, marche par marche, le plus grand nombre de coups.
export function mergeStair(S, hits) {
  if (!Array.isArray(hits)) return false;
  const st = R(S); let ch = false;
  for (let i = 0; i < STAIR_STEPS; i++) { const v = Math.min(STAIR_HITS, Math.floor(+hits[i]) || 0); if (v > st.hits[i]) { st.hits[i] = v; ch = true; } }
  return ch;
}
// Parler à Simplet : l'escalier (proposé à la première rencontre, puis un mot d'encouragement, puis un merci). Vrai = il a parlé.
export function stairTalk(g, n) {
  const S = g.S, st = R(S);
  if (!st.on) { st.on = true; if (STAIR_BUILT) { g.bus.emit('say', { name: n.name, color: n.color, voice: n.voice, lines: n.intro }); st.paid = st.waitSeen = st.doneSeen = true; return true; } }   // 03/12 : seulement sa présentation
  if (STAIR_BUILT) return false;
  if (!stairDone(S) && !st.waitSeen) { st.waitSeen = true; g.bus.emit('say', { name: n.name, color: n.color, voice: n.voice, lines: n.stairWait }); return true; }
  if (stairDone(S) && !st.doneSeen) { st.doneSeen = true; g.bus.emit('say', { name: n.name, color: n.color, voice: n.voice, lines: n.stairDone }); return true; }
  return false;
}
export function startStair(S) { const st = R(S); if (st.on) return false; st.on = true; return true; }

export function hitStep(g, x, y) {
  const S = g.S, st = R(S), i = stepAt(S.scene, x, y);
  if (i < 0) return null;
  if (stepDone(S, i)) return 'open';
  if (!st.on) { g.bus.emit('toast', '🪨 Un mur de roche… Simplet, le mineur, saurait peut-être quoi en faire.'); return 'closed'; }
  if (i > 0 && !stepDone(S, i - 1)) { g.bus.emit('toast', '⛏️ On creuse d’abord la marche d’avant.'); return 'order'; }   // on creuse dans l'ordre, du plateau vers le fond
  if (!hasTool(S, 'pick') || S.sel !== 'pick') { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', '⛏️ Il faut la pioche en main pour creuser une marche.'); return 'nopick'; }
  if (!hitReady(g)) return 'wait';
  if (!useEnergy(g, energyCost(toolTier(S, 'pick')))) return 'tired';
  st.hits[i] = Math.min(STAIR_HITS, st.hits[i] + 1);
  g.bus.emit('swing', 'pick'); g.bus.emit('sfx', 'pick'); gainXp(g, 'mining', MINING_GAIN.hit);
  if (st.hits[i] >= STAIR_HITS) {
    g.bus.emit('pop', { t: `Marche ${stepsDone(S)}/${STAIR_STEPS}`, x: HAUT_STAIR_X[1] + .5, y });
    g.bus.emit('sfx', 'levelup');
    if (stairDone(S) && !st.paid) { st.paid = true; gainPxp(g, STAIR_XP, 'escalier'); g.bus.emit('toast', `🪜 L’escalier est fini ! +${STAIR_XP} XP`); }
  }
  return 'hit';
}
