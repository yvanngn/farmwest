// 20/12 : arbres coupables dans les chemins, la zone résidentielle, la montagne et le cimetière ; cimetière agrandi, caveau fermé
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zoneTrees } from '../src/world/zonetrees.js';
import { SCENES, LAYOUTS, CAVEAU, TOMBES } from '../src/world/scenes.js';
import { isSolid } from '../src/world/map.js';
test('20/12 : arbres coupables dans les nouvelles zones', () => {
  for (const z of ['quartier', 'cimetiere', 'montagne', 'mont_prairie']) assert.ok(zoneTrees(z).size > 0, z);
});
test('20/12 : cimetière agrandi (40 × 25), caveau fermé et solide, tombes et allée libres', () => {
  const L = LAYOUTS.cimetiere; assert.equal(L.length, 25); assert.equal(L[0].length, 40); assert.equal(SCENES.cimetiere.W, 40);
  const S = { scene: 'cimetiere', objs: {} };
  assert.ok(isSolid(S, CAVEAU.x + 1, CAVEAU.y + 1));
  for (const t of TOMBES) assert.notEqual(L[t.y][t.x], 'T');
  for (let x = 1; x < 38; x++) assert.ok(!isSolid(S, x, 9), 'allée libre ' + x);
});

test('20/12 : décors du cimetière (Gemini) : tombes dessinées, anges solides, buttes où l’on passe', async () => {
  const { CIM_ANGES, CIM_BUTTES } = await import('../src/world/scenes.js');
  const { DECORS } = await import('../src/render/decors.js');
  const S = { scene: 'cimetiere', objs: {} };
  for (const a of CIM_ANGES) assert.ok(isSolid(S, a.x, a.y));
  for (const b of CIM_BUTTES) assert.ok(!isSolid(S, b.x, b.y));
  for (const n of ['cim_caveau', 'cim_tombe', 'cim_croix', 'cim_ange', 'cim_butte', 'cim_arbre_mort']) assert.ok(DECORS.includes(n), n);
});
