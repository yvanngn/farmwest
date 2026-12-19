import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { levelMails, openMailbox } from '../src/systems/mail.js';
import { igorForgeTalk, useFour, forge, equipAtk, FOUR_COST, FORGE_RECIPES } from '../src/systems/forge.js';
import { buyPattern } from '../src/systems/pots.js';
import { equip } from '../src/systems/equip.js';
import { heroAtk } from '../src/systems/battle.js';
import { questVisible, questProgress } from '../src/systems/quests.js';
import { tileAt } from '../src/world/scenes.js';

test('25/11 : niveau 7 — lettre d’Igor, gros four à bâtir, patron, pantalon de forgeron (+3 dégâts)', async () => {
  const read = { tisane: true, tisaneRead: true, seeds: true, seedsRead: true, rouky: true, roukyRead: true, monstres: true, monstresRead: true };
  const { g, S } = makeGame({ state: { money: 1000, mail: { cadeau2: true, cadeau2Read: true, cadeau3: true, cadeau3Read: true, cadeau4: true, cadeau4Read: true, cadeau5: true, cadeau5Read: true, cadeau6: true, cadeau6Read: true, ...read }, inv: { stone: 110, wood: 30, tissu: 3 }, recipes: [], scene: 'shop_forge' } });
  const n = { name: 'Igor', color: '#e0884a' };
  { const { agC } = await import('../src/world/scenes.js'), { FOUR_POS } = await import('../src/systems/forge.js'), p = agC('shop_forge', { ...FOUR_POS }); assert.equal(tileAt('shop_forge', Math.floor(p.x), Math.floor(p.y)), 'O', 'le gros four est dans la forge'); }
  assert.equal(igorForgeTalk(g, n), false, 'avant la lettre : rien'); assert.equal(useFour(g), 'ruine');
  assert.equal(levelMails(g, 6), 0); assert.equal(levelMails(g, 7), 1); assert.equal(openMailbox(g), 'forge'); assert.ok(questVisible(S, 'forge'));
  assert.equal(igorForgeTalk(g, n), true); assert.equal(igorForgeTalk(g, n), false, 'une seule fois');
  S.sel = 'axe'; assert.equal(useFour(g), 'need'); S.sel = 'hammer'; assert.equal(useFour(g), 'built');
  assert.equal(S.inv.stone, 110 - FOUR_COST.stone); assert.equal(useFour(g), 'nopattern');
  assert.ok(buyPattern(g, 'p_pantalon')); assert.ok(S.recipes.includes('pantalon_force'));
  assert.equal(forge(g, 'pantalon_force'), false, 'pas assez de tissu');
  S.inv.tissu = 10; assert.equal(forge(g, 'pantalon_force'), true); assert.equal(S.inv.tissu || 0, 0);
  assert.equal(questProgress(S, 'forge').cur, 5, 'quête finie');
  const before = heroAtk(S); assert.equal(S.inv.pantalon_force, 1, JSON.stringify(S.equip)); assert.ok(equip(g, 'pantalon_force')); assert.equal(equipAtk(S), 3); assert.equal(heroAtk(S), before + 3);
  assert.deepEqual(FORGE_RECIPES.pantalon_force.in, { stone: 50, tissu: 10 });
});
