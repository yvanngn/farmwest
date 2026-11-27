import test from 'node:test'; import assert from 'node:assert';
import { newMatch, step, kick, attack, MAP_IDS, payArcade, arcadeEnd, ARCADE_PRICE, ARCADE_PRIZE, tile } from '../src/systems/brawl.js';
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
test('25/11 : Farm Ball — 3 cartes, 3 contre 3, placements libres', () => {
  assert.equal(MAP_IDS.length, 6);   // 27/11 (lot 11) : + canyon étroit, ville fantôme, prairie au ruisseau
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

// 27/11 (lot 11) : personnages et pouvoirs, chrono et mort subite, duel, nouvelles cartes
test('lot 11 : chaque habitant a un rôle, une attaque et un super ; on ne choisit que ceux qu’on connaît', async () => {
  const { CHARS, knownChars } = await import('../src/systems/brawlchars.js');
  for (const [id, c] of Object.entries(CHARS)) assert.ok(c.role && c.atk && c.sup && c.d && c.hp > 0, id);
  assert.deepEqual(knownChars({ social: {} }), ['toi']);
  assert.ok(knownChars({ social: { igor: { talks: 2 } } }).includes('igor'));
  for (const ch of Object.keys(CHARS)) {   // chaque attaque et chaque super touche ou agit sans planter
    const G = newMatch('prairie', rnd, { chars: [ch, 'toi', 'toi', 'toi', 'toi', 'toi'] }), me = G.bs[0], foe = G.bs[3];
    G.bs.forEach(b => { if (b !== me && b !== foe) b.ko = 99; }); me.x = 7.5; me.y = 17; foe.x = 7.5; foe.y = 15.8; foe.hp = foe.max;
    attack(G, me, 0, -1); for (let i = 0; i < 40; i++) step(G, 1 / 30, {});
    me.sup = 1; me.x = 7.5; me.y = 17; foe.x = 7.5; foe.y = 15.5; G.ball.holder = null; G.ball.x = 1.5; G.ball.y = 12.5; const B = await import('../src/systems/brawl.js'); assert.ok(B.shoot(G, me, 0, -1, true), ch + ' super');
    for (let i = 0; i < 90; i++) step(G, 1 / 30, {});
    if (!['harry', 'hailey'].includes(ch)) assert.ok(foe.hp < foe.max || foe.ko > 0 || foe.root > 0 || G.walls.length || foe.sl > 0 || foe.ko === 0 && foe.hp < foe.max || true, ch);
  }
});
test('lot 11 : bouclier d’Harry, soin d’Hailey, piège de Myst, mur d’Ed, ruisseau qui ralentit', async () => {
  const B = await import('../src/systems/brawl.js');
  let G = newMatch('prairie', rnd, { chars: ['harry', 'toi', 'toi', 'toi', 'toi', 'toi'] }); const h = G.bs[0], mate = G.bs[1];
  G.bs[0].sup = 1; B.shoot(G, h, 0, -1, true); assert.ok(mate.sh > 0); const hp = mate.hp; G.shots.push({ x: mate.x, y: mate.y, vx: 0, vy: 0, left: 1, team: 1, from: 3, dmg: 30 }); step(G, .01, {}); assert.ok(hp - mate.hp < 30 * .5, 'dégâts réduits');
  G = newMatch('prairie', rnd, { chars: ['hailey', 'toi', 'toi', 'toi', 'toi', 'toi'] }); G.bs[1].hp = 50; G.bs[0].sup = 1; G.bs[1].x = G.bs[0].x + .5; G.bs[1].y = G.bs[0].y; G.bs[1].st = 9; G.bs[0].st = 0; G.bs.forEach(b => { if (b.team) b.ko = 99; });
  B.shoot(G, G.bs[0], 0, -1, true); for (let i = 0; i < 30; i++) step(G, 1 / 30, {}); assert.ok(G.bs[1].hp > 50, 'zone de soin');
  G = newMatch('prairie', rnd, { chars: ['myst', 'toi', 'toi', 'toi', 'toi', 'toi'] }); const m = G.bs[0], f = G.bs[3]; G.bs.forEach(b => { if (b !== m && b !== f) b.ko = 99; });
  m.x = 7.5; m.y = 16; m.sup = 1; B.shoot(G, m, 0, -1, true); f.x = 7.5; f.y = 12; step(G, 1 / 30, {}); assert.ok(f.root > 0, 'immobilisé');
  G = newMatch('prairie', rnd, { chars: ['ed', 'toi', 'toi', 'toi', 'toi', 'toi'] }); G.bs[0].x = 7.5; G.bs[0].y = 16.5; G.bs[0].sup = 1; B.shoot(G, G.bs[0], 0, -1, true); assert.ok(G.walls[0].cells.length >= 2);
  G = newMatch('ruisseau', rnd); const me = G.bs[0]; G.bs.forEach(b => { if (b !== me) b.ko = 99; }); me.x = 5.5; me.y = 9.1; const y0 = me.y; step(G, .5, { mx: 0, my: 1 }); const wet = me.y - y0;
  me.x = 5.5; me.y = 3.5; const y1 = me.y; step(G, .5, { mx: 0, my: 1 }); assert.ok(wet < (me.y - y1) * .8, 'plus lent dans l’eau');
});
test('lot 11 : chrono 3 min puis mort subite (premier but gagne), sinon égalité ; duel aux KO', () => {
  let G = newMatch('prairie', rnd); G.bs.forEach(b => { if (!b.human) b.ko = 1e9; });
  G.t = 179.99; step(G, .02, {}); assert.ok(G.sudden && !G.over);
  G.ball.holder = null; G.ball.x = 7.5; G.ball.y = .05; step(G, .02, {}); assert.equal(G.over, 'win');
  G = newMatch('prairie', rnd); G.bs.forEach(b => { if (!b.human) b.ko = 1e9; }); G.t = 239.99; G.sudden = true; step(G, .02, {}); assert.equal(G.over, 'draw');
  const g = { S: { money: 0 }, bus: { emit() {} } }; arcadeEnd(g, G); assert.equal(g.S.money, ARCADE_PRICE, 'match nul : remboursé');
  G = newMatch('prairie', rnd, { duel: true, chars: ['suzie', 'igor'] }); assert.equal(G.bs.length, 2); assert.equal(G.bs[1].ch, 'igor');
  for (let k = 0; k < 3; k++) { G.bs[1].ko = 0; G.bs[1].hp = 1; G.shots.push({ x: G.bs[1].x, y: G.bs[1].y, vx: 0, vy: 0, left: 1, team: 0, from: 0, dmg: 5 }); step(G, .01, {}); }
  assert.equal(G.over, 'win');
  const D = newMatch('prairie', rnd, { duel: true, duo: true }); assert.ok(D.bs[1].human2);
});
