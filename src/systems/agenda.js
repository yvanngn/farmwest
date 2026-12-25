// 25/12 : savoir quoi faire. agenda(S, now) : les 3-4 choses utiles du jour, tirées de l'état réel de la partie ;
// histoirePrete(S, id) : un habitant a une étape d'histoire ou une scène de cœurs à jouer (repère ❗ au-dessus de lui).
// bilan(S, avant) : le résumé de la journée au coucher. Logique pure.
import { AGENDA_TXT as T } from '../data/agenda.js';
import { fill } from '../data/messages.js';
import { isRipe } from './farming.js';
import { hearts, heartSceneDue } from './social.js';
import { raoulToday } from './raoul.js';
import { feteDuJour, FETES } from './fetes.js';
import { BIRTHDAYS, NAMES } from '../data/birthdays.js';
import { JOJO_ETAPES } from '../data/jojo.js';
import { HARRY_ETAPES } from '../data/harry.js';
import { SARA_ETAPES } from '../data/sara.js';
import { REMY_ETAPES } from '../data/remy.js';
import { IGOR_ETAPES } from '../data/igor.js';
import { HAILEY_ETAPES } from '../data/hailey.js';
import { MYST_ETAPES } from '../data/myst.js';
import { MANU_ETAPES } from '../data/manu.js';
import { SIMPLET_ETAPES } from '../data/simplet.js';
import { ED2_ETAPES } from '../data/ed2.js';
import { ED_ETAPES } from '../data/ed.js';
import { LUNA_ETAPES, FRANCK_ETAPES } from '../data/lunafranck.js';
import { SUZIE_ETAPES, JADE_ETAPES } from '../data/famille.js';
import { COBAYES_SEMAINE } from '../data/sara.js';
import { defiSemaine } from './defis.js';
import { etatSucces } from './succes.js';
import { QUESTS, questVisible, questProgress } from './quests.js';
import { WEEK1 } from './week1.js';
export const completion = S => { const E = etatSucces(S), n = E.filter(s => s.ok).length; return { n, total: E.length, p: Math.round(100 * n / Math.max(1, E.length)) }; };
// habitant → [clé dans S, étapes]
export const HISTOIRES = { jojo: ['jojo', JOJO_ETAPES], harry: ['harry', HARRY_ETAPES], sara: ['sara', SARA_ETAPES], cuistot: ['remy', REMY_ETAPES], igor: ['igor', IGOR_ETAPES],
  hailey: ['hailey', HAILEY_ETAPES], myst: ['myst', MYST_ETAPES], chef: ['manu', MANU_ETAPES], mineur: ['simplet', SIMPLET_ETAPES], ed: ['ed2', ED2_ETAPES], cocher: ['ed', ED_ETAPES],
  luna: ['luna', LUNA_ETAPES], franck: ['franck', FRANCK_ETAPES], suzie: ['suzie', SUZIE_ETAPES], jade: ['jade2', JADE_ETAPES] };
const nomDe = id => NAMES[id] || ({ chef: 'Manuel', mineur: 'Simplet', cocher: 'Eastwood', ed: 'Ed', sara: 'Sara', jojo: 'Jojo', harry: 'Harry', cuistot: 'Remy' })[id] || id;
// une étape nouvelle (pas encore annoncée) ou une scène de cœurs : 'etape' | 'scene' | null
export function histoirePrete(S, id) {
  const r = S.social && S.social[id]; if (!r) return null;
  if (heartSceneDue(S, id)) return 'scene';
  const H = HISTOIRES[id]; if (!H) return null; const E = S[H[0]] || {}, c = hearts(r);
  const e = H[1].find(x => c >= x.h && !(E.fait && E.fait[x.id])); return e && !(E.vu && E.vu[e.id]) ? 'etape' : null;
}
export function agenda(S, now) {
  const L = [];
  const murs = Object.values(S.plots || {}).filter(p => { try { return isRipe(p, now); } catch { return false; } }).length;
  if (murs) L.push(fill(T.mur, { n: murs }));
  for (const id of Object.keys(S.social || {})) { const k = histoirePrete(S, id); if (k) L.push(fill(k === 'scene' ? T.scene : T.histoire, { nom: nomDe(id) })); if (L.length >= 5) break; }
  const f = feteDuJour(S); if (f) L.push(fill(T.fete, { fete: (FETES[f] && FETES[f].n) || f }));
  for (const [id, [sa, j]] of Object.entries(BIRTHDAYS)) if (sa === (S.season || 0) && j === S.day) L.push(fill(T.anniv, { nom: NAMES[id] || id }));
  if (raoulToday(S)) L.push(T.raoul);
  if (S.daily && !S.daily.done && S.daily.t) L.push(fill(T.daily, { quoi: S.daily.t }));
  if (S.sara && S.sara.fait && S.sara.fait.fin && (S.inv.cobaye || 0) < COBAYES_SEMAINE) L.push(fill(T.sara, { n: COBAYES_SEMAINE - (S.inv.cobaye || 0) }));
  const d = defiSemaine(S); if (d && !d.fini) L.push(fill(T.defi, { quoi: d.t, fait: d.fait, but: d.but }));
  return L.length ? L.slice(0, 6) : [T.rien];
}
// Résumé de la journée : différences entre deux relevés de stats (S.stats) et d'argent
export const releve = S => ({ money: S.money || 0, st: JSON.parse(JSON.stringify(S.stats || {})), coeurs: Object.values(S.social || {}).reduce((s, r) => s + hearts(r), 0) });
export function bilan(S, avant) {
  if (!avant) return []; const a = avant.st || {}, b = S.stats || {}, tot = v => typeof v === 'object' && v ? Object.values(v).reduce((s, x) => s + (+x || 0), 0) : (+v || 0), dif = k => Math.max(0, tot(b[k]) - tot(a[k])), L = [];
  const gain = (S.money || 0) - avant.money; if (gain > 0) L.push(fill(T.bilanArgent, { n: gain }));
  const c = releve(S).coeurs - avant.coeurs; if (c > 0) L.push(fill(T.bilanCoeurs, { n: c }));
  if (dif('harvest')) L.push(fill(T.bilanRecolte, { n: dif('harvest') }));
  if (dif('monsters')) L.push(fill(T.bilanMonstres, { n: dif('monsters') }));
  return L;
}
// 25/12 : journal des histoires : étapes déjà vécues et la prochaine (à combien de cœurs)
export function suiviHistoire(S, id) {
  const H = HISTOIRES[id]; if (!H) return null; const E = S[H[0]] || {}, faites = H[1].filter(e => E.fait && E.fait[e.id]).map(e => e.titre), suite = H[1].find(e => !(E.fait && E.fait[e.id]));
  return { faites, suite: suite ? { titre: (E.vu && E.vu[suite.id]) ? suite.titre : null, h: suite.h, enCours: !!(E.vu && E.vu[suite.id]) } : null };
}
// 25/12 : la ligne d'objectif (sous le coffret) : le but de la lettre du Maire en cours, sinon l'étape suivante de la 1re quête principale ouverte
export function objectif(S) {
  const w = S.week1 || {}, i = (w.read || 0) - 1;
  if (i >= 0 && i < WEEK1.length && !(w.done || []).includes(i)) { const G = (WEEK1[i].goals || []).find(x => { try { return !x.done(S); } catch { return false; } }); if (G) return G.t; }
  for (const id of Object.keys(QUESTS)) { const Q = QUESTS[id]; if (!Q.main || !questVisible(S, id)) continue; let p; try { p = questProgress(S, id); } catch { continue; } if (p.cur < Q.steps.length) return Q.steps[p.cur].t; }
  return null;
}
