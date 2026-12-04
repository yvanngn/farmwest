// 04/12 (chantier 5) : remontée des erreurs (regroupées) et résumé anonyme de la journée
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { grouper, journee } from '../src/net/rapports.js';

test('04/12 : erreurs regroupées (même message, même endroit = un envoi avec un compte), 20 au plus', () => {
  let f = [];
  f = grouper(f, 'TypeError: x\n à a.js:1', 'page', 'v1'); f = grouper(f, 'TypeError: x\n à a.js:2', 'page', 'v1'); f = grouper(f, 'TypeError: x', 'promesse', 'v1');
  assert.equal(f.length, 2); assert.equal(f[0].nb, 2);
  for (let i = 0; i < 40; i++) f = grouper(f, 'E' + i, 'page', 'v1');
  assert.equal(f.length, 20);
});
test('04/12 : résumé de la journée = ce qui a augmenté (sans le temps ni la distance)', () => {
  const d = journee({ wood: 10, harvest: { wheat: 2 }, playMs: 5, dist: 3 }, { wood: 25, harvest: { wheat: 5, corn: 1 }, playMs: 900, dist: 40, stone: 0 });
  assert.deepEqual(d, { wood: 15, harvest: 4 });
});

test('04/12 (I10) : partie rapide : jour, niveau 10, outils, réparations (mode god seulement)', async () => {
  const { partieRapide, ADMIN, setAdmin } = await import('../src/systems/admin.js');
  const { defaultState } = await import('../src/core/state.js'); const { isRepaired } = await import('../src/systems/repair.js'); const { levelOf } = await import('../src/systems/level.js');
  const g = { S: { ...defaultState(), name: 'Yvan' }, bus: { emit() {} } };
  assert.equal(partieRapide(g, 60), null, 'refusée hors mode god');
  const was = ADMIN.on; ADMIN.on = true;
  try { assert.ok(partieRapide(g, 60)); } finally { ADMIN.on = was; }
  assert.deepEqual([g.S.year, g.S.season, g.S.day], [1, 1, 30]); assert.equal(levelOf(g.S.pxp), 10);
  assert.ok(g.S.tools.sword && g.S.tools.rod && isRepaired(g.S, 'house') && isRepaired(g.S, 'grange'));
});
