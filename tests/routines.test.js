import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import * as N from '../src/data/npcs.js';
import { ROUTINES } from '../src/data/routines.js';
import { routineKey, routineSpot, placeNPC } from '../src/systems/social.js';
import { isSolid } from '../src/world/map.js';
import { LAYOUTS } from '../src/world/scenes.js';

const ALL = Object.values(N).filter(v => v && v.id && v.name);
// 27/11 (nuit, chantier « Habitants vivants ») : chaque habitant a sa journée.
test('27/11 (nuit) : routines — chaque lieu de chaque habitant est une case libre de sa scène', () => {
  for (const id in ROUTINES) {
    const n = ALL.find(x => x.id === id); assert.ok(n, id);
    for (const k of ['place', 'dimanche', 'saloon'])   // (maison, travail, balade : leurs places d'avant)
    {
      const p = routineSpot(n, k); if (p.scene === 'none' || !LAYOUTS[p.scene]) continue;
      assert.equal(isSolid({ scene: p.scene, objs: {} }, Math.floor(p.x), Math.floor(p.y)), false, `${id} / ${k} : ${p.scene} ${p.x},${p.y}`);
    }
  }
});
test('27/11 (nuit) : routines — semaine, week-end, nuit et pluie', () => {
  const { S } = makeGame({ state: { day: 3, minute: 600, weather: 'sun' } });
  assert.equal(routineKey('jojo', S), 'travail');
  S.minute = 1300; assert.equal(routineKey('jojo', S), 'absent', 'la nuit, il rentre');
  S.day = 6; S.minute = 650; assert.equal(routineKey('chef', S), 'place', 'samedi : sur la place');
  S.weather = 'rain'; assert.equal(routineKey('chef', S), 'saloon', 'sous la pluie : au saloon');
  const { g } = makeGame({ state: { day: 6, minute: 650, weather: 'rain' } });
  const chef = { ...N.CHEF }; placeNPC(chef, g.S, 480, 1140); assert.equal(chef.scene, 'bar');
});
test('27/11 (nuit) : routines — au saloon, chacun sa place', () => {
  const seats = Object.keys(ROUTINES).map(id => { const p = routineSpot(ALL.find(x => x.id === id), 'saloon'); return p.x + ',' + p.y; });
  assert.equal(new Set(seats).size, seats.length);
});
