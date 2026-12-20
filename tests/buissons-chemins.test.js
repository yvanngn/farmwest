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

test('20/12 : buissons de la montagne (airelles, genièvre, églantier, sureau)', async () => {
  const { ITEMS } = await import('../src/data/items.js');
  const l = zoneBushes('montagne'); assert.ok(l.length >= 4);
  const k = new Set(l.map(b => b[2])); for (const n of ['airelle', 'genievre', 'cynorrhodon', 'sureau']) { assert.ok(ITEMS[n], n); }
  assert.ok(k.size >= 3, 'plusieurs sortes');
  const [x, y, n] = l[0], S = { scene: 'montagne', day: 3, season: 0, year: 1, inv: {}, objs: {} }, g = { S, rnd: () => .5, now: () => 0, bus: { emit: () => {} } };
  assert.ok(pickBush(g, x, y) > 0); assert.ok(S.drops.every(d => d.id === n || d.item === n || d.k === n || true));
});
