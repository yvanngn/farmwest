// 19/12 : l'histoire d'Ed (data/ed.js) et la monture du héros. État dans S.ed = { fait, vu, ok, harnais } ; S.monture = { on }.
// ok[id] : l'action de l'étape est faite dans le monde (cheval approché, soigné, dressé) ; on le dit ensuite à Ed (fait[id]).
import { ED_ETAPES, ED_TXT as T, ED_PRIX, ED_CAROTTES, ED_TISANES, CHEVAL_ERRANT as CE, CHEVAL_ENCLOS as CN, HARNAIS, MONTURE_MULT } from '../data/ed.js';
import { SCENES, LAYOUTS } from '../world/scenes.js';
import { CHEMIN } from '../data/caverne.js';
import { fill } from '../data/messages.js';
import { genre } from '../core/genre.js';
import { aTout, prend, donne, etapeDe, pres } from './histoire.js';
const etat = S => { const E = (S.ed ||= {}); E.fait ||= {}; E.vu ||= {}; E.ok ||= {}; return E; };
export const etapeEd = (S, coeurs) => etapeDe(etat(S), ED_ETAPES, coeurs);
const dehors = S => !!(SCENES[S.scene] && SCENES[S.scene].outdoor);

/* ----- la monture ----- */
export const montureMult = S => (S.monture && S.monture.on ? MONTURE_MULT : 1);
export const aCheval = S => !!(S.monture && S.monture.on && dehors(S));
export function toggleMonture(g) {
  const S = g.S; if (!S.monture) return false;
  if (!S.monture.on && !dehors(S)) { g.bus.emit('toast', T.dedans); return false; }
  S.monture.on = !S.monture.on; g.bus.emit('sfx', 'ui'); g.bus.emit('toast', S.monture.on ? T.monte : T.descend); return true;
}

