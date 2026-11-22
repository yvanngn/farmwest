// 20/11 (demande de l'utilisateur) : quête « Le premier étal ». Logique pure.
// 22/11 (demande de l'utilisateur) : en arrivant près de l'étal, la scène se bloque (le héros ne bouge plus) et l'on voit
// Suzie faire une vente en commentant ce qu'elle fait : elle pose ses confitures, Hailey arrive, en achète un pot et repart.
// Puis Suzie nous voit, se tourne vers nous et nous montre comment faire : l'étal (objets à gauche, étalages à droite),
// le prix, la décharge (on y vend tout, mais à moitié prix) et le coursier de nuit qui apporte l'argent des ventes.
// Elle donne un bois pour essayer et l'étal s'ouvre.
import { SUZIE, HAILEY } from '../data/npcs.js';
import { STAND_POS } from '../world/scenes.js';
import { add } from './inventory.js';
export const SUZIE_STAND = { x: STAND_POS.x + 2.6, y: STAND_POS.y + 1.3 };
export const BUYER_FROM = { x: STAND_POS.x - 7, y: STAND_POS.y + 2.2 }, BUYER_AT = { x: STAND_POS.x + 1, y: STAND_POS.y + 2.2 }, BUYER_TO = { x: STAND_POS.x + 12, y: STAND_POS.y + 2.6 };
export const BUYER_SPEED = 2.4;   // cases par seconde
export const MEET_DIST = 4.5;
export const suzieAtStand = S => !(S.stand && S.stand.log && S.stand.log.length) || !(S.quests && S.quests.etal && S.quests.etal.fin);
const sayAs = (g, who, lines, onEnd) => g.bus.emit('say', { name: who.name, color: who.color, voice: who.voice, lines, onEnd });

// Tourne Suzie vers le héros (0 bas, 1 haut, 2 gauche, 3 droite).
const toward = (from, to) => Math.abs(to.x - from.x) > Math.abs(to.y - from.y) ? (to.x < from.x ? 2 : 3) : (to.y < from.y ? 1 : 0);

export function etalTick(g) {
  const S = g.S, q = ((S.quests ||= {}).etal ||= {});
  if (S.scene !== 'place' || g.etalScene) return null;
  if (!q.met && Math.hypot(S.x - SUZIE_STAND.x, S.y - SUZIE_STAND.y) < MEET_DIST) { startEtalScene(g); return 'scene'; }
  if (q.met && !q.fin && S.stand && S.stand.log && S.stand.log.length) { q.fin = true; sayAs(g, SUZIE, SUZIE.etalFin); return 'fin'; }
  return null;
}

// La scène : g.etalScene = { step, jam, buyer: {x, y, dir, walking} | null, suzieDir, wait }. Le héros est bloqué (g.cutscene).
export function startEtalScene(g) {
  g.cutscene = true; g.player && (g.player.target = null, g.player.walkFrame = 0);
  g.etalScene = { step: 'pose', jam: 0, buyer: null, suzieDir: 1, wait: false, t: 0 };
  return g.etalScene;
}
const walk = (b, to, dt) => {
  const dx = to.x - b.x, dy = to.y - b.y, d = Math.hypot(dx, dy), st = BUYER_SPEED * dt;
  b.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0);
  if (d <= st) { b.x = to.x; b.y = to.y; b.walking = false; return true; }
  b.x += dx / d * st; b.y += dy / d * st; b.walking = true; return false;
};
// Appelé à chaque image tant que g.etalScene existe. Renvoie l'étape en cours.
export function etalSceneTick(g, dt) {
  const E = g.etalScene; if (!E) return null;
  if (E.wait) return E.step;
  const S = g.S, then = (step, f) => { E.wait = false; E.step = step; f && f(); };
  E.t += dt;
  if (E.step === 'pose') {   // de dos, elle installe ses pots de confiture
    if (E.t < .6) return 'pose';
    E.wait = true; E.jam = 3; g.bus.emit('sfx', 'ui');
    sayAs(g, SUZIE, SUZIE.etalPose, () => then('client', () => { E.buyer = { ...BUYER_FROM, dir: 3, walking: true }; }));
    return 'pose';
  }
  if (E.step === 'client') {   // Hailey arrive jusqu'à l'étal
    if (!walk(E.buyer, BUYER_AT, dt)) return 'client';
    E.buyer.dir = 1; E.suzieDir = 2; E.wait = true;
    const lines = SUZIE.etalVente;
    sayAs(g, HAILEY, [lines[0]], () => sayAs(g, SUZIE, [lines[1]], () => sayAs(g, HAILEY, [lines[2]], () => {
      E.jam = 2; g.bus.emit('sfx', 'coin');
      then('depart', () => { E.suzieDir = 1; });
    })));
    return 'client';
  }
  if (E.step === 'depart') {   // Hailey repart avec son pot ; Suzie commente sa vente
    if (!E.said) { E.said = true; E.wait = true; sayAs(g, SUZIE, SUZIE.etalApres, () => { E.wait = false; }); return 'depart'; }
    if (!walk(E.buyer, BUYER_TO, dt)) return 'depart';
    E.buyer = null; E.step = 'voit'; return 'depart';
  }
  if (E.step === 'voit') {   // elle nous voit et nous montre comment faire
    E.suzieDir = toward(SUZIE_STAND, S); E.wait = true;
    sayAs(g, SUZIE, SUZIE.etal, () => endEtalScene(g, true));
    return 'voit';
  }
  return E.step;
}
export function endEtalScene(g, open = true) {
  const S = g.S, q = ((S.quests ||= {}).etal ||= {});
  if (!q.met) { q.met = true; add(g, 'wood', 1); }
  g.etalScene = null; g.cutscene = false;
  g.bus.emit('toast', '🪵 Suzie t’a donné un morceau de bois. Choisis-le à gauche et pose-le sur un étalage.');
  if (open) g.bus.emit('open', 'stand');
  return true;
}
