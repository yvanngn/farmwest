import test from 'node:test'; import assert from 'node:assert';
import { rollRelic, giveRelics, museumAct, museum } from '../src/systems/museum.js';
import { RELICS } from '../src/data/relics.js';
import { SCENES } from '../src/world/scenes.js';
const mk = (xp, rolls) => { let i = 0; return { S: { inv: {}, xp, pxp: xp, scene: 'musee_int' }, rnd: () => rolls[i++ % rolls.length], bus: { emit() {} } }; };
test('musée : existe dès le début, relié au ranch, à la fête et à la montagne', () => {
  const to = SCENES.musee.doors.map(d => d.to);
  for (const z of ['ranch', 'parc', 'montagne', 'musee_int']) assert.ok(to.includes(z), z);
  assert.ok(SCENES.ranch.doors.some(d => d.to === 'musee')); assert.ok(!SCENES.ranch.doors.some(d => d.to === 'parc'));
});
test('musée : objets volés uniques, 1 %, pas avant le niveau 8, rapportés au comptoir', () => {
  const lo = mk(0, [0]); assert.equal(rollRelic(lo), null);
  const g = mk(1e6, [0.5]); assert.equal(rollRelic(g), null);   // 50 % ≥ 1 %
  const h = mk(1e6, [0.001]); const n = Object.keys(RELICS).length, seen = new Set();
  for (let k = 0; k < n + 3; k++) { const id = rollRelic(h); if (id) { assert.ok(!seen.has(id)); seen.add(id); assert.equal(museumAct(h, 10, 5), 'give'); } }
  assert.equal(seen.size, n); assert.equal(museum(h.S).given.length, n);
  assert.equal(museumAct(h, 2, 2), 'case');
});
