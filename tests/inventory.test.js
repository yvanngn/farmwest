import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { add } from '../src/systems/inventory.js';

test('27/11 (lot 1, [15]) : les premiers objets ramassés se rangent d’office dans la barre du bas, jusqu’à la remplir', () => {
  const { g, S } = makeGame({ state: { inv: {}, quick: [] } });
  add(g, 'wood', 3); add(g, 'wood', 2); add(g, 'stone', 1);
  assert.deepEqual(S.quick, ['wood', 'stone'], 'une seule fois chaque objet');
  for (const id of ['berry', 'mure', 'paquerette', 'egg', 'straw', 'fish', 'carrot']) add(g, id, 1);
  assert.equal(S.quick.length, 8, 'barre pleine (8)'); assert.equal(S.quickAuto, true);
  S.quick.pop(); add(g, 'corn', 1); assert.equal(S.quick.includes('corn'), false, 'une fois remplie, on range soi-même');
});
