// 17/12 : quêtes secondaires à accepter. Logique pure.
import { OFFRES, OFFRE_TXT, LIVRE_MAX } from '../data/offres.js';
import { QUESTS, questVisible, questProgress } from './quests.js';
import { vetoUnlocked } from './veto.js';
import { fill } from '../data/messages.js';
import { aDire, finEnCours } from './fil.js';
import { aLivrer } from './primes.js';

const dayNum = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
const finie = (S, id) => questProgress(S, id).cur >= QUESTS[id].steps.length;
// La quête est-elle dans le livre ? Les principales et celles qu'un évènement lance (fantôme, Lony…) y entrent d'elles-mêmes.
export function inBook(S, id) {
  if (!questVisible(S, id)) return false;
  if (id === 'veto') return !!(S.veto && S.veto.asked);   // Myst raconte lui-même son rêve
  return !OFFRES[id] || !!(S.qacc && S.qacc[id]) || finie(S, id);
}
export const sideCount = S => Object.keys(OFFRES).filter(id => S.qacc && S.qacc[id] && inBook(S, id) && !finie(S, id)).length;   // seulement celles qu'on a acceptées
// Anciennes parties : les quêtes déjà commencées restent dans le livre, les autres retournent chez l'habitant.
export function initOffres(S) {
  if (S.qacc) return;
  S.qacc = {}; for (const id in OFFRES) if (questVisible(S, id) && !finie(S, id) && questProgress(S, id).done.some(Boolean)) S.qacc[id] = 1;
}
// Ce que cet habitant propose : une seule quête à la fois, et rien tant que la précédente n'est pas finie.
export function offerOf(S, npc) {
  if (S.qnon && S.qnon[npc] === dayNum(S)) return null;   // refusée aujourd'hui : il en reparle demain
  const ids = Object.keys(OFFRES).filter(id => OFFRES[id].npc === npc && questVisible(S, id) && !finie(S, id));
  if (!ids.length || ids.some(id => S.qacc && S.qacc[id])) return null;
  return ids[0];
}
// Le « ! » au-dessus de la tête.
export const wantsTalk = (S, npc) => !finEnCours(S) && (!!aDire(S, npc) || !!offerOf(S, npc) || (npc === 'jojo' && !!aLivrer(S)) || (npc === 'myst' && vetoUnlocked(S) && !(S.veto && S.veto.asked)));
export function offerTalk(g, npc, say) {
  const S = g.S, id = offerOf(S, npc); if (!id) return false;
  const non = () => { (S.qnon ||= {})[npc] = dayNum(S); };
  if (sideCount(S) >= LIVRE_MAX) { non(); say([fill(OFFRE_TXT.plein, { n: LIVRE_MAX })]); return true; }
  say(OFFRES[id].lines, { choices: [OFFRE_TXT.oui, OFFRE_TXT.non], onChoose: i => { if (i === 0) acceptQuest(g, id); else non(); } });
  return true;
}
export function acceptQuest(g, id) {
  const S = g.S; if (!OFFRES[id] || sideCount(S) >= LIVRE_MAX) return false;
  (S.qacc ||= {})[id] = 1;
  g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(OFFRE_TXT.acceptee, { quete: QUESTS[id].n }));
  return true;
}
export const canGiveBack = (S, id) => !!(OFFRES[id] && S.qacc && S.qacc[id]) && !finie(S, id);
export function giveBack(g, id) {
  const S = g.S; if (!canGiveBack(S, id)) return false;
  delete S.qacc[id]; (S.qnon ||= {})[OFFRES[id].npc] = dayNum(S);
  const n = g.npcs && g.npcs[OFFRES[id].npc]; g.bus.emit('toast', fill(OFFRE_TXT.rendue, { nom: n ? n.name : '' }));
  return true;
}
