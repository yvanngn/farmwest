import { test } from 'node:test';
import assert from 'node:assert/strict';
import { examineText } from '../src/systems/examine.js';
import { defaultState } from '../src/core/state.js';

test('27/11 (lot 1, [24]) : couper un arbre de la forêt ne fait plus dire « un grand arbre de la forêt… »', () => {
  const S = defaultState(); S.scene = 'foret';
  assert.equal(examineText(S, 0, 0), null);
});
