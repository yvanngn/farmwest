// 25/11 (demande de l'utilisateur) : une fois la cabane retapée, Harry (charpentier et menuisier) propose de retaper le
// poulailler ensemble, sur son emplacement de la ferme. Il reste sur le chantier, marteau en main, tant qu'il n'est pas fini :
// on y apporte 300 bois et 200 pierres (en plusieurs fois). Harry ne fait qu'acte de présence… mais ça motive. Logique pure.
import { BUILDINGS, BUILD_Y0, BUILD_Y1 } from '../data/buildings.js';
import { add } from './inventory.js';
import { isRepaired } from './repair.js';
import { gainPxp, XP } from './level.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)
import { level } from './level.js';
export const COOP_NEED = { wood: 300, stone: 200 };
export const COOP_OFFER = [   // 04/12 (décision de l'utilisateur) : dès le niveau 3, le poulailler s'achète chez Harry (1 500 $)
  "Dis donc, tu t'installes bien ! Ça te dirait, un poulailler ?",
  "Il y en a un vieux, tout effondré, au nord de ton enclos. Je peux te le reconstruire : passe à mon atelier, au centre-ville.",
  "Ça te coûtera 1 500 $, tout compris. Ensuite, Sara te vendra des poules à l'animalerie."
];
export const COOP_DONE = ["Et voilà le travail ! Un poulailler tout neuf. Tes futures poules vont être bien logées.", "Passe voir Sara à l'animalerie, au centre-ville : elle vend des poules."];
export const coopJob = S => S.coopJob || null;
export const harryOnSite = () => false;   // 04/12 : plus de chantier (le poulailler s'achète)
export const coopSite = () => { const b = BUILDINGS.coop; return { x0: b.x0, x1: b.x1, y0: BUILD_Y0, y1: BUILD_Y1 + 1 }; };
export function coopTalk(g, n) {
  const S = g.S;
  if (S.coopJob || (S.built && S.built.coop) || level(S) < BUILDINGS.coop.lvl) return false;   // 04/12 : dès le niveau 3
  S.coopJob = { wood: 0, stone: 0, done: false };
  g.bus.emit('say', { name: n.name, title: n.title, color: n.color, voice: n.voice, lines: COOP_OFFER, onEnd: () => g.bus.emit('toast', MSG.coopjob.nouvelleQuetePoulailler) });
  return true;
}
// Toucher le chantier : on dépose ce qu'on a (jusqu'à ce qu'il en faille).
export function coopDeposit(g, x, y) {
  return null;   // 04/12 : plus de chantier à remplir (le poulailler s'achète chez Harry)
  const S = g.S, J = S.coopJob, c = coopSite();   // eslint-disable-line no-unreachable
  if ((S.scene || 'farm') !== 'farm' || !J || J.done || x < c.x0 || x > c.x1 || y < c.y0 || y > c.y1) return null;
  let put = 0;
  for (const k of ['wood', 'stone']) { const n = Math.min(S.inv[k] || 0, COOP_NEED[k] - J[k]); if (n > 0) { add(g, k, -n); J[k] += n; put += n; } }
  if (J.wood >= COOP_NEED.wood && J.stone >= COOP_NEED.stone) {
    J.done = true; S.built = { ...S.built, coop: { x: c.x0, y: c.y0 } };   // 27/11 : à la place du chantier gainPxp(g, XP.questMain, 'coop');
    g.bus.emit('say', { name: 'Harry', color: '#c8884a', lines: COOP_DONE }); g.bus.emit('sfx', 'levelup'); g.bus.emit('built', 'coop'); g.bus.emit('inv');
    return 'coopDone';
  }
  g.bus.emit('sfx', put ? 'craft' : 'denied');
  g.bus.emit('toast', fill(MSG.coopjob.poulailler, { wood: J.wood, wood2: COOP_NEED.wood, stone: J.stone, stone2: COOP_NEED.stone, put: put ? '' : ' — apporte du bois et des pierres !' }));
  if (put) g.bus.emit('inv');
  return 'coopPut';
}
