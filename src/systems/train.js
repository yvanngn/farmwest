// 22/12 (l'utilisateur) : la quête du train (data/train.js). Igor la donne une fois le train saboté par Red Rhum ; on dépose
// petit à petit (argent compris) ; tout réuni → train réparé (la diligence repart de la gare). Boss de la montagne : le Vieux
// Grizzly des cimes (combat quand on s'approche de l'épave) ; boss de la caverne : le Mille-pattes de cristal (dernière salle
// du chemin). Pièces des dédales : au hasard en cassant les cailloux. État : S.quests.train = { lance, depose: {}, fini, grizzly }.
import { TRAIN_BESOIN, PIECES_DEDALE, PIECE_DEDALE_CHANCE, GRIZZLY, TRAIN_TXT as T } from '../data/train.js';
import { ITEMS } from '../data/items.js';
import { MOBS } from '../data/wild.js';
import { add } from './inventory.js';
import { fill } from '../data/messages.js';
import { apprend } from './histoire.js';
import { startBattle } from './battle.js';
const jourN = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
export const trainQ = S => ((S.quests ||= {}).train ||= { lance: false, depose: {}, fini: false });
export const trainRepare = S => !!(S.quests && S.quests.train && S.quests.train.fini);
const nom = k => k === 'money' ? '$' : (ITEMS[k] ? ITEMS[k].n : k);
const liste = o => Object.entries(o).map(([k, n]) => k === 'money' ? n + ' $' : n + ' ' + nom(k)).join(', ');
export const resteTrain = S => { const q = trainQ(S), out = {}; for (const [k, n] of Object.entries(TRAIN_BESOIN)) { const r = n - (q.depose[k] || 0); if (r > 0) out[k] = r; } return out; };
// Parler à Igor (une fois le train saboté) : true si la quête a parlé
export function trainTalk(g, say, sabote) {
  const S = g.S; if (!sabote || trainRepare(S)) return false; const q = trainQ(S), titre = { title: T.titre };
  if (!q.lance) { q.lance = true; apprend(S, ['lingot_cobalt', 'lingot_nickel', 'lingot_argent', 'lingot_fer']); say(T.lance, titre); g.bus.emit('sfx', 'levelup'); return true; }
  const reste = resteTrain(S), donne = {};
  for (const [k, r] of Object.entries(reste)) { const a = k === 'money' ? (S.money || 0) : ((S.inv && S.inv[k]) || 0), n = Math.min(a, r); if (n > 0) { donne[k] = n; q.depose[k] = (q.depose[k] || 0) + n; if (k === 'money') S.money -= n; else add(g, k, -n); } }
  if (!Object.keys(resteTrain(S)).length) { q.fini = true; say(T.fini, titre); g.bus.emit('toast', T.finToast); g.bus.emit('sfx', 'levelup'); g.bus.emit('inv'); return true; }
  const lignes = []; if (Object.keys(donne).length) { lignes.push(fill(T.depot, { liste: liste(donne) })); g.bus.emit('sfx', 'coins'); g.bus.emit('inv'); } else lignes.push(T.rien);
  lignes.push(fill(T.reste, { liste: liste(resteTrain(S)) })); say(lignes, titre); return true;
}
// Caillou cassé dans un dédale : parfois une pièce du train (une seule de chaque)
export function pieceDedale(g) {
  const S = g.S, id = PIECES_DEDALE[S.scene], q = S.quests && S.quests.train; if (!id || !q || !q.lance || q.fini) return null;
  if ((q.depose[id] || 0) >= 1 || ((S.inv && S.inv[id]) || 0) >= 1 || g.rnd() >= PIECE_DEDALE_CHANCE) return null;
  add(g, id, 1); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(T.pieceDedale, { objet: nom(id) })); return id;
}
// Le Vieux Grizzly : il garde l'épave tant que la chaudière et le sifflet manquent ; un combat par jour au plus
export const grizzlyLa = S => { const q = S.quests && S.quests.train; if (!q || !q.lance || q.fini) return false; const a = k => (q.depose[k] || 0) + ((S.inv && S.inv[k]) || 0); return (a('chaudiere') < 1 || a('sifflet_vapeur') < 1) && q.grizzly !== jourN(S); };
export function grizzlyTick(g) {
  const S = g.S; if (S.scene !== GRIZZLY.scene || g.battle || !grizzlyLa(S)) return null;
  if (Math.hypot(S.x - GRIZZLY.x - .5, S.y - GRIZZLY.y - .5) > GRIZZLY.r) return null;
  trainQ(S).grizzly = jourN(S); g.bus.emit('toast', T.grizzly);
  startBattle(g, { type: 'grizzly', hp: MOBS.grizzly.hp, x: GRIZZLY.x + .5, y: GRIZZLY.y - 1 }); return 'combat';
}
export const decorsTrain = S => S.scene === GRIZZLY.scene && grizzlyLa(S) ? [{ x: GRIZZLY.x + .5, y: GRIZZLY.y - .4, e: '🐻', grand: true }] : [];
