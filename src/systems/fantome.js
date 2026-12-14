// 04/12 (demande de l'utilisateur) : la quête du fantôme, refaite. Au nord de la ferme, le sentier (panneau : ↑ la carrière,
// → le cimetière). Au cimetière, la nuit, erre un fantôme : le VOIR lance la quête secondaire. On ne peut pas lui parler…
// jusqu'au GHOSTBUSTER, qu'Igor fabrique à partir du niveau 6 (le creux du milieu de partie). Le fantôme veut trouver la paix :
// son corps est enterré quelque part. Tout le monde a entendu une rumeur ; ROUKY donne le bon indice : son abri, près de sa
// cabane, a été bâti là où il y a eu un crime. 1 000 $ pour qu'il le rebâtisse, 500 coups de pioche (bois et pierres), et le
// squelette apparaît. Rendu au fantôme : il est heureux (beaucoup d'XP : fin de la première partie), mais il reste ; il veut
// vivre au village : on lui bâtit un MAUSOLÉE dans la zone résidentielle, et il devient un habitant comme les autres.
// Les hululements des premières nuits sur la ferme (ghost.js) restent l'annonce. Logique pure.
import { add, has } from './inventory.js';
import { gainPxp } from './level.js';
import { levelOf } from './level.js';
import { ghostQ } from './ghost.js';
import { GHOST_CIM, SENTIER_PANNEAU, TOMBES } from '../world/scenes.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const GHOSTBUSTER_NIVEAU = 6;
export const GHOSTBUSTER_COUT = { iron_ore: 5, stone: 30, ruby: 3, emerald: 2 };   // 💡 « quelques lingots de fer » : minerai de fer (pas de lingot dans le jeu)
export const ABRI = { x: 15, y: 2, w: 2, h: 2, coups: 500, prix: 1000 };          // près de la cabane de Rouky (plage)
export const MAUSOLEE = { x: 34, y: 26, w: 3, h: 2, cout: { wood: 200, stone: 300 } };   // 💡 zone résidentielle, en bas à droite
export const XP_FANTOME = 400;   // 💡 la fin de la première partie
export const NUIT = 1200;        // le fantôme erre au cimetière de 20 h à 6 h (toujours, une fois qu'on lui a parlé)
const L = MSG.fantome;   // 04/12 : registre des textes (🆕 à valider)
// Rumeurs (une fois le fantôme écouté) : chacun a entendu quelque chose ; le meilleur indice vient de Rouky.
export const RUMEURS = new Proxy({}, { get: (_, k) => MSG.fantome['rumeur_' + (k === '_' ? 'autre' : k)] });   // (registre des textes : modifiables dans l'éditeur)

export const fantomeQ = S => ghostQ(S);
const nuit = S => S.minute >= NUIT || S.minute < 360;
// Où est le fantôme (ou null) : au cimetière la nuit ; toujours, une fois qu'on lui a parlé ; au mausolée quand il est bâti.
export function fantomeIci(S) {
  const q = fantomeQ(S);
  if (q.mausolee) return (S.scene === 'quartier') ? { x: MAUSOLEE.x + 1, y: MAUSOLEE.y + 2.2 } : null;
  if (S.scene !== 'cimetiere') return null;
  return (nuit(S) || q.parle) ? { ...GHOST_CIM } : null;
}
export const ghostbusterPret = S => levelOf(S.pxp || 0) >= GHOSTBUSTER_NIVEAU;

