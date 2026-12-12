import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { act } from '../src/systems/actions.js';
import { talk, POINTS_PER_HEART, registerNPC } from '../src/systems/social.js';
import { CHEF } from '../src/data/npcs.js';
import { MANU_CACHE_HEARTS, CACHE_SCENE, GOLD_LOOT } from '../src/systems/cachette.js';
import { pickUpChest, takeOut, placeChest } from '../src/systems/chests.js';
import { ITEMS } from '../src/data/items.js';

// 25/11 (demande de l'utilisateur) : la cachette de Manu, derrière sa bibliothèque, au maximum d'amitié.
const inHouse = pts => { const r = makeGame({ state: { scene: 'ranch_maison', x: 25.5, y: 5, dir: 1 } }); registerNPC(r.g, { ...CHEF, scene: 'ranch' }); r.S.social.chef.points = pts; return r; };
test('25/11 : impossible d’entrer dans la cachette de Manu avant le maximum d’amitié (10 cœurs)', () => {
  const { g, S } = inHouse((MANU_CACHE_HEARTS - 1) * POINTS_PER_HEART + 249);
  assert.equal(act(g, 25, 2), 'shelf'); assert.equal(S.scene, 'ranch_maison', 'à 9 cœurs : la bibliothèque reste fermée');
  assert.equal(talk(g, 'chef') === true && S.cachette.told, false, 'il ne parle pas du livre');
  S.social.chef.points = MANU_CACHE_HEARTS * POINTS_PER_HEART;
  assert.equal(act(g, 25, 2), 'shelf'); assert.equal(S.scene, 'ranch_maison', 'au max, mais Manu ne l’a pas encore dit : toujours fermé');
});
test('25/11 : au max, Manu parle du livre ; la bibliothèque ouvre la cachette et son coffre en or', () => {
  const { g, S } = inHouse(MANU_CACHE_HEARTS * POINTS_PER_HEART), said = []; g.bus.on('say', m => said.push(m));
  assert.equal(talk(g, 'chef'), true); assert.ok(S.cachette.told && said.at(-1).lines.join(' ').includes('livre'));
  assert.equal(act(g, 25, 2), 'cache'); assert.equal(S.scene, CACHE_SCENE);
  const c = S.cachette.chest; assert.ok(c.gold); assert.deepEqual(c.items, GOLD_LOOT, 'des ingrédients rares');
  assert.ok(Object.keys(GOLD_LOOT).every(id => ITEMS[id]), 'des objets qui existent');
  S.x = 5.5; S.y = 5.6; S.dir = 1; assert.equal(act(g, 5, 4), 'chest');   // 12/12 : pièce doublée
  assert.equal(pickUpChest(g, c), false, 'on le vide d’abord');
  S.inv = {}; for (const id in GOLD_LOOT) takeOut(g, c, id, 99);
  assert.equal(S.inv.emerald, GOLD_LOOT.emerald); assert.ok(pickUpChest(g, c)); assert.equal(S.inv.chest_gold, 1); assert.ok(S.cachette.taken);
  assert.ok(ITEMS.chest_gold.p >= 1000, 'il se vend cher');
  // on peut aussi le garder : il se pose chez soi
  S.scene = 'farm'; S.x = 10.5; S.y = 30.5; assert.ok(placeChest(g, 11, 30, 'chest_gold')); assert.ok(S.chests.at(-1).gold && S.chests.at(-1).color === 'or');
});
test('25/11 : Manu a de nouvelles discussions au maximum d’amitié', async () => {
  assert.ok(CHEF.topics.filter(t => t.h === MANU_CACHE_HEARTS).length >= 2);
});
