import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { act } from '../src/systems/actions.js';
import { isSolid } from '../src/world/map.js';
import { tileAt } from '../src/world/scenes.js';
import { NPCS } from '../src/data/npcs.js';
import '../src/world/agrandir-npcs.js';
import { vireTick } from '../src/systems/riviere.js';

test('23/12 : on entre chez Myst par la porte dessinée (à droite) comme par l\'ancienne', () => {
  for (const x of [5, 7]) { const { g, S } = makeGame({ state: { scene: 'quartier', x: x + .5, y: 27.5, dir: 1, level: 5 } }); assert.equal(act(g, x, 26), 'door'); assert.equal(S.scene, 'myst'); }
});
test('23/12 : on marche sur le tapis de Franck ; Franck se tient au salon, sur une case libre', () => {
  const { S } = makeGame({ state: { scene: 'franck' } });
  let n = 0; for (let y = 0; y < 27; y++) for (let x = 0; x < 40; x++) if (tileAt('franck', x, y) === 'R') { n++; assert.equal(isSolid(S, x, y), false); }
  assert.ok(n > 0);
  const p = NPCS.franck.inside; assert.equal(tileAt('franck', Math.floor(p.x), Math.floor(p.y)), '.'); assert.ok(p.y > 15);
});
test('23/12 : un virevoltant reste dans sa zone et se retrouve en revenant', () => {
  const { g, S } = makeGame({ state: { scene: 'quartier', x: 20, y: 15, weather: 'sun', season: 1 } });
  g.vire = { scene: 'quartier', x: 14, y: 15, vx: 2, t: 0 };
  S.scene = 'rondpoint'; vireTick(g, .01); assert.ok(!g.vire || g.vire.scene !== 'quartier');
  S.scene = 'quartier'; vireTick(g, .01); assert.ok(g.vire && g.vire.scene === 'quartier');
});
