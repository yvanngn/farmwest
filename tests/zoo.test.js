import test from 'node:test'; import assert from 'node:assert';
import { feedAnimal, zooOpen, ENCLOS } from '../src/systems/zoo.js';
import { SCENES } from '../src/world/scenes.js';
import { LEVELS } from '../src/systems/level.js';
test('25/11 : niveau 12 — le zoo au sud du musée ; nourrir un animal une fois par jour', () => {
  assert.ok(SCENES.musee.doors.some(d => d.to === 'zoo')); assert.ok(SCENES.zoo.doors.some(d => d.to === 'musee'));
  assert.ok(!zooOpen({ pxp: LEVELS[11] })); assert.ok(zooOpen({ pxp: LEVELS[12] }));
  const ev = [], g = { S: { scene: 'zoo', inv: { carrot: 2 }, pxp: LEVELS[12], day: 3 }, bus: { emit: (e, d) => ev.push([e, d]) } };
  const G = ENCLOS.find(e => e.id === 'girafe');
  assert.equal(feedAnimal(g, G.x, G.y), 'feed'); assert.equal(g.S.inv.carrot, 1);
  assert.equal(feedAnimal(g, G.x, G.y), 'fed', 'une fois par jour');
  const L = ENCLOS.find(e => e.id === 'lion'); assert.equal(feedAnimal(g, L.x, L.y), 'hungry');
  g.S.day = 4; assert.equal(feedAnimal(g, G.x, G.y), 'feed'); assert.equal(g.S.zoo.love.girafe, 2);
});
