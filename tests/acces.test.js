// 20/11 (demande de l'utilisateur) : cohérence des trajets de la carte, hache toujours accessible, visée des outils.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCENES, LAYOUTS, SOLID_TILES } from '../src/world/scenes.js';
import { genObjects, isSolid, setFarmLot, AXE_GOALS } from '../src/world/map.js';
import { farmDoor } from '../src/systems/farms.js';
import { aimTile } from '../src/systems/reach.js';
import { CFG } from '../src/config.js';

// Où mène réellement chaque porte (en tenant compte des sorties de fermes et des portes « lot »)
const resolve = (S, sc, d) => { const fd = farmDoor({ ...S, scene: sc }, d); if (fd) return fd.to ? { to: fd.to, spawn: fd.spawn } : null; return { to: d.to, spawn: d.spawn }; };
const sizeOf = sc => sc === 'farm' ? { W: CFG.W, H: CFG.H } : SCENES[sc];
const walkable = (sc, x, y) => !isSolid({ scene: sc, objs: {}, built: {}, flags: { foretTree: true, gforetTree: true } }, Math.floor(x), Math.floor(y));

test('20/11 : chaque sortie extérieure dépose sur une case praticable, au bord par lequel on revient', () => {
  setFarmLot(0); const S = { farmLot: 0, flags: { foretTree: true, gforetTree: true } }, bad = [];
  for (const sc of Object.keys(SCENES)) {
    if (sc === 'farm:0') continue;   // c'est « farm » pour le joueur de la ferme principale
    for (const d of SCENES[sc].doors) {
      const r = resolve(S, sc, d); if (!r || !r.spawn || !SCENES[r.to]) continue;
      const B = sizeOf(r.to), { x, y } = r.spawn;
      if (x < 0 || y < 0 || x >= B.W || y >= B.H || !walkable(r.to, x, y)) { bad.push(`${sc} (${d.x},${d.y}) → ${r.to} : arrivée (${x},${y}) bloquée`); continue; }
      if (!((SCENES[sc].outdoor || sc === 'farm') && (SCENES[r.to].outdoor || r.to === 'farm'))) continue;   // la suite : entre zones extérieures
      // une porte retour doit être à 3 cases au plus de l'arrivée
      const back = SCENES[r.to].doors.filter(o => { const rb = resolve(S, r.to, o); return rb && rb.to === sc; });
      if (!back.some(o => Math.hypot(o.x + .5 - x, o.y + .5 - y) <= 3.2)) bad.push(`${sc} (${d.x},${d.y}) → ${r.to} : arrivée (${x},${y}) loin de la porte de retour`);
    }
  }
  assert.deepEqual(bad, []);
});

test('20/11 : la hache est toujours accessible depuis l’entrée de la ferme, quelle que soit la graine', () => {
  setFarmLot(0);
  for (let seed = 1; seed <= 60; seed++) {
    const o = genObjects(seed * 7919), S = { scene: 'farm', objs: o, built: {} };
    const block = (x, y) => isSolid(S, x, y) || (o[x + ',' + y] && o[x + ',' + y].t !== 'stump' ? true : !!o[x + ',' + y]);
    const seen = new Set(['16,33']), q = [[16, 33]];
    while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (seen.has(k) || nx < 0 || ny < 0 || nx >= CFG.W || ny >= CFG.H || block(nx, ny)) continue; seen.add(k); q.push([nx, ny]); } }
    assert.ok(AXE_GOALS.some(([x, y]) => seen.has(x + ',' + y)), 'graine ' + seed);
  }
});

test('27/11 (lot 2, [23]) : avec la hache, on vise l’arbre DEVANT soi (pas celui d’à côté ni derrière)', () => {
  const S = { scene: 'farm', x: 10.5, y: 10.8, dir: 3, objs: { '12,10': { t: 'tree', hp: 8 }, '10,9': { t: 'tree', hp: 8 } } };
  const a = aimTile(S, 'axe', { tx: 11, ty: 10 }); assert.deepEqual(a && [a.tx, a.ty], [12, 10], 'deux cases devant');
  S.objs = { '11,9': { t: 'tree', hp: 8 } }; assert.deepEqual((aimTile(S, 'axe', { tx: 11, ty: 10 }) || {}).tx, 11, '01/12 : en diagonale tout contre soi : frappé quand même (ça doit agir de suite)');
  S.dir = 2; S.objs = { '12,10': { t: 'tree', hp: 8 } }; assert.equal(aimTile(S, 'axe', { tx: 9, ty: 10 }), null, 'pas derrière soi');
});

