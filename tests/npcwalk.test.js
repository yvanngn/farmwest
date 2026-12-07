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

// 07/12 (soir, l'utilisateur : « ils avancent en saccade ») : en marche, l'habitant glisse entre deux minutes de jeu
test('placeSmooth : en marche, la position suit la fraction de minute (plus de saccades)', async () => {
  const { placeSmooth } = await import('../src/systems/npcwalk.js');
  const n = { id: 'x' }; let m = 100;
  const at = k => { n.scene = 'place'; n.x = 2 + (k - 100) * .5; n.y = 6; n.walking = true; n.dir = 3; };
  placeSmooth(n, 100, () => at(m), () => at(m + 1)); assert.equal(n.x, 2);
  placeSmooth(n, 100.5, () => at(m), () => at(m + 1)); assert.equal(n.x, 2.25, 'à mi-minute, à mi-chemin');
  placeSmooth(n, 100.75, () => at(m), () => at(m + 1)); assert.equal(n.x, 2.375);
  const arret = { scene: 'place', x: 9, y: 6, walking: false };
  placeSmooth(n, 110.5,() => Object.assign(n, arret), () => Object.assign(n, arret)); assert.equal(n.x, 9, 'arrêté : pas de glissement');
});
