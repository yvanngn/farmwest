// 25/11 (demande de l'utilisateur) : borne d'arcade du saloon — « Farm Ball », un foot à 3 contre 3 façon Brawl Ball.
// On joue l'équipe du bas (bleue) et on marque en haut. 2 buts pour gagner. Obstacles et hautes herbes (pour se cacher)
// selon la carte (3 cartes). Attaque normale et grosse attaque quand la jauge est pleine. Avec le ballon on ne tire pas :
// le bouton d'attaque frappe le ballon, qui avance puis ralentit jusqu'à s'arrêter. Après un but, chacun revient à sa place.
// La partie coûte 2 $ ; la victoire rapporte 4 $. Logique pure (le hasard vient de g.rnd ou de la fonction passée).
import { bump } from './stats.js';
import { CHARS, CHAR_IDS, SUP_GAIN } from './brawlchars.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)
export const ARCADE_PRICE = 2, ARCADE_PRIZE = 4, GOALS_TO_WIN = 2;
export const FW = 15, FH = 25;
export const HP = 160, SPEED = 3.3, BOT_SPEED = 2.9, R = 0.38, BALL_R = 0.3;
export const SHOT = { speed: 10, range: 5, dmg: 30, cd: 0.55 };   // 💡
export const SUPER = { shots: 5, spread: 0.7, dmg: 30, gain: 0.25 };   // 💡 jauge pleine après 4 touches
// 27/11 (lot 11, [2]) : chrono de 3 min, puis 1 min de mort subite (le premier but gagne), puis fin (égalité possible).
export const MATCH_T = 180, SUDDEN_T = 60, DUEL_KOS = 3;   // 💡 duel : 3 KO pour gagner
export const WATER_SLOW = 0.55, SLOW = 0.5, SHIELD = 0.3;   // 💡
export const KICK = 9.5, FRICTION = 1.7, STOP_V = 0.1, RESPAWN = 3, GOAL_PAUSE = 2;   // 26/11 : ballon qui roule plus naturellement (moins de frein, s'arrête en douceur)
const TOP = ['######GGG######', '.....X...X.....', '.....X...X.....'];
const MAPS0 = {
  prairie: { n: 'La prairie', rows: ['...............', '.hh.........hh.', '.hh..XXXXX..hh.', '...............', '..X.........X..', '..X...hhh...X..', '......hhh......', '...............', '.XX.........XX.', '...............'] },
  canyon: { n: 'Le canyon', rows: ['...X.......X...', '...X..hhh..X...', '......hhh......', 'XX...........XX', '.....X...X.....', '.hh..X...X..hh.', '.hh.........hh.', '.......X.......', '...hh..X..hh...', '...hh.....hh...'] },
  // 27/11 (lot 11, [2]) : 3 cartes de plus (choix de l'utilisateur)
  gorge: { n: 'Le canyon étroit', rows: ['XXX.........XXX', 'XXX...hhh...XXX', 'XX.....h.....XX', 'XX...........XX', 'XXX...X.X...XXX', 'XXX.........XXX', 'XX....hhh....XX', 'XX.....X.....XX', 'XXX.........XXX', 'XXX...hhh...XXX'] },
  fantome: { n: 'La ville fantôme', rows: ['.X.X.......X.X.', '...............', 'XX..X.X.X.X..XX', '.....h...h.....', '.X..XX...XX..X.', '.X...........X.', '...X..hhh..X...', 'X.....X.X.....X', '..X.X.....X.X..', '...............'] },
  ruisseau: { n: 'La prairie au ruisseau', rows: ['...............', '..hh.......hh..', '...............', '.......X.......', '...h.......h...', '...............', 'www.wwwwwww.www', 'www.wwwwwww.www', '...............', '..X....h....X..'] },
  ranch: { n: 'Le ranch', rows: ['..hhh.....hhh..', '...............', '...XX.....XX...', '....X.....X....', '.......h.......', '.X....hhh....X.', '.X.....h.....X.', '...............', '....XXX.XXX....', '...............'] }
};
// Carte complète : haut (lignes 0 à 12) puis le miroir pour le bas (ligne 24 = ligne 0).
export const MAPS = Object.fromEntries(Object.entries(MAPS0).map(([k, m]) => { const top = [...TOP, ...m.rows]; return [k, { n: m.n, grid: [...top, ...top.slice(0, 12).reverse()] }]; }));
export const MAP_IDS = Object.keys(MAPS);
const SPAWNS = [[[7.5, 21.5], [4, 20.5], [11, 20.5]], [[7.5, 3.5], [4, 4.5], [11, 4.5]]];
export const tile = (G, x, y) => (x < 0 || x >= FW) ? '#' : (y < 0 || y >= FH) ? (x >= 6 && x < 9 ? 'G' : '#') : G.grid[Math.floor(y)][Math.floor(x)];
const solid = (G, x, y) => { const t = tile(G, x, y); return t === '#' || t === 'X' || !!(G.wset && G.wset.has(Math.floor(x) + ',' + Math.floor(y))); };   // 27/11 : + murs temporaires d'Ed
const blocked = (G, x, y, r) => solid(G, x - r, y - r) || solid(G, x + r, y - r) || solid(G, x - r, y + r) || solid(G, x + r, y + r) || (y - r < 0 && !(x - r >= 6 && x + r <= 9)) || (y + r > FH && !(x - r >= 6 && x + r <= 9)) || y < -1 || y > FH + 1;
export const inBush = (G, b) => tile(G, b.x, b.y) === 'h';
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Un joueur caché dans les herbes n'est visible de l'autre équipe qu'à moins de 2,2 cases.
export const visibleTo = (G, b, team) => b.team === team || !inBush(G, b) || G.bs.some(o => o.team === team && !o.ko && dist(o, b) < 2.2);

