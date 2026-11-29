// 29/11 : la plage plus large, coquillages (2 sortes), crabes (à griller), squelette de baleine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { LAYOUTS, SCENES, PLAGE_W, PLAGE_H, WHALE } from '../src/world/scenes.js';
import { ensureBeach, pickBeach, BEACH_DAILY } from '../src/systems/plage.js';
import { COOK } from '../src/data/recipes.js';
import { ITEMS } from '../src/data/items.js';
import { isSolid } from '../src/world/map.js';

test('plage : 64 × 24, passerelle jusqu’au port, squelette de baleine solide vers le bout', () => {
  const L = LAYOUTS.plage; assert.equal(L.length, PLAGE_H); assert.equal(L[0].length, PLAGE_W);
  assert.ok(SCENES.plage.doors.some(d => d.to === 'port' && d.x === PLAGE_W - 1) && SCENES.port.doors.some(d => d.to === 'plage' && d.spawn.x > PLAGE_W - 4));
  assert.ok(SCENES.plage.doors.some(d => d.to === 'route_plage') && SCENES.plage.doors.some(d => d.to === 'rouky'));
  for (let y = WHALE.y; y < WHALE.y + WHALE.h; y++) for (let x = WHALE.x; x < WHALE.x + WHALE.w; x++) { assert.equal(L[y][x], 'Z'); assert.ok(isSolid({ scene: 'plage' }, x, y)); }
  assert.ok(WHALE.x + WHALE.w >= PLAGE_W - 6, 'vers le bout de la plage');
});
test('plage : chaque jour des coquillages (2 sortes) et des crabes ; on les ramasse, une fois ; le crabe se grille', () => {
  const { g, S } = makeGame({ state: { scene: 'plage', inv: {} } });
  let sd = 7; g.rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const loot = ensureBeach(g), ks = Object.keys(loot);
  for (const [id, n] of Object.entries(BEACH_DAILY)) assert.equal(ks.filter(k => loot[k] === id).length, n, id);
  assert.ok(ITEMS.shell_spiral && ITEMS.shell_fan && ITEMS.crab && ITEMS.crab_cooked); assert.equal(COOK.crab, 'crab_cooked');
  const k = ks.find(k => loot[k] === 'crab'), [x, y] = k.split(',').map(Number); assert.ok(y >= 11, 'les crabes près de l’eau');
  assert.equal(pickBeach(g, x, y), 'crab'); assert.equal(S.inv.crab, 1); assert.equal(pickBeach(g, x, y), null, 'plus rien');
  assert.equal(ensureBeach(g), S.plage.loot, 'même jour : mêmes places');
  S.day += 1; assert.ok(Object.keys(ensureBeach(g)).length > 0, 'de nouveaux le lendemain');
});