test('20/11 : aucun chemin ne touche un bord sans sortie', () => {
  const bad = [];
  for (const sc of Object.keys(SCENES)) {
    if (!SCENES[sc].outdoor || !LAYOUTS[sc] || sc === 'town' || sc === 'foret') continue;
    const L = LAYOUTS[sc], H = L.length, W = L[0].length;
    for (let y = 1; y < H - 1; y++) for (const [x, bx] of [[1, 0], [W - 2, W - 1]]) if (L[y][x] === '.' && L[y][bx] !== 'D' && !(L[y - 1][x] === '.' || L[y + 1][x] === '.')) bad.push(`${sc} (${x},${y})`);
    for (let x = 1; x < W - 1; x++) for (const [y, by] of [[1, 0], [H - 2, H - 1]]) if (L[y][x] === '.' && L[by][x] !== 'D' && !((L[y][x - 1] === '.' || L[y][x + 1] === '.'))) bad.push(`${sc} (${x},${y})`);
  }
  assert.deepEqual(bad, []);
});

test('21/11 : aucune route ne bute sur un arbre ou une barrière (ni au milieu, ni à côté d’une sortie)', async () => {
  const m = await import('../src/world/scenes.js'), bad = [];
  for (const [sc, S] of Object.entries(m.SCENES)) {
    if (!S.outdoor || !m.LAYOUTS[sc] || m.WIDE_SKIP.has(sc)) continue;
    const L = m.LAYOUTS[sc], H = L.length, W = L[0].length, at = (x, y) => (L[y] || '')[x], door = (x, y) => S.doors.some(d => d.x === x && d.y === y), N = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!'Tfh'.includes(at(x, y))) continue;
      const rd = (a, b) => at(a, b) === '.' || at(a, b) === 'D';
      if ((rd(x - 1, y) && rd(x + 1, y)) || (rd(x, y - 1) && rd(x, y + 1))) bad.push(`${sc} ${x},${y}`);
      if ((x === 0 || y === 0 || x === W - 1 || y === H - 1) && N.some(([a, b]) => door(x + a, y + b)) && N.some(([a, b]) => at(x + a, y + b) === '.')) bad.push(`${sc} ${x},${y} (sortie)`);
    }
  }
  assert.deepEqual(bad, []);
  const { isFarmFence } = await import('../src/world/map.js'); assert.ok(!isFarmFence(15, 0) && !isFarmFence(17, 0), 'passage nord de la ferme sur 3 cases');
});

test('21/11 : aucun arbre à moins de 3 cases d’une sortie (la route se voit jusqu’au bord)', async () => {
  const { LAYOUTS, SCENES } = await import('../src/world/scenes.js');
  for (const [k, S] of Object.entries(SCENES)) { const L = LAYOUTS[k]; if (!S.outdoor || !Array.isArray(L) || k === 'foret' || k === 'wild' || k === 'carriere_haut') continue;   // la carrière du haut garde les arbres de son image
    for (const d of S.doors || []) for (let y = d.y - 3; y <= d.y + 3; y++) for (let x = d.x - 3; x <= d.x + 3; x++) {
      if (x <= 0 || y <= 0 || x >= S.W - 1 || y >= S.H - 1) continue;
      assert.notEqual((L[y] || '')[x], 'T', `${k} : arbre en (${x},${y}) près de la sortie (${d.x},${d.y})`); } }
});

test('21/11 : ferme — aucun arbre ni caillou à moins de 3 cases d’une sortie', async () => {
  const { genObjects, nearFarmExit } = await import('../src/world/map.js');
  const o = genObjects(12345); for (const k in o) { const [x, y] = k.split(',').map(Number); if (o[k].t !== 'bigtree') assert.ok(!nearFarmExit(x, y), `objet en ${k}`); }
  assert.ok(nearFarmExit(70, 27) && !nearFarmExit(20, 25));   // 27/11 : ferme 72 × 54, sortie est au milieu (y 27)
});

