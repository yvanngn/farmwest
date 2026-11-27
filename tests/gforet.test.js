// 27/11 (lot 9) : grand arbre de la ferme, trouée vers la grande forêt, grande forêt (arbres, sangliers, boss, troll), chemins
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { LAYOUTS, SCENES, GF_ROUTE, GF_CLEAR, forestPath } from '../src/world/scenes.js';
import { isSolid, inForestBlock, FOREST_BLOCK, inGforetBlock } from '../src/world/map.js';
import { ensureGF, spawnGF, updateGF, trollDay, bossReady, dayNo, chopG, gforetTree, BOSS_DAYS } from '../src/systems/gforet.js';
import { MOBS } from '../src/data/wild.js';
import { SHOPS } from '../src/data/shops.js';
import { ITEMS } from '../src/data/items.js';

const rnd = () => { let k = 11; return () => (k = (k * 9301 + 49297) % 233280) / 233280; };
const bfs = (L, from, ok) => { const seen = new Set([from]), q = [from]; while (q.length) { const [x, y] = q.shift().split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (!seen.has(k) && ok(x + a, y + b)) { seen.add(k); q.push(k); } } } return seen; };

test('lot 9 : le gros arbre ferme vraiment la sortie est de la ferme ; celui du nord de la forêt ferme la trouée', () => {
  const S = { scene: 'farm', farmLot: 0 };
  for (let y = FOREST_BLOCK.y0; y <= FOREST_BLOCK.y1; y++) assert.ok(isSolid(S, FOREST_BLOCK.x1, y) && inForestBlock(S, FOREST_BLOCK.x0, y));
  S.flags = { foretTree: true }; assert.equal(inForestBlock(S, FOREST_BLOCK.x0, FOREST_BLOCK.y0), false);
  const F = { scene: 'foret' }; assert.ok(inGforetBlock(F, 27, 1) && isSolid(F, 27, 1));
  assert.ok(SCENES.foret.doors.some(d => d.to === 'gforet' && d.x === 27 && d.y === 0));
});

test('lot 9 : grande forêt — clairières reliées par des chemins, arbres de plusieurs essences hors des chemins', () => {
  const L = LAYOUTS.gforet, walk = (x, y) => L[y] && L[y][x] && '.,D'.includes(L[y][x]);
  const reach = bfs(L, '32,' + (L.length - 1), walk);
  for (const [n, c] of Object.entries(GF_CLEAR)) assert.ok(reach.has(c.x + ',' + c.y), 'clairière ' + n);
  const { g, S } = makeGame({ rnd: rnd(), state: { scene: 'gforet', x: 32.5, y: 41.8 } });
  ensureGF(g);
  const T = S.gforet.trees, kinds = new Set(Object.values(T).map(o => o.k));
  assert.ok(Object.keys(T).length > 150 && kinds.size >= 4, 'beaucoup d’arbres, plusieurs essences');
  for (const k of Object.keys(T)) assert.ok(!GF_ROUTE.has(k), 'pas d’arbre sur un chemin ' + k);
  const reach2 = bfs(L, '32,' + (L.length - 1), (x, y) => walk(x, y) && !isSolid(S, x, y) || (L[y] && L[y][x] === 'D'));
  for (const [n, c] of Object.entries(GF_CLEAR)) if (n !== 'troll') assert.ok(reach2.has(c.x + ',' + c.y), 'clairière accessible avec les arbres : ' + n);
  const [k0] = Object.keys(T), [x, y] = k0.split(',').map(Number); S.sel = 'axe'; S.tools = { axe: 3 }; S.skills = { wood: { lvl: 5, xp: 0 } };
  for (let i = 0; i < 20 && gforetTree(S, x, y); i++) { g.hitCd = 0; g.lastHit = 0; chopG(g, x, y); }
});

test('lot 9 : sangliers qui foncent, boss qui revient au bout de 7 jours, animaux, troll un jour pair au plus', () => {
  const { g, S } = makeGame({ rnd: rnd(), state: { scene: 'gforet', x: 32.5, y: 41.8 } });
  updateGF(g, .1);
  assert.ok(g.enemies.filter(e => e.type === 'sanglier').length >= 4 && g.enemies.some(e => e.type === 'grand_sanglier') && g.critters.length >= 4);
  assert.ok(MOBS.grand_sanglier.loot.some(([id, p]) => ITEMS[id].equip && p === 1), 'le boss laisse un équipement');
  S.gforet.bossWon = dayNo(S); assert.equal(bossReady(S), false); S.day += BOSS_DAYS; assert.equal(bossReady(S), true);
  let n = 0; for (let d = 1; d <= 240; d++) { if (trollDay(d)) { n++; assert.ok(!trollDay(d + 1), 'jamais deux jours de suite'); } }
  assert.ok(n > 10 && n < 80, 'rare : ' + n);
  for (const id of SHOPS.troll.sells) assert.ok(ITEMS[id] && ITEMS[id].buy > 0, id);
  assert.ok(SHOPS.troll.sells.includes('potion_force') && SHOPS.troll.sells.includes('coca') && SHOPS.troll.sells.includes('massue_troll'));
});

test('lot 9 : virages arrondis dans la forêt, la carrière et le dédale (toujours un chemin)', () => {
  assert.ok(forestPath('0,9', '29,9') && forestPath('0,9', '27,0'));
});
