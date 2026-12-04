import test from 'node:test'; import assert from 'node:assert';
import { coopTalk, coopDeposit, coopSite, harryOnSite } from '../src/systems/coopjob.js';
import { SCENES } from '../src/world/scenes.js';
import { NPCS } from '../src/data/npcs.js';
const mk = inv => ({ S: { scene: 'farm', inv, repaired: { house: true }, built: {}, pxp: 0 }, bus: { emit: (e, d) => { if (d && d.onEnd) d.onEnd(); } } });
test('04/12 : le poulailler — Harry le propose dès le niveau 3, il s’achète 1 500 $ à son atelier (plus de chantier)', async () => {
  const { LEVELS } = await import('../src/systems/level.js'), { build, canBuild } = await import('../src/systems/economy.js');
  const g = mk({ wood: 300, stone: 200 }); g.S.pxp = 0;
  assert.ok(!coopTalk(g, { name: 'Harry' }), 'pas avant le niveau 3');
  g.S.pxp = LEVELS[3]; assert.ok(coopTalk(g, { name: 'Harry' })); assert.ok(!harryOnSite(g.S), 'plus de chantier');
  const c = coopSite(); assert.equal(coopDeposit(g, c.x0, c.y0), null, 'plus de dépôt de matériaux');
  g.S.money = 1000; assert.equal(canBuild(g.S, 'coop').why, 'money');
  g.S.money = 1600; assert.ok(build(g, 'coop')); assert.equal(g.S.money, 100); assert.equal(g.S.inv.wood, 300, 'ni bois ni pierre');
  assert.ok(g.S.coopJob.done);
});
test('25/11 : Sara tient l’animalerie et a sa maison dans la zone résidentielle', () => {
  assert.ok(NPCS.sara); assert.equal(NPCS.sara.home, 'sara');   // 27/11 (lot 4) : à l'animalerie aux heures d'ouverture (counters.js)
  assert.ok(SCENES.quartier.doors.some(d => d.to === 'sara')); assert.ok(SCENES.sara.doors.some(d => d.to === 'quartier'));
});
