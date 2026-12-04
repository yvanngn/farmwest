// 27/11 (lot 9 du patch 0.3.0, [25]) : la grande forêt. Arbres de plusieurs essences (objets qu'on coupe, ils repoussent),
// animaux à regarder (cerfs, lapins : ils fuient), sangliers qui foncent sur le joueur (combat au tour par tour, composants),
// le Grand Sanglier, boss de la clairière du nord-est (revient 7 jours après sa défaite), et le troll des bois, marchand rare.
// Logique pure (hasard : g.rnd()).
import { LAYOUTS, GF_ROUTE, GF_CLEAR } from '../world/scenes.js';
import { key, isSolid } from '../world/map.js';
import { scatter } from './inventory.js';
import { useEnergy } from './player.js';
import { gainXp, toolTier, hasTool, lacks } from './skills.js';
import { energyCost, hitReady, WOOD_GAIN } from '../data/tools.js';
import { gainPxp, XP } from './level.js';
import { MOBS } from '../data/wild.js';
import { startBattle, JOIN_R } from './battle.js';
import { genre } from '../core/genre.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const GF_TREES = 260, GF_TREES_DAY = 30;                      // 💡 arbres au plus, repousse par jour
export const GF_KINDS = [['oak', .2], ['pine', .25], ['birch', .2], ['cypres', .2], ['fleurs', .15]];   // plusieurs essences 💡
export const GF_HITS = { tree: 8, oak: 14 }, GF_OAK_NEED = ['wood', 3];
export const BOARS = 6, CRITTERS = 7, BOSS_DAYS = 7;                 // 💡
export const TROLL_P = 0.35;                                         // 💡 chance qu'il passe (un jour pair sur deux au plus)
export const dayNo = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
const GF = S => (S.gforet ||= { day: null, trees: {} });
const inClear = (x, y, pad = 0) => Object.values(GF_CLEAR).some(c => Math.hypot(x - c.x, y - c.y) <= c.r + pad);
export const gforetTree = (S, x, y) => (S.gforet && S.gforet.trees && S.gforet.trees[key(x, y)]) || null;
export function freeGF(S, x, y) {
  const L = LAYOUTS.gforet, k = key(x, y);
  return !!(L[y] && L[y][x] === '.') && !GF_ROUTE.has(k) && !inClear(x, y, 1) && !(S.gforet && S.gforet.trees && S.gforet.trees[k]);
}
// Le troll : au plus un jour sur deux (jours pairs), tiré à partir du jour (le même pour tous les joueurs de la partie).
const hash = n => { let h = (n * 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
export const trollDay = d => d % 2 === 0 && hash(d) < TROLL_P;
export const TROLL_POS = { x: GF_CLEAR.troll.x, y: GF_CLEAR.troll.y };
export const trollAt = (S, x, y) => !!(S.gforet && S.gforet.troll && S.gforet.troll.x === x && S.gforet.troll.y === y);
export const bossReady = S => { const w = S.gforet && S.gforet.bossWon; return w == null || dayNo(S) - w >= BOSS_DAYS; };

// Une fois par jour : les arbres repoussent (tous au premier passage) ; le troll est là… ou pas.
export function ensureGF(g) {
  const S = g.S, st = GF(S), d = dayNo(S); if (st.day === d) return st;
  const first = st.day == null; st.day = d;
  st.troll = trollDay(d) ? { ...TROLL_POS } : null;
  const L = LAYOUTS.gforet, W = L[0].length, H = L.length;
  let add = Math.min(first ? GF_TREES : GF_TREES_DAY, GF_TREES - Object.keys(st.trees).length);
  for (let t = 0; t < 6000 && add > 0; t++) {
    const x = 1 + (g.rnd() * (W - 2) | 0), y = 1 + (g.rnd() * (H - 2) | 0);
    if (!freeGF(S, x, y)) continue;
    let r = g.rnd(), k = GF_KINDS[0][0]; for (const [id, p] of GF_KINDS) { if (r < p) { k = id; break; } r -= p; }
    st.trees[key(x, y)] = { t: k === 'oak' ? 'oak' : 'tree', k, hp: GF_HITS[k === 'oak' ? 'oak' : 'tree'] }; add--;
  }
  return st;
}
export function chopG(g, x, y) {
  const S = g.S, o = gforetTree(S, x, y); if (!o) return false;
  if (S.sel !== 'axe') { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', hasTool(S, 'axe') ? 'Il faut la hache 🪓' : 'Il me faudrait une hache.'); return false; }
  if (o.t === 'oak') { const w = lacks(S, GF_OAK_NEED); if (w) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.gforet.cheneDurComme + w); return false; } }
  if (!hitReady(g)) return 'wait';
  const tier = toolTier(S, 'axe'); if (!useEnergy(g, energyCost(tier))) return false;
  o.hp -= tier; o.shake = 0.25; g.bus.emit('swing', 'axe'); gainXp(g, 'wood', WOOD_GAIN.hit);
  g.bus.emit('objHit', { x, y, t: 'tree', broken: o.hp <= 0 });
  if (o.hp > 0) { g.bus.emit('sfx', 'chop'); return true; }
  delete S.gforet.trees[key(x, y)]; gainPxp(g, XP.small, 'tree'); gainXp(g, 'wood', WOOD_GAIN.tree); g.bus.emit('sfx', 'break');
  if (o.t === 'oak') { const n = 2 + (g.rnd() * 2 | 0); scatter(g, 'oak_wood', n, x, y); scatter(g, 'wood', 1, x, y); g.bus.emit('pop', { t: fill(MSG.gforet.chene, { valeur: n }), x, y }); }
  else { const n = 3 + (g.rnd() * 3 | 0); scatter(g, 'wood', n, x, y); g.bus.emit('pop', { t: '+' + n + '🪵', x, y }); }
  return true;
}

// 🆕 Le troll des bois (paroles 💡)
export const TROLL_LINES = ["Hrrm… Un{|e} petit{|e} humain{|e}. Le troll passe, le troll vend, le troll repart.",
  "Cuir, défenses, fourrures, une bonne massue… et une potion qui rend fort. Regarde, mais ne traîne pas."];
export function trollTalk(g) {
  const S = g.S; if (!(S.gforet && S.gforet.troll)) return false;
  g.bus.emit('say', { name: 'Troll des bois', color: '#7a9a5a', lines: TROLL_LINES.map(l => genre(l, S)), onEnd: () => g.bus.emit('open', 'trollShop') });
  return true;
}

function spot(g, S, far, test) {
  const L = LAYOUTS.gforet, W = L[0].length, H = L.length;
  for (let t = 0; t < 3000; t++) { const x = 2 + g.rnd() * (W - 4), y = 2 + g.rnd() * (H - 4);
    if (L[y | 0][x | 0] !== 'T' && !isSolid(S, x | 0, y | 0) && Math.hypot(x - S.x, y - S.y) >= far && (!test || test(x, y))) return { x, y }; }
  return null;
}
// À chaque arrivée : sangliers, animaux, et le boss s'il est revenu.
export function spawnGF(g) {
  const S = g.S; g.enemies.length = 0; g.critters = [];
  for (let n = 0; n < BOARS; n++) { const p = spot(g, S, 12, (x, y) => !inClear(x, y, 2)); if (p) g.enemies.push({ type: 'sanglier', ...p, hp: MOBS.sanglier.hp, cd: 0, hit: 0, t: g.rnd() * 5, vx: 0, vy: 0 }); }
  if (bossReady(S)) { const c = GF_CLEAR.boss; g.enemies.push({ type: 'grand_sanglier', x: c.x + .5, y: c.y + .5, hp: MOBS.grand_sanglier.hp, cd: 0, hit: 0, t: 0, vx: 0, vy: 0, home: { x: c.x + .5, y: c.y + .5 } }); }
  for (let n = 0; n < CRITTERS; n++) { const p = spot(g, S, 6); if (p) g.critters.push({ k: g.rnd() < .45 ? 'cerf' : 'lapin', ...p, vx: 0, vy: 0, t: g.rnd() * 4, left: false }); }
}
export function updateGF(g, dt) {
  const S = g.S, P = g.player;
  if (S.scene !== 'gforet') { if (g.inGF) { g.inGF = false; g.enemies.length = 0; g.critters = []; } return; }
  ensureGF(g);
  if (!g.inGF) { g.inGF = true; spawnGF(g); }
  for (const o of Object.values(S.gforet.trees)) if (o.shake > 0) o.shake -= dt;
  for (const c of g.critters || []) {   // animaux : ils broutent, se promènent, et fuient si on approche
    c.t += dt; const dx = c.x - S.x, dy = c.y - S.y, d = Math.hypot(dx, dy) || 1, sp = c.k === 'lapin' ? 3.2 : 2.6;
    if (d < 3.5) { c.vx = dx / d * sp; c.vy = dy / d * sp; }
    else if ((c.t % 4) < dt * 1.5) { const a = g.rnd() * Math.PI * 2, still = g.rnd() < .55; c.vx = still ? 0 : Math.cos(a) * .6; c.vy = still ? 0 : Math.sin(a) * .6; }
    const nx = c.x + c.vx * dt, ny = c.y + c.vy * dt;
    if (!isSolid(S, nx | 0, ny | 0) && LAYOUTS.gforet[ny | 0][nx | 0] !== 'T') { c.x = nx; c.y = ny; } else { c.vx = -c.vx; c.vy = -c.vy; }
    if (c.vx) c.left = c.vx < 0;
  }
  if (g.battle) return;
  for (const e of [...g.enemies]) {
    const M = MOBS[e.type] || MOBS.sanglier; e.t += dt; e.hit -= dt;
    const dx = S.x - e.x, dy = S.y - e.y, d = Math.hypot(dx, dy) || 1;
    if (e.home) { const hd = Math.hypot(e.home.x - e.x, e.home.y - e.y); if (d < 5 && hd < 6) { e.vx = dx / d; e.vy = dy / d; } else if (hd > .5) { e.vx = (e.home.x - e.x) / hd * .5; e.vy = (e.home.y - e.y) / hd * .5; } else { e.vx = e.vy = 0; } }   // le boss garde sa clairière
    else if (d < 6) { e.vx = dx / d; e.vy = dy / d; }   // le sanglier fonce
    else if ((e.t % 3) < dt * 1.5) { const a = g.rnd() * Math.PI * 2, still = g.rnd() < .4; e.vx = still ? 0 : Math.cos(a) * .4; e.vy = still ? 0 : Math.sin(a) * .4; }
    const nx = e.x + e.vx * dt * M.speed, ny = e.y + e.vy * dt * M.speed;
    if (!isSolid(S, nx | 0, ny | 0) && LAYOUTS.gforet[ny | 0][nx | 0] !== 'T') { e.x = nx; e.y = ny; } else { e.vx = -e.vx; e.vy = -e.vy; }
    if (d < (e.home ? 1 : .6) && !(P && P.iframe > 0)) { startBattle(g, e, g.enemies.filter(o => o !== e && Math.hypot(o.x - S.x, o.y - S.y) < JOIN_R)); return; }
  }
}
