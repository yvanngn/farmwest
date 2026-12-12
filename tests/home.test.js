// 27/11 (lot 8) : la maison qui grandit
import test from 'node:test';
import assert from 'node:assert/strict';
import { homeCost, homeLayouts, levelUp, chooseShape, pendingShape, applyHome, SHAPES, floorOf } from '../src/systems/home.js';
import { LAYOUTS, SCENES } from '../src/world/scenes.js';
import { needOf, isRepaired } from '../src/systems/repair.js';

test('maison : coût croissant, pièces, étage au niveau 5 et cave au niveau 10', () => {
  assert.ok(homeCost(3).wood > homeCost(2).wood && homeCost(3).stone > homeCost(2).stone);
  const S = { repair: { house: { wood: 40, stone: 15 }, house2: { wood: 80, stone: 30 } }, inv: {} };
  assert.deepEqual(needOf(S, 'home'), homeCost(2));
  assert.equal(isRepaired(S, 'home'), false);
  for (let l = 2; l <= 10; l++) { assert.ok(levelUp(S)); assert.ok(pendingShape(S)); assert.ok(chooseShape(S, Object.keys(SHAPES)[l % 4])); assert.ok(!pendingShape(S)); }
  assert.equal(S.home.lvl, 10); assert.equal(levelUp(S), false); assert.equal(isRepaired(S, 'home'), true);
  assert.equal(floorOf(4), 'maison'); assert.equal(floorOf(5), 'maison_etage'); assert.equal(floorOf(10), 'maison_cave');
  const P = homeLayouts(S.home, LAYOUTS.maison);
  assert.equal(P.maison[0].length, 2 * (16 + 3 * 8) - 2); assert.equal(P.maison_etage[0].length, 2 * (10 + 5 * 8) - 2); assert.equal(P.maison_cave[0].length, 2 * 18 - 2);   // 12/12 : cabane doublée
  for (const L of Object.values(P)) assert.ok(L.every(r => r.length === L[0].length) && L.length === 19);
  applyHome(S);
  assert.equal(SCENES.maison.W, 78); assert.ok(SCENES.maison.doors.some(d => d.to === 'maison_etage')); assert.ok(SCENES.maison_cave.dark);
  assert.equal(LAYOUTS.maison[16][27], 'e');
});

test('27/11 (soir) : chez un voisin, sa maison a ses pièces (reçues avec sa ferme), et ses meubles avec', async () => {
  const { receiveFarm, FARM_KEYS } = await import('../src/systems/farmview.js');
  assert.ok(FARM_KEYS.includes('home') && FARM_KEYS.includes('furni'));
  const g = { S: { farmLot: 0 } };
  assert.ok(receiveFarm(g, { lot: 2, data: { home: { lvl: 4, rooms: ['L', 'T', 'carre'] }, furni: { maison: [{ id: 'table', x: 3, y: 3, r: 0 }] } } }));
  assert.equal(LAYOUTS['maison@2'][0].length, 2 * (16 + 3 * 8) - 2); assert.equal(SCENES['maison@2'].W, 78);
});
