// 24/11 (demande de l'utilisateur) : on ne passe plus au travers des habitants ni des animaux ; routes du centre-ville élargies.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { updatePlayer } from '../src/systems/movement.js';
import { bodiesNear, BODY_R } from '../src/systems/bodies.js';
import { LAYOUTS, SCENES } from '../src/world/scenes.js';

const walk = (g, keys, s = 2) => { for (let t = 0; t < s; t += 1 / 60) updatePlayer(g, 1 / 60, keys); };

test('24/11 : le héros bute sur un habitant au lieu de le traverser', () => {
  const { g, S } = makeGame({ state: { scene: 'place', x: 6.5, y: 10.5 } });
  g.npcs = { luna: { id: 'luna', scene: 'place', x: 9.5, y: 10.5 } };
  walk(g, { right: true });
  assert.ok(S.x < 9.5 - BODY_R.person + .05 && S.x > 8, `arrêté devant Luna (x = ${S.x.toFixed(2)})`);
  walk(g, { left: true }, .3); assert.ok(S.x < 8.8, 'on peut repartir en arrière');
});

test('24/11 : pareil pour les animaux de la ferme ; et on n’est jamais coincé si l’on apparaît collé à quelqu’un', () => {
  const { g, S } = makeGame({ state: { scene: 'farm', x: 12.5, y: 12.5 } });
  S.animals = [{ type: 'cow', x: 12.5, y: 14.5 }];
  assert.equal(bodiesNear(g).length, 1);
  walk(g, { down: true }); assert.ok(S.y < 14.5 - BODY_R.animal + .05, `arrêté devant la vache (y = ${S.y.toFixed(2)})`);
  S.x = 12.6; S.y = 14.4; const x0 = S.x; walk(g, { right: true }, .5); assert.ok(S.x > x0 + 1, 'on s’éloigne sans problème');
});

test('24/11 : les sorties du centre-ville font 4 cases, comme les routes voisines', () => {
  const T = SCENES.town, exits = to => T.doors.filter(d => d.to === to).length;
  assert.equal(exits('gare'), 8); assert.equal(exits('route_ville'), 8); assert.equal(exits('route_plage'), 8);   // 08/12 : centre-ville ×2
  for (const d of T.doors.filter(d => ['gare', 'route_ville', 'route_plage'].includes(d.to))) {
    assert.equal(LAYOUTS.town[d.y][d.x], 'D');
    const back = SCENES[d.to].doors.filter(o => o.to === 'town');
    assert.ok(back.some(o => Math.floor(d.spawn.x) === Math.floor(o.x) + (d.to === 'route_plage' ? 0 : d.to === 'gare' ? -2 : 1) || Math.floor(d.spawn.y) === o.y), `${d.to} : on arrive en face`);
  }
});
