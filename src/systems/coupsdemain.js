// 17/12 (demande de l'utilisateur, docs/COUPS-DE-MAIN.md) : les coups de main. Un par jour au plus dans tout le village, jamais plus de
// deux jours de suite sans, tirés sans remise ; rien les jours de fête ni pendant une scène de l'histoire (jours non comptés).
// Les routines ne changent pas : le matin, on regarde où chacun sera arrêté dans la journée, et on ne tire que ce qui est possible.
// État : S.coups = { vus: { id: fois }, sans, jour, id, scene, de, a, fait }. Logique pure (g.rnd, g.now, pas de DOM).
import { COUPS, COUP_PAR_ID, COUPS_TXT, COUP_LIEUX, COUP_PTS, COUP_MIN, COUP_FIN, COUP_CHANCE, COUP_SANS_MAX, BAGUE_CHANCE } from '../data/coupsdemain.js';
import { OUT_FROM, OUT_TO } from '../data/npcs.js';
import { TOWN_B, townDoorX } from '../world/scenes.js';
import { placeNPC } from './social.js';
import { wantsTalk } from './offres.js';
import { finEnCours } from './fil.js';
import { feteDuJour } from './fetes.js';
import { introDone, feteDone, feteOn } from './fete.js';
import { counterOpen } from './counters.js';
import { franckAtSaloon } from './saloon.js';
import { chasing } from './bynou.js';
import { zoneOpen as golgoOuvert } from './golgolas.js';
import { forestOpen } from './blockers.js';
import { lonyQ } from './ecole.js';
import { add } from './inventory.js';
import { bump } from './stats.js';
import { fill } from '../data/messages.js';
import { genre } from '../core/genre.js';

