import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { askTrade, setOffer, okTrade, onTrade, cancelTrade } from '../src/systems/trade.js';

// Deux joueurs reliés : ce que l'un envoie arrive chez l'autre (comme le salon du serveur).
function pair() {
  const A = makeGame({ state: { name: 'Ana', money: 300, inv: { wood: 10, carrot: 2 } } }).g, B = makeGame({ state: { name: 'Bob', money: 50, inv: { stone: 5 } } }).g;
  A.uid = 'a'; B.uid = 'b'; A.others = { b: { x: 6, y: 7, scene: 'farm', name: 'Bob' } }; B.others = { a: { x: 6, y: 7, scene: 'farm', name: 'Ana' } };
  A.S.x = 6; A.S.y = 7; B.S.x = 6; B.S.y = 7;
  A.bus.on('net', m => m.event === 'trade' && onTrade(B, m.payload)); B.bus.on('net', m => m.event === 'trade' && onTrade(A, m.payload));
  B.bus.on('say', d => d.onChoose && d.onChoose(0));   // Bob accepte
  return { A, B };
}
test('27/11 (nuit) : échange — chacun pose son offre, les deux valident, les sacs et l’argent changent', () => {
  const { A, B } = pair();
  assert.ok(askTrade(A)); assert.ok(A.trade && B.trade, 'fenêtre ouverte des deux côtés');
  setOffer(A, 'wood', 4); setOffer(A, '$', 20); setOffer(B, 'stone', 3);
  okTrade(A); assert.ok(B.trade, 'pas encore : Bob n’a pas validé');
  okTrade(B);
  assert.equal(A.trade, null); assert.equal(B.trade, null);
  assert.equal(A.S.inv.wood, 6); assert.equal(A.S.inv.stone, 3); assert.equal(A.S.money, 280);
  assert.equal(B.S.inv.wood, 4); assert.equal(B.S.inv.stone, 2); assert.equal(B.S.money, 70);
});
test('27/11 (nuit) : échange — changer son offre retire les validations ; on ne propose que ce qu’on a ; annuler', () => {
  const { A, B } = pair();
  askTrade(A); setOffer(A, 'wood', 2); okTrade(A); okTrade(B);
  assert.equal(A.S.inv.wood, 8, 'conclu');
  askTrade(A); setOffer(A, 'wood', 1); okTrade(B); setOffer(A, 'wood', 2);
  assert.equal(B.trade.okMe, null, 'Bob doit revalider'); assert.equal(setOffer(A, 'wood', 99), false); assert.equal(setOffer(A, 'gold', 1), false);
  cancelTrade(A); assert.equal(A.trade, null); assert.equal(B.trade, null); assert.equal(A.S.inv.wood, 8);
});
