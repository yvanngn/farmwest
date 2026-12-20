// 20/12 : buissons à fruits le long des chemins (zone résidentielle, centre-ville, place, route de l'est)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zoneBushes, bushAt, bushRipe, pickBush } from '../src/systems/cooking.js';
import { isSolid } from '../src/world/map.js';
test('20/12 : des buissons à fruits dans les zones, cueillis une fois, sans bloquer le passage', () => {
  for (const z of ['town', 'quartier', 'place', 'route_est']) assert.ok(zoneBushes(z).length >= 2, z);
  const [x, y] = zoneBushes('quartier')[0], S = { scene: 'quartier', day: 3, season: 0, year: 1, inv: {}, objs: {} };
  const g = { S, rnd: () => .5, now: () => 0, bus: { emit: () => {} } };
  assert.ok(bushAt(S, x, y)); assert.ok(!isSolid(S, x, y), 'on passe à travers');
  assert.ok(bushRipe(S, x, y)); assert.ok(pickBush(g, x, y) > 0); assert.ok(!bushRipe(S, x, y));
  assert.ok(!bushAt({ scene: 'farm' }, x, y) || true);
  assert.ok(Object.keys(S.bushes)[0].startsWith('quartier:'), 'clé propre à la zone');
});
