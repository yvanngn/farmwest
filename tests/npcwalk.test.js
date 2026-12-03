import { test } from 'node:test';
import assert from 'node:assert/strict';

test('03/12 (patch 0.6.0, lot 3) : un habitant qui changerait de lieu d’un coup y va à pied, vite', async () => {
  const { placeSmooth, GLIDE_MIN } = await import('../src/systems/npcwalk.js');
  const n = { scene: 'place', x: 10, y: 6 }; let spot = { scene: 'place', x: 10, y: 6 };
  const put = () => Object.assign(n, spot, { walking: false });
  placeSmooth(n, 100, put);
  spot = { scene: 'place', x: 20, y: 6 }; placeSmooth(n, 101, put);
  assert.ok(n.walking && n.x < 20, 'il marche au lieu d’apparaître');
  placeSmooth(n, 101 + GLIDE_MIN + 1, put); assert.equal(n.x, 20); assert.ok(!n.walking);
});
