import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { buildVeto, mystVetoTalk, vetoUnlocked, VETO_COST } from '../src/systems/veto.js';
import { questVisible, questProgress } from '../src/systems/quests.js';
import { TOWN_B, tileAt } from '../src/world/scenes.js';

test('25/11 : le cabinet vétérinaire de Myst — terrain réservé, quête à 10 cœurs (20/12), construction au marteau', () => {
  const { g, S } = makeGame();
  const b = TOWN_B.P; assert.equal(tileAt('town', b.x, b.y), 'P', 'terrain réservé au centre-ville');
  assert.equal(tileAt('town', b.x + 1, b.y + b.h), '.', 'un trottoir devant');
  S.social.myst = { points: 0 }; assert.equal(vetoUnlocked(S), false); assert.equal(questVisible(S, 'veto'), false);
  assert.equal(buildVeto(g), 'reserved', 'avant la quête : simple panneau');
  S.social.myst.points = 5 * 250; assert.equal(vetoUnlocked(S), false, '20/12 : plus à 5 cœurs'); S.social.myst.points = 10 * 250; assert.equal(vetoUnlocked(S), true, '10 cœurs');
  const said = []; const say = l => said.push(l);
  assert.equal(mystVetoTalk(g, {}, say), true, 'Myst en parle'); assert.equal(S.veto.asked, true);
  assert.equal(questVisible(S, 'veto'), true);
  S.sel = 'axe'; assert.equal(buildVeto(g), 'need', 'il faut le marteau');
  S.sel = 'hammer'; S.inv.wood = 10; S.inv.stone = 0; assert.equal(buildVeto(g), 'missing');
  S.inv.wood = VETO_COST.wood; S.inv.stone = VETO_COST.stone; assert.equal(buildVeto(g), 'built');
  assert.equal(S.inv.wood || 0, 0); assert.equal(S.veto.built, true);
  assert.equal(mystVetoTalk(g, {}, say), true); assert.equal(S.veto.told, true);
  assert.equal(questProgress(S, 'veto').cur, 4, 'quête finie');
});
