// 19/12 : l'histoire de Hailey (clinique, achillée, balade en forêt avec combat, secret)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { haileyTalk, haileyTick, achilleeIci } from '../src/systems/hailey.js';
import { ACHILLEE } from '../src/data/hailey.js';
import { isSolid } from '../src/world/map.js';

test('19/12 : Hailey en quatre temps ; la balade lance un combat, on revient blessé(e), elle soigne', () => {
  const said = [], ev = {}, S = { inv: {}, day: 1, season: 0, year: 1, scene: 'farm', hp: 100, maxHp: 100, pxp: 0, x: 5, y: 5 };
  const g = { S, rnd: () => .5, now: () => 0, enemies: [], npcs: {}, bus: { emit: () => {}, on: (k, f) => (ev[k] ||= []).push(f) } }, say = (l, o) => { said.push(l); if (o && o.onEnd) o.onEnd(); };
  for (const a of ACHILLEE) assert.ok(!isSolid({ scene: a.scene, objs: {} }, a.x, a.y), 'achillée sur une case libre');
  assert.ok(haileyTalk(g, say, 3)); Object.assign(S.inv, { wood: 150, stone: 80, iron_ore: 15 }); assert.ok(haileyTalk(g, say, 3)); assert.ok(S.hailey.fait.clinique);
  assert.ok(haileyTalk(g, say, 5)); S.scene = 'mont_prairie';
  for (let i = 0; i < 3; i++) { const a = achilleeIci(S)[0]; S.x = a.x + .5; S.y = a.y + .6; assert.equal(haileyTick(g), 'achillee'); assert.equal(haileyTick(g), null, 'une par jour'); S.day++; }
  assert.ok(haileyTalk(g, say, 5)); assert.equal(S.inv.tisane_hailey, 3);
  assert.ok(haileyTalk(g, say, 8)); assert.ok(g.battle, 'le combat commence'); assert.equal(S.hailey.combat, 'en cours');
  ev.battle.forEach(f => f('win')); assert.equal(S.hailey.combat, 'gagne'); assert.ok(S.hp < 50, 'blessé(e)');
  assert.ok(haileyTalk(g, say, 8)); assert.ok(S.hailey.fait.balade); assert.equal(S.hp, 100, 'elle soigne');
  assert.ok(haileyTalk(g, say, 10)); assert.ok(S.hailey.fait.secret);
});

test('19/12 (soir) : dans les zones de la montagne, on marche dans la neige (plus seulement sur les sentiers)', async () => {
  const { isSolid } = await import('../src/world/map.js');
  const { MONT_ZONES, LAYOUTS } = await import('../src/world/scenes.js');
  for (const sc of MONT_ZONES) { const L = LAYOUTS[sc], y = L.findIndex(r => r.includes('n')), x = L[y].indexOf('n');
    assert.equal(isSolid({ scene: sc, objs: {} }, x, y), false, sc); }
  const L = LAYOUTS.montagne, y = L.findIndex(r => r.includes('n'));
  assert.equal(isSolid({ scene: 'montagne', objs: {} }, L[y].indexOf('n'), y), true, 'la grande montagne garde sa neige épaisse');
});
test('22/12 : une grosse demande se livre en plusieurs fois', async () => {
  const { livre } = await import('../src/systems/histoire.js');
  const { g, S } = (await import('./helpers.js')).makeGame({ state: {} }); const E = { fait: {}, vu: {} }, e = { id: 'x', demande: { wood: 150, stone: 80 } };
  S.inv = { wood: 100 }; assert.equal(livre(g, E, e), false); assert.equal(S.inv.wood, undefined); assert.equal(E.depot.x.wood, 100);
  S.inv = { wood: 60, stone: 80 }; assert.equal(livre(g, E, e), true); assert.equal(S.inv.wood, 10); assert.ok(!E.depot.x);
});
