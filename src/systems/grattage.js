// 04/12 (demande de l'utilisateur) : le ticket à gratter, 10 $ chez Michou. On le gratte dans le sac.
// Gains : 0, 5, 10, 30, 50, 100 $, et rarement 500 $ (1 %). 💡 chances proposées par Claude (gain moyen ≈ 9,60 $ : la maison gagne un peu).
import { add } from './inventory.js';
export const TICKET_PRIX = 10;
export const TICKET_LOTS = [[500, .01], [100, .01], [50, .02], [30, .04], [10, .14], [5, .20], [0, .58]];
export function tirerGain(rnd = Math.random) {
  let r = rnd();
  for (const [v, p] of TICKET_LOTS) { if (r < p) return v; r -= p; }
  return 0;
}
// Le gain est tiré et payé tout de suite (fermer le panneau ne fait rien perdre) ; le panneau ne fait que le dévoiler.
export function gratter(g, rnd = Math.random) {
  const S = g.S; if (!(S.inv && S.inv.ticket_gratter > 0)) return null;
  add(g, 'ticket_gratter', -1); const gain = tirerGain(rnd); S.money += gain;
  (S.records ||= {}).ticket = Math.max(S.records.ticket || 0, gain);   // 04/12 : succès « Main chanceuse »
  return gain;
}