// Tic (4 fois par seconde) : voir le fantôme lance la quête
export function fantomeTick(g) {
  const S = g.S, q = fantomeQ(S), p = fantomeIci(S); if (!p || q.vu) return null;
  if (Math.hypot(p.x + .5 - S.x, p.y + .5 - S.y) < 8) { q.vu = true; g.bus.emit('say', { name: S.name, color: '#ffdf8a', lines: L.vu }); g.bus.emit('sfx', 'stars'); return 'vu'; }
  return null;
}
// ✋ sur une case : le panneau du sentier, le fantôme, l'abri de Rouky, le chantier du mausolée
export function fantomeAct(g, tx, ty) {
  const S = g.S, q = fantomeQ(S);
  if (S.scene === 'sentier' && SENTIER_PANNEAU.some(p => p.x === tx && p.y === ty)) { g.bus.emit('toast', L.panneau); return 'panneau'; }
  const p = fantomeIci(S); if (p && Math.abs(p.x - tx) <= 1 && Math.abs(p.y - ty) <= 1) return parlerFantome(g);
  { const i = S.scene === 'cimetiere' ? TOMBES.findIndex(t => t.x === tx && t.y === ty) : -1; if (i >= 0) { g.bus.emit('toast', epitaphe(i)); return 'tombe'; } }   // 07/12 (soir, l'utilisateur) : une épitaphe par tombe
  if (S.scene === 'plage' && dansAbri(tx, ty) && !q.abriCasse) return frapperAbri(g);
  if (S.scene === 'quartier' && q.veutRester && !q.mausolee && tx >= MAUSOLEE.x && tx < MAUSOLEE.x + MAUSOLEE.w && ty >= MAUSOLEE.y && ty < MAUSOLEE.y + MAUSOLEE.h) return batirMausolee(g);
  return null;
}
export const epitaphe = i => { const E = MSG.fantome.epitaphes; return E[i % E.length]; };
export const dansAbri = (x, y) => x >= ABRI.x && x < ABRI.x + ABRI.w && y >= ABRI.y && y < ABRI.y + ABRI.h;
// 04/12 : Rouky rebâtit son abri 3 jours après (on l'a payé pour ça), au même endroit
const dayNo = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
export const abriDebout = S => { const q = fantomeQ(S); return !q.abriCasse || (q.abriJour != null && dayNo(S) >= q.abriJour + 3); };
export const abriSolide = (S, x, y) => S.scene === 'plage' && abriDebout(S) && dansAbri(x, y);
export const tombeSolide = (S, x, y) => S.scene === 'cimetiere' && TOMBES.some(t => t.x === x && t.y === y);
export const mausoleeSolide = (S, x, y) => S.scene === 'quartier' && !!fantomeQ(S).mausolee && x >= MAUSOLEE.x && x < MAUSOLEE.x + MAUSOLEE.w && y >= MAUSOLEE.y && y < MAUSOLEE.y + MAUSOLEE.h;