// 26/11 (demande de l'utilisateur) : à deux sur la borne — duo = le 2e joueur commande le premier de l'équipe rouge (human2),
// chacun avec 2 bots. Un seul téléphone (l'hôte) fait tourner le match ; l'autre reçoit l'état (snapshot) et envoie ses gestes.
export function newMatch(mapId, rnd = Math.random, { duo = false, duel = false, chars = null } = {}) {
  const G = { map: mapId, grid: MAPS[mapId].grid, score: [0, 0], t: 0, over: null, winner: null, lastGoal: null, pause: 0, shots: [], rnd, msg: '', duo, duel, zones: [], walls: [], wset: new Set(), sudden: false };
  const pool = CHAR_IDS.filter(c => c !== 'toi'), pick = () => pool[Math.floor(rnd() * pool.length) % pool.length];
  const sp = duel ? [[SPAWNS[0][0]], [SPAWNS[1][0]]] : SPAWNS;
  let id = 0; G.bs = sp.flatMap((side, team) => side.map(([x, y], i) => { const k = id++, ch = (chars && chars[k]) || (team === 0 && i === 0 ? 'toi' : pick());
    return { id: k, team, ch, max: CHARS[ch].hp, human: team === 0 && i === 0, human2: duo && team === 1 && i === 0, x, y, hp: CHARS[ch].hp, ko: 0, cd: 0, sup: 0, ax: 0, ay: team ? 1 : -1, stuck: 0 }; }));
  if (duel) { G.kos = [0, 0]; }
  resetPositions(G);
  return G;
}
export const human2 = G => G.bs.find(b => b.human2) || null;
const freeSpot = (G, x, y) => { for (let r = 0; r < 4; r += .5) for (const [dx, dy] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, r], [r, -r], [-r, -r]]) if (!blocked(G, x + dx, y + dy, R) && tile(G, x + dx, y + dy) !== 'G') return [x + dx, y + dy]; return [x, y]; };
export const spawnOf = (G, b) => freeSpot(G, ...SPAWNS[b.team][G.duel ? 0 : b.id % 3]);
export function resetPositions(G) {
  for (const b of G.bs) { const [x, y] = spawnOf(G, b); Object.assign(b, { x, y, hp: b.max || HP, ko: 0, cd: 0.4, ax: 0, ay: b.team ? 1 : -1, st: 0, root: 0, sl: 0, sh: 0, whirl: 0, dash: null }); }
  G.zones = []; G.walls = []; G.wset = new Set();
  G.ball = { x: G.duel ? -50 : 7.5, y: G.duel ? -50 : 12.5, vx: 0, vy: 0, holder: null, noPick: {}, spin: 0 }; G.shots = [];
}
function moveB(G, b, dx, dy) {
  const nx = b.x + dx; if (!blocked(G, nx, b.y, R)) b.x = nx;
  const ny = b.y + dy; if (!blocked(G, b.x, ny, R)) b.y = ny;
  b.x = Math.max(R, Math.min(FW - R, b.x));
}
export function kick(G, b, ax, ay) {
  const B = G.ball; if (B.holder !== b.id) return false;
  const n = Math.hypot(ax, ay) || 1; B.holder = null; B.x = b.x + ax / n * .5; B.y = b.y + ay / n * .5; B.vx = ax / n * KICK; B.vy = ay / n * KICK; B.noPick = { [b.id]: 0.35 };
  return true;
}
// 27/11 (lot 11) : chaque personnage a son attaque et son super (brawlchars.js).
const CH = b => CHARS[b.ch] || CHARS.toi;
export function shoot(G, b, ax, ay, big = false) {
  if (b.ko || b.st > 0 || G.ball.holder === b.id || (!big && b.cd > 0) || (big && b.sup < 1)) return false;
  const n = Math.hypot(ax, ay) || 1; ax /= n; ay /= n;
  b.fl = 0.18;   // 26/11 : éclair au tir (on voit qu'on attaque)
  if (big) { b.sup = 0; doSuper(G, b, ax, ay); return true; }
  const A = CH(b).atk; b.cd = A.cd;
  if (A.k === 'melee') { for (let h = 0; h < (A.hits || 1); h++) melee(G, b, ax, ay, A); return true; }
  if (A.k === 'lob') { G.shots.push({ x: b.x, y: b.y, vx: ax * 7, vy: ay * 7, left: A.range, team: b.team, from: b.id, dmg: A.dmg, heal: A.heal, lob: A.r }); return true; }
  for (let i = 0; i < (A.n || 1); i++) G.shots.push({ x: b.x - ax * i * (A.gap || 0) * A.speed, y: b.y - ay * i * (A.gap || 0) * A.speed, vx: ax * A.speed, vy: ay * A.speed, left: A.range + i * (A.gap || 0) * A.speed, team: b.team, from: b.id, dmg: A.dmg, heal: A.heal, push: A.push, r: A.r });
  return true;
}
const foesOf = (G, b) => G.bs.filter(o => o.team !== b.team && !o.ko);
function hurt(G, a, t, dmg, gain = true) {
  if (t.ko || dmg <= 0) return;
  t.hp -= t.sh > 0 ? dmg * SHIELD : dmg; if (gain && a) a.sup = Math.min(1, a.sup + SUP_GAIN);
  if (t.hp <= 0) ko(G, t, a);
}
const heal = (t, n) => { if (!t.ko) t.hp = Math.min(t.max || HP, t.hp + n); };
function push(G, from, t, k) { const dx = t.x - from.x, dy = t.y - from.y, d = Math.hypot(dx, dy) || 1; moveB(G, t, dx / d * k, dy / d * k); }
function melee(G, b, ax, ay, A) {
  for (const o of foesOf(G, b)) { const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy); if (d > A.range + R) continue;
    if (d > .3 && Math.acos(Math.max(-1, Math.min(1, (dx * ax + dy * ay) / d))) > A.arc) continue;
    hurt(G, b, o, A.dmg); if (A.push) push(G, b, o, A.push); }
}
function doSuper(G, b, ax, ay) {
  const P = CH(b).sup, at = r => [Math.max(.5, Math.min(FW - .5, b.x + ax * r)), Math.max(.5, Math.min(FH - .5, b.y + ay * r))];
  if (P.k === 'spread') { const a0 = Math.atan2(ay, ax); for (let i = 0; i < P.n; i++) { const a = a0 + (i / (P.n - 1) - .5) * SUPER.spread; G.shots.push({ x: b.x, y: b.y, vx: Math.cos(a) * SHOT.speed, vy: Math.sin(a) * SHOT.speed, left: SHOT.range, team: b.team, from: b.id, dmg: P.dmg, big: true }); } }
  else if (P.k === 'pierce') G.shots.push({ x: b.x, y: b.y, vx: ax * 14, vy: ay * 14, left: P.range, team: b.team, from: b.id, dmg: P.dmg, big: true, pierce: {} });
  else if (P.k === 'charge') b.dash = { vx: ax * 12, vy: ay * 12, t: .35, hit: {} };
  else if (P.k === 'shield') { for (const o of G.bs) if (o.team === b.team && !o.ko) o.sh = P.t; }
  else if (P.k === 'whirl') b.whirl = P.t;
  else if (P.k === 'leap') { const f = foesOf(G, b).filter(o => Math.hypot(o.x - b.x, o.y - b.y) < P.range).sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y))[0];
    if (f) { const d = Math.hypot(f.x - b.x, f.y - b.y) || 1; moveB(G, b, (f.x - b.x) / d * (d - .7), (f.y - b.y) / d * (d - .7)); hurt(G, b, f, P.dmg, false); f.st = Math.max(f.st || 0, .5); } }
  else if (P.k === 'healzone') G.zones.push({ k: 'heal', x: b.x, y: b.y, r: P.r, t: P.t, team: b.team, v: P.hps });
  else if (P.k === 'slowcloud') { const [x, y] = at(P.range); G.zones.push({ k: 'slow', x, y, r: P.r, t: P.t, team: b.team }); }
  else if (P.k === 'trap') { const [x, y] = at(P.range); G.zones.push({ k: 'trap', x, y, r: .7, t: P.t, team: b.team, v: P.dmg, root: P.root, from: b.id }); }
  else if (P.k === 'rain') { const [x, y] = at(P.range); G.zones.push({ k: 'rain', x, y, r: P.r, t: P.delay, team: b.team, v: P.dmg, from: b.id }); }
  else if (P.k === 'wall') { const cx = b.x + ax * 2, cy = b.y + ay * 2, px = -ay, py = ax, cells = [];
    for (let k = -1; k <= 1; k++) { const x = Math.floor(cx + px * k), y = Math.floor(cy + py * k); if (x < 0 || y < 1 || x >= FW || y >= FH - 1 || G.grid[y][x] !== '.' && G.grid[y][x] !== 'h' && G.grid[y][x] !== 'w') continue; if (G.bs.some(o => !o.ko && Math.floor(o.x) === x && Math.floor(o.y) === y)) continue; cells.push([x, y]); }
    G.walls.push({ cells, t: P.t }); G.wset = new Set(G.walls.flatMap(w => w.cells.map(c => c.join(',')))); }
}
// Bouton d'attaque : frappe le ballon si on l'a, sinon tir.
export const attack = (G, b, ax, ay) => G.ball.holder === b.id ? kick(G, b, ax, ay) : shoot(G, b, ax, ay);

