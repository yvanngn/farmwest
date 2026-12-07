// 22/11 (demande de l'utilisateur) : la fête d'accueil chez le Maire. Logique pure (g.rnd, pas de DOM).
// - Quête « Se présenter au Maire » : le premier soir (dès 18 h), le héros est invité au ranch. Tant qu'il n'y est pas allé,
//   il refuse d'aller ailleurs que vers le ranch (et de dormir) : « il faut que j'aille me présenter ».
// - À minuit, s'il n'y est toujours pas, le Maire vient le chercher et l'emmène au ranch.
// - En arrivant au ranch le soir : banderole « Bienvenue <nom> », tous les habitants sont là, des tables de nourriture,
//   un petit concert (guitare, banjo, caisse). Le temps est en pause pendant la fête et reprend dès qu'on quitte le ranch.
// - On peut manger aux tables, emporter 3 plats au plus, et jouer au chifoumi avec certains habitants (petit cadeau si on gagne).
import { SCENES } from '../world/scenes.js';
import { ITEMS } from '../data/items.js';
import { add } from './inventory.js';
import { FETE } from '../data/npcs.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const FETE_FROM = 1080, FETE_FORCE = 1440;      // 18 h : invitation ; minuit : le Maire vient nous chercher
export const TAKE_MAX = 3;                             // plats à emporter, au plus
export const ARRIVE = { x: 15.5, y: 1.8 };   // (les tables et la scène sont juste au sud de l'entrée)             // entrée nord du ranch (arrivée depuis le rond-point)
// 24/11 (demande de l'utilisateur) : ranch agrandi ; grande banderole au-dessus de l'allée d'entrée, grande scène au nord-est,
// buffet en ligne au sud de la scène, habitants répartis sur toute la pelouse (de la place pour d'autres habitants plus tard).
export const BANNER = { x: 11, y: 3.2, w: 10 };        // banderole « Bienvenue <nom> » au-dessus de l'allée d'entrée
// Tables de nourriture (coin haut-gauche, en cases ; 3 × 1) et leurs plats.
export const TABLES = [
  { x: 18, y: 9, w: 3, menu: ['bread', 'croissant', 'confiture_mures'] },
  { x: 22, y: 9, w: 3, menu: ['ragout', 'confiture_baies', 'carrot'] },
  { x: 26, y: 9, w: 3, menu: ['croissant', 'ragout', 'tisane'] }
];
// La scène du concert et ses musiciens (💡 Harry à la guitare, Rouky au banjo, Ed à la caisse) : 8 cases de large, 2 de profondeur.
export const STAGE = { x: 24, y: 6.4, w: 8, h: 2 };
export const MUSICIANS = { harry: 'guitare', rouky: 'banjo', ed: 'caisse' };
export const SPOTS = {   // où se tient chacun pendant la fête (en cases), sur toute la pelouse
  chef: { x: 17.8, y: 3.9, dir: 2 }, harry: { x: 25.8, y: 6.0, dir: 0 }, rouky: { x: 28.0, y: 6.0, dir: 0 }, ed: { x: 30.2, y: 6.0, dir: 0 },
  luna: { x: 12.4, y: 5.4, dir: 3 }, franck: { x: 10.6, y: 7.8, dir: 1 }, hailey: { x: 20.6, y: 11.0, dir: 1 }, suzie: { x: 23.6, y: 11.0, dir: 1 },
  jade: { x: 13.8, y: 10.2, dir: 0 }, cuistot: { x: 27.4, y: 11.0, dir: 1 }, igor: { x: 33.2, y: 8.8, dir: 2 }, myst: { x: 35.4, y: 12.0, dir: 2 },
  mineur: { x: 30.4, y: 11.2, dir: 1 }, jojo: { x: 21.2, y: 4.6, dir: 2 },
  // 07/12 (l'utilisateur) : les habitants arrivés depuis viennent aussi
  sara: { x: 6.5, y: 9.6, dir: 3 }, gerald: { x: 8.5, y: 12.4, dir: 3 }, lilly: { x: 11.4, y: 12.8, dir: 2 }, mikou: { x: 24.6, y: 13.4, dir: 1 },
  mary: { x: 32.4, y: 13.6, dir: 1 }, ivan: { x: 38.4, y: 7.6, dir: 2 }, michou: { x: 34.4, y: 4.6, dir: 2 }
};   // (Golgolas, l'ermite caché, ne vient pas : on le découvre plus tard)
export const CHIFOUMI = ['luna', 'jade', 'hailey', 'igor', 'cuistot'];   // 💡 ceux qui jouent au chifoumi
export const GIFTS = ['croissant', 'confiture_baies', 'confiture_mures', 'tisane', 'bread', 'egg'];   // 💡 petits cadeaux
export const HANDS = ['✊ Pierre', '✋ Feuille', '✌️ Ciseaux'];

