// 18/12 (décisions de l'utilisateur) : début au rythme du joueur, plus au jour ni au niveau. Courriers qui suivent ses progrès :
// pioche contre la grange le lendemain de la première vente, graines du premier champ une fois la cabane retapée, lettre de Rouky
// au premier os, faucille avec le premier blé mûr (💡 envoyée par l'étal du marché), coup de pouce de Hailey (💡 rien n'avance
// pendant 2 jours), Remy et son four le matin qui suit la dernière lettre du Maire (💡). Vieilles parties : rien ne change. Logique pure.
import { debut2, dayNo, week1Fini, W, WEEK1 } from './week1.js';
import { isRepaired } from './repair.js';
import { isRipe } from './farming.js';
import { DEBUT_TXT } from '../data/debut.js';
import { MSG } from '../data/messages.js';

export const NUDGE_DAYS = 2;   // 💡
const D = S => (S.debut ||= {});
const sold = S => (S.stand && S.stand.log ? S.stand.log.length : 0);
export { pickVisible } from './rythme.js';
// Dernier jour où quelque chose a avancé (lettre lue ou réussie).
const lastProgress = S => { const w = W(S); return Math.max(w.start || 0, ...Object.values(w.readDay || {}), ...Object.values(w.doneDay || {})); };
// Remy, le couteau et le chaudron : après la semaine du Maire.
export const remyOpen = S => !debut2(S) || !!(S.mail && S.mail.remy) || !!(S.resto && (S.resto.asked || S.resto.knife)) || (S.recipes || []).includes('chaudron');

export function debutTick(g) {
  const S = g.S; if (!debut2(S)) return 0;
  const d = D(S), m = (S.mail ||= {}), j = dayNo(S), w = W(S); let n = 0;
  const post = (k, msg) => { m[k] = true; g.bus.emit('toast', MSG.debut[msg]); n++; };
  if (d.pickDay == null && sold(S) >= 1) d.pickDay = j;
  if (d.pickDay != null && j > d.pickDay && !d.pickSaid && !(S.tools && S.tools.pick)) { d.pickSaid = true; g.bus.emit('toast', MSG.debut.piocheGrange); }
  if (!m.seeds && isRepaired(S, 'house')) post('seeds', 'lettreChamp');
  if (!m.rouky && !(S.tools && S.tools.rod) && (S.inv && S.inv.bone > 0)) post('rouky', 'lettreRouky');
  if (!m.faucille && !(S.tools && S.tools.sickle) && Object.values(S.plots || {}).some(p => p && isRipe(p, g.now()))) post('faucille', 'lettreFaucille');
  if (!m.hailey && w.got > 0 && !week1Fini(S) && j - lastProgress(S) >= NUDGE_DAYS) post('hailey', 'lettreHailey');
  if (!m.remy && week1Fini(S) && j > ((w.doneDay || {})[WEEK1.length - 1] ?? 0)) post('remy', 'lettreRemy');
  return n;
}
export const debutUnread = S => { const m = S.mail || {}; return ['faucille', 'hailey', 'remy'].some(k => m[k] && !m[k + 'Read']); };
// Lecture à la boîte aux lettres (mail.js). Renvoie la clé lue, ou null.
export function readDebut(g) {
  const S = g.S, m = (S.mail ||= {});
  const say = (k, color) => { m[k + 'Read'] = true; g.bus.emit('say', { name: DEBUT_TXT[k + 'Titre'], color, lines: DEBUT_TXT[k] }); g.bus.emit('sfx', 'ui'); return k; };
  if (m.faucille && !m.faucilleRead) {
    if (!(S.tools && S.tools.sickle)) { S.tools = { ...S.tools, sickle: 1 }; S.sel = 'sickle'; g.bus.emit('toast', MSG.debut.recuFaucille); g.bus.emit('inv'); }
    return say('faucille', '#e6c34a');
  }
  if (m.hailey && !m.haileyRead) return say('hailey', '#7cc8c0');
  if (m.remy && !m.remyRead) return say('remy', '#e6c34a');
  return null;
}
