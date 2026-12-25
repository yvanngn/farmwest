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
  const { g, S, clock } = makeGame({ state: { scene: 'place', day: 3, x: SUZIE_STAND.x - 1, y: SUZIE_STAND.y, inv: {} } });
  const said = []; g.bus.on('say', d => said.push(d));
  assert.equal(questVisible(S, 'etal'), false);
  // 22/11 : la scène se bloque, Suzie vend un pot à Hailey en commentant, puis nous voit et explique (on lit chaque bulle)
  assert.equal(etalTick(g), 'scene'); assert.ok(g.cutscene, 'le héros est bloqué');
  const opened = []; g.bus.on('open', w => opened.push(w)); const steps = new Set();
  for (let i = 0; i < 2000 && g.etalScene; i++) { steps.add(etalSceneTick(g, .05)); const d = said.find(x => !x.done); if (d) { d.done = true; d.onEnd && d.onEnd(); } }
  assert.deepEqual([...steps].filter(Boolean), ['appel', 'pose', 'voit', 'etal', 'fondu'], '07/12 (soir) : ❓, accueil, pots, bois et explication, étal, fondu');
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

// 07/12 (soir, l'utilisateur) : ❓ au-dessus de Hailey, accueil, bois, explication ; l'étal reste ouvert tant qu'on ne le ferme
// pas ; puis fondu au noir et elle n'est plus là. Sac plein : pas de bois, elle dit de prendre un objet du sac.
test('étal : ❓ et accueil de Hailey, étal ouvert jusqu’à sa fermeture, puis fondu ; sac plein : un objet du sac', async () => {
  const { startEtalScene, etalSceneTick: tick, suzieAtStand } = await import('../src/systems/etal.js');
  const { HAILEY } = await import('../src/data/npcs.js');
  const scene = full => {
    const { g, S } = makeGame({ state: { scene: 'place', x: 10, y: 5, inv: full ? { stone: 999 } : {}, quests: {}, minute: 600 } });
    const said = [], fades = [], opened = []; g.bus.on('say', d => said.push(d)); g.bus.on('fade', () => fades.push(1)); g.bus.on('open', w => opened.push(w));
    const E = startEtalScene(g); assert.equal(E.ask, true, '❓ au-dessus d’elle'); assert.equal(E.buyer, null);
    tick(g, .05); assert.equal(said.length, 0, 'le ❓ d’abord, sans parler');
    let ouvert = 0;
    for (let i = 0; i < 3000 && g.etalScene; i++) {
      g.standOpen = opened.length > 0 && ouvert < 40; if (g.standOpen) ouvert++;
      tick(g, .05); const d = said.find(x => !x.done); if (d) { d.done = true; d.onEnd && d.onEnd(); }
    }
    return { g, S, said, fades, ouvert };
  };
  const a = scene(false);
  assert.deepEqual(a.said[0].lines, HAILEY.etalBienvenue.map(l => l.replaceAll('{nom}', a.g.S.name || 'l’ami')), 'elle nous accueille, avec le nom du joueur (07/12)'); assert.ok(!a.said[0].lines.join('').includes('{nom}'));
  assert.equal(a.ouvert, 40, 'la scène attend que l’étal soit refermé');
  assert.equal(a.g.etalScene, null); assert.equal(a.fades.length, 1, 'fondu au noir'); assert.equal(a.S.inv.wood, 1);
  assert.equal(suzieAtStand(a.S), false, 'elle n’est plus là après le fondu');
  assert.ok(!a.said.some(d => d.name === 'Suzie'), 'Suzie ne parle plus dans la scène');
  const { room } = await import('../src/systems/inventory.js');
  const b = scene(true);
  assert.equal(room(b.S, 'wood'), 0, 'sac plein (999 pierres)');
  assert.ok(!(b.S.inv.wood > 0), 'sac plein : pas de bois');
  assert.ok(b.said.some(d => d.lines.join(' ') === [...HAILEY.etalSacPlein, ...HAILEY.etal].join(' ')), 'elle dit de prendre un objet du sac');
});

test('24/11 : la scène de l’étal part dès qu’on arrive sur la place, Suzie de dos face à l’étal', async () => {
  const { SUZIE_IDLE_DIR } = await import('../src/systems/etal.js');
  const { g } = makeGame({ state: { scene: 'place', day: 3, x: 12.5, y: 1, inv: {} } });   // on vient de descendre de la ferme, loin de l'étal
  assert.equal(etalTick(g), 'scene');
  assert.equal(g.etalScene.suzieDir, 2, '07/12 (soir) : tournée vers nous (à sa gauche) pour nous appeler'); assert.equal(g.etalScene.ask, true, '❓ au-dessus d’elle'); assert.equal(SUZIE_IDLE_DIR, 1);
});

test('26/11 : après la présentation de l’étal (à 6 h 30), Suzie et Hailey restent ; plus de message de Suzie après la 1re vente', async () => {
  const E = await import('../src/systems/etal.js');
  const { g, S } = makeGame({ state: { scene: 'place', minute: 390, quests: {} } }), said = []; g.bus.on('say', m => said.push(m));
  E.startEtalScene(g); E.endEtalScene(g, false);
  assert.equal(E.suzieAtStand(S), false, '05/12 : une fois l’étal présenté, Hailey n’y reste plus (même le jour même)');
  S.stand = { ...(S.stand || {}), log: [{ id: 'wood' }] }; const n = said.length;
  assert.equal(E.etalTick(g), 'fin'); assert.equal(said.length, n, 'pas de bulle');
});