const dayNum = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
const etat = S => (S.coups ||= { vus: {}, sans: 0, jour: 0, id: null });
const mouille = S => ['rain', 'storm', 'snow'].includes(S.weather);
export const jourSansCoup = S => !introDone(S) || !feteDone(S) || feteOn(S) || !!feteDuJour(S) || finEnCours(S);
// Les habitants cachés (carrière, plage, elfe, mage, Lony) ne demandent rien avant qu'on les ait rencontrés.
const A_RENCONTRER = ['mineur', 'rouky', 'golgolas', 'merlin', 'lony'];
const connu = (S, id) => !A_RENCONTRER.includes(id) || !!(S.social && S.social[id] && S.social[id].talks > 0);
// Peut-on entrer dans ce lieu à cette minute ?
function ouvert(S, scene) {
  if (scene === 'golgolas') return golgoOuvert(S);
  if (scene === 'foret') return forestOpen(S);
  if (scene === 'buisson') return !!lonyQ(S).entre;
  if (scene === 'musee_int') return counterOpen(S, 'museum');
  return /^shop_/.test(scene) ? counterOpen(S, scene.slice(5)) : true;
}
// Les moments de la journée où un habitant est arrêté quelque part : [{ scene, x, y, de, a }]. On joue sa routine sur une copie.
export function sejours(npc, S, pas = 10) {
  const T = { ...S, scene: 'none', social: { ...S.social, [npc.id]: { ...(S.social && S.social[npc.id]) } } }, n = { ...npc }, out = [];
  for (let m = Math.max(360, Math.ceil((S.minute || 360) / pas) * pas); m <= COUP_FIN; m += pas) {
    T.minute = m; placeNPC(n, T, OUT_FROM, OUT_TO);
    if (n.id === 'franck') franckAtSaloon({ S: T, npcs: { franck: n } });
    const d = out[out.length - 1], bon = n.scene && n.scene !== 'none' && !n.walking && (!n.sleeping || n.napping) && !(n.id === 'jade' && chasing(T)) && ouvert(T, n.scene);
    if (d && d.ok && bon && d.scene === n.scene && Math.abs(d.x - n.x) + Math.abs(d.y - n.y) < .1) d.a = m;
    else out.push({ ok: bon, scene: n.scene, x: n.x, y: n.y, de: m, a: m });
  }
  return out.filter(s => s.ok && s.a > s.de);
}
// Où se tient Bynou quand il n'est pas devant chez lui : devant la porte d'une maison de la ville.
export function placeBynou(c) {
  const P = c && c.place; if (!P) return null;
  const b = TOWN_B[P.bat]; return { scene: P.scene, x: townDoorX(b) + 2.5, y: b.y + b.h + 1.2 };
}
// Tout ce qui est possible aujourd'hui : [{ c, scene, de, a }]
export function possibles(S, npcs) {
  const out = [], eau = mouille(S);
  for (const id of new Set(COUPS.map(c => c.qui))) {
    if (id === 'bynou') { if (!eau && S.minute < 1080) for (const c of COUPS.filter(k => k.qui === id)) out.push({ c, scene: c.ou[0], de: Math.max(540, S.minute), a: 1140 }); continue; }
    const n = npcs[id]; if (!n || !connu(S, id)) continue;
    const L = sejours(n, S);
    for (const c of COUPS) { if (c.qui !== id || (c.sec && eau)) continue;
      const s = L.filter(k => c.ou.includes(k.scene)).map(k => ({ ...k, de: Math.max(k.de, c.p.tard || c.tard || 0) })).filter(k => k.a - k.de >= COUP_MIN).sort((a, b) => (b.a - b.de) - (a.a - a.de))[0];
      if (s) out.push({ c, scene: s.scene, de: s.de, a: s.a }); }
  }
  return out;
}
// Le tirage du matin (une fois par jour). Renvoie l'identifiant tiré, ou null.
export function tirerCoup(g) {
  const S = g.S, E = etat(S), d = dayNum(S); if (E.jour === d) return E.id;
  const hier = E.id && COUP_PAR_ID[E.id] && COUP_PAR_ID[E.id].qui; E.avant = hier || E.avant || null;
  Object.assign(E, { jour: d, id: null, scene: null, de: 0, a: 0, fait: false });
  if (jourSansCoup(S)) return null;
  const force = E.sans >= COUP_SANS_MAX;
  if (!force && g.rnd() >= COUP_CHANCE) { E.sans++; return null; }
  const L = possibles(S, g.npcs), nb = c => E.vus[c.id] || 0, min = Math.min(...COUPS.filter(c => connu(S, c.qui)).map(nb));
  // sans remise : d'abord ceux qu'on a le moins vus. S'il n'en reste aucun de possible aujourd'hui, un jour sans (sauf après deux jours sans).
  let P = L.filter(k => nb(k.c) === min);
  if (!P.length && force && L.length) { const m = Math.min(...L.map(k => nb(k.c))); P = L.filter(k => nb(k.c) === m); }
  if (P.length > 1) { const Q = P.filter(k => k.c.qui !== E.avant); if (Q.length) P = Q; }   // pas deux fois de suite le même habitant
  if (!P.length) { E.sans++; return null; }
  const k = P[g.rnd() * P.length | 0];
  E.vus[k.c.id] = nb(k.c) + 1; E.sans = 0; Object.assign(E, { id: k.c.id, scene: k.scene, de: k.de, a: k.a });
  return k.c.id;
}
// Le coup de main du jour, tant qu'il est à faire (null sinon).
export function coupDuJour(S) {
  const E = S.coups; if (!E || !E.id || E.fait || E.jour !== dayNum(S) || S.minute >= E.a || jourSansCoup(S)) return null;
  return COUP_PAR_ID[E.id] || null;
}
export const coupEnCours = S => { const c = coupDuJour(S); return c && S.minute >= S.coups.de ? c : null; };
// L'habitant est-il là, arrêté, avec quelque chose à demander ?
export function coupIci(g, id) {
  const c = coupEnCours(g.S), n = g.npcs && g.npcs[id]; if (!c || c.qui !== id || !n) return null;
  return n.scene === g.S.coups.scene && !n.walking && (!n.sleeping || n.napping) ? c : null;
}
export const petiteMain = (g, id) => g.coupAvec !== id && !wantsTalk(g.S, id) && !!coupIci(g, id);
const repousse = g => g.now() - (g.coupNonT ?? -1e9) < 15000;   // « Pas maintenant » : la conversation ordinaire reprend un moment
export const coupPret = (g, id) => !repousse(g) && !wantsTalk(g.S, id) && !!coupIci(g, id);
export const bynouCoup = S => { const c = coupEnCours(S); return c && c.qui === 'bynou' ? c : null; };
// On lui parle : il demande, on dit oui (l'écran du geste s'ouvre) ou pas maintenant (sans conséquence, jusqu'au soir).
export function coupTalk(g, id, say) {
  if (!coupPret(g, id)) return false;
  proposer(g, COUP_PAR_ID[g.S.coups.id], say); return true;
}
export function bynouTalk(g) {
  const c = bynouCoup(g.S); if (!c || repousse(g)) return false;
  g.bus.emit('sfx', 'meow'); proposer(g, c, (lines, extra) => g.bus.emit('say', { name: '🐈 Bynou', color: '#e8c48a', lines, ...extra })); return true;
}
function proposer(g, c, say) {
  say([c.dit], { choices: [COUPS_TXT.oui, COUPS_TXT.non], onChoose: i => {
    if (i !== 0) { g.coupNonT = g.now(); return; }
    g.coupAvec = c.qui;   // il attend sur place pendant le coup de main (main.js)
    g.bus.emit('minijeu', { jeu: 'coup', titre: COUPS_TXT.titre, coup: c, npcs: g.npcs, scene: g.S.scene, hero: g.S.look, tr: t => genre(t, g.S), son: s => g.bus.emit('sfx', s), onFin: ok => { g.coupAvec = null; if (ok) finirCoup(g, c.id, say); } });
  } });
}
export function finirCoup(g, id, say) {
  const S = g.S, E = etat(S), c = COUP_PAR_ID[id]; if (!c || E.id !== id || E.fait) return false;
  E.fait = true; bump(g, 'coups'); g.bus.emit('sfx', 'levelup');
  for (const q of c.qui === 'bynou' ? ['ed', 'suzie', 'jade'] : [c.qui]) { const r = S.social && S.social[q]; if (r) r.points = (r.points || 0) + (c.qui === 'bynou' ? Math.round(COUP_PTS / 3) : COUP_PTS); }
  const bague = !!c.p.bague && g.rnd() < BAGUE_CHANCE, n = g.npcs && g.npcs[c.qui]; if (bague) add(g, 'bague_perdue', 1);
  const fin = () => { g.bus.emit('toast', c.qui === 'bynou' ? COUPS_TXT.bynouFait : fill(COUPS_TXT.fait, { nom: n ? n.name : '' })); if (bague) g.bus.emit('toast', COUPS_TXT.bague); };
  if (say) say([c.fin], { onEnd: fin }); else fin();
  return true;
}
// Le petit mot du panneau d'affichage : { mot, nom, lieu, etat: 'ouvert' | 'fait' | 'fini' }, ou null (rien aujourd'hui).
const heure = m => `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`;
export function motDuPanneau(S, npcs = {}) {
  const E = S.coups; if (!E || !E.id || E.jour !== dayNum(S) || (jourSansCoup(S) && !E.fait)) return null;
  const c = COUP_PAR_ID[E.id]; if (!c) return null; const n = npcs[c.qui];
  return { mot: c.mot, nom: n ? n.name : 'Bynou', lieu: fill(COUPS_TXT.lieu, { lieu: COUP_LIEUX[E.scene] || '', de: heure(E.de), a: heure(E.a) }), etat: E.fait ? 'fait' : S.minute >= E.a ? 'fini' : 'ouvert' };
}
