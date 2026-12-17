// 23/11 : le saloon — Franck à la table de jeu le soir, black jack (5 $, 5 manches, 10 $ si on gagne).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { handValue, roundResult, startBlackjack, franckAtSaloon, BJ_BET, BJ_WIN, GAME_SEAT } from '../src/systems/saloon.js';
import { registerNPC, talk } from '../src/systems/social.js';
import { act } from '../src/systems/actions.js';
import { FRANCK } from '../src/data/npcs.js';
import { LAYOUTS } from '../src/world/scenes.js';

test('saloon : bar, scène, table de jeu, cuisine fermée', () => {
  const L = LAYOUTS.bar.join('');
  for (const c of 'KXJQpAuT') assert.ok(L.includes(c), c);
  const { g, S } = makeGame({ state: { scene: 'bar', intro: { step: 'done' } } });
  assert.equal(act(g, 20, 1), 'locked', 'la cuisine est fermée pour l’instant');
});
test('black jack : valeurs des mains', () => {
  assert.equal(handValue([0, 12]), 21, 'as + roi');
  assert.equal(handValue([0, 0, 8]), 21, 'as + as + 9');
  assert.equal(handValue([9, 9, 4]), 25);
  assert.equal(roundResult([9, 9, 4], [1, 2]), -1, 'on dépasse : perdu');
  assert.equal(roundResult([9, 8], [9, 9, 9]), 1, 'Franck dépasse : gagné');
  assert.equal(roundResult([9, 7], [9, 7]), 0);
});
test('black jack : 5 manches, mise de 5 $, 10 $ si on gagne', () => {
  const cyc = a => { let i = 0; return () => a[i++ % a.length]; };   // toi : roi + roi (20) ; Franck : roi + 6, il tire un roi et dépasse
  for (const [rnd, res] of [[cyc([.99, .99, .99, .4, .99]), 'gagne'], [() => .99, 'nul']]) {
    const { g, S } = makeGame({ state: { money: 20 } }); g.rnd = rnd;
    const said = []; const say = (lines, extra = {}) => said.push({ lines, ...extra });
    startBlackjack(g, say);
    for (let i = 0; i < 100 && said.length; i++) { const d = said.shift(); if (d.choices) d.onChoose(1); else d.onEnd && d.onEnd(); }
    assert.equal(g.lastBlackjack.round, 5, '5 manches');
    assert.equal(g.lastBlackjack.res, res);
    assert.equal(S.money, res === 'gagne' ? 20 - BJ_BET + BJ_WIN : 20, res);
  }
  const { g, S } = makeGame({ state: { money: 2 } }); const said = [];
  assert.equal(startBlackjack(g, l => said.push(l)), 'pauvre'); assert.equal(S.money, 2);
});
test('Franck : à la table de jeu le soir, on peut lui proposer une partie', () => {
  const { g, S } = makeGame({ state: { minute: 1260, day: 2, scene: 'bar', intro: { step: 'done' } } });
  registerNPC(g, FRANCK); g.npcs.franck.scene = 'franck';
  assert.ok(franckAtSaloon(g)); assert.equal(g.npcs.franck.scene, 'bar'); assert.equal(g.npcs.franck.x, GAME_SEAT.x);
  const said = []; g.bus.on('say', d => said.push(d));
  assert.equal(talk(g, 'franck'), 'saloon'); assert.match(said[0].choices[0], /black jack/);
  S.minute = 700; g.npcs.franck.scene = 'franck'; assert.equal(franckAtSaloon(g), false, 'pas le matin');
});

// 23/11 : Bynou, le chat de la famille d'Ed, devant la maison le jour.
import { bynouPos, bynouAt } from '../src/systems/bynou.js';
test('Bynou : devant la maison d’Ed le jour, on peut le caresser', () => {
  const { g, S } = makeGame({ state: { minute: 540, scene: 'quartier', intro: { step: 'done' } } });
  const p = bynouPos(S); assert.equal(p.scene, 'quartier');
  assert.ok(bynouAt(S, Math.floor(p.x), Math.floor(p.y)));
  assert.equal(act(g, Math.floor(p.x), Math.floor(p.y)), 'bynou');
  S.minute = 1300; assert.equal(bynouPos(S), null, 'rentré le soir');
});

