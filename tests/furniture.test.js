// 27/11 (soir) : les meubles — fabriqués à l'établi (niveau), posés librement dans la maison, repris, tournés
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { FURN, startPlace, placeF, pickF, rotatePlace, furniAt, canPlaceF, ghostAt } from '../src/systems/furniture.js';
import { RECIPES } from '../src/data/recipes.js';
import { ITEMS } from '../src/data/items.js';
import { isSolid } from '../src/world/map.js';
import { act } from '../src/systems/actions.js';

test('meubles : recettes à l’établi par niveau, pose, collision, tapis sous un meuble, reprise, rotation', () => {
  for (const id of Object.keys(FURN)) { assert.ok(ITEMS[id] && ITEMS[id].furni, id); assert.ok(RECIPES.some(r => r.out === id && r.furni && r.lvl >= 1), id); }
  assert.ok(RECIPES.filter(r => r.furni).some(r => r.lvl === 2) && RECIPES.filter(r => r.furni).some(r => r.lvl === 4));
  const { g, S } = makeGame({ state: { scene: 'house', x: 10.5, y: 6.5, dir: 3, inv: { table: 1, tapis: 1, chaise: 1 } } });
  assert.equal(startPlace(g, 'armoire'), false, 'pas dans le sac');
  assert.ok(startPlace(g, 'tapis')); assert.equal(placeF(g, 9, 3), 'placed'); assert.equal(isSolid(S, 9, 3), false, 'on marche sur le tapis');
  assert.ok(startPlace(g, 'table')); assert.equal(placeF(g, 9, 3), 'placed', 'la table va sur le tapis'); assert.equal(isSolid(S, 10, 3), true);
  assert.equal(furniAt(S, 'house', 9, 3).id, 'table', 'le meuble avant le tapis');
  assert.ok(startPlace(g, 'chaise')); assert.equal(placeF(g, 0, 0), 'blocked', 'pas sur un mur');
  rotatePlace(S); assert.equal(S.placingF.r, 1); S.placingF = null;
  assert.equal(act(g, 9, 3), 'pick'); assert.equal(S.inv.table, 1, 'la table revient dans le sac'); assert.equal(isSolid(S, 10, 3), false);
  const G = ghostAt({ ...S, dir: 2 }, 6, 4, 'table', 0); assert.equal(G.x, 3, 'vers la gauche : le meuble s’étend devant');
  assert.equal(canPlaceF(S, 'farm', { x: 9, y: 5, w: 1, h: 1 }, 'chaise'), false, 'seulement dans la maison');
});
