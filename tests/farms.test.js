import { test } from 'node:test';
import { QUARRY_DOOR_S, QUARRY_H } from '../src/world/scenes.js';
import assert from 'node:assert/strict';
import { makeGame, seq } from './helpers.js';
import { act } from '../src/systems/actions.js';
import { neighborLot } from '../src/systems/farms.js';
import { setFarmLot, isSolid } from '../src/world/map.js';

test('19/11 : nouvelle disposition des fermes (principale au nord de la place, 3 fermes à l’ouest)', () => {
  assert.equal(neighborLot(0, 'W'), 2); assert.equal(neighborLot(2, 'N'), 3); assert.equal(neighborLot(2, 'S'), 1); assert.equal(neighborLot(1, 'E'), null, 'à l’est de la ferme du Sud-Ouest : la place');
  const { g, S } = makeGame({ state: { farmLot: 0, scene: 'farm', x: 1.6, y: 18.5 } }); setFarmLot(0);
  assert.equal(isSolid(S, 0, 18), false, 'passage dans la falaise à l’ouest (au milieu)');
  assert.equal(act(g, 0, 18), 'door'); assert.equal(S.scene, 'farm:2');
  assert.equal(act(g, 15, 0), 'door'); assert.equal(S.scene, 'farm:3');
  assert.equal(act(g, 47, 18), 'door'); assert.equal(S.scene, 'carriere', 'à l’est de la ferme du Nord-Ouest : la carrière (26/11 : ferme voisine en 48 × 36)');
  assert.equal(act(g, QUARRY_DOOR_S, QUARRY_H - 1), 'door'); assert.equal(S.scene, 'farm', 'au sud de la carrière : ma ferme');
  S.scene = 'farm:2'; assert.equal(act(g, 16, 35), 'door'); assert.equal(S.scene, 'farm:1');
  assert.equal(act(g, 47, 18), 'door'); assert.equal(S.scene, 'place');
  assert.equal(act(g, 0, 8), 'door'); assert.equal(S.scene, 'farm:1');
  S.scene = 'farm:1'; act(g, 0, 18); assert.equal(S.scene, 'farm:1', 'pas de sortie à l’ouest');
  setFarmLot(1); S.farmLot = 1; S.scene = 'farm'; assert.equal(isSolid(S, 0, 18), true, 'ferme du Sud-Ouest : falaise à l’ouest');
  setFarmLot(0);
});
test('19/11 : seule la ferme principale a une cabane ; ailleurs un tas de planches qui coûte le double', async () => {
  const { needOf, isPlankPile } = await import('../src/systems/repair.js');
  const { REPAIRS } = await import('../src/data/repairs.js');
  const { LAYOUTS } = await import('../src/world/scenes.js');
  assert.equal(isPlankPile({ farmLot: 0 }), false); assert.equal(isPlankPile({ farmLot: 2 }), true);
  assert.equal(needOf({ farmLot: 3 }, 'house').wood, REPAIRS.house.need.wood * 2);
  assert.equal(needOf({ farmLot: 3 }, 'grange').wood, REPAIRS.grange.need.wood);
  assert.ok(LAYOUTS['farm:0'].join('').includes('H')); for (const l of [1, 2, 3]) assert.ok(!LAYOUTS['farm:' + l].join('').includes('H') && LAYOUTS['farm:' + l].join('').includes('K'));
});


// 22/11 : de l'arrivée (devant la ferme) jusqu'à la carrière au nord, le chemin central est libre : ni étang, ni portail,
// ni barrière en travers ; et la barrière du nord n'est pas dessinée sur le passage.
import { blocked as _blocked } from '../src/systems/movement.js';
import { isFarmFence as _ff, setFarmLot as _sl } from '../src/world/map.js';
import { defaultState as _ds } from '../src/core/state.js';
test('ferme principale : chemin libre de la sortie sud à la carrière', () => {
  _sl(0); const S = _ds(); S.scene = 'farm'; S.farmLot = 0;
  for (let y = 35.7; y > 0.3; y -= .2) assert.ok(!_blocked(S, 16.5, y), 'bloqué en y = ' + y.toFixed(1));
  for (const x of [15, 16, 17]) assert.equal(_ff(x, 0), false, 'barrière sur le passage en x = ' + x);
});

test('25/11 : en multijoueur, ferme tirée au hasard parmi les libres ; en solo, la ferme principale', async () => {
  const { homeLot } = await import('../src/systems/intro.js');
  const solo = makeGame({ rnd: seq(0.9) }).g; solo.S.game = { mode: 'solo' };
  assert.equal(homeLot(solo), 0, 'solo : ferme principale');
  const { g } = makeGame({ rnd: seq(0.9) }); g.S.game = { mode: 'multi' }; g.others = { a: { farmLot: 0, name: 'A' } };
  const lot = homeLot(g); assert.notEqual(lot, 0, 'jamais une ferme prise'); assert.equal(lot, 3, 'tirage : la dernière des fermes libres (1, 2, 3) avec 0,9');
  g.rnd = seq(0); assert.equal(homeLot(g), 1);
});

// 26/11 (bug du multijoueur) : la ferme d'un voisin a la même taille et la même forme que chez son propriétaire : les deux
// joueurs sont aux mêmes coordonnées et se voient.
test('26/11 : ferme d’un voisin = même forme que chez lui (48 × 36, mêmes sorties, même arrivée)', async () => {
  const { SCENES, LAYOUTS } = await import('../src/world/scenes.js'), { arrival } = await import('../src/systems/farms.js');
  const { CFG } = await import('../src/config.js');
  for (const l of [0, 1, 2, 3]) { assert.equal(SCENES['farm:' + l].W, CFG.W); assert.equal(SCENES['farm:' + l].H, CFG.H); assert.equal(LAYOUTS['farm:' + l].length, CFG.H); }
  const own = { farmLot: 2 }, visitor = { farmLot: 0 };
  for (const d of ['N', 'S', 'E', 'W']) assert.deepEqual(arrival(own, 2, d), arrival(visitor, 2, d), 'même point d’arrivée ' + d);
  assert.equal(LAYOUTS['farm:2'][24][11], 'w', 'l’étang au même endroit');
});
