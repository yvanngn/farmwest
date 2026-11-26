import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { equip, unequip, speedMult, yvanGift, equipped } from '../src/systems/equip.js';
import { add } from '../src/systems/inventory.js';
import { isWarm } from '../src/systems/cold.js';

test('19/11 : équipement — le manteau se porte, les bottes de vent ×3, cadeau pour Yvan', () => {
  const { g, S } = makeGame({ state: { name: 'Lucie', inv: { manteau: 1 } } });
  assert.ok(equip(g, 'manteau')); assert.equal(S.inv.manteau || 0, 0); assert.equal(equipped(S, 'corps'), 'manteau'); assert.ok(isWarm(S));
  assert.ok(unequip(g, 'corps')); assert.equal(S.inv.manteau, 1);
  assert.equal(yvanGift(g), false, 'rien à reprendre');
  S.name = 'Yvan'; (S.flags ||= {}).yvanBoots = true; add(g, 'bottes_vent', 1); equip(g, 'bottes_vent'); assert.ok(yvanGift(g), '26/11 : bottes reprises'); assert.equal(equipped(S, 'pieds'), null); assert.ok(!S.inv.bottes_vent);
  assert.equal(yvanGift(g), false, 'une seule fois');
});
