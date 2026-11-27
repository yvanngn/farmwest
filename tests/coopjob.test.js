import test from 'node:test'; import assert from 'node:assert';
import { coopTalk, coopDeposit, coopSite, harryOnSite } from '../src/systems/coopjob.js';
import { SCENES } from '../src/world/scenes.js';
import { NPCS } from '../src/data/npcs.js';
const mk = inv => ({ S: { scene: 'farm', inv, repaired: { house: true }, built: {}, pxp: 0 }, bus: { emit: (e, d) => { if (d && d.onEnd) d.onEnd(); } } });
test('25/11 : le poulailler avec Harry — 300 bois et 200 pierres, en plusieurs fois', () => {
  const g = mk({ wood: 100, stone: 250 }), c = coopSite();
  g.S.repair = { house: { wood: 1e4, stone: 1e4, money: 1e6, nail: 1e4, plank: 1e4 } };
  assert.ok(coopTalk(g, { name: 'Harry' }));
  assert.ok(harryOnSite(g.S));
  assert.equal(coopDeposit(g, c.x0, c.y0), 'coopPut'); assert.equal(g.S.coopJob.wood, 100); assert.equal(g.S.inv.stone, 50);
  g.S.inv.wood = 250; assert.equal(coopDeposit(g, c.x0, c.y0), 'coopDone'); assert.ok(g.S.built.coop); assert.ok(!harryOnSite(g.S));
});
test('25/11 : Sara tient l’animalerie et a sa maison dans la zone résidentielle', () => {
  assert.ok(NPCS.sara); assert.equal(NPCS.sara.home, 'sara');   // 27/11 (lot 4) : à l'animalerie aux heures d'ouverture (counters.js)
  assert.ok(SCENES.quartier.doors.some(d => d.to === 'sara')); assert.ok(SCENES.sara.doors.some(d => d.to === 'quartier'));
});
