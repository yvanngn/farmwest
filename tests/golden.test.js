// 22/12 : les bouteilles du Golden Richard : une lettre par bouteille, jamais deux fois, au musée
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { bouteilleDuJour, goldenAct, rivage } from '../src/systems/golden.js';
import { LETTRES } from '../src/data/golden.js';
import { RELICS, COLLECTIONS } from '../src/data/relics.js';
test('rivages au port et à la plage ; lettres dans les reliques du musée', () => {
  assert.ok(rivage('plage').length > 10); assert.ok(rivage('port').length > 3);
  for (const l of LETTRES) assert.ok(RELICS[l.id]); assert.ok(COLLECTIONS.find(C => C.id === 'golden'));
});
test('toutes les lettres finissent par arriver, une seule bouteille par jour', () => {
  const { g, S } = makeGame({ state: {} }); let n = 0;
  for (let d = 0; d < 400 && n < LETTRES.length; d++) { S.year = 1 + (d / 120 | 0); S.season = (d / 30 | 0) % 4; S.day = 1 + d % 30;
    const b = bouteilleDuJour(S); if (!b) continue; S.scene = b.sc; assert.equal(goldenAct(g, b.x, b.y), 'bouteille'); n++; assert.equal(goldenAct(g, b.x, b.y), null); }
  assert.equal(n, LETTRES.length); assert.equal(new Set(S.museum.found).size, S.museum.found.length);
});
