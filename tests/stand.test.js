import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { listItem, standTick, standNewDay, used, STAND_CAP, saleDelay, ensureOffers, buyOffer, stand } from '../src/systems/stand.js';
import { ITEMS } from '../src/data/items.js';

// 25/11 (règles de l'utilisateur) : tout se vend ; délai selon le prix, en temps de jeu ; l'argent arrive la nuit.
test('25/11 : étal façon Hay Day — délais aux repères donnés, 10 objets au plus, tout finit par se vendre', () => {
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  for (const [m, d] of [[0.25, 10 / 60], [0.75, 10], [1, 30], [1.5, 60], [2, 240], [3, 480]]) assert.ok(near(saleDelay(m), d), `× ${m} → ${d} min`);
  assert.equal(saleDelay(3.5), Infinity, '× 3,5 : la nuit suivante');
  const { g, S } = makeGame({ state: { money: 0, minute: 600, pxp: 0, inv: { wood: 30, wheat: 5 } } });
  assert.ok(listItem(g, 'wheat', 4, 0.25)); assert.ok(listItem(g, 'wood', 3, 1)); assert.ok(listItem(g, 'wood', 3, 3.5));
  assert.equal(used(S), STAND_CAP, 'limité à 10 (avant le niveau 6)'); assert.ok(!listItem(g, 'wood', 1, 1), 'étal plein');
  assert.equal(standTick(g), 0); S.minute += 1; assert.equal(standTick(g), 1, '× 0,25 : 10 s de jeu');
  assert.equal(S.money, 0, 'l’argent n’arrive pas tout de suite');
  S.minute += 29; assert.equal(standTick(g), 1, '× 1 : 30 min de jeu');
  S.minute += 600; assert.equal(standTick(g), 0, '× 3,5 : pas avant la nuit');
  S.day++; S.minute = 360; const paid = standNewDay(g); assert.equal(used(S), 0, 'la nuit : tout est vendu');
  assert.equal(paid.sales.length, 3); assert.equal(S.money, paid.total);
});
test('25/11 : un lot mis en vente tard le soir à × 2 (4 h) part pendant la nuit', () => {
  const { g, S } = makeGame({ state: { money: 0, minute: 1380, inv: { wood: 3 } } });
  listItem(g, 'wood', 3, 2); S.day++; S.minute = 360; const paid = standNewDay(g);
  assert.equal(paid.sales.length, 1); assert.equal(used(S), 0);
});
test('étal : offres des habitants, plus chères', () => {
  const { g, S } = makeGame({ state: { money: 10000 } });
  const o = ensureOffers(g); assert.equal(o.length, 3);
  const { id, n, price } = o[0]; assert.ok(price >= ITEMS[id].p * 2 * n);
  const before = S.inv[id] || 0; assert.ok(buyOffer(g, 0)); assert.equal(S.inv[id], before + n); assert.equal(stand(S).offers.length, 2);
});

test('22/11 : la nuit, le coursier apporte l’argent de l’étal, récapitulatif sur l’écran de nuit', async () => {
  const { g, S, clock } = makeGame({ state: { money: 0, inv: { wood: 5 } } });
  const { newDay, nightTransition } = await import('../src/systems/time.js');
  const toasts = []; g.bus.on('toast', t => toasts.push(t));
  listItem(g, 'wood', 2, .5); S.minute += 5; standTick(g); assert.equal(S.money, 0);
  assert.match(toasts.join(' '), /versés cette nuit/);
  newDay(g, true); const n = nightTransition(g, 10);
  assert.equal(S.money, n.paid.total); assert.equal(n.paid.sales[0].id, 'wood'); assert.ok(n.paid.sales[0].who);
  newDay(g, true); assert.equal(nightTransition(g, 10).paid, null, 'rien vendu : pas de récapitulatif');
});

test('25/11 : au niveau 6, une caisse de plus à l’étal (+10 objets)', async () => {
  const { standCap, STAND_BONUS_LEVEL } = await import('../src/systems/stand.js'), { LEVELS } = await import('../src/systems/level.js');
  assert.equal(standCap({ pxp: LEVELS[STAND_BONUS_LEVEL] - 1 }), STAND_CAP);
  assert.equal(standCap({ pxp: LEVELS[STAND_BONUS_LEVEL] }), STAND_CAP + 10);
});
