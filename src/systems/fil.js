// 17/12 : le fil rouge (data/fil.js) : témoins, enquête, trappe, cave, fin. L'état vit dans S.quests.ghost (avec fantome.js). Logique pure.
import { TOWN_AVENUE, TOWN_SHOPS_ROW } from '../world/scenes.js';
import { CHAPITRES, TRACES, LETTRE, TEMOINS, ENQUETEURS, BESOIN, TRAPPES, CAVE, CAVE_SPAWN, CAVE_COFFRE, FIL, JOURNAL, JOURNAL_TXT } from '../data/fil.js';
import { ghostQ } from './ghost.js';
import { levelOf } from './level.js';
import { add } from './inventory.js';
import { fill } from '../data/messages.js';

const lvl = S => levelOf(S.pxp || 0), NIV = id => CHAPITRES.find(c => c.id === id).niv;
const ouvert = { f: () => false };   // branché par quests.js : ce chapitre est-il ouvert ?
export const brancheChapitres = f => { ouvert.f = f; };
const ch = (S, id) => ouvert.f(S, id);
export const nbTraces = S => TRACES.filter(t => (lu(S).traces || {})[t.id]).length;
const dayNo = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
const lu = S => (S.quests && S.quests.ghost) || {};
const entendus = S => lu(S).dit || {};
export const nbTemoins = (S, k) => Object.keys(TEMOINS).filter(id => TEMOINS[id] === k && entendus(S)[id]).length;
export const nbIndices = S => ENQUETEURS.filter(id => entendus(S)[id]).length;
export const ch3Fini = S => nbTemoins(S, 'f') >= BESOIN.f && nbTemoins(S, 'h') >= BESOIN.h;
// Ce que cet habitant peut nous apprendre maintenant : 'temoin', 'indice', 'aveu', ou null.
export function aDire(S, id) {
  const q = lu(S), d = entendus(S);
  if (TEMOINS[id] && !d[id] && q.vu && !ch3Fini(S) && nbTemoins(S, TEMOINS[id]) < BESOIN[TEMOINS[id]] && ch(S, 'fil3')) return 'temoin';
  if (ENQUETEURS.includes(id) && !d[id] && q.parle && !q.doute && ch(S, 'fil5')) return 'indice';
  if (id === 'rouky' && !q.abriPaye && !q.abriCasse && q.aveuNon !== dayNo(S) && ch(S, 'fil6')) return 'aveu';
  if (id === 'luna' && q.malle && !q.compris && ch(S, 'preuve')) return 'preuve';
  return null;
}
const fini = { f: () => false };   // branché par quests.js : ce chapitre est-il fini ?
export const brancheFini = f => { fini.f = f; };
{ const j = JOURNAL.find(p => p.scene === 'town'); if (j) Object.assign(j, { x: TOWN_AVENUE[0], y: TOWN_SHOPS_ROW[0] + 1 }); }   // sur la grande avenue, au croisement de la rue du bas   // 18/12 : centre-ville resserré
const pense = (g, lines, onEnd) => g.bus.emit('say', { name: g.S.name, color: '#ffdf8a', lines, ...(onEnd ? { onEnd } : {}) });
// L'habitant parle (avant sa conversation du jour). Renvoie true s'il avait quelque chose à dire.
export function filTalk(g, id, say, prix = 1000, choix = ['Payer', 'Plus tard.'], textes = {}) {
  const S = g.S, k = aDire(S, id); if (!k) return false; const q = ghostQ(S);
  if (k === 'aveu') {
    q.aveu = true;
    say(FIL.rouky, { choices: choix, onChoose: i => {
      if (i !== 0) { q.aveuNon = dayNo(S); return; }
      if ((S.money || 0) < prix) { q.aveuNon = dayNo(S); say(textes.pas); return; }
      S.money -= prix; q.abriPaye = true; say(textes.ok); } });
    return true;
  }
  if (k === 'preuve') { say(FIL.preuve_luna, { onEnd: () => { q.compris = true; g.bus.emit('sfx', 'levelup'); pense(g, FIL.compris); } }); return true; }
  (q.dit ||= {})[id] = 1; g.bus.emit('sfx', 'collect');
  if (k === 'temoin') { say(FIL['temoin_' + id], { onEnd: () => { if (ch3Fini(S) && !q.deux) { q.deux = true; pense(g, FIL.deuxAffaires); } } }); return true; }
  const n = nbIndices(S), fini = n >= BESOIN.enquete; if (fini) q.doute = true;
  say(FIL['indice_' + id], { onEnd: () => { if (fini) { g.bus.emit('sfx', 'levelup'); pense(g, FIL.doute); } else g.bus.emit('toast', fill(FIL.piste, { n, max: BESOIN.enquete })); } });
  return true;
}
// ---------- La trappe et la cave ----------
export const trappeIci = S => TRAPPES[S.scene] || null;
export const trappeAt = (S, x, y) => { const t = trappeIci(S); return !!t && t.x === x && t.y === y; };
export function filAct(g, tx, ty, enter) {
  const S = g.S;
  if (trappeAt(S, tx, ty)) {
    const q = lu(S);
    if (!q.malle) { pense(g, FIL.trappe); g.bus.emit('sfx', 'denied'); return 'trappe'; }
    if (!q.cave && !ch(S, 'fil7')) { pense(g, FIL.trappeTropTot); return 'trappe'; }
    const premiere = !q.cave; ghostQ(S).cave = true; g.bus.emit('sfx', 'door');
    if (enter) enter(g, CAVE, { ...CAVE_SPAWN }); if (premiere) pense(g, FIL.cave); return 'cave';
  }
  if (S.scene === CAVE && Math.abs(tx - CAVE_COFFRE.x) <= 1 && ty === CAVE_COFFRE.y) {
    const q = ghostQ(S); if (q.reste) { pense(g, FIL.caveVide); return 'caveVide'; }
    q.reste = true; add(g, 'squelette', 1); g.bus.emit('sfx', 'stars'); pense(g, FIL.reste); return 'reste';
  }
  return null;
}
// ---------- La fin : tout le village autour du mausolée, jusqu'à minuit ----------
export const finEnCours = S => lu(S).finJour === dayNo(S);
export const filFini = S => !!lu(S).mausolee;
export function placeFin(S, id, places) {
  if (!finEnCours(S) || id === 'redrhum' || !places.length) return null;
  const tete = ['chef', 'rouky', 'myst'].indexOf(id); let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return places[tete >= 0 ? tete : 3 + h % Math.max(1, places.length - 3)] || null;
}
export function sceneFin(g, npcs) {
  const S = g.S; ghostQ(S).finJour = dayNo(S);
  const suite = [['chef', FIL.fin_chef], ['rouky', FIL.fin_rouky], [null, FIL.fin_melodie], ['myst', FIL.fin_myst]];
  const joue = i => {
    if (i >= suite.length) { g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', FIL.finToast); return; }
    const [id, lines] = suite[i], n = id && npcs && npcs[id];
    g.bus.emit('say', { name: id ? (n ? n.name : '') : '👻 Mélody', color: n ? n.color : '#bfe8ff', voice: n && n.voice, lines: lines.map(l => l.replace('{prénom}', S.name || '')), onEnd: () => joue(i + 1) });
  };
  joue(0);
}
// Anciennes parties : ce qui était déjà fait dans l'ancienne quête du fantôme reste fait.
export function initFil(S) {
  const q = lu(S); if (!S.quests || !S.quests.ghost) return;
  if (!q.fil2) { q.fil2 = 1; const pg = ids => { for (const p of JOURNAL) if (ids.includes(p.ch)) (q.pages ||= {})[p.id] ||= 1; };   // chapitres déjà passés avant le journal : leurs pages sont lues
    if (q.sourd || q.parle) pg(['cabane', 'fil2']); if (q.parle) pg(['fil3', 'fil4']); if (q.compris) pg(['fil5']); if (q.malle || q.abriCasse) pg(['fil6']); if (q.rendu) pg(['fil7']); }
  if (!q.fil) { q.fil = 1;
  const tous = ids => { q.dit ||= {}; for (const id of ids) q.dit[id] = 1; };
  if (q.parle) { tous(Object.keys(TEMOINS)); q.deux = true; }
  if (q.abriPaye || q.abriCasse) { tous(ENQUETEURS); q.compris = q.aveu = true; }
  if (q.abriCasse) { q.malle = true; if ((S.inv && S.inv.squelette) || q.rendu) q.cave = q.reste = true; } }
  if (!q.fil10) { q.fil10 = 1;   // 18/12 : 10 chapitres. Une partie déjà avancée garde sa place (chapitres nouveaux comptés faits s'ils sont dépassés).
    const pg = ids => { for (const p of JOURNAL) if (ids.includes(p.ch)) (q.pages ||= {})[p.id] = 1; };
    if (q.compris && !q.doute) { q.doute = 1; q.traces = { t1: 1, t2: 1 }; pg(['fil5', 'dale']); if (q.aveu || q.abriPaye || q.abriCasse) pg(['fil6']); if (q.malle || q.abriCasse) { q.pere = 1; pg(['fil6', 'preuve', 'pere']); } }
    (q.fin ||= {}); for (const c of CHAPITRES) if (fini.f(S, c.id)) q.fin[c.id] ??= dayNo(S) - 99; }
}
// ---------- Le journal de Mélody : des pages à des endroits précis, imposées par la quête ----------
export const pageLue = (S, id) => !!(lu(S).pages && lu(S).pages[id]);
export const pagesLues = S => JOURNAL.filter(p => pageLue(S, p.id));
export const pagesIci = S => JOURNAL.filter(p => p.scene === S.scene && !pageLue(S, p.id) && ouvert.f(S, p.ch));
const pres = (S, o) => o.scene === S.scene && Math.hypot(o.x + .5 - S.x, o.y + .6 - S.y) < 1.2;
export const tracesIci = S => ch(S, 'dale') ? TRACES.filter(t => t.scene === S.scene && !(lu(S).traces || {})[t.id]) : [];
export const lettreIci = S => ch(S, 'pere') && !lu(S).pere && LETTRE.scene === S.scene;
export function journalTick(g) {
  const S = g.S, t = tracesIci(S).find(o => pres(S, o));
  if (t) { const q = ghostQ(S); (q.traces ||= {})[t.id] = 1; g.bus.emit('sfx', 'collect'); const n = nbTraces(S);
    pense(g, [t.t], () => { g.bus.emit('toast', fill(FIL.trace, { n, max: TRACES.length })); if (n >= TRACES.length) pense(g, FIL.rouky_piste); }); return t.id; }
  if (lettreIci(S) && pres(S, LETTRE)) { ghostQ(S).pere = true; g.bus.emit('sfx', 'levelup'); pense(g, FIL.lettre); return 'lettre'; }
  const p = pagesIci(S).find(o => Math.hypot(o.x + .5 - S.x, o.y + .6 - S.y) < 1.2); if (!p) return null;
  const q = ghostQ(S); (q.pages ||= {})[p.id] = 1; g.bus.emit('sfx', 'levelup');
  g.bus.emit('say', { name: JOURNAL_TXT.titre, color: '#e8d8b0', lines: ['« ' + p.t + ' »'], onEnd: () => g.bus.emit('toast', fill(JOURNAL_TXT.trouve, { n: pagesLues(S).length, max: JOURNAL.length })) }); return p.id;
}
const pagesDe = ch => JOURNAL.filter(p => p.ch === ch).map(p => ({ id: p.id, t: p.ou, done: S => pageLue(S, p.id) }));
// ---------- Les chapitres (quests.js) ----------
export const CH_STEPS = {
  fil2: [
    { id: 'voir', t: 'Suivre les pleurs, la nuit, jusqu’au vieux cimetière (au nord de la ferme, par le sentier)', done: S => !!lu(S).vu },
    { id: 'sourd', t: 'Essayer de parler au fantôme', done: S => !!lu(S).sourd || !!lu(S).parle }
  ],
  fil3: [
    { id: 'femme', t: 'Écouter 2 habitants parler d’une jeune femme disparue (Jade, Hailey, Franck)', done: S => nbTemoins(S, 'f') >= BESOIN.f },
    { id: 'homme', t: 'Écouter 2 habitants parler d’un prospecteur disparu (Ed, Harry, Jojo)', done: S => nbTemoins(S, 'h') >= BESOIN.h }
  ],
  fil4: [
    { id: 'gb', t: 'Demander un Ghostbuster à Igor : 5 minerais de fer, 30 pierres, 1 rubis, 1 émeraude (les filons de la carrière et de la caverne)', done: S => !!lu(S).parle || !!(S.inv && S.inv.ghostbuster) },
    { id: 'parle', t: 'Retourner au cimetière et parler au fantôme', done: S => !!lu(S).parle }
  ],
  fil5: [
    { id: 'indices', t: 'Réunir 4 indices sur Mélody et Dale (Luna, Mary, Igor, Remy, Suzie)', done: S => nbIndices(S) >= BESOIN.enquete || !!lu(S).doute }
  ],
  dale: TRACES.map(t => ({ id: t.id, t: t.ou, done: S => !!(lu(S).traces || {})[t.id] })),
  fil6: [
    { id: 'aveu', t: 'Faire parler Rouky, à la cabane du pêcheur', done: S => !!lu(S).aveu || !!lu(S).abriPaye },
    { id: 'abri', t: 'Payer Rouky (1 000 $) et démolir son abri à la pioche (500 coups)', done: S => !!lu(S).abriCasse },
    { id: 'malle', t: 'Ouvrir la malle de Dale', done: S => !!lu(S).malle }
  ],
  preuve: [{ id: 'compris', t: 'Demander à Luna, à la mairie, un papier signé de la main de Dale', done: S => !!lu(S).compris }],
  pere: [{ id: 'lettre', t: LETTRE.ou, done: S => !!lu(S).pere }],
  fil7: [
    { id: 'cave', t: 'Ouvrir la trappe de ta maison et descendre à la cave', done: S => !!lu(S).cave },
    { id: 'reste', t: 'Retrouver Mélody', done: S => !!lu(S).reste },
    { id: 'rendu', t: 'La ramener au cimetière', done: S => !!lu(S).rendu },
    { id: 'mausolee', t: 'Lui bâtir un mausolée dans la zone résidentielle (200 bois, 300 pierres, au marteau)', done: S => !!lu(S).mausolee }
  ]
};
for (const ch in CH_STEPS) CH_STEPS[ch] = ch === 'fil7' ? [CH_STEPS[ch][0], ...pagesDe(ch), ...CH_STEPS[ch].slice(1)] : [...CH_STEPS[ch], ...pagesDe(ch)];
export const PAGE_CABANE = pagesDe('cabane');
export const nuitEntendue = S => !!lu(S).n3 || !!lu(S).vu;
export { NIV, lvl as niveauFil };
