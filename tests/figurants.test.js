// 17/12 : figurants sans nom (planches des héros recolorées)
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { figurants } from '../src/systems/figurants.js';
import { FIGURANTS, FIG_PLACES, FIG_LIEUX } from '../src/data/figurants.js';
import { blocked } from '../src/systems/movement.js';
import { SALOON_SEATS } from '../src/data/routines.js';
import { PERSO_MODELES, PERSO_ZONES } from '../src/render/perso.js';

test('17/12 : figurants — places libres, jamais sur la chaise d’un habitant, tenues connues', () => {
  for (const L of FIGURANTS) { assert.ok(PERSO_MODELES[L.perso.base]); for (const k in L.perso.c) assert.ok(PERSO_ZONES[k], k); }
  for (const sc in FIG_PLACES) { const { S } = makeGame({ state: { scene: sc } }); assert.ok(FIG_LIEUX[sc].every(l => l.n <= FIG_PLACES[sc].length)); for (const p of FIG_PLACES[sc]) for (let x = p.a ?? p.x; x <= (p.b ?? p.x); x += .5) assert.ok(!blocked(S, x, p.y), `${sc} ${x},${p.y}`); }
  for (const p of FIG_PLACES.bar) assert.ok(SALOON_SEATS.every(s => Math.hypot(s.x - p.x, s.y - p.y) > 1));
});
test('17/12 : figurants — plus de monde le soir au saloon, en ville le samedi, personne dehors sous la pluie', () => {
  const { S } = makeGame({ state: { scene: 'bar', minute: 1200, day: 3, weather: 'sun' } }); assert.equal(figurants(S).length, 5); assert.deepEqual(figurants(S), figurants(S)); S.minute = 700; assert.equal(figurants(S).length, 2); S.minute = 400; assert.equal(figurants(S).length, 0);
  S.scene = 'town'; S.minute = 700; assert.equal(figurants(S).length, 0); S.day = 6; assert.equal(figurants(S).length, 6); S.weather = 'rain'; assert.equal(figurants(S).length, 0); S.scene = 'farm'; assert.equal(figurants(S).length, 0);
});
