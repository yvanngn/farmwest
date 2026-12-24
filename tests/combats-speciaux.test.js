import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { startBattle, foeHit, heroAct, tickBattle } from '../src/systems/battle.js';
import { MOBS } from '../src/data/wild.js';
import { SPECIAUX } from '../src/data/combats.js';

const combat = (type, n = 1, st = {}) => { const { g, S } = makeGame({ state: st }); let seed = 7; g.rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); S.hp = S.maxHp = 100; const f = () => ({ type, hp: MOBS[type].hp, x: 0, y: 0 }); startBattle(g, f(), Array.from({ length: n - 1 }, f)); return { g, S, B: g.battle }; };

test('24/12 : chaque ennemi qui a un coup spécial l\'annonce un tour avant (⚠️), puis le lance', () => {
  const { g, S, B } = combat('sanglier'); const f = B.foes[0];
  foeHit(g, f); foeHit(g, f); const hp = S.hp;
  foeHit(g, f); assert.equal(f.prep, true); assert.equal(S.hp, hp, 'le tour de l’annonce, il ne frappe pas'); assert.match(B.log.at(-1), /⚠️/);
  foeHit(g, f); assert.equal(f.prep, false); assert.ok(hp - S.hp > MOBS.sanglier.atk * 1.4, 'la charge frappe fort');
});
test('24/12 : se mettre en garde divise la charge annoncée', () => {
  const a = combat('sanglier'), b = combat('sanglier');
  for (const C of [a, b]) for (let k = 0; k < 3; k++) foeHit(C.g, C.B.foes[0]);
  b.B.hero.defend = true; const ha = a.S.hp, hb = b.S.hp; foeHit(a.g, a.B.foes[0]); foeHit(b.g, b.B.foes[0]);
  assert.ok(hb - b.S.hp < (ha - a.S.hp) * .7);
});
test('24/12 : poison et saignement au début du tour du héros ; un bon repas les soigne', () => {
  const { g, S, B } = combat('reine_araignee'); const f = B.foes[0];
  for (let k = 0; k < 4; k++) foeHit(g, f); assert.ok(B.hero.etats.poison > 0);
  const hp = S.hp; B.hero.atb = .999; for (let k = 0; k < 5 && !B.turn; k++) { f.atb = -99; tickBattle(g, .01); }
  assert.ok(S.hp < hp, 'le poison ronge');
  S.inv.poisson_grille = 2; heroAct(g, { act: 'item', item: 'poisson_grille' }); assert.ok(!B.hero.etats.poison);
});
test('24/12 : étourdi, le héros perd son tour (sauf s\'il était en garde)', () => {
  const { g, B } = combat('squelette'); const f = B.foes[0];
  for (let k = 0; k < 4; k++) foeHit(g, f); assert.equal(B.hero.etats.etourdi, true);
  B.hero.atb = .999; f.atb = -99; tickBattle(g, .01); assert.equal(B.turn, false); assert.equal(B.hero.etats.etourdi, false);
});
test('24/12 : le slime se divise (renfort, 2 au plus), le bandit vole à manger et le rend à la victoire', () => {
  const s = combat('slime_v'); for (let k = 0; k < 4; k++) foeHit(s.g, s.B.foes[0]); assert.equal(s.B.foes.length, 2); assert.ok(s.B.foes[1].renfort);
  const b = combat('bandit'); b.S.inv = { poisson_grille: 1 }; for (let k = 0; k < 4; k++) foeHit(b.g, b.B.foes[0]); assert.equal(b.S.inv.poisson_grille || 0, 0);
  b.B.foes[0].hp = 1; b.B.turn = true; heroAct(b.g, { act: 'attack', target: 0 }); assert.equal(b.S.inv.poisson_grille, 1);
});
test('24/12 : faiblesses aux sorts (le feu sur un slime) et cri du boss à mi-vie', () => {
  const tir = (sort, type) => { const C = combat(type); C.S.magie = { on: true, mana: 999, max: 999 }; C.B.turn = true; const h = C.B.foes[0].hp; heroAct(C.g, { act: 'sort', sort, target: 0 }); return h - C.B.foes[0].hp; };
  assert.ok(tir('feu', 'slime_b') > tir('feu', 'golem') * 2);
  const { g, B } = combat('grand_sanglier'); const f = B.foes[0]; f.hp = f.max / 2 + 5; B.turn = true; heroAct(g, { act: 'attack', target: 0 });
  assert.equal(f.rage, true); assert.match(B.log.join(' '), /enragé/);
});
test('24/12 : tous les coups spéciaux visent des ennemis qui existent', () => { for (const k of Object.keys(SPECIAUX)) assert.ok(MOBS[k], k); });
