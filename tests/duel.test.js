import test from 'node:test'; import assert from 'node:assert';
import { askDuel, onDuel } from '../src/systems/duel.js';
import { heroAct, tickBattle, closeBattle } from '../src/systems/battle.js';
// Deux joueurs reliés par un faux réseau.
const clock = { t: 0 };
function pair() {
  const P = {};
  const mk = (uid, name) => { const ev = []; const g = { uid, S: { name, scene: 'town', x: 5, y: 5, hp: 40, maxHp: 100, energy: 50, maxE: 100, inv: {}, tools: {} }, others: {}, rnd: () => .5, now: () => clock.t,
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
  for (let k = 0; k < 40 && !a.battle.over; k++) { tickBattle(a, 3); clock.t += 3000; if (a.battle.turn) heroAct(a, { act: 'attack' }); flush(); }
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
test('25/11 : duel — pas d’objets, coups trop rapides ignorés, techniques rechargées', () => {
  const { a, b, flush } = pair(); askDuel(a); flush(); b.choose(0); flush();
  a.S.inv.bread = 2; a.battle.turn = true; assert.equal(heroAct(a, { act: 'item', item: 'bread' }), false);
  const hp = b.S.hp; onDuel(b, { act: 'hit', to: 'b', from: 'a' }); const h1 = b.S.hp; assert.ok(h1 < hp);
  onDuel(b, { act: 'hit', to: 'b', from: 'a' }); assert.equal(b.S.hp, h1, 'trop rapide : ignoré');
  clock.t += 3000; onDuel(b, { act: 'hit', to: 'b', from: 'a', tech: 'fort' }); const h2 = b.S.hp; assert.ok(h2 < h1);
  clock.t += 3000; onDuel(b, { act: 'hit', to: 'b', from: 'a', tech: 'fort' }); assert.equal(b.S.hp, h2, 'technique pas rechargée');
});
