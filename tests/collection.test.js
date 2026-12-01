import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { add } from '../src/systems/inventory.js';
import { seenItem, avgPrice, catOf, collectionCount } from '../src/systems/collection.js';
import { sellItems } from '../src/systems/economy.js';

test('01/12 : collection — objet trouvé gardé même vendu, nombre vendus et prix moyen, catégories', () => {
  const { g, S } = makeGame({ state: { inv: {} } });
  assert.ok(!seenItem(S, 'wheat')); add(g, 'wheat', 4); assert.ok(seenItem(S, 'wheat'));
  S.inv.wheat = 0; delete S.inv.wheat; assert.ok(seenItem(S, 'wheat'), 'reste trouvé une fois parti');
  S.sold = { wheat: { n: 4, v: 26 } }; assert.equal(avgPrice(S, 'wheat'), 7); assert.equal(avgPrice(S, 'corn'), null);
  assert.equal(catOf('wheat_seed'), 'graines'); assert.equal(catOf('wheat'), 'recoltes'); assert.ok(collectionCount(S) >= 1);
  assert.equal(typeof sellItems, 'function');
});
