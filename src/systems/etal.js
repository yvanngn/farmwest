// 20/11 (demande de l'utilisateur) : quête « Le premier étal ». Logique pure.
// 22/11 (demande de l'utilisateur) : en arrivant près de l'étal, la scène se bloque (le héros ne bouge plus) et l'on voit
// Suzie faire une vente en commentant ce qu'elle fait : elle pose ses confitures, Hailey arrive, en achète un pot et repart.
// Puis Suzie nous voit, se tourne vers nous et nous montre comment faire : l'étal (objets à gauche, étalages à droite),
// le prix et le coursier de nuit qui apporte l'argent des ventes.
// Elle donne un bois pour essayer et l'étal s'ouvre.
import { SUZIE, HAILEY } from '../data/npcs.js';
import { STAND_POS } from '../world/scenes.js';
import { add, room } from './inventory.js';
import { MSG } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)
export const SUZIE_STAND = { x: STAND_POS.x + 2.6, y: STAND_POS.y + 1.3 };
const BUYER_FROM = { x: STAND_POS.x - 7, y: STAND_POS.y + 2.2 }, BUYER_AT = { x: STAND_POS.x + 1, y: STAND_POS.y + 2.2 }, BUYER_TO = { x: STAND_POS.x + 12, y: STAND_POS.y + 2.6 };
const HAILEY_EXIT = { x: 12.5, y: 18.5 };   // 05/12 : la sortie sud de la place (chez elle, au quartier)
const BUYER_SPEED = 2.4;   // cases par seconde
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
export const suzieAtStand = S => { const m = S.minute ?? 600, q = S.quests && S.quests.etal; if (q && q.met) return false;   // 05/12 : une fois l'étal présenté, Hailey n'y revient plus (boucle « devant l'étal / part au nord »)   // 27/11 (l'utilisateur) : elle ne tient pas l'étal, elle nous le présente ; ensuite, elle est à la boulangerie
  return m < SUZIE_DAY[1] && (m >= SUZIE_DAY[0] + SUZIE_WALK || !!(q && q.met && q.day === dayNo(S))); };   // 01/12 : elle arrive à pied (7 h → 7 h 24) et repart à pied (19 h → 19 h 24), voir suzieWalking   // 25/11 (l'utilisateur) : Suzie reste à son étal toute la journée (chez elle le soir)
const sayAs = (g, who, lines, onEnd) => g.bus.emit('say', { name: who.name, color: who.color, voice: who.voice, lines: lines.map(l => l.replaceAll('{nom}', g.S.name || 'l’ami')), onEnd });   // 07/12 : {nom} = le nom du joueur

// Tourne Suzie vers le héros (0 bas, 1 haut, 2 gauche, 3 droite).
const toward = (from, to) => Math.abs(to.x - from.x) > Math.abs(to.y - from.y) ? (to.x < from.x ? 2 : 3) : (to.y < from.y ? 1 : 0);

export function etalTick(g) {
  const S = g.S, q = ((S.quests ||= {}).etal ||= {});
  if (S.scene !== 'place' || g.etalScene) return null;
  if (!q.met) { if (dayNo(S) < ETAL_DEBUT && !((S.week1 && S.week1.read) >= 2)) return null; startEtalScene(g); return 'scene'; }   // 25/12 (l'utilisateur) : l'étal de Hailey plus au premier jour : quand la 2e lettre du Maire en parle (ou au jour 3)   // 24/11 (demande de l'utilisateur) : la scène part dès qu'on arrive sur la place
  if (q.met && !q.fin && S.stand && S.stand.log && S.stand.log.length) { q.fin = true; return 'fin'; }   // 26/11 (l'utilisateur) : plus de message de Suzie en revenant après la 1re vente
  return null;
}

// La scène : g.etalScene = { step, jam, buyer: {x, y, dir, walking} | null, suzieDir, wait }. Le héros est bloqué (g.cutscene).
// 07/12 (soir, l'utilisateur) : un ❓ au-dessus de Hailey, elle nous accueille, pose ses pots, nous donne un bois (sac plein :
// un objet de notre sac), explique la vente et ouvre l'étal ; une fois l'étal refermé, fondu au noir et elle n'est plus là.
export const ETAL_DEBUT = 3;
export function startEtalScene(g) {
  g.cutscene = true; g.player && (g.player.target = null, g.player.walkFrame = 0);
  g.etalScene = { step: 'appel', ask: true, jam: 0, buyer: null, suzieDir: toward(SUZIE_STAND, g.S), wait: false, t: 0, hx: SUZIE_STAND.x, hy: SUZIE_STAND.y, walking: false };
  return g.etalScene;
}
export const APPEL_S = 4.2,   // 07/12 (l'utilisateur) : 3 s de plus la première fois
  FONDU_S = .45;   // 💡 ❓ seul avant qu'elle parle ; moitié du fondu (écran noir)
// Appelé à chaque image tant que g.etalScene existe. Renvoie l'étape en cours.
export function etalSceneTick(g, dt) {
  const E = g.etalScene; if (!E) return null;
  if (E.wait) return E.step;
  const S = g.S, then = (step, f) => { E.wait = false; E.step = step; E.t = 0; f && f(); };
  E.t += dt;
  if (E.step === 'appel') {   // ❓ au-dessus d'elle, puis « Ah, bienvenue ! Viens voir… »
    if (E.t < APPEL_S) return 'appel';
    E.wait = true; sayAs(g, HAILEY, HAILEY.etalBienvenue, () => then('pose', () => { E.ask = false; E.suzieDir = 1; }));
    return 'appel';
  }
  if (E.step === 'pose') {   // de dos, elle installe ses pots de confiture
    if (E.t < 1) return 'pose';
    E.wait = true; E.jam = 3; g.bus.emit('sfx', 'ui');
    sayAs(g, HAILEY, HAILEY.etalPose, () => then('voit'));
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
  if (E.step === 'voit') {   // elle se tourne vers nous, donne un bois (ou nous fait prendre un objet du sac) et explique
    E.suzieDir = toward(SUZIE_STAND, S); E.wait = true;
    E.bois = donneBois(g);
    sayAs(g, HAILEY, [...(E.bois ? HAILEY.etalBois : HAILEY.etalSacPlein), ...HAILEY.etal], () => then('etal', () => g.bus.emit('open', 'stand')));
    return 'voit';
  }
  if (E.step === 'etal') {   // l'étal est ouvert : on attend qu'il soit refermé (g.standOpen, tenu par main.js)
    if (g.standOpen || E.t < .2) return 'etal';
    then('fondu', () => g.bus.emit('fade'));
    return 'etal';
  }
  if (E.step === 'fondu') {   // l'écran est noir : elle n'est plus là
    if (E.t >= FONDU_S) endEtalScene(g, false);
    return 'fondu';
  }
  return E.step;
}
// Donne le bois d'essai, une seule fois ; sac plein : rien (elle nous dit de prendre un objet du sac).
function donneBois(g) {
  const q = ((g.S.quests ||= {}).etal ||= {});
  if (q.bois) return true;
  if (room(g.S, 'wood') <= 0) return false;
  add(g, 'wood', 1); q.bois = true; g.bus.emit('toast', MSG.etal.suzieDonneMorceau);
  return true;
}
export function endEtalScene(g, open = true) {
  const S = g.S, q = ((S.quests ||= {}).etal ||= {});
  if (!q.met) { q.met = true; q.day = dayNo(S); donneBois(g); }
  g.etalScene = null; g.cutscene = false;
  if (open) g.bus.emit('open', 'stand');
  return true;
}
