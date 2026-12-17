import { MINE_ROOMS, MAGIE_TEXTES } from '../data/magie.js';
import { startBattle, JOIN_R } from './battle.js';
// Zone de combat (Caverne sombre, la « mine ») : salles façon Zelda Game Boy, monstres par salle,
// cochons qui tirent, cailloux à minerais. Logique pure : pas de DOM ni de hasard direct.
import { ADMIN } from './admin.js';
import { isSolid, key } from '../world/map.js';
import { LAYOUTS } from '../world/scenes.js';
import { add, scatter } from './inventory.js';
import { damage, useEnergy } from './player.js';
import { gainXp, toolTier, hasTool } from './skills.js';
import { MOBS, ZROCKS, ORES, GATE } from '../data/wild.js';
import { CHEMIN, CAVERNE_TXT } from '../data/caverne.js';
import { PRIMES_TXT } from '../data/horslaloi.js';
import { recherche } from './primes.js';
import { salle, bossParti, newRoom, applyCave, caveMobs, bigAt, chestAt, caveTree, CHEST, BIG_HP, TYPE_NAMES, CW, CH } from './cave.js';
import { gainPxp, XP } from './level.js';
import { energyCost as eCost, WOOD_GAIN, hitReady as hr } from '../data/tools.js';
import { lacks } from './skills.js';
import { CFG } from '../config.js';
import { MINING_GAIN, energyCost, hitReady } from '../data/tools.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const isOpen = S => ADMIN.on || (CFG.CAVE_OPEN && (!!S.wildOpen || CFG.ACCES_TEST));

// TEST : une épée posée devant le portail, à ramasser dès le début.
export const TEST_SWORD = { x: 45, y: 18 };
export const testSwordHere = S => CFG.ACCES_TEST && (S.scene || 'farm') === 'farm' && !(S.tools && S.tools.sword);
export function pickTestSword(g, x, y) {
  const S = g.S;
  if (!testSwordHere(S) || x !== TEST_SWORD.x || y !== TEST_SWORD.y) return false;
  S.tools = { ...S.tools, sword: 1 };
  g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.wild.trouveUneEpee); g.bus.emit('inv');
  return true;
}

// 25/11 (niveau 5) : Jojo le shérif confie l'épée et la clé de la caverne, après sa lettre.
export const JOJO_KEY = ["Ah, te voilà. Franck n'a pas rêvé : quelque chose rôde, le soir, près de la vieille grille.",
  "Prends cette épée, et la clé de la grille, tout à l'est de ta ferme. La caverne sombre est derrière.",
  "Sois prudent. Si ça tourne mal, Hailey saura te remettre sur pied."];
export function jojoTalk(g, n) {
  const S = g.S;
  if (S.wildOpen || !(S.mail && S.mail.monstresRead)) return false;
  S.wildOpen = true; S.tools = { ...S.tools, sword: Math.max(1, (S.tools && S.tools.sword) || 0) };
  g.bus.emit('say', { name: n.name, title: n.title, color: n.color, voice: n.voice, lines: JOJO_KEY, onEnd: () => { g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.wild.recuUneEpee); } });
  g.bus.emit('inv');
  return true;
}
// 14/12 : entrer dans les mines (porte de la montagne) : une salle neuve, en mode mines
export function enterMines(g) { newRoom(g, 0, 'W', true); g.enemies && (g.enemies.length = 0); g.caveSeed = null; }
export const enterWild = S => { (S.quests ||= {}).monstres = { ...(S.quests.monstres || {}), entered: true }; };
// (ancien) Ouverture par le Maire après les lampadaires : remplacée par la lettre de Jojo (niveau 5).
export function openWild(g) {
  const S = g.S;
  return false;
  S.wildOpen = true;
  S.tools = { ...S.tools, sword: Math.max(1, S.tools.sword || 0) };
  g.bus.emit('sfx', 'levelup');
  const n = g.npcs && g.npcs.chef;
  g.bus.emit('say', { name: n ? n.name : 'Le Maire', color: n ? n.color : '#e8c26a', voice: 'voiceChef', lines: [
    'Les lampadaires brillent de nouveau, grâce à toi ! Tiens, voici la clé de la vieille grille, tout à l\'est de ta ferme.',
    'Derrière, il y a la Caverne sombre. Des slimes et des cochons pas commodes y rôdent : prends cette épée.'] });
  g.bus.emit('inv');
  return true;
}

