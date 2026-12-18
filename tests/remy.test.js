// 18/12 : l'histoire de Remy (tenue, raiponce, dodo du Far West, la lettre)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { remyTalk, remyTick, remyIci } from '../src/systems/remy.js';
import { RAIPONCE, DODO } from '../src/data/remy.js';
import { ITEMS } from '../src/data/items.js';

test('18/12 : Remy, quatre temps aux paliers de cœurs, plat du dodo refaisable', () => {
  const said = [], S = { inv: {}, day: 1, season: 0, year: 1, scene: 'farm' }, g = { S, bus: { emit: () => {} } }, say = l => said.push(l);
  for (const id of ['raiponce', 'viande_dodo', 'veloute_raiponce', 'plat_dodo', 'spaghetti_gusto']) assert.ok(ITEMS[id], id);
  assert.equal(remyTalk(g, say, 2), false, 'rien avant 3 cœurs');
  assert.equal(remyTalk(g, say, 3), true, 'il demande'); assert.equal(remyTalk(g, say, 3), false, 'une seule fois');
  S.inv = { tissu: 5, iron_ore: 5 }; assert.equal(remyTalk(g, say, 3), true); assert.ok(S.remy.fait.tenue && !S.inv.tissu);
  remyTalk(g, say, 5); assert.ok(S.remy.vu.raiponce);
  S.scene = RAIPONCE.scene; assert.equal(remyIci(S).length, 1); S.scene = 'montagne'; S.scene = RAIPONCE.scene; S.x = RAIPONCE.x + .5; S.y = RAIPONCE.y + .6; assert.equal(remyTick(g), 'raiponce'); S.scene = DODO.scene;
  assert.equal(remyTalk(g, say, 5), true); assert.equal(S.inv.veloute_raiponce, 1);
  remyTalk(g, say, 8); S.x = DODO.x + .5; S.y = DODO.y + .6; assert.equal(remyTick(g), 'dodo');
  assert.equal(remyTalk(g, say, 8), true); assert.equal(S.inv.plat_dodo, 1);
  S.day += DODO.tousLes; assert.equal(remyTick(g), 'dodo', 'le dodo revient'); assert.equal(remyTalk(g, say, 9), true, 'il le recuisine'); assert.equal(S.inv.plat_dodo, 2);
  assert.equal(remyTalk(g, say, 10), true); assert.ok(S.remy.fait.lettre); assert.equal(S.inv.spaghetti_gusto, 2);
});

test('18/12 : en ville, un trajet ne traverse jamais un bâtiment (même vers une place injoignable)', async () => {
  const { scenePath } = await import('../src/systems/npcwalk.js'), { isSolid } = await import('../src/world/map.js'), { TOWN_B, TOWN_STREET } = await import('../src/world/scenes.js');
  const S0 = { scene: 'town', objs: {} }, a = { x: 4.5, y: TOWN_STREET[0] + 1.5 };
  for (const b of Object.values(TOWN_B)) { const p = scenePath('town', a, { x: b.x + b.w / 2, y: b.y + b.h / 2 });
    for (let i = 1; i < p.length - 1; i++) assert.ok(!isSolid(S0, Math.floor(p[i].x), Math.floor(p[i].y)), 'coin du trajet dans un bâtiment'); }
});
