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
  assert.equal(a.battle.over, null, '26/11 : une absence d’un instant ne coupe pas le duel');
  clock.t += 9000; tickBattle(a, .1);
  assert.equal(a.battle.over, 'fled', 'parti pour de bon (8 s) : duel annulé'); closeBattle(a); assert.equal(a.S.hp, 40);
});
test('25/11 : duel — pas d’objets, coups trop rapides ignorés, techniques rechargées', () => {
  const { a, b, flush } = pair(); askDuel(a); flush(); b.choose(0); flush();
  a.S.inv.bread = 2; a.battle.turn = true; assert.equal(heroAct(a, { act: 'item', item: 'bread' }), false);
  const hp = b.S.hp; onDuel(b, { act: 'hit', to: 'b', from: 'a' }); const h1 = b.S.hp; assert.ok(h1 < hp);
  onDuel(b, { act: 'hit', to: 'b', from: 'a' }); assert.equal(b.S.hp, h1, 'trop rapide : ignoré');
  clock.t += 3000; onDuel(b, { act: 'hit', to: 'b', from: 'a', tech: 'fort' }); const h2 = b.S.hp; assert.ok(h2 < h1);
  clock.t += 3000; onDuel(b, { act: 'hit', to: 'b', from: 'a', tech: 'fort' }); assert.equal(b.S.hp, h2, 'technique pas rechargée');
});

// 26/11 (bug signalé : pendant un duel, « Continuer » m'a sorti et l'autre joueur a disparu) : un vrai duel long, sans bouger,
// avec le vrai code réseau (positions renvoyées, joueurs absents effacés au bout de 15 s).
test('26/11 : duel long sans bouger — personne n’est effacé, le duel va au bout, on se revoit après « Continuer »', async () => {
  const M = await import('../src/net/multiplayer.js');
  const { a, b, flush } = pair(); a.others = {}; b.others = {};
  const st = { a: { last: '', t: -1e9 }, b: { last: '', t: -1e9 } };
  const net = now => {   // chaque joueur envoie sa position (si elle change, ou toutes les 3 s) ; chacun efface les absents
    for (const [me, other] of [[a, b], [b, a]]) { const s0 = st[me.uid], msg = M.posMessage(me.S, 0);
      if (M.posDue(msg, s0.last, now, s0.t)) { s0.last = msg; s0.t = now; M.applyPos(other.others, { id: me.uid, x: me.S.x, y: me.S.y, d: 0, f: 0, s: M.sceneOut(me.S.scene, 0) }, now, 0); other.others[me.uid].name = me.S.name; } }
    M.pruneStale(a.others, now); M.pruneStale(b.others, now);
  };
  clock.t = 0; net(0); assert.ok(askDuel(a)); flush(); b.choose(0); flush();
  // 90 s de duel où l'on ne fait que se défendre (personne ne bouge, personne ne gagne)
  for (let t = 0; t <= 90000; t += 500) { clock.t = t; net(t); tickBattle(a, .5); tickBattle(b, .5); if (a.battle.turn) heroAct(a, { act: 'defend' }); if (b.battle.turn) heroAct(b, { act: 'defend' }); flush(); }
  assert.equal(a.battle.over, null, 'pas annulé tout seul'); assert.equal(b.battle.over, null);
  assert.ok(a.others.b && b.others.a, 'chacun voit toujours l’autre');
  // puis A gagne ; chacun appuie sur « Continuer »
  for (let k = 0; k < 60 && !a.battle.over; k++) { clock.t += 3000; net(clock.t); tickBattle(a, 3); tickBattle(b, 3); if (a.battle.turn) heroAct(a, { act: 'attack' }); flush(); }
  assert.equal(a.battle.over, 'win'); assert.equal(b.battle.over, 'lose');
  assert.equal(closeBattle(a), 'win'); assert.equal(closeBattle(b), 'lose');
  assert.equal(a.battle, null); assert.equal(b.battle, null);
  assert.deepEqual([a.S.scene, b.S.scene, a.S.hp, b.S.hp], ['town', 'town', 40, 40], 'chacun reste où il était, ses vrais PV rendus, pas de clinique');
  for (let t = clock.t; t < clock.t + 20000; t += 1000) net(t);
  assert.ok(a.others.b && b.others.a, 'après le duel, on se voit toujours');
  assert.equal(a.others.b.scene, 'town'); assert.equal(b.others.a.scene, 'town');
});
test('26/11 : « Continuer » chez l’un pendant que l’autre se bat encore ne casse rien', () => {
  const { a, b, flush } = pair(); askDuel(a); flush(); b.choose(0); flush();
  a.battle.turn = true; heroAct(a, { act: 'flee' }); flush();
  assert.equal(b.battle.over, 'win'); assert.equal(closeBattle(a), 'fled'); assert.equal(a.battle, null);
  onDuel(a, { act: 'hit', to: 'a', from: 'b' }); assert.equal(a.battle, null, 'un coup en retard après la fin : ignoré');
  assert.equal(closeBattle(b), 'win'); assert.equal(b.S.hp, 40);
});
