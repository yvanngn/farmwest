import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { STOPS, stopAt, useStop, travel, COACH_LEVEL } from '../src/systems/coach.js';
import { act } from '../src/systems/actions.js';
import { isSolid } from '../src/world/map.js';
import { LEVELS } from '../src/systems/level.js';

test('25/11 : niveau 10 — la diligence relie les grandes zones (arrêt dans chacune)', () => {
  for (const [sc, s] of Object.entries(STOPS)) assert.ok(!isSolid({ scene: sc }, s.x, s.y + 1), `${sc} : on peut descendre près de l’arrêt`);
  const { g, S } = makeGame({ state: { scene: 'rondpoint', x: 17.5, y: 12.6, pxp: LEVELS[COACH_LEVEL] - 1 } });
  assert.equal(stopAt('rondpoint', 17, 11), 'rondpoint');
  assert.equal(act(g, 17, 11), 'closed', 'avant le niveau 10');
  S.pxp = LEVELS[COACH_LEVEL]; const said = []; g.bus.on('say', d => said.push(d));
  assert.equal(act(g, 17, 11), 'menu'); assert.equal(said.at(-1).choices.length, Object.keys(STOPS).length, '7 destinations + « Nulle part »');
  S.money = 100; said.at(-1).onChoose(said.at(-1).choices.findIndex(c => c.includes(STOPS.montagne.n)));
  assert.equal(S.scene, 'montagne'); assert.equal(Math.floor(S.x), STOPS.montagne.x); assert.equal(S.money, 80, '20 $ le trajet');
});
