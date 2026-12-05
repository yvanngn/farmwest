// 25/11 (niveau 10, demande de l'utilisateur) : la diligence. Un arrêt (panneau) dans chaque grande zone ; à partir du
// niveau 10, on touche le panneau et on choisit sa destination : on y arrive aussitôt. Logique pure.
import { levelOf } from './level.js';
import { HAUT_STOP } from '../world/scenes.js';
import { trainSabote } from './redrhum.js';   // 04/12
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const COACH_LEVEL = 10, COACH_PRICE = 20;   // 25/11 (l'utilisateur) : 20 $ le trajet
export const STOPS = {   // panneau de l'arrêt (case) ; on descend juste en dessous
  rondpoint: { n: 'Place de la cavalerie', x: 17, y: 11 },
  gare: { n: 'La gare', x: 10, y: 9 },
  quartier: { n: 'Zone résidentielle', x: 20, y: 10 },
  foret: { n: 'La forêt', x: 2, y: 12 },   // (dans l'allée d'entrée : le labyrinthe change à chaque saison)
  montagne: { n: 'La montagne', x: 5, y: 19 },   // 05/12 : montagne agrandie
  port: { n: 'Le port', x: 5, y: 9 },
  plage: { n: 'Cabane du pêcheur', x: 20, y: 5 },
  carriere_haut: { n: 'La carrière', x: HAUT_STOP.x, y: HAUT_STOP.y }   // 29/11 : l'arrêt est sur le petit chemin d'approche (la carrière du bas ne s'atteint plus que par l'échelle)
};
export const stopAt = (scene, x, y) => { const s = STOPS[scene]; return s && s.x === x && s.y === y ? scene : null; };
export const coachOpen = S => levelOf(S.pxp || 0) >= COACH_LEVEL;
// Toucher le panneau : avant le niveau 10, il explique ; ensuite, menu des destinations.
export function useStop(g, enter) {
  const S = g.S, here = S.scene === 'shop_gare' ? 'gare' : S.scene;   // 01/12 : au guichet de la gare
  if (!coachOpen(S)) { g.bus.emit('toast', fill(MSG.coach.arretDiligenceService, { COACH_LEVEL })); return 'closed'; }
  if (here === 'gare' && trainSabote(S)) { g.bus.emit('toast', MSG.redrhum.trainPanne); g.bus.emit('sfx', 'denied'); return 'sabote'; }   // 04/12 : sabotage de Red Rhum
  const dest = Object.keys(STOPS).filter(k => k !== here);
  g.bus.emit('say', { name: 'Le cocher', color: '#c8a060', lines: ['Où est-ce qu’on va ?'], choices: [...dest.map(k => `🐴 ${STOPS[k].n} (${COACH_PRICE} $)`), 'Nulle part.'], onChoose: i => dest[i] && travel(g, dest[i], enter) });
  return 'menu';
}
export function travel(g, to, enter) {
  const s = STOPS[to]; if (!s || !coachOpen(g.S)) return false;
  if ((g.S.money || 0) < COACH_PRICE) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', fill(MSG.coach.trajetCoute, { COACH_PRICE })); return false; }
  g.S.money -= COACH_PRICE;
  enter(g, to, { x: s.x + .5, y: s.y + 1.6 });
  g.bus.emit('sfx', 'ui'); g.bus.emit('toast', fill(MSG.coach.diligenceDepose, { s: s.n, COACH_PRICE }));
  return true;
}
