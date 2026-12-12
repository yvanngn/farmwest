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

// 12/12 (l'utilisateur : « Igor va à la fête en saccade ; audite les routines pour que ce soit toujours fluide ») :
// chaque habitant, 7 jours (fête d'accueil comprise) puis la veille, le jour et le lendemain de chaque fête de l'année, 10 pas par minute : jamais de saut dans une même scène, jamais bloqué en marche.
test('12/12 : audit — tous les habitants se déplacent sans saut ni blocage (semaine 1 et toutes les fêtes)', async () => {
  const { FETES } = await import('../src/systems/fetes.js');
  const JOURS = [1, 2, 3, 4, 5, 6, 7].map(d => [0, d]);
  for (const F of Object.values(FETES)) for (const d of [F.jour - 1, F.jour, F.jour + 1]) if (d >= 1 && d <= 30) JOURS.push([F.saison, d]);
  const { placeSmooth, finSmooth } = await import('../src/systems/npcwalk.js');
  const { fetePlace } = await import('../src/systems/fete.js');
  const { g, S } = makeGame({ state: { day: 1, minute: 360, weather: 'sun' } }); { const { registerNPC } = await import('../src/systems/social.js'); for (const n of ALL) registerNPC(g, n); }
  assert.ok(Object.keys(g.npcs || {}).length > 10, 'des habitants à suivre');
  const SC = (await import('../src/world/scenes.js')).SCENES, sauts = new Map(), bloque = new Map(), pas = new Map();
  for (let j = 0; j < JOURS.length; j++) for (let m = 360; m < 1440; m++) for (let k = 0; k < 10; k++) {
    const [sa, d] = JOURS[j]; S.season = sa; S.day = d; S.minute = m; const t = m + k / 10 + j * 1e4, tr = (j * 1440 + m + k / 10);
    for (const id in g.npcs) { const n = g.npcs[id]; placeSmooth(n, t, () => placeNPC(n, S), () => { S.minute = m + 1; try { placeNPC(n, S); } finally { S.minute = m; } }, tr); }
    const q = (await import('../src/systems/fete.js')).feteQ(S); q.on = sa === 0 && d === 2 && m >= 600 && m < 900;   // la fête d'accueil le 2e jour, 10 h – 15 h
    fetePlace(g);
    for (const id in g.npcs) { const n = g.npcs[id], a = m === 360 && k === 0 ? null : n._last ? { ...n._last } : null; finSmooth(n, t, tr);   // (le matin : la nuit est passée)
      if (a && a.scene !== n.scene && a.scene !== 'none' && n.scene !== 'none' && SC[n.scene] && !(SC[n.scene].doors || []).some(o => Math.hypot(o.x + .5 - n.x, o.y + .5 - n.y) < 4) && !sauts.has(id)) sauts.set(id, `saison ${sa} jour ${d} ${m} min : apparaît en ${n.scene} ${n.x.toFixed(1)},${n.y.toFixed(1)} (venait de ${a.scene})`);
      if (a && a.scene === n.scene && n.scene !== 'none') { const dd = Math.hypot(a.x - n.x, a.y - n.y), av = pas.get(id) || 0; pas.set(id, dd); if (dd > 2.5 && dd > 2.5 * Math.max(.3, av) && !sauts.has(id))   /* saut = pas soudain bien plus grand que le précédent (une marche rapide régulière n'en est pas un) */ sauts.set(id, `saison ${sa} jour ${d} ${m} min : ${n.scene} ${a.x.toFixed(1)},${a.y.toFixed(1)} → ${n.x.toFixed(1)},${n.y.toFixed(1)}`); }
      if (n.glide && tr - n.glide.t0 > 41 && !bloque.has(id)) bloque.set(id, `saison ${sa} jour ${d} ${m}`); }
  }
  assert.deepEqual([...sauts].map(([i, s]) => i + ' : ' + s), [], 'sauts');
  assert.deepEqual([...bloque].map(([i, s]) => i + ' : ' + s), [], 'bloqués');
});
