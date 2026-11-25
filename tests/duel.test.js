import test from 'node:test'; import assert from 'node:assert';
import { askDuel, onDuel } from '../src/systems/duel.js';
import { heroAct, tickBattle, closeBattle } from '../src/systems/battle.js';
// Deux joueurs reliés par un faux réseau.
function pair() {
  const P = {};
  const mk = (uid, name) => { const ev = []; const g = { uid, S: { name, scene: 'town', x: 5, y: 5, hp: 40, maxHp: 100, energy: 50, maxE: 100, inv: {}, tools: {} }, others: {}, rnd: () => .5, now: () => 0,
    bus: { emit: (e, d) => { ev.push([e, d]); if (e === 'net') queue.push(d.payload); if (e === 'say' && d.onChoose) g.choose = d.onChoose; } }, ev }; return (P[uid] = g); };
  const queue = [], a = mk('a', 'Yvan'), b = mk('b', 'Luna');
  a.others.b = { x: 6, y: 5, scene: 'town', name: 'Luna' }; b.others.a = { x: 5, y: 5, scene: 'town', name: 'Yvan' };
  const flush = () => { while (queue.length) { const p = queue.shift(); if (P[p.to]) onDuel(P[p.to], p); } };
  return { a, b, flush };
}
test('25/11 : duel entre joueurs — proposer, accepter, frapper, gagner, PV rendus', () => {
  const { a, b, flush } = pair();
  assert.ok(askDuel(a)); flush();
  b.choose(0); flush();
  assert.ok(a.battle && a.battle.duel && b.battle && b.battle.duel);
  assert.equal(a.S.hp, 100); assert.equal(b.S.hp, 100);
  for (let k = 0; k < 40 && !a.battle.over; k++) { tickBattle(a, 3); if (a.battle.turn) heroAct(a, { act: 'attack' }); flush(); }
  assert.equal(a.battle.over, 'win'); assert.equal(b.battle.over, 'lose');
  assert.equal(a.battle.foes[0].hp, 0);
  closeBattle(a); closeBattle(b);
  assert.equal(a.S.hp, 40); assert.equal(b.S.hp, 40); assert.equal(b.S.scene, 'town', 'pas de clinique');
});
test('25/11 : duel refusé', () => {
  const { a, b, flush } = pair(); askDuel(a); flush(); b.choose(1); flush();
  assert.ok(!a.battle && !b.battle);
});
test('25/11 : duel annulé si l’adversaire part', () => {
  const { a, b, flush } = pair(); askDuel(a); flush(); b.choose(0); flush();
  delete a.others.b; tickBattle(a, .1);
  assert.equal(a.battle.over, 'fled'); closeBattle(a); assert.equal(a.S.hp, 40);
});