// 24/11 (bug signalé : coincé dans la clinique, la case devant la porte était un mur) : depuis chaque point d'arrivée,
// on peut marcher jusqu'à une case collée à une porte de sortie de la zone.
test('24/11 : de chaque arrivée, on peut toujours rejoindre une porte (on ne reste jamais coincé)', () => {
  setFarmLot(0); const S = { farmLot: 0 }, bad = [];
  for (const sc of Object.keys(SCENES)) {
    if (sc === 'farm:0') continue;
    for (const d of SCENES[sc].doors) {
      const r = resolve(S, sc, d); if (!r || !r.spawn || !SCENES[r.to] || r.to === 'farm') continue;
      const to = r.to, { W, H } = sizeOf(to), doors = SCENES[to].doors;
      const start = [Math.floor(r.spawn.x), Math.floor(r.spawn.y)], seen = new Set([start + '']), q = [start]; let ok = false;
      while (q.length && !ok) {
        const [x, y] = q.shift();
        if (doors.some(o => Math.abs(o.x - x) + Math.abs(o.y - y) === 1)) { ok = true; break; }
        for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
          if (a < 0 || b < 0 || a >= W || b >= H || seen.has(a + ',' + b) || !walkable(to, a + .5, b + .5)) continue;
          seen.add(a + ',' + b); q.push([a, b]);
        }
      }
      if (!ok) bad.push(`${sc} → ${to} (arrivée ${r.spawn.x}, ${r.spawn.y})`);
    }
  }
  assert.deepEqual(bad, []);
});

test('05/12 : cabane 7 × 5 et grange 6 × 5, plus au sud ; anciennes parties nettoyées', async () => {
  const { HOUSE, GRANGE, isHouse, isGrange, tidyFarm, isPath, SPAWN } = await import('../src/world/map.js');
  assert.equal(HOUSE.x1 - HOUSE.x0 + 1, 7); assert.equal(HOUSE.y1 - HOUSE.y0 + 1, 5); assert.equal(GRANGE.x1 - GRANGE.x0 + 1, 6); assert.ok(HOUSE.y0 >= 4 && GRANGE.y0 >= 4);
  assert.ok(isHouse(HOUSE.door.x, HOUSE.door.y) && isGrange(GRANGE.door.x, GRANGE.door.y));
  const S = { scene: 'farm', x: GRANGE.x0 + 1.5, y: 6.5, objs: { [`${GRANGE.x0 + 1},6`]: { t: 'tree' }, '26,10': { t: 'rock' }, '30,30': { t: 'tree' } } };   // 07/12 : sur la grange (à l'est de la cabane)
  tidyFarm(S); assert.deepEqual(Object.keys(S.objs).filter(k => S.objs[k].t !== 'bigtree'), ['30,30']); assert.ok(S.objs['6,9'] && S.objs['6,9'].t === 'bigtree', '17/12 : le grand arbre, sous le cadre du haut à gauche');
  { const V = { tools: { axe: 1 }, objs: { '6,5': { t: 'bigtree' } } }; tidyFarm(V); assert.deepEqual(Object.keys(V.objs), ['6,5'], 'hache déjà prise : l’arbre ne bouge pas'); V.tools = {}; tidyFarm(V); assert.deepEqual(Object.keys(V.objs), ['6,9'], 'hache à prendre : il descend'); }
  assert.deepEqual([S.x, S.y], [SPAWN.x, SPAWN.y]); assert.ok(!isHouse(Math.floor(SPAWN.x), Math.floor(SPAWN.y)));
  assert.ok(isPath(26, 10)); assert.ok(!isPath(5, 10), '07/12 (soir) : plus de chemin vers le mur ouest');
});

test('08/12 : maisons des habitants deux fois plus grandes, portes et arrivées sur des cases libres', async () => {
  const SC = await import('../src/world/scenes.js');
  for (const s of SC.AGRANDIS) {
    const L = SC.LAYOUTS[s]; assert.ok(L.length >= 9 && L[0].length >= 12, s + ' agrandie');
    for (const d of SC.SCENES[s].doors) { const p = d.spawn, Lt = SC.LAYOUTS[d.to]; if (!Lt) continue; const c = Lt[Math.floor(p.y)][Math.floor(p.x)]; assert.ok(!SC.SOLID_TILES.includes(c) || c === 'D', s + ' → ' + d.to + ' : arrivée libre (' + c + ')'); }
  }
  for (const [n, Sc] of Object.entries(SC.SCENES)) for (const d of Sc.doors || []) if (SC.AGRANDIS.has(d.to)) { const L = SC.LAYOUTS[d.to], c = L[Math.floor(d.spawn.y)][Math.floor(d.spawn.x)]; assert.ok(c === '.' || c === 'R', n + ' → ' + d.to + ' : on arrive sur le plancher (' + c + ')'); }
});