// 27/11 (lot 10) : les cailloux sont posés avec la salle (systems/cave.js, salles « pierre »).
const ensureRocks = g => { const S = g.S; if (!S.wild || !S.wild.seed) newRoom(g, 0); return S.wild.rocks; };
export function hitZRock(g, x, y) {
  const S = g.S, k = key(x, y), o = S.wild && S.wild.rocks[k];
  if (!o) return false;
  if (S.sel !== 'pick') { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', hasTool(S, 'pick') ? 'Il faut la pioche ⛏️' : 'Il te faut une pioche.'); return false; }
  const tier = toolTier(S, 'pick');
  if (!hitReady(g)) return 'wait';   // le geste précédent n'est pas fini
  if (!useEnergy(g, energyCost(tier))) return false;
  o.hp -= tier; o.shake = 0.25;
  g.bus.emit('swing', 'pick'); g.bus.emit('objHit', { x, y, t: 'rock', broken: o.hp <= 0 });
  g.bus.emit('sfx', o.hp <= 0 ? 'break' : 'pick');
  gainXp(g, 'mining', MINING_GAIN.hit);
  if (o.hp <= 0) {
    delete S.wild.rocks[k];
    const R = ZROCKS[o.t];
    const gem = g.rnd() < R.ore;   // tiré avant la dispersion (qui utilise aussi le hasard)
    scatter(g, 'stone', R.stone, x, y); gainXp(g, 'mining', 5 * R.stone);
    let txt = '+' + R.stone + '🪨';
    if (gem) { const ore = ORES[g.rnd() * ORES.length | 0]; scatter(g, ore, 1, x, y); txt += ore === 'ruby' ? ' ♦️' : ' 💚'; g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', ore === 'ruby' ? 'Un rubis !' : 'Une émeraude !'); }
    g.bus.emit('pop', { t: txt, x, y });
  }
  return true;
}

// Entrer dans une salle : ses monstres apparaissent (comme dans Zelda, ils reviennent si on repasse).
// 27/11 (lot 10) : changer de salle (ouest : celle d'avant ou la forêt ; est : une nouvelle, plus profonde).
export function caveDoor(g, dir) {
  const S = g.S, w = S.wild || {}, n = w.n || 0, cote = w.cote || 0;
  if (cote) { if (dir === 'next') newRoom(g, n, 'W', false, cote + 1); else if (cote > 1) newRoom(g, n, 'E', false, cote - 1); else newRoom(g, n, 'N', false); }
  else if (dir === 'cote') { if (!salle(S)) return 'fin'; newRoom(g, n, 'W', false, 1); }
  else {
    if (dir === 'prev' && n === 0) return w.mine ? 'montagne' : 'foret';
    if (dir === 'next' && w.mine && n >= MINE_ROOMS - 1) { g.bus.emit('toast', MAGIE_TEXTES.finMines); return 'fin'; }   // 14/12 : l'antre du dragon est le dernier
    if (dir === 'next' && !w.mine && n >= CHEMIN.length - 1) { g.bus.emit('toast', CAVERNE_TXT.fond); return 'fin'; }
    newRoom(g, dir === 'next' ? n + 1 : n - 1, dir === 'next' ? 'W' : 'E');
  }
  arrive(g); return 'room';
}
// 17/12 : en arrivant : le nom de la salle ; une salle connue du chemin, atteinte pour la première fois, ouvre un arrêt du monte-charge.
function arrive(g) {
  const S = g.S, C = salle(S); g.enemies.length = 0; g.caveSeed = null;
  g.bus.emit('sfx', 'door'); g.bus.emit('toast', nomSalle(S)); g.bus.emit('scene', 'wild');
  if (C && C.lieu && !(S.caveVu || []).includes(C.id)) { (S.caveVu ||= []).push(C.id); g.bus.emit('toast', CAVERNE_TXT.raccourci); }
  if (C && C.repaire && !recherche(S, C.repaire) && !(S.primes && S.primes[C.repaire])) g.bus.emit('toast', PRIMES_TXT.absent);
  if (C && C.boss && bossParti(S, C.boss)) g.bus.emit('toast', CAVERNE_TXT.repos);
}
export const nomSalle = S => S.wild.mine ? fill(MAGIE_TEXTES.mines, { n: S.wild.n + 1, total: MINE_ROOMS }) : S.wild.cote ? fill(CAVERNE_TXT.cote, { n: TYPE_NAMES[S.wild.type] }) : fill(CAVERNE_TXT.entre, { n: CHEMIN[S.wild.n].n, i: S.wild.n + 1, total: CHEMIN.length });
// Le monte-charge, proposé en entrant dès qu'on connaît une salle.
export function ascenseur(g) {
  const S = g.S, L = CHEMIN.map((c, i) => ({ ...c, i })).filter(c => (S.caveVu || []).includes(c.id)); if (!L.length) return false;
  g.bus.emit('say', { name: CAVERNE_TXT.titre, color: '#c8a060', lines: CAVERNE_TXT.ascenseur, choices: [CAVERNE_TXT.entree, ...L.map(c => c.n)], onChoose: k => { const c = L[k - 1]; if (!c) return; newRoom(g, c.i, 'W', false); arrive(g); } });
  return true;
}

// Boucle de la zone : monstres de la salle (apparus à l'entrée), ils viennent vers le joueur ; au contact, combat.
export function updateWild(g, dt) {
  const S = g.S, P = g.player;
  P.iframe = Math.max(0, (P.iframe || 0) - dt);   // le clignotement s'arrête partout (même ramené à la ferme)
  if (S.scene !== 'wild') { if (g.caveSeed != null) { g.caveSeed = null; g.enemies.length = 0; if (g.shots) g.shots.length = 0; } return; }
  if (!S.wild || !S.wild.seed) newRoom(g, 0);
  applyCave(S);
  if (g.caveSeed !== S.wild.seed) { g.caveSeed = S.wild.seed; g.enemies.length = 0; g.enemies.push(...caveMobs(g)); }
  for (const o of Object.values(S.wild.trees || {})) if (o.shake > 0) o.shake -= dt;
  if (g.battle) return;   // lot 30a : pendant un combat, la zone est figée
  for (const e of [...g.enemies]) {
    const M = MOBS[e.type]; e.cd -= dt; e.hit -= dt; e.t += dt;
    const dx = S.x - e.x, dy = S.y - e.y, d = Math.hypot(dx, dy) || 1;
    // les monstres viennent vers le joueur (les slimes par petits bonds) ; le boss garde le centre de son antre
    const hop = e.type === 'pig' || e.type === 'marmotte' || Math.sin(e.t * (e.type === 'slime_b' ? 9 : 6)) > 0;
    let vx = 0, vy = 0;
    if (e.home) { const hd = Math.hypot(e.home.x - e.x, e.home.y - e.y); if (d < 6 && hd < 7) { vx = dx / d; vy = dy / d; } else if (hd > .5) { vx = (e.home.x - e.x) / hd * .5; vy = (e.home.y - e.y) / hd * .5; } }
    else if (hop && d > 0.4 && d < 7) { vx = dx / d * 1.6; vy = dy / d * 1.6; }
    const nx = e.x + vx * dt * M.speed, ny = e.y + vy * dt * M.speed;
    if ((vx || vy) && !isSolid(S, nx | 0, ny | 0)) { e.x = nx; e.y = ny; }
    if (d < (e.home ? 1 : 0.6) && !(P.iframe > 0)) {
      startBattle(g, e, g.enemies.filter(o => o !== e && Math.hypot(o.x - S.x, o.y - S.y) < JOIN_R));
      return;
    }
  }
  if (g.shots) g.shots.length = 0;   // plus de tirs dans la zone : le cochon tire pendant le combat
}

// Arbres de la caverne (salles « arbres ») : comme ceux du dédale.
export function chopCave(g, x, y) {
  const S = g.S, o = caveTree(S, x, y); if (!o) return false;
  if (S.sel !== 'axe') { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', hasTool(S, 'axe') ? 'Il faut la hache 🪓' : 'Il me faudrait une hache.'); return false; }
  if (o.t === 'oak') { const w = lacks(S, ['wood', 3]); if (w) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.wild.cheneDurComme + w); return false; } }
  if (!hr(g)) return 'wait';
  const tier = toolTier(S, 'axe'); if (!useEnergy(g, eCost(tier))) return false;
  o.hp -= tier; o.shake = 0.25; g.bus.emit('swing', 'axe'); gainXp(g, 'wood', WOOD_GAIN.hit); g.bus.emit('objHit', { x, y, t: 'tree', broken: o.hp <= 0 });
  if (o.hp > 0) { g.bus.emit('sfx', 'chop'); return true; }
  delete S.wild.trees[key(x, y)]; gainPxp(g, XP.small, 'tree'); gainXp(g, 'wood', WOOD_GAIN.tree); g.bus.emit('sfx', 'break');
  if (o.t === 'oak') { scatter(g, 'oak_wood', 2 + (g.rnd() * 2 | 0), x, y); } else scatter(g, 'wood', 3 + (g.rnd() * 3 | 0), x, y);
  return true;
}
// Gros arbre ou gros rocher (salles rares) : 40 coups 💡, gros butin.
export function hitBig(g, x, y) {
  const S = g.S, b = S.wild && S.wild.big; if (!b || !bigAt(S, x, y)) return false;
  const tool = b.kind === 'tree' ? 'axe' : 'pick';
  if (S.sel !== tool) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', b.kind === 'tree' ? '🌳 Un arbre géant… il faut la hache 🪓' : '🪨 Un rocher géant… il faut la pioche ⛏️'); return false; }
  if (!hr(g)) return 'wait';
  const tier = toolTier(S, tool); if (!useEnergy(g, eCost(tier))) return false;
  b.hp -= tier; g.bus.emit('swing', tool); g.bus.emit('sfx', tool === 'axe' ? 'chop' : 'hit'); gainXp(g, tool === 'axe' ? 'wood' : 'mining', 1);
  if (b.hp > 0) { g.bus.emit('pop', { t: `${Math.max(0, b.hp)}/${BIG_HP}`, x: b.x + 1, y: b.y }); return true; }
  g.bus.emit('sfx', 'break'); gainPxp(g, XP.small * 4, b.kind);
  if (b.kind === 'tree') { scatter(g, 'wood', 30, b.x + 1, b.y + 2); scatter(g, 'oak_wood', 8, b.x + 1, b.y + 2); }
  else { scatter(g, 'stone', 25, b.x + 1, b.y + 2); scatter(g, ORES[g.rnd() * ORES.length | 0], 2, b.x + 1, b.y + 2); }
  g.bus.emit('toast', b.kind === 'tree' ? '🌳 L’arbre géant s’abat dans un fracas !' : '🪨 Le rocher géant vole en éclats !');
  S.wild.big = null; return true;
}
// Coffre au bout du labyrinthe.
export function openCaveChest(g, x, y) {
  const S = g.S, c = S.wild && S.wild.chest; if (!c || !chestAt(S, x, y)) return false;
  if (c.open) { g.bus.emit('toast', MSG.wild.coffreEstVide); return true; }
  const R = CHEST[S.wild.type], money = R.money[0] + (g.rnd() * (R.money[1] - R.money[0] + 1) | 0);
  c.open = true; S.money += money; for (let k = 0; k < R.ore; k++) add(g, ORES[g.rnd() * ORES.length | 0], 1);
  g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(MSG.wild.tresorPierrePrecieuse, { money, ore: R.ore, ore2: R.ore > 1 ? 's' : '', ore3: R.ore > 1 ? 's' : '' })); g.bus.emit('inv');
  return true;
}

// Récompense d'un monstre vaincu.
export function mobLoot(g, e) {
  const M = MOBS[e.type] || MOBS.slime_v;
  if (M.drop) { add(g, M.drop); g.bus.emit('pop', { t: '+🟢', x: e.x, y: e.y }); }
  if (M.money) { const n = M.money[0] + (g.rnd() * (M.money[1] - M.money[0] + 1) | 0); g.S.money += n; g.bus.emit('pop', { t: '+' + n + '$', x: e.x, y: e.y }); }
}
export { GATE };