export function parlerFantome(g) {
  const S = g.S, q = fantomeQ(S), say = lines => g.bus.emit('say', { name: L.nom, color: '#bfe8ff', lines });
  q.vu = true;
  if (q.mausolee) { say([L.habitant[(S.day || 1) % L.habitant.length]]); return 'fantome'; }
  if (!has(S, 'ghostbuster') && !q.parle) { g.bus.emit('say', { name: S.name, color: '#ffdf8a', lines: L.sourd }); q.sourd = true; return 'sourd'; }
  if (!q.parle) { q.parle = true; say(L.histoire); return 'histoire'; }
  if (has(S, 'squelette') && !q.rendu) { add(g, 'squelette', -1); q.rendu = true; gainPxp(g, XP_FANTOME, 'fantôme'); g.bus.emit('sfx', 'levelup'); say(L.rendu); return 'rendu'; }
  if (q.rendu) { q.veutRester = true; say(L.rester); return 'rester'; }
  say(L.attente); return 'attente';
}
// Igor fabrique le Ghostbuster (à son comptoir), à partir du niveau 6, une fois le fantôme vu
export function igorGhostbuster(g, n) {
  const S = g.S, q = fantomeQ(S); if (!q.vu || q.parle || has(S, 'ghostbuster') || !ghostbusterPret(S)) return false;
  const manque = Object.entries(GHOSTBUSTER_COUT).filter(([k, v]) => ((S.inv && S.inv[k]) || 0) < v);
  const say = lines => g.bus.emit('say', { name: n.name, color: n.color, voice: n.voice, lines });
  if (manque.length) { say(L.igorDemande); return true; }
  for (const [k, v] of Object.entries(GHOSTBUSTER_COUT)) add(g, k, -v);
  add(g, 'ghostbuster', 1); g.bus.emit('sfx', 'craft'); say(L.igorFait); return true;
}
// Les rumeurs : un sujet de plus avec chaque habitant, une fois le fantôme écouté et tant qu'il n'a pas retrouvé son corps
export const sujetFantome = (S, id) => { const q = fantomeQ(S); return q.parle && !q.rendu && id !== 'fantome' ? { t: '👻 Le fantôme du cimetière ?', fantome: true } : null; };
export function rumeur(g, id, say) {
  const S = g.S, q = fantomeQ(S);
  if (id === 'rouky') {
    if (q.abriPaye) { say(L.roukyDeja); return; }
    q.indice = true;
    g.bus.emit('say', { name: 'Rouky', lines: L.rouky, choices: [fill(L.choixPayer, { prix: ABRI.prix }), L.plusTard], onChoose: i => {
      if (i !== 0) return; if ((S.money || 0) < ABRI.prix) { say(L.roukyPas); return; } S.money -= ABRI.prix; q.abriPaye = true; say(L.roukyOk); } });
    return;
  }
  say([RUMEURS[id] || RUMEURS._]);
}
function frapperAbri(g) {
  const S = g.S, q = fantomeQ(S);
  if (!q.abriPaye) { g.bus.emit('toast', MSG.fantome.abriRoukyPas); return 'abri'; }
  if (!(S.tools && S.tools.pick)) { g.bus.emit('toast', MSG.fantome.fautUnePioche); return 'abri'; }
  if ((S.energy || 0) < 1) { g.bus.emit('toast', MSG.fantome.tropFatigue); return 'abri'; }
  S.energy -= 1; q.coups = (q.coups || 0) + 1; g.bus.emit('sfx', 'pick');
  if (q.coups % 10 === 0) { add(g, q.coups % 20 ? 'wood' : 'stone', 1); }
  if (q.coups >= ABRI.coups) { q.abriCasse = true; q.abriJour = dayNo(S); add(g, 'squelette', 1); g.bus.emit('sfx', 'break'); g.bus.emit('toast', L.squelette); g.bus.emit('inv'); return 'abriCasse'; }
  if (q.coups % 50 === 0) g.bus.emit('toast', fill(MSG.fantome.abriTientBon, { coups: q.coups, coups2: ABRI.coups }));
  return 'abriCoup';
}
function batirMausolee(g) {
  const S = g.S, q = fantomeQ(S);
  if (!(S.tools && S.tools.hammer)) { g.bus.emit('toast', MSG.fantome.fautMarteau); return 'mausolee'; }
  const manque = Object.entries(MAUSOLEE.cout).filter(([k, v]) => ((S.inv && S.inv[k]) || 0) < v);
  if (manque.length) { g.bus.emit('toast', fill(MSG.fantome.mausoleeFantomeBois, { wood: MAUSOLEE.cout.wood, stone: MAUSOLEE.cout.stone })); return 'mausolee'; }
  for (const [k, v] of Object.entries(MAUSOLEE.cout)) add(g, k, -v);
  q.mausolee = true; g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.fantome.mausoleeEstBati); return 'mausoleeBati';
}
// Dessin (émojis, en attendant des dessins) : panneau, tombes, fantôme, abri, chantier et mausolée
export function decorsFantome(S, LAYOUT) {
  const q = fantomeQ(S), out = [];
  if (S.scene === 'sentier') for (const p of SENTIER_PANNEAU) out.push({ x: p.x, y: p.y, e: '🪧', panneau: true });   // 13/12 : dessiné en pixels (l'émoji clignotait)
  if (S.scene === 'cimetiere') for (const t of TOMBES) out.push({ x: t.x, y: t.y, e: '🪦', tombe: t.k });   // 07/12 (soir) : dessinées en pixel (l'émoji clignotait)
  const f = fantomeIci(S); if (f) out.push({ x: f.x, y: f.y, e: '👻', dessin: 'fantome' });   // 14/12 : dessins en pixels
  if (S.scene === 'plage' && abriDebout(S)) out.push({ x: ABRI.x + .5, y: ABRI.y + 1, e: '🛖', dessin: 'abri' });
  if (S.scene === 'quartier' && q.veutRester) out.push({ x: MAUSOLEE.x + 1, y: MAUSOLEE.y + 1, e: q.mausolee ? '🏛️' : '🚧', dessin: q.mausolee ? 'mausolee' : 'chantier' });
  return out;
}
