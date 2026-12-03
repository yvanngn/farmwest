// 03/12 (patch 0.6.0, lot 2) : l'heure du jeu donnée par le serveur, la même pour tous ; la nuit passe quand tous sont au lit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeClock, joinClock, stepClock, setSleep, minuteOf, clockMsg } from '../clock.js';

test('horloge : avance, nuit quand tous au lit, heure limite, rattrapage', () => {
  const k = makeClock({ abs: 10, min: 600, rate: 1000, start: 360, bed: 1500 }, 0);
  assert.equal(minuteOf(k, 60000), 660);
  setSleep(k, 'a', true); assert.equal(stepClock(k, ['a', 'b'], 1000), null, 'un seul au lit');
  setSleep(k, 'b', true); assert.equal(stepClock(k, ['a', 'b'], 2000), 'sleep');
  assert.equal(k.abs, 11); assert.equal(minuteOf(k, 2000), 360); assert.equal(k.sleep.size, 0);
  assert.equal(stepClock(k, ['a'], 2000 + 1140 * 1000), 'late'); assert.equal(k.abs, 12);
  assert.equal(joinClock(k, { abs: 5 }, 0), false); assert.equal(joinClock(k, { abs: 20 }, 0), true); assert.equal(k.abs, 20);
  assert.equal(clockMsg(k, 0).t, 'clock');
});
