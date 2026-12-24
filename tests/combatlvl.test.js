import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { combatLvl, gainCombat, COMBAT_XP, bonusForce, bonusDef } from '../src/systems/combatlvl.js';
import { heroAtk } from '../src/systems/battle.js';
import { PATTERNS } from '../src/data/patterns.js';
import { IGOR_FORGE_RECETTES } from '../src/data/igor.js';
import { ITEMS } from '../src/data/items.js';

test('24/12 : niveau de combat à part, de 1 à 10, +8 PV +3 MP +1 force +1 défense par niveau', () => {
  const { g, S } = makeGame(); assert.equal(combatLvl(S), 1);
  const a0 = heroAtk(S); S.magie = { on: true, mana: 30, max: 30 };
  gainCombat(g, COMBAT_XP[3]); assert.equal(combatLvl(S), 3);
  assert.equal(S.maxHp, 116); assert.equal(S.magie.max, 36); assert.equal(heroAtk(S), a0 + 2); assert.equal(bonusDef(S), 2);
  gainCombat(g, 99999); assert.equal(combatLvl(S), 10); assert.equal(S.maxHp, 172); assert.equal(bonusForce(S), 9);
});
test('24/12 : armures de fer, de nickel et de cobalt à forger, de plus en plus chères', () => {
  const L = ['p_armure_fer', 'p_armure_nickel', 'p_armure_cobalt'].map(k => PATTERNS[k]);
  assert.ok(L.every(p => p && IGOR_FORGE_RECETTES[p.recipe] && ITEMS[p.recipe]));
  assert.ok(L[0].price < L[1].price && L[1].price < L[2].price);
  assert.ok(ITEMS.armure_fer.def < ITEMS.armure_nickel.def && ITEMS.armure_nickel.def < ITEMS.armure_cobalt.def && ITEMS.armure_cobalt.def < ITEMS.armure_ecailles.def);
});
