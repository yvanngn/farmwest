import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { mailNewDay, openMailbox, hasUnread, SEED_GIFT } from '../src/systems/mail.js';
import { till, plant, harvest, isRipe, cropsNewDay, canTill } from '../src/systems/farming.js';
import { ITEMS } from '../src/data/items.js';
import { QUESTS } from '../src/systems/quests.js';

test('25/11 : courrier des graines au niveau 3 (quête « Le premier champ »), puis graines ; la quête dit où trouver les outils', () => {
  const { g, S } = makeGame({ state: { tools: { pick: 1 }, inv: {}, mail: { cadeau2: true, cadeau2Read: true, cadeau3: true, cadeau3Read: true, cadeau4: true, cadeau4Read: true,  tisane: true, tisaneRead: true } } });
  assert.equal(mailNewDay(g, 2), 0, 'pas avant le niveau 3');
  assert.equal(mailNewDay(g, 3), 1); assert.ok(hasUnread(S));
  assert.equal(QUESTS.champ.unlock(S), false);
  assert.equal(openMailbox(g), 'seeds');
  assert.equal(S.inv.wheat_seed, SEED_GIFT); assert.ok(!hasUnread(S)); assert.ok(QUESTS.champ.unlock(S));
  assert.equal(mailNewDay(g, 3), 0, 'une seule fois');
  assert.equal(QUESTS.champ.steps[1].id, 'outils'); assert.equal(QUESTS.champ.steps[1].done(S), false, 'sans pelle ni faucille : la quête explique où les trouver');
  S.tools.shovel = 1; S.tools.sickle = 1; assert.equal(QUESTS.champ.steps[1].done(S), true);
});

test('bêcher sur l’herbe de la ferme, semer en glissant, mûr le lendemain, tout récolter à la faucille', () => {
  const { g, S, clock } = makeGame({ state: { tilled: {}, plots: {}, objs: {}, inv: { wheat_seed: 5 } } });
  assert.ok(canTill(S, 20, 20)); assert.ok(!canTill(S, 5, 0));
  for (const x of [20, 21, 22]) assert.ok(till(g, x, 20));
  for (const x of [20, 21, 22]) assert.ok(plant(g, x, 20, 'wheat_seed'));
  assert.ok(!isRipe(S.plots['20,20'], clock.t));
  cropsNewDay(S);
  assert.ok(isRipe(S.plots['21,20'], clock.t));
  S.sel = 'sickle';
  assert.ok(harvest(g, 20, 20));
  assert.equal(Object.keys(S.plots).length, 0);
  assert.equal(S.inv.wheat, 6); assert.equal(S.inv.straw, 9);
  assert.equal(ITEMS.straw.p, 1);
  assert.ok(QUESTS.champ.steps.every(s => s.done(S) || s.id === 'courrier'));
});
