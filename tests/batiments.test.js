import test from 'node:test';
import assert from 'node:assert/strict';
import { entranceTile } from '../src/systems/entree.js';
import { TOWN_B, LAYOUTS } from '../src/world/scenes.js';
import { BAT_FERMES } from '../src/data/batiments.js';

test('banque et poste : sur le plan, porte accessible, texte dans le registre', () => {
  for (const k of Object.keys(BAT_FERMES)) {
    const b = TOWN_B[k], x = b.x + (b.w >> 1);
    assert.equal(LAYOUTS.town[b.y + b.h - 1][x], k);
    assert.equal(LAYOUTS.town[b.y + b.h][x], '.');
    assert.deepEqual(entranceTile('town', b.x, b.y), { tx: x, ty: b.y + b.h - 1 }, k);
    assert.ok(BAT_FERMES[k].msg && BAT_FERMES[k].name);
  }
});
