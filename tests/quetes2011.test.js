// 20/11 : quêtes « Le premier étal » (Suzie) et « La cuisine du chef » (Remy), prix libre à l'étal.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { etalTick, etalSceneTick, SUZIE_STAND } from '../src/systems/etal.js';
import { listItem, standTick, saleDelay, priceRange } from '../src/systems/stand.js';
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
  assert.deepEqual([...steps].filter(Boolean), ['pose', 'voit', 'depart'], '05/12 : Hailey seule : elle pose, nous voit, s’en va au sud');
  assert.ok(said.some(d => d.name === 'Hailey'), 'Hailey explique');
  assert.equal(S.inv.wood, 1); assert.ok(!g.cutscene); assert.deepEqual(opened, ['stand'], 'l’étal s’ouvre');
  const all = said.flatMap(d => d.lines).join(' ');
  assert.match(all, /moins c'est cher/i); assert.match(all, /tout finit par se vendre/i); assert.match(all, /la nuit, Franck, le coursier/);
  assert.equal(questVisible(S, 'etal'), true); assert.equal(questProgress(S, 'etal').cur, 1);
  assert.equal(listItem(g, 'wood', 1, 0.5), true); assert.equal(questProgress(S, 'etal').cur, 2);
  S.minute += 2; standTick(g); assert.equal(questProgress(S, 'etal').cur, 3, 'vendu (× 0,5 : environ 1 min de jeu)');
  assert.equal(etalTick(g), 'fin');
});

test('25/11 : prix libre de × 0,25 à × 3,5 ; moins cher → plus vite ; × 3,5 → la nuit suivante', () => {
  assert.deepEqual(priceRange('wheat'), [Math.max(1, Math.round(6 * .25)), 21]);
  assert.ok(saleDelay(0.5) < saleDelay(0.9), 'moins cher → plus vite'); assert.equal(saleDelay(3.5), Infinity);
});

test('20/11 : Remy offre le plan du chaudron une fois le four réparé', () => {
  const { g, S } = makeGame({ state: { resto: { asked: true, oven: true, knife: true }, recipes: [] } });
  assert.equal(questVisible(S, 'cuisine'), false, '25/11 : retirée de la liste'); assert.equal(questProgress(S, 'cuisine').cur, 0);
  assert.equal(cuistotTalk(g, CUISTOT), true); assert.ok(S.recipes.includes('chaudron'));
  assert.equal(questProgress(S, 'cuisine').cur, 1);
  assert.equal(cuistotTalk(g, CUISTOT), false, 'une seule fois');
});

// 05/12 (l'utilisateur) : Hailey seule à l'étal ; à la fin, elle rentre chez elle par le sud ; ensuite elle n'y revient plus.
test('étal : Hailey seule ; un temps d’arrêt, puis elle part à pied vers le sud, puis elle n’est plus à l’étal', async () => {
  const { startEtalScene, etalSceneTick: tick, suzieAtStand } = await import('../src/systems/etal.js');
  const bus = { h: {}, on(e, f) { (this.h[e] ||= []).push(f); }, emit(e, x) { (this.h[e] || []).forEach(f => f(x)); } };
  const said = [], fades = []; bus.on('say', d => said.push(d)); bus.on('fade', () => fades.push(1));
  const g = { S: { scene: 'place', x: 10, y: 5, inv: {}, quests: {}, minute: 600 }, bus, player: {} };
  const E = startEtalScene(g); assert.equal(E.buyer, null, 'plus de cliente');
  for (let i = 0; i < 40; i++) tick(g, .05); assert.equal(said.length, 0, '07/12 : 2 s sans parler, on la voit installer ses pots');
  let marche = false;
  for (let i = 0; i < 3000 && g.etalScene; i++) { tick(g, .05); if (g.etalScene && g.etalScene.step === 'depart' && g.etalScene.walking) marche = true; const d = said.find(x => !x.done); if (d) { d.done = true; d.onEnd && d.onEnd(); } }
  assert.equal(g.etalScene, null); assert.equal(fades.length, 0, '07/12 : plus de fondu au noir'); assert.ok(marche, 'on la voit partir à pied');
  assert.equal(suzieAtStand(g.S), false, 'plus jamais à l’étal après la présentation');
  assert.ok(!said.some(d => d.name === 'Suzie'), 'Suzie ne parle plus dans la scène');
});

test('24/11 : la scène de l’étal part dès qu’on arrive sur la place, Suzie de dos face à l’étal', async () => {
  const { SUZIE_IDLE_DIR } = await import('../src/systems/etal.js');
  const { g } = makeGame({ state: { scene: 'place', x: 12.5, y: 1, inv: {} } });   // on vient de descendre de la ferme, loin de l'étal
  assert.equal(etalTick(g), 'scene');
  assert.equal(g.etalScene.suzieDir, 1, 'de dos au début'); assert.equal(SUZIE_IDLE_DIR, 1);
});

test('26/11 : après la présentation de l’étal (à 6 h 30), Suzie et Hailey restent ; plus de message de Suzie après la 1re vente', async () => {
  const E = await import('../src/systems/etal.js');
  const { g, S } = makeGame({ state: { scene: 'place', minute: 390, quests: {} } }), said = []; g.bus.on('say', m => said.push(m));
  E.startEtalScene(g); E.endEtalScene(g, false);
  assert.equal(E.suzieAtStand(S), false, '05/12 : une fois l’étal présenté, Hailey n’y reste plus (même le jour même)');
  S.stand = { ...(S.stand || {}), log: [{ id: 'wood' }] }; const n = said.length;
  assert.equal(E.etalTick(g), 'fin'); assert.equal(said.length, n, 'pas de bulle');
});
