import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { NPCS, HARRY, IGOR } from '../src/data/npcs.js';
import { registerNPC, placeNPC } from '../src/systems/social.js';
import { counterOpen, counterClosed, isSunday, hoursOf, COUNTER_FROM, COUNTER_TO } from '../src/systems/counters.js';
import { WALK_MIN } from '../src/systems/npcwalk.js';
import { act } from '../src/systems/actions.js';
import { readFileSync } from 'node:fs';

test('27/11 (lot 4, [4]) : un vendeur à son comptoir n’est nulle part ailleurs, toute la journée, toute la semaine', () => {
  const { g, S } = makeGame(); for (const n of [IGOR, HARRY, NPCS.sara]) registerNPC(g, n);
  for (let d = 1; d <= 7; d++) for (let m = 360; m < 1500; m += 10) {
    S.day = d; S.minute = m;
    for (const [id, shop] of [['igor', 'forge'], ['harry', 'carpenter'], ['sara', 'animals']]) { const [a, b] = hoursOf(shop);   // 02/12 : chaque boutique a ses horaires
      if ((m >= a && m < a + WALK_MIN) || (m >= b && m < b + WALK_MIN)) continue;   // 01/12 : à l'ouverture et à la fermeture, il marche entre la porte et son comptoir
      const n = g.npcs[id]; placeNPC(n, S, 480, 1140);
      const atShop = String(n.scene).startsWith('shop_');
      assert.equal(atShop, counterOpen(S, shop), `${id}, jour ${d}, ${m} min`); }
  }
  const R = readFileSync(new URL('../src/render/renderer.js', import.meta.url), 'utf8');
  assert.ok(!R.includes('{ igor: IGOR, harry: HARRY }[SHOP_VENDOR'), 'plus de vendeur dessiné en double derrière le comptoir');
});

test('27/11 (lot 4, [4]) : on n’achète qu’aux heures d’ouverture (9 h – 18 h, pas le dimanche), vendeur derrière', () => {
  const { g, S, toasts } = makeGame({ state: { scene: 'shop_carpenter', x: 8.5, y: 6.4, minute: 600, day: 1 } }); registerNPC(g, HARRY);   // 12/12 : boutique doublée (comptoir en (3..14, 4..5))
  placeNPC(g.npcs.harry, S, 480, 1140); assert.equal(act(g, 12, 4), 'talk', '17/12 : il propose d’abord sa quête'); S.qnon = { harry: 1 }; assert.equal(act(g, 12, 4), 'carpenter');
  S.minute = 1100; placeNPC(g.npcs.harry, S, 480, 1140); assert.equal(act(g, 12, 4), 'closed'); assert.match(toasts().at(-1), /9 h et 18 h/);
  S.minute = 600; S.day = 7; assert.ok(isSunday(S)); assert.equal(act(g, 12, 4), 'closed'); assert.match(toasts().at(-1), /dimanche/);
  S.day = 1; S.coopJob = { wood: 0, stone: 0 }; placeNPC(g.npcs.harry, S, 480, 1140); assert.equal(counterClosed(S, 'carpenter', g.npcs), '🔒 Harry Fordson n’est pas là.', 'sur le chantier du poulailler');
});

test('27/11 (lot 4, [6]) : chaque comptoir a son habitant, à ses heures (bibliothèque 12 h – 23 h ; Ivan lit le soir près de Mary)', async () => {
  const { placeAtCounter, michouSees, ukuleleDay } = await import('../src/systems/counters.js');
  const { SUZIE, GERALD, MIKOU, MICHOU, IVAN, MARY } = await import('../src/data/npcs.js');
  // 27/11 (nuit) : hors des heures, un habitant qui a une routine n'est plus mis « nulle part » ici (sa routine le place) → « none »
  const at = (n, S, door) => { const c = { ...n }; placeAtCounter(c, S, door); return c.scene ?? 'none'; };
  const S = { day: 1, season: 0, year: 1, minute: 600, quests: {} }, door = { x: 40, y: 7 };
  S.minute = 660; assert.equal(at(GERALD, S), 'shop_butcher'); S.minute = 600;   // 02/12 : la boucherie ouvre à 10 h assert.equal(at(MIKOU, S), 'shop_fishmonger'); assert.equal(at(SUZIE, S), 'shop_bakery');
  assert.equal(at(IVAN, S), 'musee_int'); assert.equal(at(MARY, S), 'none', 'la bibliothèque ouvre à midi');
  S.minute = 20 * 60; assert.equal(at(MARY, S), 'shop_library'); assert.equal(at(IVAN, S), 'shop_library', 'le soir, Ivan lit à la bibliothèque'); assert.equal(at(GERALD, S), 'none');
  S.minute = 23 * 60 + 30; assert.equal(at(MARY, S), 'none');
  // Michou : 3 jours par semaine devant sa boutique ; il rentre dès qu’il nous voit
  const days = [1, 2, 3, 4, 5, 6].filter(d => ukuleleDay({ ...S, day: d })); assert.equal(days.length, 3);
  const T = { ...S, day: days[0], minute: 600, scene: 'town', x: 0, y: 0 };
  assert.equal(at(MICHOU, T, door), 'town', 'il joue du ukulélé dehors');
  T.x = 40; T.y = 9; assert.equal(michouSees(T, door), true); assert.equal(at(MICHOU, T, door), 'shop_general', 'il rentre');
});

