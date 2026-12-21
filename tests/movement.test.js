// 21/12 : on se réveillait dans le lit de la clinique sans pouvoir en sortir
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blocked, tryMove } from '../src/systems/movement.js';
test('21/12 : coincé dans un meuble, on peut en sortir', () => {
  const S = { scene: 'clinique', x: 16, y: 6.8 }; assert.ok(blocked(S, S.x, S.y), 'dans le lit');
  for (let k = 0; k < 40; k++) tryMove(S, .1, 0); assert.ok(!blocked(S, S.x, S.y), 'sorti du lit');
  const x = S.x; for (let k = 0; k < 40; k++) tryMove(S, -.1, 0); assert.ok(!blocked(S, S.x, S.y), 'et on ne rentre plus dedans'); assert.ok(S.x < x);
});
