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
  S.weather = 'rain'; assert.equal(routineKey('chef', S), 'maison', '07/12 : sous la pluie, chacun reste chez soi');
  const { g } = makeGame({ state: { day: 6, minute: 650, weather: 'rain' } });
  const chef = { ...N.CHEF }; placeNPC(chef, g.S, 480, 1140); assert.equal(chef.scene, 'ranch_maison');
  S.day = 3; S.minute = 1000; assert.equal(routineKey('cuistot', S), 'travail', 'sous la pluie, au travail sous un toit');
  assert.equal(routineKey('franck', S), 'maison', 'son « travail » est dehors : il rentre');
});
test('07/12 : Ed tient le saloon le week-end (9 h – 22 h) et se repose le lundi', () => {
  const { S } = makeGame({ state: { day: 6, minute: 600, weather: 'sun' } });
  assert.equal(routineKey('ed', S), 'travail', 'samedi 10 h');
  S.minute = 1330; assert.equal(routineKey('ed', S), 'maison', 'samedi 22 h 10');
  S.day = 1; S.minute = 800; assert.notEqual(routineKey('ed', S), 'travail', 'lundi : repos');
  S.day = 2; assert.equal(routineKey('ed', S), 'travail', 'mardi : au saloon');
});
test('07/12 : trajets — route la plus courte de zone en zone, Lony de l’école au buisson à pied', async () => {
  const { cheminZones, walkBetween, trajetMin, doorOf, PAS } = await import('../src/systems/npcwalk.js');
  const Z = cheminZones('ecole', 'buisson'); assert.ok(Z && Z[0] === 'ecole' && Z.at(-1) === 'buisson' && Z.includes('clairiere'), JSON.stringify(Z));
  const a = { scene: 'ecole', x: 8, y: 4.6 }, b = { scene: 'buisson', x: 1.5, y: 2.6 }, D = trajetMin(a, b);
  assert.ok(D > 24, 'au pas, plus long qu’un petit trajet');
  const vus = new Set(); for (let u = 0; u < 1; u += .01) vus.add(walkBetween(a, b, u).scene);
  for (const z of Z) assert.ok(vus.has(z), `on le voit passer par ${z}`);
  const d = doorOf('town', 'none', { x: 62, y: 25 }), T = (await import('../src/world/scenes.js')).SCENES.town.doors[0];
  assert.ok(!(Math.floor(d.x) === T.x && Math.floor(d.y) === T.y) || T.to !== 'ecole', 'sans route, plus par la porte de l’école');
  assert.ok(PAS > 0);
});
test('07/12 : Ivan va à pied du musée à la bibliothèque', async () => {
  const { placeAtCounter } = await import('../src/systems/counters.js');
  const { S } = makeGame({ state: { day: 2, minute: 1085, weather: 'sun' } }), n = { id: 'ivan' };
  placeAtCounter(n, S, null); assert.ok(n.walking, 'à 18 h 05, il marche');
  S.minute = 1140; placeAtCounter(n, S, null); assert.equal(n.scene, 'shop_library'); assert.equal(n.walking, false);
});
test('27/11 (nuit) : routines — au saloon, chacun sa place', () => {
  const seats = Object.keys(ROUTINES).map(id => { const p = routineSpot(ALL.find(x => x.id === id), 'saloon'); return p.x + ',' + p.y; });
  assert.equal(new Set(seats).size, seats.length);
});
test('27/11 (nuit) : les habitants marchent d’un lieu à l’autre (par les portes, sur des cases libres)', async () => {
  const { walkBetween, scenePath } = await import('../src/systems/npcwalk.js'), { ROUTINE_MAX_MIN } = await import('../src/systems/social.js');
  const { g } = makeGame({ state: { day: 3, minute: 782, weather: 'sun' } });
  const chef = { ...N.CHEF }; placeNPC(chef, g.S, 480, 1140);
  assert.ok(chef.walking, 'le Maire part se promener en forêt'); assert.equal(chef.scene, 'town', 'il sort d’abord de la ville');
  g.S.minute = 780 + ROUTINE_MAX_MIN - 1; placeNPC(chef, g.S, 480, 1140); assert.equal(chef.scene, 'foret');
  g.S.minute = 780 + ROUTINE_MAX_MIN + 1; placeNPC(chef, g.S, 480, 1140); assert.equal(chef.walking, false, 'arrivé');
  const P = scenePath('quartier', { x: 8.5, y: 6.6 }, { x: 26.5, y: 15.6 });
  for (const p of P.slice(1, -1)) assert.equal(isSolid({ scene: 'quartier', objs: {} }, Math.floor(p.x), Math.floor(p.y)), false);
  const w = walkBetween({ scene: 'luna', x: 5.5, y: 4.6 }, { scene: 'quartier', x: 9.5, y: 7.4 }, .25);
  assert.equal(w.scene, 'luna', 'd’abord dans sa maison, vers la porte');
  assert.equal(walkBetween({ scene: 'luna', x: 5.5, y: 4.6 }, { scene: 'quartier', x: 9.5, y: 7.4 }, .9).scene, 'quartier')   // 12/12 : meubles ×2, le trajet dans la maison est plus long;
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
