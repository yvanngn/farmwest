// 22/12 : rubis et émeraudes très rares dans la carrière et les dédales
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { gemmeRare, GEMME_CHANCE } from '../src/systems/gemmes.js';
test('seulement à la carrière et dans les dédales, à un taux très faible', () => {
  const { g, S } = makeGame({ state: { scene: 'farm', day: 10 } }); g.rnd = () => 0; assert.equal(gemmeRare(g), null);
  S.scene = 'carriere'; assert.equal(gemmeRare(g), 'ruby'); assert.equal(S.inv.ruby, 1);
  g.rnd = () => GEMME_CHANCE; assert.equal(gemmeRare(g), 'iron_ore'); g.rnd = () => .5; assert.equal(gemmeRare(g), null); assert.ok(GEMME_CHANCE <= .03);
});

test('25/12 : pas de pierres précieuses la première semaine', () => {
  const { g, S } = makeGame({ state: { scene: 'carriere', day: 3 } }); g.rnd = () => 0; assert.notEqual(gemmeRare(g), 'ruby'); assert.ok(!S.inv.ruby);
});
