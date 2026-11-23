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
  for (const c of 'KXJQ') assert.ok(L.includes(c), c);
  const { g, S } = makeGame({ state: { scene: 'bar', intro: { step: 'done' } } });
  assert.equal(act(g, 13, 1), 'locked', 'la cuisine est fermée pour l’instant');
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
  const { g, S } = makeGame({ state: { minute: 600, scene: 'quartier', intro: { step: 'done' } } });
  const p = bynouPos(S); assert.equal(p.scene, 'quartier');
  assert.ok(bynouAt(S, Math.floor(p.x), Math.floor(p.y)));
  assert.equal(act(g, Math.floor(p.x), Math.floor(p.y)), 'bynou');
  S.minute = 1300; assert.equal(bynouPos(S), null, 'rentré le soir');
});
