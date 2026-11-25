// 25/11 (demande de l'utilisateur) : arbres coupables au centre-ville et au ranch, palmiers à la plage (noix de coco rare),
// repousse à chaque saison ; tas à creuser seulement à la ferme, en forêt, à la carrière et dans le dédale ; courrier de la tisane.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { zoneTrees } from '../src/world/zonetrees.js';
import { chopZoneTree, zoneTreeCut } from '../src/systems/zonetrees.js';
import { isSolid } from '../src/world/map.js';
import { TREE_HP } from '../src/world/map.js';

test('25/11 : on coupe un arbre du centre-ville ; il repousse à la saison suivante', () => {
  const t = [...zoneTrees('town')][0]; assert.ok(t, 'il y a des arbres coupables au centre-ville');
  assert.ok(zoneTrees('ranch').size > 0 && zoneTrees('plage').size > 0);
  const [x, y] = t.split(',').map(Number);
  let now = 0; const { g, S } = makeGame({ state: { scene: 'town', tools: { axe: 1, hammer: 1 }, sel: 'axe', energy: 100, inv: {} }, now: () => (now += 1000) });
  assert.ok(isSolid(S, x, y), 'debout, il bloque le passage');
  for (let i = 0; i < TREE_HP; i++) chopZoneTree(g, x, y);
  assert.ok(zoneTreeCut(S, 'town', x, y), 'coupé'); assert.ok(!isSolid(S, x, y), 'coupé, on passe');
  S.season = 1; assert.ok(!zoneTreeCut(S, 'town', x, y), 'nouvelle saison : il a repoussé');
});

test('25/11 : les palmiers de la plage lâchent parfois une noix de coco', () => {
  const [x, y] = [...zoneTrees('plage')][0].split(',').map(Number);
  let now = 0; const { g, S } = makeGame({ state: { scene: 'plage', tools: { axe: 1 }, sel: 'axe', energy: 100, inv: {} }, now: () => (now += 1000), rnd: () => 0.01 });
  for (let i = 0; i < TREE_HP; i++) chopZoneTree(g, x, y);
  assert.equal(S.inv.coconut, 1);
});

test('25/11 : tas à creuser seulement à la ferme, en forêt, à la carrière et dans la caverne profonde', async () => {
  const { MOUND_ZONES, ensureMounds, moundAt } = await import('../src/systems/mounds.js');
  assert.deepEqual([...MOUND_ZONES].sort(), ['carriere', 'dedale', 'farm', 'foret']);
  const { S } = makeGame({ state: { scene: 'plage' } });
  assert.equal(ensureMounds(S, 'plage'), null); S.mounds = { plage: { day: 1, at: { '5,5': 1 } } }; assert.equal(moundAt(S, 'plage', 5, 5), false, 'vieux tas d’une ancienne partie : ignorés');
});

test('25/11 : au niveau 3, un courrier annonce le patron de la tisane (au magasin général) ; pas avant', async () => {
  const { tisaneMail, openMailbox, TISANE_LEVEL } = await import('../src/systems/mail.js');
  const { PATTERNS } = await import('../src/data/patterns.js'), { buyPattern } = await import('../src/systems/pots.js');
  const { LEVELS, unlocksAt } = await import('../src/systems/level.js');
  const { g, S } = makeGame({ state: { money: 500, pxp: LEVELS[2], recipes: [] } });
  assert.ok(!unlocksAt(2).some(t => /tisane/i.test(t)), 'plus de « recette tisane » qui tombe du ciel au niveau 2');
  assert.equal(tisaneMail(g, 2), false); assert.equal(buyPattern(g, 'p_tisane'), false, 'pas encore en vente');
  assert.equal(PATTERNS.p_tisane.shop, 'stall'); assert.equal(TISANE_LEVEL, 3);
  S.pxp = LEVELS[3]; assert.ok(tisaneMail(g, 3)); assert.equal(openMailbox(g), 'tisane');
  assert.ok(buyPattern(g, 'p_tisane')); assert.ok(S.recipes.includes('tisane'));
});
