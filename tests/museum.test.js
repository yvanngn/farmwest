import test from 'node:test'; import assert from 'node:assert';
import { rollRelic, giveRelics, museumAct, museum } from '../src/systems/museum.js';
import { RELICS } from '../src/data/relics.js';
import { SCENES } from '../src/world/scenes.js';
const mk = (xp, rolls) => { let i = 0; return { S: { inv: {}, xp, pxp: xp, scene: 'musee_int', minute: 600, day: 1 }, npcs: { ivan: { name: 'Ivan', scene: 'musee_int' } }, rnd: () => rolls[i++ % rolls.length], bus: { emit() {} } }; };   // 27/11 : Ivan au comptoir, 10 h
test('musée : existe dès le début, relié au ranch, à la fête et à la montagne', () => {
  const to = SCENES.musee.doors.map(d => d.to);
  for (const z of ['ranch', 'parc', 'montagne', 'musee_int']) assert.ok(to.includes(z), z);
  assert.ok(SCENES.ranch.doors.some(d => d.to === 'musee')); assert.ok(!SCENES.ranch.doors.some(d => d.to === 'parc'));
});
test('musée : objets volés uniques, 1 %, pas avant le niveau 8, rapportés au comptoir', () => {
  const lo = mk(0, [0]); assert.equal(rollRelic(lo), null);
  const g = mk(1e6, [0.5]); assert.equal(rollRelic(g), null);   // 50 % ≥ 1 %
  const h = mk(1e6, [0.001]); const n = Object.keys(RELICS).filter(id => RELICS[id].col !== 'trex' && RELICS[id].col !== 'golden').length, seen = new Set();   // 22/12 : T-rex (fouilles) et Golden Richard (bouteilles) hors des petits tas
  for (let k = 0; k < n + 3; k++) { const id = rollRelic(h); if (id) { assert.ok(!seen.has(id)); seen.add(id); assert.equal(museumAct(h, 18, 8), 'give'); } }
  assert.equal(seen.size, n); assert.equal(museum(h.S).given.length, n);
  assert.equal(museumAct(h, 2, 2), 'case');
});
import { sellable, sellPlace, sellItems } from '../src/systems/economy.js';
test('25/11 : les objets du musée ne se vendent pas (marchands, étal, vente directe)', () => {
  for (const id of Object.keys(RELICS)) { assert.equal(sellable(id), false, id); assert.equal(sellPlace('shop:market').accepts(id), false); }
  assert.ok(sellable('wood'));
  const g = { S: { inv: { rx_crane: 1 }, money: 0 }, bus: { emit() {} } };
  sellItems(g, { rx_crane: 1 }); assert.equal(g.S.inv.rx_crane, 1); assert.equal(g.S.money, 0);
});
import { stackSize } from '../src/systems/inventory.js';
import { COLLECTIONS } from '../src/data/relics.js';
test('25/11 : une collection complète du musée → piles +5 (comme le centre)', () => {
  const S = { inv: {}, museum: { found: [], given: COLLECTIONS[0].items.slice(1).map(([id]) => id) } };
  const base = stackSize(S); S.museum.given.push(COLLECTIONS[0].items[0][0]);
  assert.equal(stackSize(S), base + 5);
});

test('06/12 (niveau 8) : vitrine complète → son décor, 100 $ ou une pochette au hasard, une seule fois ; décor posé puis repris sur la ferme', async () => {
  const { recompensesVitrines, poseDeco, reprendDeco } = await import('../src/systems/museum.js');
  const { SUCCES } = await import('../src/systems/succes.js');
  const C = COLLECTIONS[0], g = mk(1e6, [0.2]); g.S.money = 0; museum(g.S).given = C.items.map(([id]) => id);
  assert.deepEqual(recompensesVitrines(g), [{ id: C.id, argent: true }]);
  assert.equal(g.S.money, 100); assert.equal(g.S.inv['deco_' + C.id], 1);
  assert.deepEqual(recompensesVitrines(g), [], 'une seule fois');
  const g2 = mk(1e6, [0.9]); museum(g2.S).given = C.items.map(([id]) => id); recompensesVitrines(g2); assert.equal(g2.S.inv.pochette_surprise, 1);
  assert.ok(SUCCES.find(s => s.id === 'vitrine_' + C.id).v(g.S)[0] === C.items.length, 'succès de la vitrine');
  g.S.scene = 'farm'; g.S.objs = {}; g.S.sel = 'deco_' + C.id;
  assert.ok(poseDeco(g, 30, 30)); assert.equal(g.S.objs['30,30'].t, 'deco'); assert.equal(g.S.sel, 'hand');
  assert.ok(reprendDeco(g, 30, 30)); assert.equal(g.S.inv['deco_' + C.id], 1); assert.ok(!g.S.objs['30,30']);
});
