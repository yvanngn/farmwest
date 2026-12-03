// 03/12 (patch 0.6.0, lot 6) : onglet Outils du sac et tuto de chaque nouvel outil.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextToolTuto, toolTutoLines, toolsOwned } from '../src/systems/tooltuto.js';
import { migrate, defaultState } from '../src/core/state.js';

test('un tuto par nouvel outil, une seule fois ; vieille partie : rien de réexpliqué', () => {
  const S = defaultState(); S.tools = { hammer: 1 }; S.toolTuto = {};
  assert.equal(nextToolTuto(S), 'hammer'); assert.equal(nextToolTuto(S), null);
  S.tools.axe = 1; assert.equal(nextToolTuto(S), 'axe');
  assert.match(toolTutoLines(S, 'axe').join(' '), /arbre/);
  const old = migrate({ tools: { axe: 1, pick: 1 } }); assert.equal(nextToolTuto(old), null); assert.deepEqual(Object.keys(old.toolTuto).sort(), toolsOwned(old).sort());
  old.tools.shovel = 1; assert.equal(nextToolTuto(old), 'shovel');
});

test('03/12 : marteau posé devant le héros à l’arrivée (ramassé = outil), « Premiers pas » lancée par la lettre du Maire', async () => {
  const { makeGame } = await import('./helpers.js');
  const { finishIntro } = await import('../src/systems/intro.js');
  const { pickDrops } = await import('../src/systems/inventory.js');
  const { QUESTS } = await import('../src/systems/quests.js');
  const { g, S } = makeGame({ state: { intro: { step: 'fin' }, scene: 'gare' } });
  S.tools = { hammer: 1 }; S.hammerPlaced = false; S.drops = [];
  finishIntro(g);
  assert.ok(!S.tools.hammer, 'plus dans le sac'); const d = S.drops.find(x => x.id === 'hammer'); assert.ok(d);
  pickDrops(g, d.x, d.y); assert.equal(S.tools.hammer, 1); assert.ok(!S.drops.some(x => x.id === 'hammer'));
  const T = defaultState(); T.week1 = { read: 0, got: 1 }; assert.equal(QUESTS.debut.unlock(T), false);
  T.week1.read = 1; assert.equal(QUESTS.debut.unlock(T), true);
});