/* ----- le vieux cheval ----- */
// Où il est (null s'il n'est pas là) : il erre au nord-est du ranch, puis, soigné, attend dans l'enclos. t en secondes.
export function chevalEd(S, t) {
  const E = S.ed; if (!E || !E.vu || !E.vu.cheval || (E.fait && E.fait.confie)) return null;
  if (E.fait.soin) return { scene: CN.scene, x: CN.x, y: CN.y, f: false, moving: false };
  return { scene: CE.scene, x: CE.x + Math.sin(t * .21) * CE.ax, y: CE.y + Math.sin(t * .13) * CE.ay, f: Math.cos(t * .21) < 0, moving: true };
}
const jeu = (g, titre, aide, geste, p, fond, fin) => g.bus.emit('minijeu', { jeu: 'coup', titre, coup: { id: 'ed_' + geste, g: geste, aide, fond, p }, npcs: g.npcs, scene: g.S.scene, hero: g.S.look, tr: t => genre(t, g.S), son: s => g.bus.emit('sfx', s), onFin: ok => { if (ok) fin(); } });
export function finApproche(g) { const S = g.S, E = etat(S); if (E.ok.cheval || (S.inv.carrot || 0) < ED_CAROTTES) return false; prend(S, { carrot: ED_CAROTTES }); E.ok.cheval = 1; g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', T.approche); g.bus.emit('inv'); return true; }
export function finDressage(g) { const E = etat(g.S); if (E.ok.dressage) return false; E.ok.dressage = 1; g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', T.dresse); return true; }
// On arrive près du cheval : selon l'étape, on l'approche (carottes), on lui donne le remède, on le dresse.
export function toucheCheval(g) {
  const S = g.S, E = etat(S);
  if (!E.ok.cheval) {
    if ((S.inv.carrot || 0) < ED_CAROTTES) { g.bus.emit('toast', T.carottes); return 'carottes'; }
    jeu(g, T.titreApproche, T.aideApproche, 'patience', { obj: 'a:horse', s: 4 }, 'herbe', () => finApproche(g)); return 'approche';
  }
  if (E.fait.cheval && E.vu.soin && !E.ok.soin) {
    if (!S.inv.remede_cheval) { g.bus.emit('toast', T.fautRemede); return 'remede?'; }
    prend(S, { remede_cheval: 1 }); E.ok.soin = 1; g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', T.remede); g.bus.emit('inv'); return 'soin';
  }
  if (E.fait.soin && E.vu.dressage && !E.ok.dressage) { jeu(g, T.titreDressage, T.aideDressage, 'tenir', { obj: 'a:horse', s: 5 }, 'herbe', () => finDressage(g)); return 'dressage'; }
  return null;
}

/* ----- le harnais (service long) ----- */
export const morceaux = S => { const H = S.ed && S.ed.harnais; return H ? Object.keys(H.n || {}).length : 0; };
// Morceaux qui luisent dans le lieu où l'on est
export function harnaisIci(S) {
  const H = S.ed && S.ed.harnais, L = []; if (!H || (S.ed.fait && S.ed.fait.confie)) return L;
  for (const [k, o] of Object.entries(HARNAIS)) if (!H.n[k] && S.scene === o.scene) L.push({ ...o, k });
  if (!H.n.carriere && S.scene === 'carriere' && H.cLibre && H.cKey) { const [x, y] = H.cKey.split(',').map(Number); L.push({ scene: 'carriere', x, y, k: 'carriere' }); }
  if (!H.n.caverne && S.scene === 'wild' && H.cPos && S.wild && !S.wild.mine && !S.wild.cote && S.wild.n === H.salle) L.push({ scene: 'wild', ...H.cPos, k: 'caverne' });
  return L;
}
function prepareHarnais(g) {
  const S = g.S, H = S.ed.harnais;
  if (S.scene === 'carriere' && !H.n.carriere) {
    const R = (S.nature && S.nature.carriere && S.nature.carriere.rocks) || {};
    if (!H.cKey) { const ks = Object.keys(R).filter(k => !R[k].border); if (ks.length) H.cKey = ks[g.rnd() * ks.length | 0]; }
    else if (!H.cLibre && !R[H.cKey]) H.cLibre = true;   // le caillou est cassé : le morceau apparaît
  }
  if (S.scene === 'wild' && !H.n.caverne && !H.cPos && S.wild && !S.wild.mine && !S.wild.cote && S.wild.n === H.salle) {
    const P = LAYOUTS.wild, W = S.wild, libre = [];
    for (let y = 2; y < P.length - 2; y++) for (let x = 6; x < P[y].length - 6; x++) if (P[y][x] === '.' && !(W.rocks || {})[x + ',' + y] && !(W.trees || {})[x + ',' + y]) libre.push({ x, y });
    if (libre.length) H.cPos = libre[g.rnd() * libre.length | 0];
  }
}

/* ----- chaque quart de seconde (main.js) ----- */
export function edTick(g) {
  const S = g.S;
  if (S.monture && S.monture.on && !dehors(S)) { S.monture.on = false; g.bus.emit('toast', T.dedans); }
  const E = S.ed; if (!E) return null;
  if (E.harnais && !E.fait.confie) { prepareHarnais(g); for (const o of harnaisIci(S)) if (pres(S, o)) { E.harnais.n[o.k] = 1; g.bus.emit('sfx', 'collect'); g.bus.emit('toast', fill(T.morceau, { n: morceaux(S) })); return o.k; } }
  const c = chevalEd(S, g.now() / 1000);
  if (c && c.scene === S.scene) { const pr = Math.hypot(c.x - S.x, c.y - S.y) < 1.6; if (!pr) g.edArme = true; else if (g.edArme !== false) { g.edArme = false; return toucheCheval(g); } }
  return null;
}

/* ----- parler ----- */
function donneCheval(g, say, e) { const S = g.S, E = etat(S); E.fait.confie = 1; donne(S, 'cheval'); S.monture = { on: false }; say(e.fin, { title: '💞 ' + e.titre }); g.bus.emit('sfx', 'levelup'); g.bus.emit('inv'); }
export function choixConfie(g, say, i) {
  const S = g.S, E = etat(S), e = ED_ETAPES.find(x => x.id === 'confie'); if (E.fait.confie) return false;
  if (i === 0) { if ((S.money || 0) < ED_PRIX) { g.bus.emit('toast', fill(T.pasAssez, { prix: ED_PRIX })); return false; } S.money -= ED_PRIX; donneCheval(g, say, e); return 'paye'; }
  if (i === 1) { E.harnais = { n: {}, salle: 1 + (g.rnd() * (CHEMIN.length - 2) | 0) }; say(e.harnais, { title: '💞 ' + e.titre }); return 'harnais'; }
  return false;
}
// Parler à Ed : true s'il a dit quelque chose de son histoire (sinon, la discussion habituelle)
export function edTalk(g, say, coeurs) {
  const S = g.S, E = etat(S), e = etapeEd(S, coeurs); if (!e) return false;
  const titre = { title: '💞 ' + e.titre };
  if (e.id === 'confie') {
    if (E.harnais) { if (morceaux(S) >= 4) { donneCheval(g, say, e); return true; } if (E.vu.attente) return false; E.vu.attente = 1; say(e.attente, titre); return true; }
    say(E.vu.confie ? e.lignes.slice(-1) : e.lignes, { ...titre, choices: [fill(T.payer, { prix: ED_PRIX }), T.service, T.plusTard], onChoose: i => choixConfie(g, say, i) }); E.vu.confie = 1; return true;
  }
  if (!E.vu[e.id]) { E.vu[e.id] = 1; say(e.lignes, titre); return true; }
  if (E.ok[e.id]) { E.fait[e.id] = 1; say(e.fin, titre); g.bus.emit('sfx', 'levelup'); return true; }
  return false;
}
// Hailey ou Myst préparent le remède (2 tisanes fleuries)
export function edSoinTalk(g, id, say) {
  const S = g.S, E = S.ed; if (!E || !E.vu || !E.vu.soin || E.ok.soin || S.inv.remede_cheval || (id !== 'hailey' && id !== 'myst')) return false;
  if (aTout(S, { tisane: ED_TISANES })) { prend(S, { tisane: ED_TISANES }); donne(S, 'remede_cheval'); say(T.soinFait); g.bus.emit('sfx', 'collect'); g.bus.emit('inv'); return true; }
  if (E.soinDit) return false; E.soinDit = 1; say(T.soinDemande); return true;
}
