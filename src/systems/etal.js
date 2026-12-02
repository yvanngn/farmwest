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
export const SUZIE_IDLE_DIR = 1;   // 24/11 : hors scène, Suzie est de dos, tournée vers son étal (debout, sans marcher)
export const SUZIE_DAY = [420, 1140];   // 7 h – 19 h
export const SUZIE_WALK = 24;   // 01/12 : minutes de jeu de marche entre chez elle et l'étal (= WALK_MIN, npcwalk.js)
// 01/12 : en route vers l'étal (u de 0 à 1) ou de retour chez elle ; null le reste du temps (et le jour où elle nous présente l'étal)
export const suzieWalking = S => { const m = S.minute ?? 600, q = S.quests && S.quests.etal; if (q && q.met) return null;
  if (m >= SUZIE_DAY[0] && m < SUZIE_DAY[0] + SUZIE_WALK) return { in: true, u: (m - SUZIE_DAY[0]) / SUZIE_WALK };
  if (m >= SUZIE_DAY[1] && m < SUZIE_DAY[1] + SUZIE_WALK) return { in: false, u: (m - SUZIE_DAY[1]) / SUZIE_WALK };
  return null; };
const dayNo = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
// 26/11 : le jour où elle nous montre l'étal (souvent avant 7 h : on arrive à 6 h), elle reste à son étal (et Hailey avec elle).
export const suzieAtStand = S => { const m = S.minute ?? 600, q = S.quests && S.quests.etal; if (q && q.met && q.day !== dayNo(S)) return false;   // 27/11 (l'utilisateur) : elle ne tient pas l'étal, elle nous le présente ; ensuite, elle est à la boulangerie
  return m < SUZIE_DAY[1] && (m >= SUZIE_DAY[0] + SUZIE_WALK || !!(q && q.met && q.day === dayNo(S))); };   // 01/12 : elle arrive à pied (7 h → 7 h 24) et repart à pied (19 h → 19 h 24), voir suzieWalking   // 25/11 (l'utilisateur) : Suzie reste à son étal toute la journée (chez elle le soir)
const sayAs = (g, who, lines, onEnd) => g.bus.emit('say', { name: who.name, color: who.color, voice: who.voice, lines, onEnd });

// Tourne Suzie vers le héros (0 bas, 1 haut, 2 gauche, 3 droite).
const toward = (from, to) => Math.abs(to.x - from.x) > Math.abs(to.y - from.y) ? (to.x < from.x ? 2 : 3) : (to.y < from.y ? 1 : 0);

export function etalTick(g) {
  const S = g.S, q = ((S.quests ||= {}).etal ||= {});
  if (S.scene !== 'place' || g.etalScene) return null;
  if (!q.met) { startEtalScene(g); return 'scene'; }   // 24/11 (demande de l'utilisateur) : la scène part dès qu'on arrive sur la place
  if (q.met && !q.fin && S.stand && S.stand.log && S.stand.log.length) { q.fin = true; return 'fin'; }   // 26/11 (l'utilisateur) : plus de message de Suzie en revenant après la 1re vente
  return null;
}

// La scène : g.etalScene = { step, jam, buyer: {x, y, dir, walking} | null, suzieDir, wait }. Le héros est bloqué (g.cutscene).
export function startEtalScene(g) {
  g.cutscene = true; g.player && (g.player.target = null, g.player.walkFrame = 0);
  g.etalScene = { step: 'pose', jam: 0, buyer: { ...BUYER_AT, dir: 1, walking: false }, suzieDir: 1, wait: false, t: 0 };   // Suzie de dos, face à l'étal   // 22/11 : Hailey est déjà là, devant l'étal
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
    sayAs(g, HAILEY, HAILEY.etalPose, () => then('client'));
    return 'pose';
  }
  if (E.step === 'client') {   // Hailey, à côté d'elle, demande le prix
    E.buyer.dir = 3; E.suzieDir = 2; E.wait = true;
    const lines = HAILEY.etalVente;
    sayAs(g, SUZIE, [lines[0]], () => sayAs(g, HAILEY, [lines[1]], () => sayAs(g, SUZIE, [lines[2]], () => {
      E.jam = 2; g.bus.emit('sfx', 'coin');
      then('apres', () => { E.suzieDir = 1; });
    })));
    return 'client';
  }
  if (E.step === 'apres') {   // Suzie commente sa vente
    E.wait = true; sayAs(g, HAILEY, HAILEY.etalApres, () => then('voit')); return 'apres';
  }
  if (E.step === 'voit') {   // elle nous voit et nous montre comment faire
    E.suzieDir = toward(SUZIE_STAND, S); E.wait = true;
    sayAs(g, HAILEY, HAILEY.etal, () => then('depart'));
    return 'voit';
  }
  if (E.step === 'depart') {   // 25/11 (l'utilisateur) : Hailey reste là avec son pot (plus de longue sortie), l'étal s'ouvre
    if (E.buyer) g.haileyStay = { x: E.buyer.x, y: E.buyer.y, dir: 0 };
    E.buyer = null; endEtalScene(g, true); return 'depart';
  }
  return E.step;
}
export function endEtalScene(g, open = true) {
  const S = g.S, q = ((S.quests ||= {}).etal ||= {});
  if (!q.met) { q.met = true; q.day = dayNo(S); add(g, 'wood', 1); }
  g.etalScene = null; g.cutscene = false;
  g.bus.emit('toast', '🪵 Suzie t’a donné un morceau de bois. Choisis-le à gauche et pose-le sur un étalage.');
  if (open) g.bus.emit('open', 'stand');
  return true;
}
