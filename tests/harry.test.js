import { test } from 'node:test';
import assert from 'node:assert';
import { harryStory, harryIci, harryTick, lillyFigurine } from '../src/systems/harry.js';
const G = () => ({ S: { inv: {}, scene: 'town', x: 0, y: 0 }, bus: { emit() {}, on() {} } });
test('Harry : carnet trouvé à l’atelier puis rendu', () => {
  const g = G(), say = () => {}; assert.ok(harryStory(g, say, 2));
  g.S.scene = 'shop_carpenter'; const [c] = harryIci(g.S); g.S.x = c.x + .5; g.S.y = c.y + .6; assert.ok(harryTick(g));
  assert.ok(harryStory(g, say, 2)); assert.ok(g.S.harry.fait.carnet);
});
test('Harry : la figurine passe par Mme Lilly', () => {
  const g = G(), say = () => {}; g.S.harry = { fait: { carnet: 1, maladie: 1, dettes: 1 }, vu: {} };
  assert.ok(harryStory(g, say, 9)); assert.equal(g.S.inv.figurine_lilly, 1);
  harryStory(g, say, 9); assert.ok(!g.S.harry.fait.coeur);
  assert.ok(lillyFigurine(g, say)); assert.ok(harryStory(g, say, 9)); assert.ok(g.S.harry.fait.coeur);
  assert.ok(harryStory(g, say, 10)); assert.equal(g.S.inv.rabot_fordson, 1);
});