function ko(G, b, by) {
  b.ko = RESPAWN; b.hp = 0; b.dash = null; b.whirl = 0;
  if (G.duel && by) { G.kos[by.team]++; G.score = [...G.kos]; if (G.kos[by.team] >= DUEL_KOS || G.sudden) finish(G, by.team); }   // 27/11 (lot 11) : duel aux KO
  if (G.ball.holder === b.id) { G.ball.holder = null; G.ball.vx = G.ball.vy = 0; }
}
// Chemin : distances (BFS) depuis la case cible ; on va vers la case voisine la plus proche du but (sans couper les coins).
const wall = (G, x, y) => x < 0 || x >= FW || y < 0 || y >= FH || G.grid[y][x] === '#' || G.grid[y][x] === 'X';
export function towards(G, b, tx, ty) {
  const cx = Math.max(0, Math.min(FW - 1, Math.floor(tx))), cy = Math.max(0, Math.min(FH - 1, Math.floor(ty)));
  const D = new Int16Array(FW * FH).fill(-1), q = [cy * FW + cx]; D[q[0]] = 0;
  for (let i = 0; i < q.length; i++) { const k = q[i], x = k % FW, y = (k / FW) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (!wall(G, nx, ny) && D[ny * FW + nx] < 0) { D[ny * FW + nx] = D[k] + 1; q.push(ny * FW + nx); } } }
  const bx = Math.floor(b.x), by = Math.floor(b.y), here = D[by * FW + bx];
  if (here <= 1) return [tx - b.x, ty - b.y];
  let best = null, bd = here;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const nx = bx + dx, ny = by + dy; if (wall(G, nx, ny) || (dx && dy && (wall(G, bx + dx, by) || wall(G, bx, by + dy)))) continue;
    const d = D[ny * FW + nx]; if (d >= 0 && d < bd) { bd = d; best = [nx + .5 - b.x, ny + .5 - b.y]; }
  }
  return best || [tx - b.x, ty - b.y];
}
const clearLine = (G, x0, y0, x1, y1) => { for (let i = 1; i < 12; i++) { const t = i / 12; if (solid(G, x0 + (x1 - x0) * t, Math.max(.01, Math.min(FH - .01, y0 + (y1 - y0) * t)))) return false; } return true; };
// IA simple : le plus proche va au ballon ; le porteur fonce vers le but adverse et tire de près ; les autres attaquent.
function bot(G, b, dt) {
  const B = G.ball, goalY = b.team ? FH + .3 : -.3, myGoalY = b.team ? -.3 : FH + .3, sp = BOT_SPEED * dt * speedK(G, b);
  const foes = G.bs.filter(o => o.team !== b.team && !o.ko && visibleTo(G, o, b.team));
  let tx, ty;
  if (G.duel) { const f = foes[0]; if (f) { tx = f.x; ty = f.y; } else { tx = 7.5; ty = 12.5; } }   // 27/11 : duel — on va vers l'adversaire
  else if (B.holder === b.id) {
    tx = 7.5; ty = goalY;
    if (Math.abs(b.y - goalY) < 3.6 && Math.abs(b.x - 7.5) < 3 && clearLine(G, b.x, b.y, 7.5, goalY)) { kick(G, b, 7.5 + (G.rnd() - .5) * 1.5 - b.x, goalY - b.y); return; }
  } else if (B.holder == null) {
    const mates = G.bs.filter(o => o.team === b.team && !o.ko && !o.human && !o.human2);
    const near = mates.sort((p, q) => dist(p, B) - dist(q, B))[0];
    if (near === b) { tx = B.x; ty = B.y; } else { tx = b.id % 3 === 1 ? 5 : 10; ty = (B.y + (b.team ? 3 : -3) * -1 + myGoalY * .15) / 1.15; }
  } else {
    const h = G.bs[B.holder];
    if (h.team === b.team) { tx = h.x + (b.id % 3 === 1 ? -3 : 3); ty = h.y + (b.team ? 1.5 : -1.5); }
    else { tx = h.x; ty = h.y + (b.team ? -1 : 1); }
  }
  const tgt = foes.sort((p, q) => dist(p, b) - dist(q, b))[0];
  if (tgt && B.holder !== b.id) {
    const d = dist(tgt, b), ex = tgt.x - b.x + (G.rnd() - .5) * .8, ey = tgt.y - b.y + (G.rnd() - .5) * .8, A = CH(b).atk, reach = A.k === 'melee' ? A.range + R : A.range - .3;
    if (b.sup >= 1 && d < 4) shoot(G, b, ex, ey, true); else if (d < reach && b.cd <= 0 && G.rnd() < .5) shoot(G, b, ex, ey);
  }
  if (Math.hypot(tx - b.x, ty - b.y) < .2) return;
  let [dx, dy] = towards(G, b, tx, Math.max(0, Math.min(FH - .01, ty))); const n = Math.hypot(dx, dy) || 1;
  dx /= n; dy /= n;
  if (b.stuck > .4) { const s = b.id % 2 ? 1 : -1; [dx, dy] = [dx * .3 - dy * s, dy * .3 + dx * s]; if (b.stuck > 1.2) b.stuck = 0; }
  const ox = b.x, oy = b.y; moveB(G, b, dx * sp, dy * sp); b.ax = dx; b.ay = dy;
  b.stuck = Math.hypot(b.x - ox, b.y - oy) < sp * .3 ? b.stuck + dt : 0;
}
// Un pas de simulation. input = { mx, my } (direction du joueur humain, -1..1).
const speedK = (G, b) => (CH(b).sp / SPEED) * (tile(G, b.x, b.y) === 'w' ? WATER_SLOW : 1) * (b.sl > 0 ? SLOW : 1);
export function step(G, dt, input = {}, input2 = {}) {
  if (G.over) return;
  G.t += dt;
  if (G.pause > 0) { G.pause -= dt; if (G.pause <= 0) { resetPositions(G); G.msg = ''; } return; }
  // 27/11 (lot 11, [2]) : chrono — 3 min, puis mort subite d'1 min si égalité, puis fin (égalité possible)
  if (!G.sudden && G.t >= MATCH_T) { if (G.score[0] !== G.score[1]) { finish(G, G.score[0] > G.score[1] ? 0 : 1); return; } G.sudden = true; G.msg = '⏱️ Mort subite !'; }
  if (G.sudden && G.t >= MATCH_T + SUDDEN_T) { finish(G, null); return; }
  for (const b of G.bs) {
    if (b.fl > 0) b.fl -= dt;
    if (b.ko > 0) { b.ko -= dt; if (b.ko <= 0) { const [x, y] = spawnOf(G, b); Object.assign(b, { x, y, hp: b.max || HP, ko: 0 }); } continue; }
    b.cd = Math.max(0, b.cd - dt); for (const k of ['st', 'root', 'sl', 'sh']) if (b[k] > 0) b[k] -= dt;
    if (b.dash) { const d = b.dash; d.t -= dt; moveB(G, b, d.vx * dt, d.vy * dt); for (const o of foesOf(G, b)) if (!d.hit[o.id] && dist(o, b) < R * 2 + .2) { d.hit[o.id] = 1; hurt(G, b, o, CH(b).sup.dmg, false); o.st = CH(b).sup.stun; push(G, b, o, 1.2); } if (d.t <= 0) b.dash = null; continue; }
    if (b.whirl > 0) { b.whirl -= dt; const P = CH(b).sup; for (const o of foesOf(G, b)) if (dist(o, b) < P.r) hurt(G, b, o, P.dps * dt, false); }
    if (b.st > 0 || b.root > 0) continue;
    const k = speedK(G, b);
    if (b.human || b.human2) { const I = b.human ? input : input2, mx = I.mx || 0, my = I.my || 0, n = Math.hypot(mx, my); if (n > .15) { moveB(G, b, mx / Math.max(1, n) * SPEED * k * dt, my / Math.max(1, n) * SPEED * k * dt); b.ax = mx; b.ay = my; } }
    else bot(G, b, dt);
  }
  // zones (soin, nuage, piège, pluie) et murs
  for (const z of G.zones) {
    z.t -= dt;
    const by = G.bs[z.from];
    if (z.k === 'heal') for (const o of G.bs) if (o.team === z.team && dist(o, z) < z.r) heal(o, z.v * dt);
    if (z.k === 'slow') for (const o of G.bs) if (o.team !== z.team && !o.ko && dist(o, z) < z.r) o.sl = .3;
    if (z.k === 'trap') { const o = G.bs.find(o => o.team !== z.team && !o.ko && dist(o, z) < z.r + R); if (o) { o.root = z.root; hurt(G, by, o, z.v, false); z.t = 0; } }
    if (z.k === 'rain' && z.t <= 0) for (const o of G.bs) if (o.team !== z.team && !o.ko && dist(o, z) < z.r) hurt(G, by, o, z.v, false);
  }
  G.zones = G.zones.filter(z => z.t > 0);
  if (G.walls.length) { for (const w of G.walls) w.t -= dt; const n0 = G.walls.length; G.walls = G.walls.filter(w => w.t > 0); if (G.walls.length !== n0) G.wset = new Set(G.walls.flatMap(w => w.cells.map(c => c.join(',')))); }
  // tirs
  for (const s of G.shots) {
    const d = Math.hypot(s.vx, s.vy) * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.left -= d;
    if (solid(G, s.x, s.y)) s.left = 0;
    const a = G.bs[s.from];
    if (s.lob) { if (s.left <= 0) { for (const o of G.bs) if (!o.ko && dist(o, s) < s.lob) { if (o.team === s.team) { if (s.heal) heal(o, s.heal); } else hurt(G, a, o, s.dmg); } } continue; }   // la fiole éclate au bout
    for (const b of G.bs) if (s.left > 0 && !b.ko && b.id !== s.from && dist(b, s) < R + (s.r || .15)) {
      if (b.team === s.team) { if (s.heal && b.hp < (b.max || HP)) { heal(b, s.heal); s.left = 0; } continue; }
      if (s.pierce) { if (s.pierce[b.id]) continue; s.pierce[b.id] = 1; hurt(G, a, b, s.dmg, false); continue; }
      hurt(G, a, b, s.dmg, !s.big); if (s.push) push(G, s, b, s.push); s.left = 0;
    }
  }
  G.shots = G.shots.filter(s => s.left > 0);
  if (G.duel) return;
  // ballon
  const B = G.ball;
  for (const k in B.noPick) B.noPick[k] -= dt;
  if (B.holder != null) { const h = G.bs[B.holder]; B.x = h.x; B.y = h.y + (h.team ? .45 : -.45); }
  else {
    // 26/11 : roulement — frein proportionnel à la vitesse (il roule loin puis ralentit doucement) + un petit frein fixe
    // à basse vitesse (résistance au roulement) pour qu'il finisse par s'arrêter net, comme un vrai ballon sur l'herbe.
    const sp0 = Math.hypot(B.vx, B.vy);
    if (sp0 > 0) { const sp = Math.max(0, sp0 * Math.exp(-FRICTION * dt) - 1.4 * dt); if (sp < STOP_V) { B.vx = B.vy = 0; } else { const r = sp / sp0; B.vx *= r; B.vy *= r; } }
    B.spin += sp0 * dt * 2.2;   // la marque tourne : on voit qu'il roule
    const nx = B.x + B.vx * dt; if (blocked(G, nx, B.y, BALL_R)) B.vx = -B.vx * .55; else B.x = nx;
    const ny = B.y + B.vy * dt; if (blocked(G, B.x, ny, BALL_R)) B.vy = -B.vy * .55; else B.y = ny;
    for (const b of G.bs) if (!b.ko && dist(b, B) < R + BALL_R + .1 && !(B.noPick[b.id] > 0)) { B.holder = b.id; B.vx = B.vy = 0; break; }
  }
  // but : le ballon (ou son porteur) franchit une ligne de but
  if (B.y < .1 && B.x > 6 && B.x < 9) goal(G, 0); else if (B.y > FH - .1 && B.x > 6 && B.x < 9) goal(G, 1);
}
function finish(G, team) { G.winner = team; G.over = team == null ? 'draw' : team === 0 ? 'win' : 'lose'; }
function goal(G, team) {
  G.score[team]++; G.lastGoal = team; G.msg = team === 0 ? '⚽ BUT !' : '😬 But adverse…';
  if (G.score[team] >= GOALS_TO_WIN || G.sudden) { finish(G, team); return; }   // 27/11 : en mort subite, le premier but gagne
  G.pause = GOAL_PAUSE; G.ball.holder = null; G.ball.vx = G.ball.vy = 0;
}
// Côté jeu : payer la partie, encaisser la victoire.
export function payArcade(g) { if (g.S.money < ARCADE_PRICE) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', fill(MSG.brawl.unePartieCoute, { ARCADE_PRICE })); return false; } g.S.money -= ARCADE_PRICE; return true; }
export function arcadeEnd(g, G) { if (G.over === 'draw') { g.S.money += ARCADE_PRICE; g.bus.emit('toast', fill(MSG.brawl.matchNulRend, { ARCADE_PRICE })); return; }   // 27/11 : égalité possible
  bump(g, G.over === 'win' ? 'ballWin' : 'ballLose'); if (G.over === 'win') { g.S.money += ARCADE_PRIZE; g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(MSG.brawl.victoireFarmBall, { ARCADE_PRIZE })); } else g.bus.emit('toast', MSG.brawl.perduRetenteChance); }

