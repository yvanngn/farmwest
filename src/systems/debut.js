// 18/12 (décisions de l'utilisateur) : début au rythme du joueur, plus au jour ni au niveau. Courriers qui suivent ses progrès :
// pioche contre la grange le lendemain de la première vente, graines du premier champ une fois la cabane retapée, lettre de Rouky
// au premier os. 18/12 (13 h 41) : faucille achetée chez Igor (200 $, un message le dit au premier blé mûr) ; coup de pouce de
// Hailey après 2 jours sans progrès, à chaque étape, qui rappelle ce qui manque ; Remy et son four après la première récolte de blé.
// Vieilles parties : rien ne change. Logique pure.
import { debut2, dayNo, W, WEEK1 } from './week1.js';
import { isRepaired } from './repair.js';
import { isRipe } from './farming.js';
import { stats } from './stats.js';
import { level } from './level.js';
import { DEBUT_TXT } from '../data/debut.js';
import { MSG } from '../data/messages.js';

export const NUDGE_DAYS = 2;        // 💡
export const FAUCILLE_PRIX = 200;   // décision de l'utilisateur (18/12)
const D = S => (S.debut ||= {});
const sold = S => (S.stand && S.stand.log ? S.stand.log.length : 0);
export { pickVisible } from './rythme.js';
// Dernier jour où quelque chose a avancé (lettre lue ou réussie).
const lastProgress = S => { const w = W(S); return Math.max(w.start || 0, ...Object.values(w.readDay || {}), ...Object.values(w.doneDay || {})); };
const bleRecolte = S => ((stats(S).harvest || {}).wheat || 0) > 0;
// Remy, le couteau et le chaudron : après la première récolte de blé (Remy a besoin de farine).
export const remyOpen = S => !debut2(S) || !!(S.mail && S.mail.remy) || !!(S.resto && (S.resto.asked || S.resto.knife)) || (S.recipes || []).includes('chaudron');
// Étape en cours où le joueur peut être bloqué : lettre lue, pas encore réussie (sinon -1).
export const etapeEnCours = S => { const w = W(S), i = w.read - 1; return i >= 0 && i < WEEK1.length && !(w.done || []).includes(i) ? i : -1; };

export function debutTick(g) {
  const S = g.S; if (!debut2(S)) return 0;
  const d = D(S), m = (S.mail ||= {}), j = dayNo(S); let n = 0;
  const post = (k, msg) => { m[k] = true; g.bus.emit('toast', MSG.debut[msg]); n++; };
  if (d.pickDay == null && sold(S) >= 1) d.pickDay = j;
  if (d.pickDay != null && j > d.pickDay && !d.pickSaid && !(S.tools && S.tools.pick)) { d.pickSaid = true; g.bus.emit('toast', MSG.debut.piocheGrange); }
  if (!m.seeds && isRepaired(S, 'house')) post('seeds', 'lettreChamp');
  if (!m.rouky && !(S.tools && S.tools.rod) && (S.inv && S.inv.bone > 0)) post('rouky', 'lettreRouky');
  else if (!m.rouky && !(S.tools && S.tools.rod) && level(S) >= 4) post('rouky', 'lettreRoukyNiveau');   // 25/12 : l'os n'existe plus avant la quête (14/12) : la lettre de Rouky arrive au niveau 4, sinon la canne à pêche était introuvable
  if (!d.faucilleSaid && !(S.tools && S.tools.sickle) && Object.values(S.plots || {}).some(p => p && isRipe(p, g.now()))) { d.faucilleSaid = true; g.bus.emit('toast', MSG.debut.igorFaucille); n++; }
  const i = etapeEnCours(S);
  if (i >= 0 && !(d.hailey || []).includes(i) && (!m.hailey || m.haileyRead) && j - lastProgress(S) >= NUDGE_DAYS) { d.hailey = [...(d.hailey || []), i]; d.haileyStep = i; m.haileyRead = false; post('hailey', 'lettreHailey'); }
  if (!m.remy && bleRecolte(S)) post('remy', 'lettreRemy');
  return n;
}
// Forge d'Igor : acheter la faucille (200 $).
export const faucilleEnVente = S => !(S.tools && S.tools.sickle);
export function buyFaucille(g) {
  const S = g.S; if (!faucilleEnVente(S)) return false;
  if ((S.money || 0) < FAUCILLE_PRIX) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.debut.faucilleCher); return false; }
  S.money -= FAUCILLE_PRIX; S.tools = { ...S.tools, sickle: 1 }; S.sel = 'sickle';
  g.bus.emit('sfx', 'buy'); g.bus.emit('toast', MSG.debut.recuFaucille); g.bus.emit('inv');
  return true;
}
export const debutUnread = S => { const m = S.mail || {}; return ['faucille', 'hailey', 'remy'].some(k => m[k] && !m[k + 'Read']); };
// Lecture à la boîte aux lettres (mail.js). Renvoie la clé lue, ou null.
export function readDebut(g) {
  const S = g.S, m = (S.mail ||= {});
  const say = (k, color, lines = DEBUT_TXT[k]) => { m[k + 'Read'] = true; g.bus.emit('say', { name: DEBUT_TXT[k + 'Titre'], color, lines }); g.bus.emit('sfx', 'ui'); return k; };
  if (m.faucille && !m.faucilleRead) {   // parties de la nuit du 18/12 : la faucille déjà envoyée par courrier
    if (!(S.tools && S.tools.sickle)) { S.tools = { ...S.tools, sickle: 1 }; S.sel = 'sickle'; g.bus.emit('toast', MSG.debut.recuFaucille); g.bus.emit('inv'); }
    return say('faucille', '#e6c34a');
  }
  if (m.hailey && !m.haileyRead) { const k = (S.debut || {}).haileyStep; return say('hailey', '#7cc8c0', DEBUT_TXT.haileyEtapes[k] || DEBUT_TXT.hailey); }
  if (m.remy && !m.remyRead) return say('remy', '#e6c34a');
  return null;
}
