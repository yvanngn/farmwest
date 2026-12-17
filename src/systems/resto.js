// Farmwest (lot 5) : le restaurant du centre-ville. Le four du cuistot est en panne ; le réparer au marteau
// (30 pierres + 15 bois) rapporte le couteau, qui sert à cueillir les fleurs et les champignons. Logique pure.
import { has, add } from './inventory.js';
import { hasTool } from './skills.js';
import { isRepaired } from './repair.js';
import { remyOpen } from './debut.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const OVEN_COST = { stone: 30, wood: 15 };
export const restoQ = S => (S.resto ||= { asked: false, oven: false, knife: false });

function giveKnife(g, n) {
  const S = g.S, q = restoQ(S);
  q.knife = true;
  if (!hasTool(S, 'knife')) { S.tools = { ...S.tools, knife: 1 }; S.sel = 'knife'; }   // jamais deux fois le même outil
  g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.resto.recuCouteauFleurs); g.bus.emit('inv');
}
// Parler au cuistot : demande, rappel, ou remerciements + couteau. Renvoie true si la quête a parlé.
export function cuistotTalk(g, n) {
  if (!remyOpen(g.S)) return false;   // 18/12 : Remy, le couteau et le chaudron viennent après la semaine du Maire (debut.js)
  const S = g.S, q = restoQ(S), say = (lines, extra) => g.bus.emit('say', { name: n.name, color: n.color, voice: n.voice, lines, ...extra });
  if (q.knife || (S.quests && S.quests.fete && S.quests.fete.done)) {   // 20/11 : quête « La cuisine du chef » : il offre le plan du chaudron (23/11 : dès le lendemain de la fête, pour cuisiner dès le jour 2)
    if ((S.recipes || []).includes('chaudron') || !n.chaudron) { if (!q.knife) return cuistotOven(g, n, q, say); return false; }
    S.recipes = [...(S.recipes || []), 'chaudron']; (S.quests ||= {}).cuisine = { plan: true };
    say(n.chaudron, { onEnd: () => { g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.resto.nouvelleRecetteChaudron); } }); return true;
  }
  return cuistotOven(g, n, q, say);
}
// La quête du four (couteau)
function cuistotOven(g, n, q, say) {
  if (q.oven) { say(n.thanks, { onEnd: () => giveKnife(g, n) }); return true; }
  if (!q.asked) { q.asked = true; say(n.ask); return true; }
  say([n.reminder]); return true;
}
// Toucher le four : avec le marteau et le matériel, il est réparé.
export function repairOven(g) {
  const S = g.S, q = restoQ(S);
  if (q.oven) { g.bus.emit('toast', MSG.resto.fourChauffeCuistot); return 'ok'; }
  if (S.sel !== 'hammer') { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.resto.fourEstFissure); return 'need'; }
  const miss = Object.entries(OVEN_COST).filter(([k, n]) => !has(S, k, n));
  if (miss.length) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', fill(MSG.resto.pourReparerFour, { stone: OVEN_COST.stone, wood: OVEN_COST.wood, stone2: S.inv.stone || 0, wood2: S.inv.wood || 0 })); return 'missing'; }
  for (const [k, n] of Object.entries(OVEN_COST)) add(g, k, -n);
  q.oven = true; q.asked = true;
  g.bus.emit('swing', 'hammer'); g.bus.emit('sfx', 'craft'); g.bus.emit('toast', MSG.resto.fourEstRepare);
  g.bus.emit('ovenFixed');
  return 'fixed';
}

// Farmwest (lot 6) : Harry Fordson, le charpentier, apprend à faire le coffre une fois la cabane retapée (quête principale).
export function harryTalk(g, n) {
  return false;   // 18/11 : le plan du coffre s'achète chez lui (quête secondaire), il ne l'apprend plus gratuitement
  const S = g.S;
  if ((S.recipes || []).includes('chest') || !isRepaired(S, 'house')) return false;
  S.recipes = [...(S.recipes || []), 'chest'];
  g.bus.emit('say', { name: n.name, title: n.title, color: n.color, voice: n.voice, lines: n.chest });
  g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.resto.nouvelleRecetteCoffre);
  return true;
}
