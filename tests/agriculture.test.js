import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { plant, harvest } from '../src/systems/farming.js';
import { VEGGIES } from '../src/data/veggies.js';
import { CROPS } from '../src/data/crops.js';
import { farmLevel } from '../src/systems/skills.js';

test('04/12 : agriculture — blé et maïs au niveau 1, légumes débloqués du niveau 2 au 5, chacun à sa saison, plus longs que le maïs', () => {
  for (const v of VEGGIES) { assert.ok(v.lvl >= 2 && v.lvl <= 5, v.id); assert.ok(CROPS[v.id].grow > CROPS.corn.grow, v.id); }
  for (let l = 2; l <= 5; l++) assert.deepEqual([...new Set(VEGGIES.filter(v => v.lvl === l).map(v => v.s))].sort(), [0, 1, 2, 3], `niveau ${l} : un légume par saison`);
  const { g, S } = makeGame({ state: { scene: 'farm', inv: { radis_seed: 1, wheat_seed: 1, pommier_jeune: 1 }, tilled: { '10,10': 1, '11,10': 1, '12,10': 1 }, plots: {} } });
  assert.equal(farmLevel(S), 1);
  assert.equal(plant(g, 10, 10, 'radis_seed'), false, 'radis : niveau 2');
  assert.equal(plant(g, 11, 10, 'wheat_seed'), true); assert.equal(S.skills.farm.xp, 1, '+1 XP au semis');
  S.skills.farm.xp = 40; assert.equal(plant(g, 10, 10, 'radis_seed'), true);
  S.skills.farm.xp = 2400; assert.equal(plant(g, 12, 10, 'pommier_jeune'), true, 'arbre fruitier : niveau 5');
  S.plots['12,10'].t0 = -1e12; const xp = S.skills.farm.xp; assert.equal(harvest(g, 12, 10), true);
  assert.equal(S.inv.pomme, 4); assert.ok(S.plots['12,10'], 'le pommier reste'); assert.equal(S.skills.farm.xp, xp + 3, '+3 XP à la récolte');
});
