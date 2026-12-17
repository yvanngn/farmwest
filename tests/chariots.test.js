import test from 'node:test';
import assert from 'node:assert/strict';
import { makeGame, ramasse } from './helpers.js';
import { LAYOUTS } from '../src/world/scenes.js';
import { isSolid } from '../src/world/map.js';
import { CHARIOT_ZONES, CHARIOT_DAYS, CHARIOT_MAX, PARTS } from '../src/data/chariots.js';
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
test('17/12 : chariots — le premier au jour 3, trois au plus, un par zone, jamais deux fois de suite la même, et ils repartent', () => {
  const { g, S } = makeGame({ rnd: () => .1, state: { day: 2 } });
  assert.equal(chariotNewDay(g), false); S.day = 3; assert.equal(chariotNewDay(g), true); const z = S.chariots[0].scene;
  S.day = 4; assert.equal(chariotNewDay(g), true); assert.notEqual(S.chariots[1].scene, z); S.day = 5; assert.ok(chariotNewDay(g));
  assert.equal(S.chariots.length, CHARIOT_MAX); assert.equal(new Set(S.chariots.map(c => c.scene)).size, CHARIOT_MAX); S.day = 6; assert.equal(chariotNewDay(g), false, 'pas un de plus');
  g.rnd = () => .9; S.day = 3 + CHARIOT_DAYS; chariotNewDay(g); assert.equal(S.chariots.length, 2, 'le plus vieux est parti');
});
test('17/12 : fréquence sur un an — un chariot tous les 2 à 4 jours, plus souvent dans les zones isolées', () => {
  let s = 7; const { g, S } = makeGame({ rnd: () => (s = (s * 16807) % 2147483647) / 2147483647 }); const n = {}; let tot = 0;
  for (let d = 0; d < 480; d++) { S.day = 1 + d % 30; S.season = (d / 30 | 0) % 4; S.year = 1 + (d / 120 | 0); if (chariotNewDay(g)) { tot++; n[S.chariotVu] = (n[S.chariotVu] || 0) + 1; } assert.ok(S.chariots.length <= CHARIOT_MAX); if (d % 3 === 0) S.chariots.pop(); }
  assert.ok(tot > 480 / 4 && tot < 480 / 2, String(tot)); assert.ok(n.montagne + n.port > 2 * (n.route_ville + n.rondpoint), JSON.stringify(n));
});
test('17/12 : démonter au marteau (roues, bâche, caisse) puis agrandir le sac', () => {
  const { g, S } = makeGame({ state: { scene: 'route', tools: {}, energy: 100, invSlots: 12, inv: {} } }); placeChariot(g, 'route');
  const C = S.chariots[0], { x, y } = C; S.x = x + 1.5; S.y = y + 1.8;
  act(g, x + 1, y); assert.equal(C.hp, 4, 'sans marteau : rien'); S.tools = { ...T };
  assert.equal(autoTool(g, x + 1, y), 'hammer'); assert.equal(sacConnu(S), false);
  const vus = new Set(); for (let i = 0; i < 12; i++) { vus.add(C.step); assert.equal(act(g, x + 1, y), 'hit'); }
  assert.deepEqual([...vus], [0, 1, 2]); assert.equal(S.chariots.length, 0); assert.equal(chariotAt(S, x, y), null);
  ramasse(g); for (const p of PARTS) assert.equal(S.inv[p], 1, p); assert.equal(S.inv.wood, 5); assert.ok(sacConnu(S));
  assert.ok(growSac(g)); assert.equal(S.invSlots, 14); for (const p of PARTS) assert.ok(!S.inv[p]);
  assert.ok(sacCost(S).every(p => p.need === 2), 'un peu plus à chaque palier'); assert.equal(growSac(g), false);
  for (let i = 0; i < 5; i++) { for (const p of PARTS) S.inv[p] = 9; growSac(g); } assert.equal(S.invSlots, 16); assert.equal(canGrowSac(S), false);
});
test('17/12 : plus de sac en toile — cousu : places gardées ; patron pas cousu : les pièces à la place', () => {
  const a = migrate({ ...defaultState(), recipes: ['sac_toile', 'lit'], bagToile: true, invSlots: 14 }); assert.deepEqual(a.recipes, ['lit']); assert.equal(a.invSlots, 14); assert.ok(!a.inv.chariot_fer);
  const b = migrate({ ...defaultState(), recipes: ['sac_toile'], invSlots: 12 }); for (const p of PARTS) assert.equal(b.inv[p], 1);
});