export const feteQ = S => ((S.quests ||= {}).fete ||= {});
export const introDone = S => !S.intro || S.intro.step === 'done';
export const feteDone = S => !!feteQ(S).done;
export const feteOn = S => !!feteQ(S).on;
// Invitation en cours : intro finie, fête pas encore faite, à partir de 18 h (ou dès qu'elle a commencé à être annoncée).
export const feteDue = S => introDone(S) && !feteDone(S) && (S.minute >= FETE_FROM || !!feteQ(S).invited);
export const timePaused = S => feteOn(S) && (S.scene === 'ranch' || S.scene === 'ranch_maison');

// Distance (en nombre de passages) de chaque lieu jusqu'au ranch : sert à savoir si l'on va « vers le ranch ».
const DIST = (() => {
  const adj = {}, link = (a, b) => { (adj[a] ||= new Set()).add(b); };
  for (const k in SCENES) for (const d of SCENES[k].doors || []) { let to = d.to; if (!to) continue; if (to === 'lot') to = 'farm'; if (to.startsWith('edge:')) continue; link(to, k); }
  link('rondpoint', 'farm');   // 05/12 : la ferme sort au sud sur le rond-point   // la ferme sort au sud sur la place (voir FARM_LINKS)
  const dist = { ranch: 0 }, q = ['ranch'];
  while (q.length) { const a = q.shift(); for (const b of adj[a] || []) if (dist[b] == null) { dist[b] = dist[a] + 1; q.push(b); } }
  return dist;
})();
export const distToRanch = sc => DIST[sc === 'lot' ? 'farm' : sc] ?? 99;
// Le héros peut-il aller de « from » à « to » ? Pendant l'invitation, seulement en se rapprochant du ranch.
export function feteAllows(S, from, to) {
  if (!feteDue(S) || feteOn(S)) return true;
  if (to === 'ranch') return true;
  return distToRanch(to) < distToRanch(from);
}
const think = (g, lines) => g.bus.emit('say', { name: g.S.name, color: '#ffdf8a', lines });
export function feteRefuse(g) { think(g, [FETE.refuse[(g.rnd() * FETE.refuse.length) | 0]]); g.bus.emit('sfx', 'denied'); return 'fete'; }
const sayManu = (g, lines, onEnd) => { const n = g.npcs && g.npcs.chef; g.bus.emit('say', { name: n ? n.name : 'Manuel', title: 'Maire', color: n ? n.color : '#e8c26a', voice: n && n.voice, lines, onEnd }); };

// Appelé souvent (HUD). Renvoie ce qui s'est passé.
export function feteTick(g) {
  const S = g.S, q = feteQ(S);
  if (!introDone(S) || q.done) return null;
  if (S.scene === 'ranch' && !q.on && feteDue(S)) return startFete(g);
  if (q.on && S.scene !== 'ranch' && S.scene !== 'ranch_maison') return endFete(g);
  if (!q.on && feteDue(S) && !q.invited) {   // 18 h : l'invitation
    q.invited = true; g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.fete.nouvelleQuetePresenter);
    think(g, FETE.invite); return 'invite';
  }
  if (!q.on && q.invited && S.minute >= FETE_FORCE && !g.cutscene) return fetchHero(g);   // minuit (les minutes continuent après 24 h : 1440 = minuit)
  return null;
}
// Minuit : le Maire vient chercher le héros et l'emmène au ranch.
export function fetchHero(g) {
  g.cutscene = true; g.player && (g.player.target = null);
  sayManu(g, FETE.fetch, () => { g.cutscene = false; g.enterScene && g.enterScene('ranch', ARRIVE); g.bus.emit('fade'); startFete(g); });
  return 'fetch';
}
export function startFete(g) {
  const S = g.S, q = feteQ(S);
  if (q.on) return 'on';
  if (S.scene === 'ranch' || S.scene === 'ranch_maison') q.attended = true;   // 24/11 : l'XP de la fête seulement si on y est vraiment allé
  q.on = true; q.invited = true; q.taken ||= 0; q.won ||= []; q.ate ||= 0; q.met ||= [];
  g.bus.emit('sfx', 'levelup');
  sayManu(g, FETE.welcome.map(l => l.replace('{nom}', S.name || 'l’ami')));
  return 'start';
}
export function endFete(g) {
  const S = g.S, q = feteQ(S);
  q.on = false; q.done = true;
  if (!q.attended) return 'missed';   // pas au ranch : rien à fêter (ni message, ni XP)
  g.bus.emit('toast', MSG.fete.queteTermineePresenter);
  return 'end';
}

