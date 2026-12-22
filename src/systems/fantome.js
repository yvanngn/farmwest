// La quête du fantôme (04/12), devenue le fil rouge le 17/12 (data/fil.js, systems/fil.js). Ici : le cimetière, le Ghostbuster,
// l'abri de Rouky, le mausolée.
// Les hululements des premières nuits sur la ferme (ghost.js) restent l'annonce. Logique pure.
import { add, has } from './inventory.js';
import { gainPxp } from './level.js';
import { levelOf } from './level.js';
import { ghostQ } from './ghost.js';
import { filTalk, filAct, trappeIci, ch3Fini, sceneFin } from './fil.js';
import { CAVE, CAVE_COFFRE, FIL } from '../data/fil.js';
import { GHOST_CIM, SENTIER_PANNEAU, TOMBES, CAVEAU, CIM_ANGES, CIM_BUTTES } from '../world/scenes.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const GHOSTBUSTER_NIVEAU = 6;
export const GHOSTBUSTER_COUT = { iron_ore: 5, stone: 30, ruby: 1, emerald: 1 };   // 17/12 (l'utilisateur) : 1 et 1 (avant 3 et 2), c'est sur le chemin de l'histoire 💡 « quelques lingots de fer » : minerai de fer (pas de lingot dans le jeu)
export const ABRI = { x: 15, y: 2, w: 2, h: 2, coups: 500, prix: 1000 };          // près de la cabane de Rouky (plage)
export const MAUSOLEE = { x: 34, y: 26, w: 3, h: 2, cout: { wood: 200, stone: 300 }, etapes: 4 };   // 22/12 (l'utilisateur) : bâti en 4 étapes (50 bois + 75 pierres chacune) : 500 objets d'un coup ne tenaient pas dans le sac   // 💡 zone résidentielle, en bas à droite
export const XP_FANTOME = 400;   // 💡 la fin de la première partie
export const NUIT = 1200;        // le fantôme erre au cimetière de 20 h à 6 h (toujours, une fois qu'on lui a parlé)
const L = MSG.fantome;   // 04/12 : registre des textes (🆕 à valider)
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
export function fantomeAct(g, tx, ty, enter) {
  const S = g.S, q = fantomeQ(S);
  { const f = filAct(g, tx, ty, enter); if (f) return f; }   // 17/12 : la trappe et la cave
  if (S.scene === 'sentier' && SENTIER_PANNEAU.some(p => p.x === tx && p.y === ty)) { g.bus.emit('toast', L.panneau); return 'panneau'; }
  const p = fantomeIci(S); if (p && Math.abs(p.x - tx) <= 1 && Math.abs(p.y - ty) <= 1) return parlerFantome(g);
  if (caveauSolide(S, tx, ty)) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.divers.caveauFerme); return 'locked'; }   // 20/12 : fermé pour l'instant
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
export const caveauSolide = (S, x, y) => S.scene === 'cimetiere' && (CIM_ANGES.some(a => a.x === x && a.y === y) || x >= CAVEAU.x && x < CAVEAU.x + CAVEAU.w && y >= CAVEAU.y && y < CAVEAU.y + CAVEAU.h);   // 20/12 : le caveau (et les statues d'ange)
export const tombeSolide = (S, x, y) => S.scene === 'cimetiere' && TOMBES.some(t => t.x === x && t.y === y);
export const mausoleeSolide = (S, x, y) => S.scene === 'quartier' && !!fantomeQ(S).mausolee && x >= MAUSOLEE.x && x < MAUSOLEE.x + MAUSOLEE.w && y >= MAUSOLEE.y && y < MAUSOLEE.y + MAUSOLEE.h;

