// 22/12 : la quête du train : Igor la lance après le sabotage, dépôts petit à petit, train réparé ; grizzly ; pièces des dédales
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { trainTalk, trainQ, trainRepare, resteTrain, pieceDedale, grizzlyLa, grizzlyTick } from '../src/systems/train.js';
import { TRAIN_BESOIN, GRIZZLY } from '../src/data/train.js';
import { trainSabote } from '../src/systems/redrhum.js';
const say = () => {};
test('pas de quête sans sabotage ; Igor la lance, puis on dépose jusqu’à la réparation', () => {
  const { g, S } = makeGame({ state: {} });
  assert.equal(trainTalk(g, say, false), false);
  assert.ok(trainTalk(g, say, true)); assert.ok(trainQ(S).lance);
  S.money = 5000; S.inv.wood = 300; trainTalk(g, say, true); assert.equal(trainQ(S).depose.money, 5000); assert.equal(S.money, 0); assert.equal(resteTrain(S).wood, 700);
  S.money = 1e6; for (const [k, n] of Object.entries(TRAIN_BESOIN)) if (k !== 'money') S.inv[k] = n;
  trainTalk(g, say, true); assert.ok(trainRepare(S)); assert.equal(trainTalk(g, say, true), false);
});
test('le train réparé n’est plus saboté', () => {
  const { S } = makeGame({ state: { pxp: 1e5 } }); S.quests = { redrhum: { envoye: 1, sabotage: 1, vu: 1 } }; S.day = 30;
  assert.ok(trainSabote(S)); S.quests.train = { lance: true, depose: {}, fini: true }; assert.ok(!trainSabote(S));
});
test('pièces des dédales seulement avec la quête, une seule de chaque', () => {
  const { g, S } = makeGame({ state: { scene: 'carriere' } }); g.rnd = () => 0;
  assert.equal(pieceDedale(g), null); trainQ(S).lance = true;
  assert.equal(pieceDedale(g), 'roue_motrice'); assert.equal(pieceDedale(g), null);
});
test('le grizzly attaque près de l’épave, une fois par jour, tant que ses pièces manquent', () => {
  const { g, S } = makeGame({ state: {} }); trainQ(S).lance = true; S.scene = GRIZZLY.scene; S.x = GRIZZLY.x + .5; S.y = GRIZZLY.y + .5;
  assert.ok(grizzlyLa(S)); assert.equal(grizzlyTick(g), 'combat'); assert.ok(g.battle); assert.ok(!grizzlyLa(S));
});