// 24/11 (demande de l'utilisateur) : Jade court après Bynou ; si on attrape le chat pour elle, elle donne du sucre ;
// le sucre avec des baies ou des mûres fait une confiture sucrée qui rend un peu plus d'énergie.
test('24/11 : Jade poursuit Bynou, on l’attrape pour elle → sucre (une fois par jour), confitures sucrées', async () => {
  const B = await import('../src/systems/bynou.js'), { POT_RECIPES } = await import('../src/data/patterns.js'), { ITEMS } = await import('../src/data/items.js');
  const { g, S } = makeGame({ state: { scene: 'quartier', minute: 630, day: 1, inv: {} }, now: () => 1234 });
  g.npcs = { jade: { id: 'jade', scene: 'ed_etage', x: 3.5, y: 4.6 } };
  assert.ok(!B.chasing(S), '07/12 : le lundi à 10 h 30, Jade est à l’école');
  S.day = 6;   // samedi
  assert.ok(B.chasing(S), 'à 10 h 30, la course a lieu');
  assert.ok(B.jadeChase(g)); const j = g.npcs.jade, c = B.bynouPos(S, 1234);
  assert.equal(j.scene, 'quartier'); assert.ok(j.walking, 'Jade court');
  assert.ok(Math.hypot(j.x - c.x, j.y - c.y) > 1 && Math.hypot(j.x - c.x, j.y - c.y) < 6, 'Jade juste derrière le chat');
  assert.ok(B.bynouAt(S, Math.floor(c.x), Math.floor(c.y), 1234));
  assert.equal(B.petBynou(g), 'caught'); assert.equal(S.inv.sucre, B.SUGAR_GIFT);
  assert.ok(!B.chasing(S), 'attrapé : plus de course aujourd’hui'); assert.equal(B.petBynou(g), 'bynou', 'ensuite, on le caresse');
  S.minute = 1000; assert.ok(!B.chasing(S), 'pas de 2e sucre le même jour'); S.day = 2; assert.ok(B.chasing(S), 'le lendemain, ça recommence');
  S.minute = 800; assert.ok(!B.chasing(S), 'pas de course à 13 h 20'); assert.equal(B.jadeChase(g), false);
  for (const [k, base] of [['confiture_baies_sucree', 'confiture_baies'], ['confiture_mures_sucree', 'confiture_mures']]) {
    assert.equal(POT_RECIPES[k].in.sucre, 1); assert.ok(POT_RECIPES[k].base);
    assert.ok(ITEMS[k].eat.e > ITEMS[base].eat.e, 'rend un peu plus');
  }
});

test('25/11 : 5 parties de black jack par jour au plus avec Franck', async () => {
  const { startBlackjack, bjLeft, BJ_PER_DAY } = await import('../src/systems/saloon.js');
  const { g, S } = makeGame({ state: { money: 1000, day: 3 } });
  const said = []; const say = l => said.push(l[0]);
  for (let k = 0; k < BJ_PER_DAY; k++) assert.notEqual(startBlackjack(g, say), 'assez');
  assert.equal(bjLeft(S), 0); assert.equal(startBlackjack(g, say), 'assez', '6e partie refusée');
  S.day = 4; assert.equal(bjLeft(S), BJ_PER_DAY, 'le lendemain, ça repart');
});
test('17/12 : grand saloon — chaque place est libre et atteignable, Ed sert par-dessus le comptoir, cancan le soir', async () => {
  const { SALOON_SEATS } = await import('../src/data/routines.js'), { ED } = await import('../src/data/npcs.js'), { blocked } = await import('../src/systems/movement.js'), { cancan } = await import('../src/systems/saloon.js'), { registerNPC, placeNPC } = await import('../src/systems/social.js');
  const { g, S } = makeGame({ state: { scene: 'bar', day: 3, minute: 800, intro: { step: 'done' } } }), vu = new Set(), q = [[22, 23]];
  while (q.length) { const [x, y] = q.pop(), k = x + ',' + y; if (vu.has(k) || blocked(S, x + .5, y + .6)) continue; vu.add(k); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  for (const p of SALOON_SEATS) assert.ok(vu.has((p.x | 0) + ',' + (p.y | 0)), JSON.stringify(p)); assert.ok(vu.has('20,2'), 'la cuisine'); assert.ok(vu.has('2,15') && vu.has('38,24'), 'bornes et toilettes');
  registerNPC(g, ED); placeNPC(g.npcs.ed, S, 480, 1140); assert.equal(g.npcs.ed.scene, 'bar'); S.x = 10.5; S.y = 7.4; S.dir = 1; let dit = 0; g.bus.on('say', () => dit++); act(g, 10, 6); assert.ok(dit, 'Ed répond');
  assert.ok(!cancan(S)); S.minute = 1200; assert.ok(cancan(S));
});
