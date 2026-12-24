import { test } from 'node:test';
import assert from 'node:assert';
import { useEnergy } from '../src/systems/player.js';
import { defaultState } from '../src/core/state.js';
test('mode sans pression : pas de fatigue en solo, fatigue normale à plusieurs', () => {
  const S = defaultState(); S.energy = 50; S.zen = true; const g = { S, bus: { emit() {} }, rnd: () => .5, now: () => 0 };
  useEnergy(g, 10); assert.equal(S.energy, 50);
  S.game = { mode: 'multi' }; useEnergy(g, 10); assert.ok(S.energy < 50);
});
