// 06/12 (niveau 9, demande de l'utilisateur) : l'école du centre-ville et l'enfant mystérieux.
// - L'école (TOWN_B.Q) ouvre de 10 h à 16 h ; la maîtresse, Mme Lilly Mytooth, vit dans la zone résidentielle ; Jade est la seule élève.
// - Dans la clairière, un gros buisson (décor dès le début).
// - Niveau 9 : le lendemain, Lony est à l'école avec Mister Bunny. Lui parler lance la quête : les habitants ne savent rien ;
//   l'attendre à 16 h et le suivre jusqu'au buisson, où il dort ; on peut alors y entrer (petit lit, salle d'eau, cuisine).
// - On l'aide à bâtir sa maison (terrain réservé de la zone résidentielle) : 5 étapes de 100 bois + 100 pierres, au marteau ;
//   à chaque étape, il raconte un bout de son histoire. Logique pure.
import { level } from './level.js';
import { add } from './inventory.js';
import { LONY_TXT } from '../data/npcs.js';
import { MSG, fill } from '../data/messages.js';
import { QUARTIER, TOWN_B, agC } from '../world/scenes.js';

export const LONY_LEVEL = 9, ECOLE_OUVRE = 600, ECOLE_FERME = 960;
export const BUISSON = { x: 15, y: 5, w: 2, h: 2 };   // clairière : la porte du buisson est sa case en bas à gauche (15, 6)
export const ETAPE_COUT = { wood: 100, stone: 100 }, ETAPES = 5, HABITANTS_A_INTERROGER = 3;
const jourAbs = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
export const lonyQ = S => ((S.quests ||= {}).lony ||= { niv9: 0, parle: false, asked: [], suivi: false, entre: false, etapes: 0 });
// Lony est là le lendemain du jour où l'on atteint le niveau 9.
export function lonyLa(S) {
  const q = lonyQ(S); if (!q.niv9 && level(S) >= LONY_LEVEL) q.niv9 = jourAbs(S);
  return !!q.niv9 && jourAbs(S) > q.niv9;
}
export const lonyMaison = S => lonyQ(S).etapes >= ETAPES;
export const jourDEcole = S => (jourAbs(S) - 1) % 7 < 5;   // 07/12 : du lundi au vendredi (le week-end, Mme Lilly, Jade et Lony sont dehors)
export const ecoleOuverte = S => jourDEcole(S) && (S.minute ?? 600) >= ECOLE_OUVRE && (S.minute ?? 600) < ECOLE_FERME;
const dans = (x, y, r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + (r.h || 3);
// Cases pleines : le buisson de la clairière, et la maison de Lony une fois bâtie.
export function ecoleSolide(S, x, y) {
  if (S.scene === 'clairiere' && dans(x, y, BUISSON)) return true;
  if (S.scene === 'quartier' && lonyMaison(S) && dans(x, y, QUARTIER.lony)) return true;
  return false;
}
// Où placer Lony (appelé par placeNPC) : null = horaire normal (école / maison) ; sinon une place imposée.
export function placeLony(n, S) {
  if (!lonyLa(S)) return { scene: 'none' };
  n.home = lonyMaison(S) ? 'lony' : 'buisson'; n.inside = agC(n.home, lonyMaison(S) ? { x: 2.5, y: 3.6 } : { x: 1.5, y: 2.6 });   // 08/12 : maisons agrandies
  return null;
}
// Toucher une case : porte de l'école (fermée hors des heures), buisson, porte et chantier de la maison de Lony.
export function ecoleAct(g, tx, ty) {
  const S = g.S, q = lonyQ(S), say = (lines, name) => g.bus.emit('say', { name: name || 'Lony', color: '#d8b060', lines });
  if (S.scene === 'town' && tx >= TOWN_B.Q.x && tx < TOWN_B.Q.x + TOWN_B.Q.w && ty >= TOWN_B.Q.y && ty < TOWN_B.Q.y + TOWN_B.Q.h && !ecoleOuverte(S)) {
    g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.ecole.fermee); return 'closed';
  }
  if (S.scene === 'clairiere' && dans(tx, ty, BUISSON)) {
    if (!q.suivi) { g.bus.emit('toast', LONY_TXT.buisson); return 'buisson'; }
    return null;   // on suit Lony : la porte du buisson s'ouvre (porte normale de la scène)
  }
  if (S.scene === 'quartier' && dans(tx, ty, QUARTIER.lony)) {
    if (lonyMaison(S)) return null;   // la porte de sa maison
    if (!q.entre) { g.bus.emit('toast', MSG.ecole.terrain); return 'terrain'; }
    return batirEtape(g);
  }
  return null;
}
export function batirEtape(g) {
  const S = g.S, q = lonyQ(S);
  if (q.etapes >= ETAPES) return null;
  if (!(S.tools && S.tools.hammer)) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.ecole.fautMarteau); return 'needHammer'; }
  if (Object.entries(ETAPE_COUT).some(([k, v]) => ((S.inv && S.inv[k]) || 0) < v)) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', fill(MSG.ecole.manque, { wood: ETAPE_COUT.wood, stone: ETAPE_COUT.stone, n: q.etapes + 1, total: ETAPES })); return 'missing'; }
  for (const [k, v] of Object.entries(ETAPE_COUT)) add(g, k, -v);
  q.etapes++; g.bus.emit('sfx', q.etapes >= ETAPES ? 'levelup' : 'hammer');
  g.bus.emit('toast', fill(MSG.ecole.etape, { n: q.etapes, total: ETAPES }));
  g.bus.emit('say', { name: 'Lony', color: '#d8b060', lines: [LONY_TXT.etapes[q.etapes - 1]] });
  return 'lonyEtape';
}
// Parler à Lony.
export function lonyTalk(g, n) {
  const S = g.S, q = lonyQ(S);
  if (!lonyLa(S)) return false;   // 24/12 : pas avant son arrivée (niveau 9)
  if (!q.parle) { q.parle = true; g.bus.emit('say', { name: n.name, color: n.color, lines: LONY_TXT.rencontre }); g.bus.emit('toast', MSG.ecole.queteLancee); return true; }
  return false;
}
// Sujet « le nouvel enfant » chez les autres habitants, tant qu'on enquête.
export function sujetLony(S, id) {
  const q = lonyQ(S); if (!q.parle || q.suivi || id === 'lony') return null;
  return { t: LONY_TXT.sujet, lony: true };
}
export function rumeurLony(g, id, say) {
  const q = lonyQ(g.S); if (!q.asked.includes(id)) q.asked.push(id);
  const L = id === 'lilly' ? LONY_TXT.lilly : [LONY_TXT.habitants[q.asked.indexOf(id) % LONY_TXT.habitants.length]];
  say(q.asked.length >= HABITANTS_A_INTERROGER ? [...L, LONY_TXT.assez] : L);
}
// À chaque image (ou souvent) : on « suit » Lony quand on est dans la clairière après 16 h avec lui, l'enquête faite.
export function ecoleTick(g) {
  const S = g.S, q = lonyQ(S); lonyLa(S);
  if (q.parle && !q.suivi && q.asked.length >= HABITANTS_A_INTERROGER && S.scene === 'clairiere' && (S.minute || 0) >= ECOLE_FERME) {
    const n = g.npcs && g.npcs.lony;
    if (n && (n.scene === 'clairiere' || n.scene === 'buisson')) { q.suivi = true; g.bus.emit('toast', LONY_TXT.suivi); }
  }
  if (q.suivi && !q.entre && S.scene === 'buisson') { q.entre = true; g.bus.emit('say', { name: 'Lony', color: '#d8b060', lines: LONY_TXT.dedans }); }
}
// Dessins de secours (émojis) en attendant Gemini.
export function decorsEcole(S) {
  const out = [];
  if (S.scene === 'clairiere') out.push({ x: BUISSON.x + 1, y: BUISSON.y + 1.3, e: '🌳', grand: true, sprite: 'buisson_lony', w: 2.6 });   // 06/12 : dessin Gemini (l'émoji reste en secours)
  if (S.scene === 'quartier' && lonyQ(S).entre && !lonyMaison(S)) { const L = QUARTIER.lony; out.push({ x: L.x + L.w / 2, y: L.y + 1.5, e: '🚧', moyen: true }); if (lonyQ(S).etapes) out.push({ x: L.x + L.w / 2, y: L.y + 2.6, e: '🪵'.repeat(lonyQ(S).etapes), petit: true }); }
  return out;
}
