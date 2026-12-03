// 03/12 (patch 0.6.0, lot 2) : heure partagée en multi — le serveur change le jour ; on attend au lit que tous soient couchés.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { absDay, applyClock, bedCheck } from '../src/systems/netclock.js';
import { sleep, tickTime } from '../src/systems/time.js';
import { CFG } from '../src/config.js';

test('heure du serveur, attente au lit, nuit passée par le serveur', () => {
  const { g, S } = makeGame({ state: { minute: 1300, quests: { fete: { done: true } } } });
  g.netClock = true; const sent = []; g.sendSleep = v => sent.push(v);
  const a = absDay(S);
  applyClock(g, { abs: a, min: 1310.5 }); assert.equal(S.minute, 1310);
  assert.ok(sleep(g)); assert.deepEqual(sent, [true]); assert.equal(absDay(S), a, 'pas de nuit tout seul');
  tickTime(g, CFG.MS_PER_MIN * 400); assert.equal(absDay(S), a, 'le jour ne change pas sans le serveur');
  applyClock(g, { abs: a + 1, min: CFG.DAY_START, why: 'sleep' });
  assert.equal(absDay(S), a + 1); assert.equal(S.minute, CFG.DAY_START); assert.equal(S.energy, S.maxE); assert.ok(!g.inBed);
  sleep(g); S.x += 3; assert.ok(bedCheck(g)); assert.deepEqual(sent, [true, true, false], 'levé');
});
