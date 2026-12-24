// 17/12 : caverne à chemin fixe, hors-la-loi, gazette, batée, virevoltants (demandes de l'utilisateur)
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { QUESTS, questVisible, questProgress } from '../src/systems/quests.js';
import { LAYOUTS, SCENES } from '../src/world/scenes.js';
import { blocked } from '../src/systems/movement.js';
import { JOURNAL } from '../src/data/fil.js';
import { GAZETTE, GAZETTE_X, GAZETTE_SORTES, COUPURES, AVIS_AU } from '../src/data/gazette.js';
import { startGazette, rollCoupure, coupures, croix, creuseCroix } from '../src/systems/gazette.js';
import { HORS_LA_LOI, CELLULES } from '../src/data/horslaloi.js';
import { avis, capture, apresCombat, primeTalk, prisonniers, prisonAct, PLACES } from '../src/systems/primes.js';
import { CHEMIN } from '../src/data/caverne.js';
import { newRoom, caveMobs, caveLayout, COTE_X, coteIci, bossDe } from '../src/systems/cave.js';
import { caveDoor, ascenseur } from '../src/systems/wild.js';
import { wantsTalk } from '../src/systems/offres.js';
import { eclats, oraction, finBatee, bords, vireTick } from '../src/systems/riviere.js';
import { HAND_RECIPES } from '../src/data/recipes.js';
import { ITEMS } from '../src/data/items.js';