export function parlerFantome(g) {
  const S = g.S, q = fantomeQ(S), say = lines => g.bus.emit('say', { name: q.compris ? L.nomVrai : L.nom, color: '#bfe8ff', lines });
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
  const S = g.S, q = fantomeQ(S); if (!q.vu || q.parle || has(S, 'ghostbuster') || !ghostbusterPret(S) || !ch3Fini(S)) return false;
  const manque = Object.entries(GHOSTBUSTER_COUT).filter(([k, v]) => ((S.inv && S.inv[k]) || 0) < v);
  const say = lines => g.bus.emit('say', { name: n.name, color: n.color, voice: n.voice, lines });
  if (manque.length) { say(L.igorDemande); return true; }
  for (const [k, v] of Object.entries(GHOSTBUSTER_COUT)) add(g, k, -v);
  add(g, 'ghostbuster', 1); g.bus.emit('sfx', 'craft'); say(L.igorFait); return true;
}
// Rouky avoue (chapitre 6) : filTalk avec les textes et le prix de l'abri
export const filHabitant = (g, id, say) => filTalk(g, id, say, ABRI.prix, [fill(L.choixPayer, { prix: ABRI.prix }), L.plusTard], { pas: L.roukyPas, ok: L.roukyOk });
function frapperAbri(g) {
  const S = g.S, q = fantomeQ(S);
  if (!q.abriPaye) { g.bus.emit('toast', MSG.fantome.abriRoukyPas); return 'abri'; }
  if (!(S.tools && S.tools.pick)) { g.bus.emit('toast', MSG.fantome.fautUnePioche); return 'abri'; }
  if ((S.energy || 0) < 1) { g.bus.emit('toast', MSG.fantome.tropFatigue); return 'abri'; }
  S.energy -= 1; q.coups = (q.coups || 0) + 1; g.bus.emit('sfx', 'pick');
  if (q.coups % 10 === 0) { add(g, q.coups % 20 ? 'wood' : 'stone', 1); }
  if (q.coups >= ABRI.coups) { q.abriCasse = true; q.abriJour = dayNo(S); q.malle = true; g.bus.emit('sfx', 'break'); g.bus.emit('say', { name: S.name, color: '#ffdf8a', lines: FIL.malle }); return 'abriCasse'; }
  if (q.coups % 50 === 0) g.bus.emit('toast', fill(MSG.fantome.abriTientBon, { coups: q.coups, coups2: ABRI.coups }));
  return 'abriCoup';
}
function batirMausolee(g) {
  const S = g.S, q = fantomeQ(S);
  if (!(S.tools && S.tools.hammer)) { g.bus.emit('toast', MSG.fantome.fautMarteau); return 'mausolee'; }
  const N = MAUSOLEE.etapes, part = Object.fromEntries(Object.entries(MAUSOLEE.cout).map(([k, v]) => [k, Math.ceil(v / N)])), n = (q.mausoleeEtapes || 0) + 1;
  const manque = Object.entries(part).filter(([k, v]) => ((S.inv && S.inv[k]) || 0) < v);
  if (manque.length) { g.bus.emit('toast', fill(MSG.fantome.mausoleeFantomeBois, { wood: part.wood, stone: part.stone, n, total: N })); return 'mausolee'; }
  for (const [k, v] of Object.entries(part)) add(g, k, -v);
  q.mausoleeEtapes = n; if (n < N) { g.bus.emit('sfx', 'hammer'); g.bus.emit('toast', fill(MSG.fantome.mausoleeEtape, { n, total: N })); return 'mausoleeEtape'; }
  q.mausolee = true; g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.fantome.mausoleeEstBati); sceneFin(g, g.npcs); return 'mausoleeBati';
}
// Dessin (émojis, en attendant des dessins) : panneau, tombes, fantôme, abri, chantier et mausolée
export function decorsFantome(S, LAYOUT) {
  const q = fantomeQ(S), out = [];
  if (S.scene === 'sentier') for (const p of SENTIER_PANNEAU) out.push({ x: p.x, y: p.y, e: '🪧', panneau: true });   // 13/12 : dessiné en pixels (l'émoji clignotait)
  if (S.scene === 'cimetiere') for (const t of TOMBES) out.push({ x: t.x, y: t.y, e: '🪦', tombe: t.k, sprite: t.k === 'bois' ? 'cim_croix' : 'cim_tombe', w: t.k === 'bois' ? .62 : .75, sx: .5 });   // 20/12 : dessins Gemini
  if (S.scene === 'cimetiere') { for (const a of CIM_ANGES) out.push({ x: a.x, y: a.y, e: '🗿', sprite: 'cim_ange', w: 1, sx: .5 }); for (const b of CIM_BUTTES) out.push({ x: b.x, y: b.y, e: '', sprite: 'cim_butte', w: 1, sx: .5, sol: true }); }   // 07/12 (soir) : dessinées en pixel (l'émoji clignotait)
  const f = fantomeIci(S); if (f) out.push({ x: f.x, y: f.y, e: '👻', dessin: 'esprit' });   // 14/12 : dessins en pixels
  if (S.scene === 'plage' && abriDebout(S)) out.push({ x: ABRI.x + .5, y: ABRI.y + 1, e: '🛖', dessin: 'abri' });
  if (S.scene === 'quartier' && q.veutRester) out.push({ x: MAUSOLEE.x + 1, y: MAUSOLEE.y + 1, e: q.mausolee ? '🏛️' : '🚧', dessin: q.mausolee ? 'mausolee' : 'chantier' });
  { const t = trappeIci(S); if (t) out.push({ x: t.x, y: t.y, e: '🚪', dessin: 'trappe', sol: true }); }   // 17/12
  if (S.scene === CAVE) out.push({ x: CAVE_COFFRE.x, y: CAVE_COFFRE.y, e: '👗', dessin: q.reste ? 'coffretVide' : 'robe' });
  return out;
}
