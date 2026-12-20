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

test('20/12 : décors de Halloween dessinés (Gemini)', async () => {
  const { decors, HW_DECORS } = await import('../src/systems/fetes.js');
  const { DECORS } = await import('../src/render/decors.js');
  const cases = []; for (let x = 0; x < 30; x++) for (let y = 0; y < 30; y++) cases.push([x, y]);
  const D = decors({ year: 1, season: 2, day: 30 }, 'halloween', cases);
  assert.equal(D.length, 18); assert.ok(D.every(d => d.sprite && DECORS.includes(d.sprite) && d.e));
  assert.equal(HW_DECORS.length, 12);
});

test('20/12 : les 12 costumes de Halloween sont dessinés', async () => {
  const { MONSTRES } = await import('../src/systems/fetes.js');
  const { DECORS } = await import('../src/render/decors.js');
  const { existsSync } = await import('node:fs');
  for (const k of Object.keys(MONSTRES)) { assert.ok(DECORS.includes('cos_' + k), k); assert.ok(existsSync('assets/decors/cos_' + k + '.webp'), k); }
});

test('20/12 : légumes mûrs dessinés (1re planche), des légumes qui existent', async () => {
  const { VEGGIES } = await import('../src/data/veggies.js');
  const { DECORS } = await import('../src/render/decors.js');
  const ids = new Set(VEGGIES.map(v => v.id));
  for (const n of DECORS.filter(d => d.startsWith('lg_') && !d.startsWith('lg_pommier'))) assert.ok(ids.has(n.slice(3)), n);
  for (const v of VEGGIES) assert.ok(DECORS.includes('lg_' + v.id), 'dessin de ' + v.id);
});

test('20/12 : décors de Noël dessinés (Gemini)', async () => {
  const { decors } = await import('../src/systems/fetes.js');
  const { DECORS } = await import('../src/render/decors.js');
  const cases = []; for (let x = 0; x < 30; x++) for (let y = 0; y < 30; y++) cases.push([x, y]);
  const D = decors({ year: 1, season: 3, day: 25 }, 'noel', cases);
  for (const d of [...decors({ year: 1, season: 1, day: 20 }, 'plage', cases), ...decors({ year: 1, season: 0, day: 28 }, 'fleurs', cases)]) assert.ok(DECORS.includes(d.sprite), d.sprite);
  assert.equal(D.length, 18); assert.ok(D.every(d => DECORS.includes(d.sprite)));
});
