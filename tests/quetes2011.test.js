// 20/11 : quêtes « Le premier étal » (Suzie) et « La cuisine du chef » (Remy), prix libre à l'étal.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { etalTick, etalSceneTick, SUZIE_STAND } from '../src/systems/etal.js';
import { listItem, standTick, saleDelay, priceRange, nightsFor } from '../src/systems/stand.js';
import { questProgress, questVisible } from '../src/systems/quests.js';
import { cuistotTalk } from '../src/systems/resto.js';
import { CUISTOT } from '../src/data/npcs.js';

test('20/11 : Suzie, à l’étal, apprend à vendre et donne un bois', () => {
  const { g, S, clock } = makeGame({ state: { scene: 'place', x: SUZIE_STAND.x - 1, y: SUZIE_STAND.y, inv: {} } });
  const said = []; g.bus.on('say', d => said.push(d));
  assert.equal(questVisible(S, 'etal'), false);
  // 22/11 : la scène se bloque, Suzie vend un pot à Hailey en commentant, puis nous voit et explique (on lit chaque bulle)
  assert.equal(etalTick(g), 'scene'); assert.ok(g.cutscene, 'le héros est bloqué');
  const opened = []; g.bus.on('open', w => opened.push(w)); const steps = new Set();
  for (let i = 0; i < 2000 && g.etalScene; i++) { steps.add(etalSceneTick(g, .05)); const d = said.find(x => !x.done); if (d) { d.done = true; d.onEnd && d.onEnd(); } }
  assert.deepEqual([...steps].filter(Boolean), ['pose', 'client', 'apres', 'voit', 'depart'], 'pose, vente à Hailey, commentaire, elle nous voit, Hailey s’en va');
  assert.ok(said.some(d => d.name === 'Hailey'), 'Hailey achète un pot');
  assert.equal(S.inv.wood, 1); assert.ok(!g.cutscene); assert.deepEqual(opened, ['stand'], 'l’étal s’ouvre');
  const all = said.flatMap(d => d.lines).join(' ');
  assert.match(all, /moins c'est cher/i); assert.match(all, /décharge/); assert.match(all, /la nuit, un coursier/);
  assert.equal(questVisible(S, 'etal'), true); assert.equal(questProgress(S, 'etal').cur, 1);
  assert.equal(listItem(g, 'wood', 1, 0.5), true); assert.equal(questProgress(S, 'etal').cur, 2);
  clock.t += 10 * 60000; standTick(g); assert.equal(questProgress(S, 'etal').cur, 3, 'vendu');
  assert.equal(etalTick(g), 'fin');
});

test('20/11 : prix libre de la moitié au double, durée avec une part de hasard', () => {
  assert.deepEqual(priceRange('wheat'), [3, 12]);
  assert.ok(saleDelay(0.5, 0) < saleDelay(0.5, 1), 'le hasard joue'); assert.ok(saleDelay(0.5, .5) < saleDelay(0.9, .5), 'moins cher → plus vite');
  assert.equal(saleDelay(1, .5), Infinity); assert.equal(nightsFor(2, .9), 2); assert.equal(nightsFor(1.5, .1), 2, 'parfois une nuit de plus');
});

test('20/11 : Remy offre le plan du chaudron une fois le four réparé', () => {
  const { g, S } = makeGame({ state: { resto: { asked: true, oven: true, knife: true }, recipes: [] } });
  assert.equal(questVisible(S, 'cuisine'), true); assert.equal(questProgress(S, 'cuisine').cur, 0);
  assert.equal(cuistotTalk(g, CUISTOT), true); assert.ok(S.recipes.includes('chaudron'));
  assert.equal(questProgress(S, 'cuisine').cur, 1);
  assert.equal(cuistotTalk(g, CUISTOT), false, 'une seule fois');
});

// 22/11 : Hailey est à côté de Suzie dès le début de la scène, et s'en va seulement à la fin.
test('étal : Hailey là dès le début, partie à la fin', async () => {
  const { makeGame } = await import('./helpers.js').catch(() => ({}));
  const { startEtalScene, etalSceneTick: tick, BUYER_AT } = await import('../src/systems/etal.js');
  const bus = { h: {}, on(e, f) { (this.h[e] ||= []).push(f); }, emit(e, x) { (this.h[e] || []).forEach(f => f(x)); } };
  const said = []; bus.on('say', d => said.push(d));
  const g = { S: { scene: 'place', x: 10, y: 5, inv: {}, quests: {} }, bus, player: {} };
  const E = startEtalScene(g); assert.deepEqual([E.buyer.x, E.buyer.y], [BUYER_AT.x, BUYER_AT.y]);
  let seenLeaving = false;
  for (let i = 0; i < 3000 && g.etalScene; i++) { tick(g, .05); if (g.etalScene && g.etalScene.step === 'depart') { seenLeaving = true; assert.equal(said.filter(d => !d.done).length, 0); } const d = said.find(x => !x.done); if (d) { d.done = true; d.onEnd && d.onEnd(); } if (g.etalScene && g.etalScene.step !== 'depart') assert.ok(g.etalScene.buyer, 'Hailey reste jusqu’à la fin'); }
  assert.ok(seenLeaving); assert.equal(g.etalScene, null);
});

test('24/11 : la scène de l’étal part dès qu’on arrive sur la place, Suzie de dos face à l’étal', async () => {
  const { SUZIE_IDLE_DIR } = await import('../src/systems/etal.js');
  const { g } = makeGame({ state: { scene: 'place', x: 12.5, y: 1, inv: {} } });   // on vient de descendre de la ferme, loin de l'étal
  assert.equal(etalTick(g), 'scene');
  assert.equal(g.etalScene.suzieDir, 1, 'de dos au début'); assert.equal(SUZIE_IDLE_DIR, 1);
});

test('24/11 : un personnage arrêté prend la case debout (jambes réunies) de sa planche', async () => {
  const { STAND_COL } = await import('../src/render/sprites.js');
  assert.equal(STAND_COL, 1);
});
