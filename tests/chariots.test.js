import test from 'node:test';
import assert from 'node:assert/strict';
import { makeGame, ramasse } from './helpers.js';
import { LAYOUTS } from '../src/world/scenes.js';
import { isSolid } from '../src/world/map.js';
import { CHARIOT_ZONES, CHARIOT_DAYS, PARTS } from '../src/data/chariots.js';
import { chariotNewDay, placeChariot, chariotAt, growSac, sacCost, canGrowSac, sacConnu } from '../src/systems/chariots.js';
import { act, autoTool } from '../src/systems/actions.js';
import { migrate, defaultState } from '../src/core/state.js';

const T = { hammer: 1 };
test('17/12 : chariot cassé — chaque zone a de la place, jamais devant une sortie ni en travers du passage', () => {
  for (const z of CHARIOT_ZONES) for (const r of [0, .3, .6, .999]) {
    const { g, S } = makeGame({ rnd: () => r }); const C = placeChariot(g, z); assert.ok(C, z);
    for (let y = C.y - 1; y <= C.y + 1; y++) for (let x = C.x - 1; x <= C.x + 3; x++) if (y !== C.y || x < C.x || x > C.x + 2) assert.ok(!isSolid({ ...S, scene: z }, x, y), `${z} : on fait le tour (${x},${y})`);
    assert.ok(isSolid({ ...S, scene: z }, C.x, C.y)); assert.ok(LAYOUTS[z]);
  }
});
test('17/12 : chariot — le premier au jour 3, puis de temps en temps, il repart au bout de quelques jours', () => {
  const { g, S } = makeGame({ rnd: () => .9, state: { day: 2 } });
  assert.equal(chariotNewDay(g), false); S.day = 3; assert.equal(chariotNewDay(g), true); const z = S.chariot.scene;
  S.day = 3 + CHARIOT_DAYS - 1; chariotNewDay(g); assert.ok(S.chariot); S.day++; chariotNewDay(g); assert.equal(S.chariot, null, 'parti, et pas de chance aujourd’hui');
  g.rnd = () => 0; assert.equal(chariotNewDay(g), true); assert.notEqual(S.chariot.scene, z, 'une autre zone');
});
test('17/12 : démonter au marteau (roues, bâche, caisse) puis agrandir le sac', () => {
  const { g, S } = makeGame({ state: { scene: 'route', tools: {}, energy: 100, invSlots: 12, inv: {} } }); placeChariot(g, 'route');
  const { x, y } = S.chariot; S.x = x + 1.5; S.y = y + 1.8;
  act(g, x + 1, y); assert.equal(S.chariot.hp, 4, 'sans marteau : rien'); S.tools = { ...T };
  assert.equal(autoTool(g, x + 1, y), 'hammer'); assert.equal(sacConnu(S), false);
  const vus = new Set(); for (let i = 0; i < 12; i++) { vus.add(S.chariot.step); assert.equal(act(g, x + 1, y), 'hit'); }
  assert.deepEqual([...vus], [0, 1, 2]); assert.equal(S.chariot, null); assert.equal(chariotAt(S, x, y), null);
  ramasse(g); for (const p of PARTS) assert.equal(S.inv[p], 1, p); assert.equal(S.inv.wood, 5); assert.ok(sacConnu(S));
  assert.ok(growSac(g)); assert.equal(S.invSlots, 14); for (const p of PARTS) assert.ok(!S.inv[p]);
  assert.ok(sacCost(S).every(p => p.need === 2), 'un peu plus à chaque palier'); assert.equal(growSac(g), false);
  for (let i = 0; i < 9; i++) { for (const p of PARTS) S.inv[p] = 9; growSac(g); } assert.equal(S.invSlots, 24); assert.equal(canGrowSac(S), false);
});
test('17/12 : plus de sac en toile — cousu : places gardées ; patron pas cousu : les pièces à la place', () => {
  const a = migrate({ ...defaultState(), recipes: ['sac_toile', 'lit'], bagToile: true, invSlots: 14 }); assert.deepEqual(a.recipes, ['lit']); assert.equal(a.invSlots, 14); assert.ok(!a.inv.chariot_fer);
  const b = migrate({ ...defaultState(), recipes: ['sac_toile'], invSlots: 12 }); for (const p of PARTS) assert.equal(b.inv[p], 1);
});
