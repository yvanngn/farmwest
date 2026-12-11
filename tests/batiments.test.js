import test from 'node:test';
import assert from 'node:assert/strict';
import { entranceTile } from '../src/systems/entree.js';
import { TOWN_B, LAYOUTS, townDoorX } from '../src/world/scenes.js';
import { BAT_FERMES } from '../src/data/batiments.js';

test('banque et poste : sur le plan, porte accessible, texte dans le registre', () => {
  for (const k of Object.keys(BAT_FERMES)) {
    const b = TOWN_B[k], x = townDoorX(b);   // 11/12 : sous la porte dessinée
    assert.equal(LAYOUTS.town[b.y + b.h - 1][x], k);
    assert.equal(LAYOUTS.town[b.y + b.h][x], '.');
    assert.deepEqual(entranceTile('town', b.x, b.y), { tx: x, ty: b.y + b.h - 1 }, k);
    assert.ok(BAT_FERMES[k].msg && BAT_FERMES[k].name);
  }
});
import { SCENES } from '../src/world/scenes.js';
import { entranceTile as ent2 } from '../src/systems/entree.js';
test('gare : on entre par la façade, le hall a un guichet et des bancs', () => {
  assert.deepEqual(ent2('gare', 9, 2), { tx: 10, ty: 4 });
  const L = LAYOUTS.shop_gare;
  assert.ok(L.some(r => r.includes('K')) && L.some(r => r.includes('B')));
  assert.equal(SCENES.shop_gare.doors[0].to, 'gare');
});