// Les habitants à la fête : chacun à sa place (appelé après le placement habituel).
export function fetePlace(g) {
  const S = g.S; if (!feteOn(S)) return false;
  for (const id in g.npcs) { const n = g.npcs[id], p = SPOTS[id]; if (!p) continue; n.scene = 'ranch'; n.x = p.x; n.y = p.y; n.dir = p.dir; n.walking = false; n.sleeping = false; }
  return true;
}
export const tableAt = (S, tx, ty) => feteOn(S) && S.scene === 'ranch' ? TABLES.find(t => ty === t.y && tx >= t.x && tx < t.x + t.w) || null : null;

// Une table : manger un plat (énergie) ou en emporter un (3 au plus).
export function useTable(g, t) {
  const S = g.S, q = feteQ(S), left = TAKE_MAX - (q.taken || 0);
  const dish = () => t.menu[(g.rnd() * t.menu.length) | 0];
  const choices = ['🍽️ Manger un morceau', left > 0 ? `🧺 Emporter un plat (${left} restant${left > 1 ? 's' : ''})` : '🧺 Emporter (tu as déjà pris 3 plats)', 'Rien.'];
  g.bus.emit('say', { name: 'Buffet', color: '#e8c26a', lines: [`Sur la table : ${t.menu.map(id => ITEMS[id].i + ' ' + ITEMS[id].n).join(', ')}.`], choices, onChoose: i => {
    if (i === 0) return eat(g, dish());
    if (i === 1) return take(g, dish());
  } });
  return 'table';
}
export function eat(g, id) {
  const S = g.S, it = ITEMS[id], e = (it.eat && it.eat.e) || 10;
  S.energy = Math.min(S.maxE, S.energy + e); feteQ(S).ate = (feteQ(S).ate || 0) + 1;
  g.bus.emit('sfx', 'collect'); g.bus.emit('toast', `${it.i} ${it.n} : +${e} ⚡`);
  return e;
}
export function take(g, id) {
  const q = feteQ(g.S);
  if ((q.taken || 0) >= TAKE_MAX) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', fill(MSG.fete.dejaEmportePlats, { TAKE_MAX })); return false; }
  q.taken = (q.taken || 0) + 1; add(g, id, 1); g.bus.emit('inv');
  g.bus.emit('toast', fill(MSG.fete.emporte, { id: ITEMS[id].i, id2: ITEMS[id].n, taken: q.taken, TAKE_MAX }));
  return true;
}

// Chifoumi : le joueur choisit sa main (0 pierre, 1 feuille, 2 ciseaux) ; l'habitant tire la sienne.
// 0 bat 2, 1 bat 0, 2 bat 1. Gagner rapporte un petit cadeau, une fois par habitant ; on peut rejouer après une égalité ou une défaite.
export const beats = (a, b) => (a === 0 && b === 2) || (a === 1 && b === 0) || (a === 2 && b === 1);
export const canChifoumi = (S, id) => feteOn(S) && CHIFOUMI.includes(id) && !(feteQ(S).won || []).includes(id);
export function chifoumi(g, id, mine, say) {
  const S = g.S, q = feteQ(S), theirs = (g.rnd() * 3) | 0;
  const head = `Toi : ${HANDS[mine]} · ${g.npcs[id] ? g.npcs[id].name : ''} : ${HANDS[theirs]}.`;
  if (mine === theirs) { say([head, FETE.chifoumi.egal]); return 'egal'; }
  if (!beats(mine, theirs)) { say([head, FETE.chifoumi.perdu]); return 'perdu'; }
  const gift = GIFTS[(g.rnd() * GIFTS.length) | 0];
  (q.won ||= []).push(id); add(g, gift, 1); g.bus.emit('inv'); g.bus.emit('sfx', 'collect');
  say([head, FETE.chifoumi.gagne.replace('{cadeau}', ITEMS[gift].i + ' ' + ITEMS[gift].n)]);
  return 'gagne';
}
// Au début du jeu (tant que la fête n'a pas eu lieu), le Maire reste à son ranch au lieu d'aller en ville.
export function manuAtRanch(g) {
  const S = g.S, n = g.npcs && g.npcs.chef; if (!n || feteDone(S) || feteOn(S)) return false;
  if (!introDone(S)) {   // 23/11 : pendant l'intro, le Maire attend le héros sur le quai de la gare, puis monte dans la diligence
    const st = S.intro.step; n.walking = false; n.dir = 0;
    n.scene = 'none';   // 05/12 : c'est Myst qui attend sur le quai (le Maire n'est pas disponible)
    const m = g.npcs.myst; if (m) { m.walking = false; m.dir = 0; m.sleeping = false; if (st === 'train' || st === 'descente' || st === 'myst') { m.scene = 'gare'; m.x = 4.5; m.y = 5.8; } else m.scene = 'none'; }
    return true;
  }
  if (n.scene === 'none' || n.scene === n.home) return false;
  n.scene = 'ranch'; n.x = 12.5; n.y = 7.4; n.walking = false; n.dir = 0;
  return true;
}
