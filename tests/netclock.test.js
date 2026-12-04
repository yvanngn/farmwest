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

// 04/12 (chantier qualité, Q3) : cas limites de l'heure partagée
test('04/12 : arrivée dans une partie plus avancée : plusieurs jours passent d’un coup, à l’heure du serveur', () => {
  const { g, S } = makeGame({ state: { minute: 600 } }); g.netClock = true;
  const a = absDay(S);
  applyClock(g, { abs: a + 5, min: 700.25 });
  assert.equal(absDay(S), a + 5); assert.equal(S.minute, 700);
  assert.ok(Math.abs(g.timeAcc - .25 * CFG.MS_PER_MIN) < 1e-6, 'la fraction de minute est gardée');
});
test('04/12 : messages invalides ou incomplets ignorés (rien ne change)', () => {
  const { g, S } = makeGame({ state: { minute: 650 } }); g.netClock = true;
  const a = absDay(S);
  for (const m of [null, undefined, {}, { abs: NaN }, { abs: 'x' }, { min: 900 }]) applyClock(g, m);
  assert.equal(absDay(S), a); assert.equal(S.minute, 650);
  applyClock(g, { abs: a, min: NaN }); assert.equal(S.minute, 650, 'minute invalide ignorée');
});
test('04/12 : l’heure du serveur ne dépasse jamais l’heure du coucher forcé', () => {
  const { g, S } = makeGame(); g.netClock = true;
  applyClock(g, { abs: absDay(S), min: CFG.BED_LIMIT + 50 });
  assert.equal(S.minute, CFG.BED_LIMIT - 1);
});
test('04/12 : joueur au lit : sa nuit à lui est jouée une seule fois, puis les jours manquants', () => {
  const { g, S } = makeGame({ state: { minute: 1300, quests: { fete: { done: true } } } }); g.netClock = true; g.sendSleep = () => {};
  let nights = 0; const a = absDay(S);
  g.inBed = { night: () => { nights++; S.day++; }, x: S.x, y: S.y, scene: S.scene };
  applyClock(g, { abs: a + 3, min: CFG.DAY_START, why: 'sleep' });
  assert.equal(nights, 1); assert.equal(absDay(S), a + 3); assert.equal(g.inBed, null); assert.equal(g.clockNight, false);
});
test('04/12 : resté debout trop tard (« late ») : nuit passée et réveil à la clinique', () => {
  const { g, S } = makeGame({ state: { minute: 1400, quests: { fete: { done: true } } } }); g.netClock = true;
  const a = absDay(S); applyClock(g, { abs: a + 1, min: CFG.DAY_START, why: 'late' });
  assert.equal(absDay(S), a + 1); assert.equal(S.scene, 'clinique');
});
test('04/12 : serveur en retard sur le joueur (partie jouée seul plus loin) : on ne recule pas d’un jour', () => {
  const { g, S } = makeGame({ state: { minute: 800 } }); g.netClock = true;
  const a = absDay(S); applyClock(g, { abs: a - 2, min: 600 });
  assert.equal(absDay(S), a, 'pas de retour en arrière'); assert.equal(S.minute, 800, 'ni de l’heure');
});
