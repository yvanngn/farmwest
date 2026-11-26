import test from 'node:test'; import assert from 'node:assert';
import { newMatch, step, kick, attack, MAP_IDS, payArcade, arcadeEnd, ARCADE_PRICE, ARCADE_PRIZE, tile } from '../src/systems/brawl.js';
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
test('25/11 : Farm Ball — 3 cartes, 3 contre 3, placements libres', () => {
  assert.equal(MAP_IDS.length, 3);
  for (const m of MAP_IDS) { const G = newMatch(m, rnd); assert.equal(G.bs.length, 6); for (const b of G.bs) assert.notEqual(tile(G, b.x, b.y), 'X', m); }
});
test('25/11 : Farm Ball — le ballon tiré avance puis s’arrête ; avec le ballon on ne tire pas', () => {
  const G = newMatch('prairie', rnd), me = G.bs[0]; G.bs.forEach(b => { if (!b.human) b.ko = 99; });
  me.x = 7.5; me.y = 15.5; G.ball.holder = 0; assert.equal(attack(G, me, 0, -1), true); assert.equal(G.ball.holder, null); assert.equal(G.shots.length, 0, 'frappe, pas tir');
  const y0 = G.ball.y; for (let i = 0; i < 200; i++) step(G, 1 / 60, {});
  assert.ok(G.ball.y < y0 - 1, 'il avance'); assert.equal(G.ball.vx, 0); assert.equal(G.ball.vy, 0);
});
test('25/11 : Farm Ball — but, retour aux places, 2 buts pour gagner ; 2 $ la partie, +4 $ si victoire', () => {
  const G = newMatch('prairie', rnd); G.bs.forEach(b => { if (!b.human) b.ko = 999; });
  for (let n = 0; n < 2; n++) { G.ball.holder = null; G.ball.x = 7.5; G.ball.y = .5; G.ball.vy = -5; step(G, .05, {}); for (let i = 0; i < 60; i++) step(G, .05, {}); if (!G.over) assert.ok(G.ball.y > 10, 'retour au centre'); }
  assert.equal(G.over, 'win');
  const g = { S: { money: 10 }, bus: { emit() {} } }; assert.ok(payArcade(g)); assert.equal(g.S.money, 10 - ARCADE_PRICE); arcadeEnd(g, G); assert.equal(g.S.money, 10 - ARCADE_PRICE + ARCADE_PRIZE);
});
test('25/11 : Farm Ball — les robots jouent sans planter (match simulé)', () => {
  for (const m of MAP_IDS) { const G = newMatch(m, rnd); for (let i = 0; i < 60 * 240 && !G.over; i++) step(G, 1 / 60, { mx: 0, my: -1 }); assert.ok(G.score[0] + G.score[1] >= 0); }
});
test('26/11 : plus de PV (6 tirs pour un KO) et éclair visible au tir, transmis au 2e joueur', async () => {
  const B = await import('../src/systems/brawl.js');
  assert.equal(B.HP, 160); assert.equal(Math.ceil(B.HP / B.SHOT.dmg), 6);
  const G = B.newMatch('prairie', () => .5, { duo: true }), b = G.bs[0]; b.fl = .1;
  const G2 = B.newMatch('prairie', () => .5, { duo: true }); B.applySnapshot(G2, JSON.parse(JSON.stringify(B.snapshot(G)))); assert.ok(G2.bs[0].fl > 0);
});
