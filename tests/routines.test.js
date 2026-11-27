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
test('27/11 (nuit) : les habitants marchent d’un lieu à l’autre (par les portes, sur des cases libres)', async () => {
  const { walkBetween, scenePath, WALK_MIN } = await import('../src/systems/npcwalk.js');
  const { g } = makeGame({ state: { day: 3, minute: 780 + WALK_MIN / 4, weather: 'sun' } });
  const chef = { ...N.CHEF }; placeNPC(chef, g.S, 480, 1140);
  assert.ok(chef.walking, 'le Maire part se promener en forêt'); assert.equal(chef.scene, 'town', 'il sort d’abord de la ville');
  g.S.minute = 780 + WALK_MIN * .75; placeNPC(chef, g.S, 480, 1140); assert.equal(chef.scene, 'foret');
  g.S.minute = 780 + WALK_MIN + 1; placeNPC(chef, g.S, 480, 1140); assert.equal(chef.walking, false, 'arrivé');
  const P = scenePath('quartier', { x: 8.5, y: 6.6 }, { x: 26.5, y: 15.6 });
  for (const p of P.slice(1, -1)) assert.equal(isSolid({ scene: 'quartier', objs: {} }, Math.floor(p.x), Math.floor(p.y)), false);
  const w = walkBetween({ scene: 'luna', x: 5.5, y: 4.6 }, { scene: 'quartier', x: 9.5, y: 7.4 }, .25);
  assert.equal(w.scene, 'luna', 'd’abord dans sa maison, vers la porte');
  assert.equal(walkBetween({ scene: 'luna', x: 5.5, y: 4.6 }, { scene: 'quartier', x: 9.5, y: 7.4 }, .75).scene, 'quartier');
});
test('27/11 (nuit) : goûts complétés, cadeau d’anniversaire triple', async () => {
  const { registerNPC, gift, tasteOf, GIFT_PTS, isBirthday } = await import('../src/systems/social.js');
  const { BIRTHDAYS } = await import('../src/data/birthdays.js');
  assert.equal(tasteOf(N.JADE, 'coca'), 'adore'); assert.equal(tasteOf(N.HAILEY, 'berry_cooked'), 'aime', 'les goûts d’origine passent avant');
  const [se, d] = BIRTHDAYS.luna, { g } = makeGame({ state: { season: se, day: d, inv: { bread: 2 } } });
  registerNPC(g, N.LUNA); assert.ok(isBirthday('luna', g.S));
  const lines = []; g.bus.on('say', x => lines.push(...x.lines));
  gift(g, 'luna', 'bread', (gg, id, n) => { gg.S.inv[id] += n; });
  assert.equal(g.S.social.luna.points, GIFT_PTS.aime * 3); assert.match(lines[0], /anniversaire/);
});
test('27/11 (nuit) : scène de cœurs à 3 cœurs, une seule fois, avec un cadeau', async () => {
  const { registerNPC, talk, POINTS_PER_HEART } = await import('../src/systems/social.js');
  const { g } = makeGame({ state: { inv: {} } });
  registerNPC(g, N.HAILEY); g.S.social.hailey.points = 3 * POINTS_PER_HEART;
  const says = []; g.bus.on('say', d => says.push(d));
  talk(g, 'hailey'); assert.match(says[0].title, /💞/); says[0].onEnd();
  assert.equal(g.S.inv.tisane, 1); assert.deepEqual(g.S.social.hailey.scenes, [3]);
  g.S.social.hailey.talked = false; talk(g, 'hailey'); assert.ok(!/💞/.test(says[1].title || ''), 'pas deux fois');
});
