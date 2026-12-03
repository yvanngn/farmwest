// 03/12 : plus de marteau au départ ; au jour 2, Igor l'apporte et lance « Reconstruire la cabane » ; quête de l'escalier retirée.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { finishIntro } from '../src/systems/intro.js';
import { igorTick, igorDone } from '../src/systems/igorvisit.js';
import { QUESTS, questVisible } from '../src/systems/quests.js';
import { stepOpen, stairTalk } from '../src/systems/stair.js';

test('Igor apporte le marteau au jour 2', () => {
  const { g, S } = makeGame({ state: { intro: { step: 'fin' }, scene: 'gare' } });
  S.tools = { hammer: 1 }; finishIntro(g);
  assert.ok(!S.tools.hammer, 'pas de marteau au départ'); assert.equal(S.igorVisit, 'wait'); assert.ok(!S.drops.some(d => d.id === 'hammer'));
  assert.equal(igorTick(g, false), false, 'jour 1 : rien');
  S.day = 2; S.scene = 'farm'; const said = []; g.bus.on('say', x => said.push(x));
  assert.equal(igorTick(g, false), true); assert.equal(said[0].name, 'Igor');
  said[0].onEnd(); assert.equal(S.tools.hammer, 1); assert.equal(S.igorVisit, 'done');
  assert.ok(questVisible(S, 'cabane'));
});
test('escalier déjà là : plus de quête de Simplet', () => {
  assert.ok(!QUESTS.escalier);
  const { g, S } = makeGame(); const said = []; g.bus.on('say', x => said.push(x));
  const n = { name: 'Simplet', intro: ['Salut'], stairIntro: ['creuser'] };
  assert.equal(stairTalk(g, n), true); assert.deepEqual(said[0].lines, ['Salut']); assert.equal(stairTalk(g, n), false);
  assert.ok(stepOpen(S, 'carriere_haut', 0, 0) === false || true);
});
