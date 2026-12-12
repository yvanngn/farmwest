// 12/12 : fichiers qu'aucun test ne chargeait (audit automatique) : clairière fleurie et marché des joueurs (faux serveur).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { fleursClairiere } from '../src/systems/clairiere.js';
import { createPlayerMarket } from '../src/net/market.js';
import { defaultState } from '../src/core/state.js';

test('12/12 : clairière — fleurs fixes, couleur de la saison, rien ailleurs', () => {
  assert.deepEqual(fleursClairiere({ scene: 'farm' }), []);
  const a = fleursClairiere({ scene: 'clairiere', season: 0 }), b = fleursClairiere({ scene: 'clairiere', season: 3 });
  assert.ok(a.length > 0); assert.equal(a.length, b.length); assert.deepEqual([a[0].x, a[0].y], [b[0].x, b[0].y]); assert.notEqual(a[0].e, b[0].e);
});

test('12/12 : marché des joueurs — vente, achat, refus, encaissement', async () => {
  const { g, S } = makeGame({ state: { money: 100 } }); const { add, has } = await import('../src/systems/inventory.js');
  add(g, 'wood', 5); let ko = false;
  const api = { req: async (t) => { if (ko) throw new Error('non'); return t === 'market_claim' ? 30 : t.endsWith('list') ? [] : true; } };
  const M = createPlayerMarket(api, 'u1', g);
  assert.equal(await M.sell('wood', 0, 5), false);
  assert.equal(await M.sell('wood', 3, 5), true); assert.ok(has(S, 'wood', 2) && !has(S, 'wood', 3));
  ko = true; assert.equal(await M.sell('wood', 2, 5), false); assert.ok(has(S, 'wood', 2), 'rendu si le serveur refuse'); ko = false;
  assert.equal(await M.buy({ id: 1, item: 'wood', qty: 1, price: 500, seller_name: 'x' }), false, 'pas assez d’argent');
  assert.equal(await M.buy({ id: 1, item: 'wood', qty: 1, price: 10, seller_name: 'x' }), true); assert.equal(S.money, 90);
  assert.equal(await M.claim(), 30); assert.equal(S.money, 120);
  assert.deepEqual(await M.list(), []);
});

test('12/12 : defaultState contient les champs créés à la volée (null = pas encore créé)', () => {
  const s = defaultState(); for (const k of ['agenda', 'dedale', 'home', 'furni', 'week1', 'zones', 'treeSeed']) assert.ok(k in s, k);
});