// Cases atteignables à pied depuis une arrivée de la zone.
function aPied(sc) {
  const { S } = makeGame({ state: { scene: sc } }), L = LAYOUTS[sc], vu = new Set(), q = [];
  for (const Z of Object.values(SCENES)) for (const d of Z.doors || []) if (d.to === sc && d.spawn) q.push([d.spawn.x | 0, d.spawn.y | 0]);
  while (q.length) { const [x, y] = q.pop(), k = x + ',' + y; if (vu.has(k) || x < 0 || y < 0 || y >= L.length || x >= L[0].length || blocked(S, x + .5, y + .6)) continue; vu.add(k); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  return vu;
}

test('17/12 : pages du journal et croix des cartes au trésor : toutes atteignables à pied', () => {
  assert.equal(JOURNAL.length, 10); const V = {};
  for (const p of [...JOURNAL.filter(p => !['house', 'cave_melodie'].includes(p.scene)), ...Object.values(GAZETTE_X).filter(x => x.k === 'carte')]) assert.ok((V[p.scene] ||= aPied(p.scene)).has(p.x + ',' + p.y), `${p.scene} ${p.x},${p.y}`);
});
test('17/12 : gazette — 30 coupures sans doublon, trois avis à leur rang, patrons et cartes', () => {
  assert.equal(COUPURES, 30); assert.equal(new Set(GAZETTE).size, 30); for (const x of Object.values(GAZETTE_X)) { assert.ok(Object.keys(GAZETTE_SORTES).includes(x.k)); if (x.k === 'recette') assert.ok(HAND_RECIPES[x.id]); if (x.k === 'avis') assert.ok(HORS_LA_LOI[x.id]); }
  const { g, S } = makeGame({ state: { scene: 'plage', money: 0, tools: {} } }); assert.equal(rollCoupure(g, 2), -1, 'pas avant d’avoir lu la pile'); assert.ok(startGazette(g)); assert.ok(!startGazette(g));
  S.igor = { fait: { jessie: 1 }, vu: {} };   // 19/12 : l'avis de Jessie Jade attend la scène des 8 cœurs d'Igor (tests/igor.test.js)
  for (let i = 1; i <= 29; i++) { const n = rollCoupure(g, 2); assert.notEqual(n, AVIS_AU[22], 'les Balton attendent'); if (i < 22 && AVIS_AU[i] != null) assert.equal(n, AVIS_AU[i]); }
  assert.equal(rollCoupure(g, 2), -1); for (const id of ['billy', 'rosa', 'vautour']) S.primes[id] = 'livre'; assert.equal(rollCoupure(g, 2), AVIS_AU[22]); assert.equal(new Set(coupures(S)).size, 30); assert.equal(rollCoupure(g, 2), -1); assert.deepEqual(Object.keys(S.primes).sort(), Object.keys(HORS_LA_LOI).sort()); for (const r of ['chapeau_paille', 'foulard', 'gilet_laine']) assert.ok(S.recipes.includes(r));
  const c = croix(S)[0]; assert.equal(creuseCroix(g, c.x, c.y), 'noshovel'); S.tools.shovel = 1; assert.equal(creuseCroix(g, c.x, c.y), 'tresor'); assert.equal(S.money, c.money); assert.equal(creuseCroix(g, c.x, c.y), null);
});
test('17/12 : caverne — chemin fixe de 10 salles, galeries au hasard sur le côté, monte-charge, un boss par jour', () => {
  const { g, S } = makeGame({ state: { scene: 'wild' } }); g.enemies = []; newRoom(g, 0); const a = JSON.stringify(LAYOUTS.wild); assert.ok(coteIci(S));
  newRoom(g, 3); newRoom(g, 0); assert.equal(JSON.stringify(LAYOUTS.wild), a, 'même salle à chaque visite');
  for (const c of CHEMIN) { const L = caveLayout(c.seed, c.type, true).rows; assert.equal(L[0][COTE_X], 'D'); for (let y = 1; y < 18; y++) assert.equal(L[y][COTE_X], '.'); }
  for (let i = 1; i < CHEMIN.length; i++) { assert.equal(caveDoor(g, 'next'), 'room'); assert.equal(S.wild.n, i); if (CHEMIN[i].boss) assert.equal(bossDe(S.wild), CHEMIN[i].boss); }
  assert.equal(caveDoor(g, 'next'), 'fin'); assert.deepEqual(S.caveVu, CHEMIN.filter(c => c.lieu).map(c => c.id));
  S.caveBoss = { millepattes: (S.year - 1) * 120 + S.season * 30 + S.day }; assert.ok(!caveMobs(g).some(m => m.type === 'millepattes')); S.day++; assert.ok(caveMobs(g).some(m => m.type === 'millepattes'));
  assert.equal(caveDoor(g, 'cote'), 'room'); assert.equal(S.wild.cote, 1); assert.ok(!coteIci(S)); caveDoor(g, 'next'); assert.equal(S.wild.cote, 2); caveDoor(g, 'prev'); caveDoor(g, 'prev'); assert.ok(!S.wild.cote); assert.equal(S.wild.n, CHEMIN.length - 1); assert.ok(S.y < 4, 'on ressort par le nord');
  let d; g.bus.on('say', x => { d = x; }); assert.ok(ascenseur(g)); assert.equal(d.choices.length, 1 + S.caveVu.length); d.onChoose(2); assert.equal(CHEMIN[S.wild.n].id, 'roi');
});
test('17/12 : hors-la-loi — avis, repaire, reddition, prime chez Jojo, cellule ; la plus ancienne part quand la prison est pleine', () => {
  const { g, S } = makeGame({ state: { scene: 'wild', money: 0 } }); g.enemies = []; newRoom(g, 1); assert.ok(!caveMobs(g).some(m => m.type === 'hl_billy'), 'sans avis, personne');
  avis(S, 'billy'); assert.ok(questVisible(S, 'prime_billy')); assert.ok(caveMobs(g).some(m => m.type === 'hl_billy'));
  assert.ok(capture(g, 'hl_billy')); apresCombat(g); assert.ok(wantsTalk(S, 'jojo')); assert.ok(!caveMobs(g).some(m => m.type === 'hl_billy'));
  assert.ok(primeTalk(g, { name: 'Jojo' })); assert.equal(S.money, HORS_LA_LOI.billy.prime); assert.ok(!primeTalk(g, { name: 'Jojo' })); assert.equal(questProgress(S, 'prime_billy').cur, QUESTS.prime_billy.steps.length);
  S.scene = 'shop_prison'; assert.equal(prisonniers(S).length, 1); assert.equal(prisonAct(g, 2, 5), 'prisonnier'); assert.equal(prisonAct(g, 15, 5), 'cellule'); assert.equal(prisonAct(g, 8, 8), null);
  S.prison = ['billy', 'billy', 'rosa', 'rosa']; S.primes.vautour = 'pris'; primeTalk(g, { name: 'Jojo' }); assert.equal(S.prison.length, CELLULES); assert.equal(S.prison[3], 'vautour'); assert.equal(PLACES.length, CELLULES);
});
test('17/12 : batée — seulement avec la malle, quelques éclats par jour près d’une berge, paillettes et jamais de minerai', () => {
  const { g, S } = makeGame({ state: { scene: 'rondpoint', quests: {}, inv: {} } }); assert.equal(eclats(S).length, 0); S.quests.ghost = { malle: true };
  const E = eclats(S); assert.equal(E.length, 3); assert.equal(eclats(S, 'montagne').length, 1); for (const sc of ['rondpoint', 'montagne']) { const V = aPied(sc); for (const [x, y] of bords(sc)) assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => V.has((x + a) + ',' + (y + b))), sc + x + ',' + y); }
  let J; g.bus.on('minijeu', j => { J = j; }); const e = S.energy; assert.equal(oraction(g, E[0].x, E[0].y), 'batee'); J.onFin(true); assert.ok(S.inv.paillettes >= 2); assert.ok(!S.inv.gold_ore && !S.inv.or); assert.equal(S.energy, e, 'sans énergie');
  assert.equal(eclats(S).length, 2); assert.equal(finBatee(g, E[0], true), 0, 'une fois par jour'); S.day++; assert.equal(eclats(S).length, 3);
});
test('17/12 : virevoltant — il traverse, on l’attrape : des fibres (jamais de graines), et le patron du tissu', () => {
  const { g, S } = makeGame({ state: { scene: 'place', x: 10, y: 10, weather: 'sun', season: 0, inv: {}, recipes: [] } }); let r; for (let i = 0; i < 700 && r !== 'arrive'; i++) r = vireTick(g, .1); assert.equal(r, 'arrive');
  g.vire.x = S.x; g.vire.y = S.y; assert.equal(vireTick(g, .05), 'attrape'); assert.ok(S.inv.fibre >= 1); assert.ok(!(S.recipes || []).includes('tissu_fibre'), '24/12 : le tissu vient au niveau 5'); assert.ok(!Object.keys(S.inv).some(k => /seed/.test(k))); assert.ok(ITEMS.fibre && HAND_RECIPES.tissu_fibre.out === 'tissu');
  S.weather = 'rain'; g.vireT = 0; assert.equal(vireTick(g, 1), null); assert.ok(!g.vire);
});

test('17/12 : les frères Balton — quatre dans le même combat, une seule prime, quatre captures', async () => {
  const { startBattle } = await import('../src/systems/battle.js'), { MOBS } = await import('../src/data/wild.js'), { nbPrises } = await import('../src/systems/primes.js');
  const { g, S } = makeGame({ state: { scene: 'wild', money: 0 } }); g.enemies = []; newRoom(g, 8); avis(S, 'balton'); g.enemies = caveMobs(g); const F = g.enemies.filter(e => MOBS[e.type].bande); assert.equal(F.length, 4);
  for (const f of F) assert.equal(LAYOUTS.wild[f.y | 0][f.x | 0], '.', 'sur une case libre');
  const B = startBattle(g, F[2], []); assert.equal(B.foes.length, 4); assert.ok(capture(g, 'balton')); assert.ok(!capture(g, 'balton')); primeTalk(g, { name: 'Jojo' }); assert.equal(S.money, 500); assert.equal(nbPrises(S), 4); assert.deepEqual(S.prison, ['balton']);
});