test('27/11 (lot 4, [6]) : magasin général — bois, pierres, fleurs communes, blé, maïs et 5 graines de légumes par saison', async () => {
  const { SHOPS } = await import('../src/data/shops.js'), { VEGGIES, seasonSeeds } = await import('../src/data/veggies.js'), { ITEMS } = await import('../src/data/items.js'), { CROPS } = await import('../src/data/crops.js');
  for (const id of ['wood', 'stone', 'paquerette', 'coquelicot', 'bleuet', 'wheat_seed', 'corn_seed']) { assert.ok(SHOPS.stall.sells.includes(id), id); assert.ok(ITEMS[id].buy > 0, id); }
  for (let s = 0; s < 4; s++) { const L = seasonSeeds(s); assert.equal(L.length, 5, 'saison ' + s); for (const id of L) { assert.ok(ITEMS[id] && ITEMS[id].seed && CROPS[ITEMS[id].seed], id); } }
  const { g, S } = makeGame({ state: { money: 500, season: 1, inv: {} } }); const { buy } = await import('../src/systems/economy.js');
  assert.equal(buy(g, 'radis_seed'), false, 'pas de radis en été'); assert.ok(buy(g, 'tomate_seed') !== false);
});

test('01/12 : un vendeur entre par la porte de sa boutique à l’ouverture et en sort à la fermeture, il n’apparaît pas d’un coup', async () => {
  // 02/12 : Mikou (9 h – 18 h ; le boucher ouvre maintenant de 10 h à 19 h)
  const { placeAtCounter } = await import('../src/systems/counters.js'), { MIKOU } = await import('../src/data/npcs.js');
  const S = { day: 1, season: 0, year: 1, minute: COUNTER_FROM, quests: {} }, at = () => { const c = { ...MIKOU }; placeAtCounter(c, S, null); return c; };
  assert.equal(at().scene, 'none', 'pas encore entré'); S.minute = COUNTER_FROM + WALK_MIN * .75; const w = at();
  assert.equal(w.scene, 'shop_fishmonger'); assert.equal(w.walking, true, 'il marche vers son comptoir');
  S.minute = COUNTER_FROM + WALK_MIN + 1; assert.equal(at().walking, false, 'arrivé');
  S.minute = COUNTER_TO + 1; assert.equal(at().scene, 'shop_fishmonger', 'il se dirige vers la porte'); S.minute = COUNTER_TO + WALK_MIN + 1; assert.equal(at().scene ?? 'none', 'none', 'sa routine reprend la main');
});

test('01/12 : Suzie vient de chez elle à l’étal à pied (7 h → 7 h 24) et rentre à pied (19 h → 19 h 24) ; Rouky marche jusqu’à son poste', async () => {
  const E = await import('../src/systems/etal.js');
  const S = { day: 1, season: 0, year: 1, minute: 430, quests: {} };
  assert.ok(E.suzieWalking(S).in && !E.suzieAtStand(S), 'en route vers l’étal');
  S.minute = 7 * 60 + E.SUZIE_WALK; assert.equal(E.suzieWalking(S), null); assert.ok(E.suzieAtStand(S), 'arrivée à l’étal');
  S.minute = 19 * 60 + 5; assert.equal(E.suzieWalking(S).in, false); assert.ok(!E.suzieAtStand(S));
  S.quests = { etal: { met: true, day: 9 } }; S.minute = 430; assert.equal(E.suzieWalking(S), null, 'après la présentation : plus à l’étal');
});

test('02/12 : horaires des boutiques (l’utilisateur) ; boulangerie le dimanche matin ; Luna au guichet de la mairie', async () => {
  const { counterOpen, hoursOf } = await import('../src/systems/counters.js');
  assert.deepEqual(hoursOf('bakery'), [420, 1200]); assert.deepEqual(hoursOf('butcher'), [600, 1140]); assert.deepEqual(hoursOf('general'), [540, 1200]);
  assert.deepEqual(hoursOf('animals'), [660, 1080]); assert.deepEqual(hoursOf('sheriff'), [600, 1080]); assert.deepEqual(hoursOf('mairie'), [600, 960]);
  const sun = { day: 7, season: 0, year: 1, minute: 600 }; assert.ok(counterOpen(sun, 'bakery'), 'dimanche matin'); assert.ok(!counterOpen({ ...sun, minute: 780 }, 'bakery')); assert.ok(!counterOpen(sun, 'butcher'));
  const { SHOP_VENDOR } = await import('../src/world/scenes.js'); assert.equal(SHOP_VENDOR.mairie, 'luna');
});
