import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { listItem, standTick, standNewDay, used, STAND_CAP, saleDelay, ensureOffers, buyOffer, stand } from '../src/systems/stand.js';
import { ITEMS } from '../src/data/items.js';

// 25/11 (règles de l'utilisateur) : tout se vend ; délai selon le prix, en temps de jeu ; l'argent arrive la nuit.
test('25/11 : étal façon Hay Day — délais aux repères donnés, tout finit par se vendre', () => {
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  for (const [m, d] of [[0.25, 10 / 60], [0.75, 10], [1, 30], [1.5, 60], [2, 240], [3, 480]]) assert.ok(near(saleDelay(m), d), `× ${m} → ${d} min`);
  assert.equal(saleDelay(3.5), Infinity, '× 3,5 : la nuit suivante');
  const { g, S } = makeGame({ state: { money: 0, minute: 600, pxp: 0, inv: { wood: 30, wheat: 5 } } });
  assert.ok(listItem(g, 'wheat', 4, 0.25)); assert.ok(listItem(g, 'wood', 3, 1)); assert.ok(listItem(g, 'wood', 3, 3.5));
  assert.equal(used(S), 3, '3 étagères prises (01/12 : on compte les étagères)');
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

test('01/12 (patch 0.4.0) : 5 étagères au départ, une de plus par niveau de réputation, 15 au plus ; 10 objets par lot', async () => {
  const { standCap, STAND_MAX, STACK, REP_STEP } = await import('../src/systems/stand.js');
  assert.equal(standCap({}), 5); assert.equal(standCap({ etal: { rep: REP_STEP } }), 6); assert.equal(standCap({ etal: { rep: 1e9 } }), STAND_MAX);
  const { g, S } = makeGame({ state: { money: 0, minute: 600, inv: { wood: 80 } } });
  for (let i = 0; i < 5; i++) assert.ok(listItem(g, 'wood', 20, 3.5)); assert.equal(stand(S).lots[0].n, STACK, '10 objets au plus par lot');
  assert.ok(!listItem(g, 'wood', 1, 1), 'étal plein');
});

test('01/12 (patch 0.4.0) : demandes du jour, journal avec acheteur, réputation, cours qui baisse quand on vend beaucoup', async () => {
  const { ensureMarket, coursOf, DEM_BONUS, repXp } = await import('../src/systems/stand.js');
  const { g, S } = makeGame({ state: { money: 0, minute: 600, inv: { wood: 30, egg: 10 } } });
  const M = ensureMarket(g); M.dem = [{ who: 'Ed', id: 'egg', n: 2, done: false }];
  const c0 = coursOf(S, 'egg'); assert.ok(c0 > 0.8 && c0 < 1.5);
  assert.ok(listItem(g, 'egg', 2, 1)); const l = stand(S).lots[0];
  assert.equal(l.who, 'Ed'); assert.equal(l.price, Math.round(Math.max(1, Math.round(ITEMS.egg.p * c0)) * 2 * DEM_BONUS), 'bonus de la demande');
  S.minute += 30; standTick(g); assert.ok(M.dem[0].done, 'demande remplie (tampon)');
  assert.equal(stand(S).log[0].who, 'Ed'); assert.ok(stand(S).log[0].dem); assert.equal(repXp(S), 2 + 5);
  const before = coursOf(S, 'wood'); M.sat.wood = 10; assert.ok(coursOf(S, 'wood') < before, 'beaucoup vendu : le cours baisse');
});
test('01/12 (patch 0.4.0) : enchère rapide — l’offre monte, puis on accepte ou on refuse', async () => {
  const { auctionNow, answerAuction, AUCTION_LEN } = await import('../src/systems/stand.js');
  const { g, S } = makeGame({ state: { money: 0, minute: 600, inv: { wood: 10 } } });
  listItem(g, 'wood', 1, 1); const l = stand(S).lots[0];
  l.auction = { bidders: ['Ed', 'Luna'], start: 60, end: 600 + AUCTION_LEN, final: 90, winner: 'Luna', done: false }; l.due = 601;
  S.minute += 30; standTick(g); assert.equal(stand(S).lots.length, 1, 'pas vendu pendant l’enchère'); assert.ok(auctionNow(S, l).v > 60);
  S.minute += 31; standTick(g); assert.ok(l.auction.done); assert.equal(auctionNow(S, l).v, 90);
  assert.ok(answerAuction(g, 0, false)); assert.ok(!l.auction, 'refusée : le lot reste'); assert.equal(stand(S).lots.length, 1);
  listItem(g, 'wood', 1, 1); const l2 = stand(S).lots[1]; l2.auction = { bidders: ['Ed', 'Luna'], start: 60, end: 0, final: 90, winner: 'Luna', done: true };
  assert.ok(answerAuction(g, 1, true)); assert.equal(stand(S).pending.at(-1).v, 90); assert.equal(stand(S).pending.at(-1).who, 'Luna');
});

test('03/12 : les demandes du jour ne portent que sur des objets déjà eus (donc obtenables)', async () => {
  const { ensureMarket, demands } = await import('../src/systems/stand.js');
  const { g, S } = makeGame({ state: { minute: 600, inv: { egg: 1 } } });
  const M = ensureMarket(g); M.dem = [{ who: 'Ed', id: 'egg', n: 1, done: false }, { who: 'Ed', id: 'truffle', n: 1, done: false }];
  S.seen = {}; assert.deepEqual(demands(S).map(d => d.id), ['egg']);
});

test('05/12 : pas de demandes avant d’avoir lu le panneau ; la 1re lecture les lance ; courrier le 2e jour sinon', async () => {
  const { ensureMarket, startDemands, demandsOn } = await import('../src/systems/stand.js');
  const { levelMails, openMailbox, hasUnread } = await import('../src/systems/mail.js');
  const { g, S } = makeGame({ state: { day: 1, seen: { wood: 1, stone: 1, berry: 1 }, inv: {} } });
  ensureMarket(g); assert.equal(S.etal.dem.length, 0); assert.equal(demandsOn(S), false);
  levelMails(g, 0); assert.ok(!S.mail.demandes, 'pas de courrier le 1er jour');
  S.day = 2; levelMails(g, 0); assert.ok(S.mail.demandes && hasUnread(S)); assert.equal(openMailbox(g), 'demandes');
  assert.equal(startDemands(g), true); assert.equal(startDemands(g), false, 'une seule fois');
  const { g: g2, S: S2 } = makeGame({ state: { day: 2, etal: { demOn: true } } }); levelMails(g2, 0); assert.ok(!(S2.mail || {}).demandes, 'déjà lu : pas de courrier');
});