// ---------------------------------------------------------------- 26/11 : à deux (logique pure)
// L'état envoyé par l'hôte au 2e joueur (≤ 10 fois par seconde), arrondi pour rester léger.
const r2 = v => Math.round(v * 100) / 100;
export function snapshot(G) {
  return { map: G.map, sc: G.score, w: G.winner, dr: G.over === 'draw' ? 1 : 0, sd: G.sudden ? 1 : 0, p: r2(G.pause), lg: G.lastGoal, t: r2(G.t),
    z: G.zones.map(z => [z.k, r2(z.x), r2(z.y), z.r, z.team]), wl: G.walls.flatMap(w => w.cells.map(c => c.join(','))),
    bs: G.bs.map(b => [r2(b.x), r2(b.y), Math.round(b.hp), r2(b.ko), r2(b.sup), r2(b.ax || 0), r2(b.ay || 0), r2(b.fl > 0 ? b.fl : 0), b.sh > 0 ? 1 : 0, (b.st > 0 || b.root > 0) ? 1 : 0, b.whirl > 0 ? 1 : 0]),
    b: [r2(G.ball.x), r2(G.ball.y), r2(G.ball.vx), r2(G.ball.vy), G.ball.holder, r2(G.ball.spin || 0)],
    sh: G.shots.map(s => [r2(s.x), r2(s.y), s.team, s.big ? 1 : 0]) };
}
// Chez le 2e joueur : on recopie l'état reçu dans son match local (qui ne fait que s'afficher).
export function applySnapshot(G, s) {
  if (!s || !s.bs) return false;
  G.score = s.sc; G.winner = s.w; G.over = s.dr ? 'draw' : s.w == null ? null : (s.w === 1 ? 'win' : 'lose'); G.sudden = !!s.sd; G.zones = (s.z || []).map(([k, x, y, r, team]) => ({ k, x, y, r, team })); G.wset = new Set(s.wl || []); G.pause = s.p; G.lastGoal = s.lg; G.t = s.t;
  s.bs.forEach((a, i) => { const b = G.bs[i]; if (!b) return; [b.x, b.y, b.hp, b.ko, b.sup, b.ax, b.ay, b.fl, b.sh, b.st, b.whirl] = a; });
  [G.ball.x, G.ball.y, G.ball.vx, G.ball.vy, G.ball.holder, G.ball.spin] = s.b;
  G.shots = s.sh.map(([x, y, team, big]) => ({ x, y, team, big: !!big }));
  return true;
}
// Mise en relation : quelqu'un attend à la borne ; le premier arrivé (le plus petit identifiant en cas d'égalité) est l'hôte.
export const WAIT_MS = 5000;
export function pickHost(lobby, me, now) {
  const live = Object.entries(lobby || {}).filter(([id, w]) => id !== me && now - w.t < WAIT_MS).sort((a, b) => a[1].since - b[1].since || (a[0] < b[0] ? -1 : 1));
  return live.length ? live[0][0] : null;
}
