// 29/11 : la carrière du haut (spirale, fond, trou), l'escalier à creuser (20 marches × 20 coups, partagé) et la quête de Simplet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { STOPS } from '../src/systems/coach.js';
import { LAYOUTS, SCENES, HAUT_STOP, HAUT_YA, HAUT_W, HAUT_H, HAUT_DOOR_X, HAUT_FLOOR, HAUT_HOLE, HAUT_STAIR_X, HAUT_STAIR_Y, HAUT_ROUTE, QUARRY_DOOR_S, QUARRY_H } from '../src/world/scenes.js';
import { FARM_LINKS } from '../src/data/buildings.js';
import { STAIR_STEPS, STAIR_HITS, STAIR_XP, hitStep, stepAt, stepOpen, stepsDone, stairDone, mergeStair, stairTalk } from '../src/systems/stair.js';
import { QUESTS } from '../src/systems/quests.js';
import { isSolid } from '../src/world/map.js';
import { ensureNature } from '../src/systems/nature.js';
import { MINEUR } from '../src/data/npcs.js';
import { act } from '../src/systems/actions.js';
// 30/11 : l'escalier est retiré du plan (image de référence) ; ces tests reviendront avec lui. Les tests du plan sont dans carriere-plan.test.js.
const ESC_SKIP = 'escalier retiré pour l\'instant';
// 30/11 : le plan de la carrière du haut vient de l'image de référence : ces tests de l'ancien plan sont mis de côté le temps de les réécrire (plan : carriere-plan.test.js).
const ESC_CARRIERE = 'plan de la carrière en cours de reprise';

const L = LAYOUTS.carriere_haut;
test('carrière du haut : seul le nord de la ferme principale y mène ; l’ancienne carrière est le premier sous-sol', { skip: ESC_CARRIERE }, () => {
  assert.equal(L.length, HAUT_H); assert.equal(L[0].length, HAUT_W);
  assert.equal(FARM_LINKS[0].N, 'carriere_haut'); assert.equal(FARM_LINKS[3].E, undefined, 'plus de porte depuis la ferme du Nord-Ouest');
  assert.ok(SCENES.carriere_haut.doors.some(d => d.to === 'lot' && d.lot === 0 && d.x === HAUT_DOOR_X));
  const hole = SCENES.carriere_haut.doors.filter(d => d.to === 'carriere'); assert.equal(hole.length, HAUT_HOLE.w * HAUT_HOLE.h, 'le trou mène à l’entrée de la carrière');
  assert.ok(SCENES.carriere.doors.every(d => d.to === 'carriere_haut'), 'la carrière actuelle ne ressort que par le trou');
  assert.ok(SCENES.carriere.doors.some(d => d.x === QUARRY_DOOR_S && d.y === QUARRY_H - 1));
});
test('carrière du haut : la spirale mène du plateau au fond, sans l’escalier', { skip: ESC_CARRIERE }, () => {
  const seen = new Set([HAUT_DOOR_X + ',' + (HAUT_H - 3)]), q = [[HAUT_DOOR_X, HAUT_H - 3]];
  while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = X + ',' + Y; if (L[Y] && L[Y][X] === '.' && !seen.has(k)) { seen.add(k); q.push([X, Y]); } } }
  assert.ok(seen.has(`${HAUT_HOLE.x + 1},${HAUT_HOLE.y + HAUT_HOLE.h + 1}`), 'on atteint le pied du trou en suivant la spirale');
  for (const k of HAUT_ROUTE) { const [x, y] = k.split(',').map(Number); assert.equal(L[y][x], '.', 'milieu du chemin : ' + k); }
  assert.ok(seen.size > 900, 'un long chemin : ' + seen.size);
});
test('escalier : 20 marches de 3 cases, pleines de roche tant qu’elles ne sont pas creusées, du plateau au fond', { skip: ESC_SKIP }, () => {
  assert.equal(HAUT_STAIR_Y.length, STAIR_STEPS); assert.equal(new Set(HAUT_STAIR_Y).size, STAIR_STEPS);
  for (const y of HAUT_STAIR_Y) for (const x of HAUT_STAIR_X) assert.equal(L[y][x], '^');
  assert.equal(L[HAUT_STAIR_Y[0] + 1][HAUT_STAIR_X[1]], '.', 'la 1re marche touche le plateau'); assert.equal(L[HAUT_STAIR_Y[19] - 1][HAUT_STAIR_X[1]], '.', 'la dernière touche le fond');
  assert.equal(L[HAUT_STAIR_Y[19] - 1][HAUT_STAIR_X[1]], '.');
});
test('escalier : on creuse dans l’ordre, 20 coups par marche, 150 XP une seule fois à la fin', { skip: ESC_SKIP }, () => {
  const { g, S } = makeGame({ state: { scene: 'carriere_haut', sel: 'pick', energy: 1e9, tools: { pick: 1 }, inv: {}, pxp: 0 } });
  g.now = () => (g._t = (g._t || 0) + 10000);
  const X = HAUT_STAIR_X[1];
  assert.equal(hitStep(g, X, HAUT_STAIR_Y[0]), 'closed', 'Simplet n’a pas encore proposé');
  S.stair.on = true;
  assert.equal(hitStep(g, X, HAUT_STAIR_Y[1]), 'order', 'dans l’ordre');
  assert.equal(isSolid(S, X, HAUT_STAIR_Y[0]), true);
  for (let i = 0; i < STAIR_HITS; i++) assert.equal(hitStep(g, X, HAUT_STAIR_Y[0]), 'hit');
  assert.equal(stepsDone(S), 1); assert.equal(isSolid(S, X, HAUT_STAIR_Y[0]), false, 'marche creusée : on passe'); assert.equal(stepOpen(S, 'carriere_haut', HAUT_STAIR_X[0], HAUT_STAIR_Y[0]), true);
  assert.equal(hitStep(g, X, HAUT_STAIR_Y[0]), 'open');
  let xp0 = S.pxp;
  for (let s = 1; s < STAIR_STEPS; s++) for (let i = 0; i < STAIR_HITS; i++) hitStep(g, HAUT_STAIR_X[s % 3], HAUT_STAIR_Y[s]);
  assert.ok(stairDone(S)); assert.ok(S.pxp - xp0 >= STAIR_XP, 'les 150 XP de la quête'); const after = S.pxp;
  hitStep(g, X, HAUT_STAIR_Y[19]); assert.equal(S.pxp, after, 'une seule fois');
});
test('escalier : creusé à plusieurs (on garde le plus grand nombre de coups par marche)', { skip: ESC_SKIP }, () => {
  const { S } = makeGame();
  assert.equal(mergeStair(S, [20, 5, ...Array(18).fill(0)]), true); assert.equal(mergeStair(S, [3, 2]), false);
  assert.deepEqual(S.stair.hits.slice(0, 3), [20, 5, 0]); assert.equal(stepAt('carriere_haut', HAUT_STAIR_X[0], HAUT_STAIR_Y[7]), 7); assert.equal(stepAt('farm', 30, HAUT_STAIR_Y[7]), -1);
});
test('Simplet propose l’escalier à la première rencontre, encourage, puis remercie ; la quête s’ouvre', { skip: ESC_SKIP }, () => {
  const { g, S } = makeGame(); const said = []; g.bus.on('say', m => said.push(m));
  assert.equal(QUESTS.escalier.unlock(S), false);
  assert.equal(stairTalk(g, MINEUR), true); assert.equal(S.stair.on, true); assert.ok(said[0].lines.length >= MINEUR.intro.length + 3);
  assert.equal(QUESTS.escalier.unlock(S), true);
  assert.equal(stairTalk(g, MINEUR), true); assert.equal(said[1].lines, MINEUR.stairWait); assert.equal(stairTalk(g, MINEUR), false, 'ensuite : discussion normale');
  S.stair.hits.fill(STAIR_HITS); assert.equal(stairTalk(g, MINEUR), true); assert.equal(said[2].lines, MINEUR.stairDone);
  assert.ok(QUESTS.escalier.steps.every(s => s.done(S)));
});
test('carrière du haut : 30 % de cailloux et 5 % de filons au début, jamais sur les escaliers ni dans la paroi ; +1 caillou par jour', () => {
  const r = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const { g, S } = makeGame({ state: { scene: 'carriere_haut', x: HAUT_DOOR_X + .5, y: HAUT_H - 3 }, rnd: r });
  const N = ensureNature(g, 'carriere_haut'), ks = Object.keys(N.rocks);
  const veins = ks.filter(k => N.rocks[k].t === 'vein').length, rocks = ks.length - veins;
  assert.ok(rocks > 40 && veins >= 5, 'des cailloux et des filons : ' + rocks + ' / ' + veins);
  assert.ok(Math.abs(veins / (rocks / 0.30) - 0.05) < 0.02, '≈ 5 % de filons');
  for (const k of ks) { const [x, y] = k.split(',').map(Number); assert.ok(L[y][x] === '.' && !(x >= 36 && x <= 38 && y >= 18), 'bien placé : ' + k); }
  S.day += 1; const avant = Object.keys(N.rocks).length; ensureNature(g, 'carriere_haut');
  const d = Object.keys(N.rocks).length - avant; assert.ok(d >= 1 && d <= 12, '6 nouveaux cailloux par jour (04/12, + 10 % de filon) : ' + d);
});

test('carrière du haut : petit chemin d’approche (arbres, cailloux, arrêt de diligence), puis route ronde jusqu’au fond', { skip: ESC_CARRIERE }, () => {
  const flat = L.join('');
  assert.ok((flat.match(/T/g) || []).length >= 15, 'des arbres sur le chemin'); assert.ok(!flat.includes('o'), 'pas de cailloux dans le décor : ils sortent de la nature, sur la terre');
  assert.deepEqual(STOPS.carriere_haut && [STOPS.carriere_haut.x, STOPS.carriere_haut.y], [HAUT_STOP.x, HAUT_STOP.y], 'arrêt de la diligence à l’entrée');
  assert.equal(STOPS.carriere, undefined, 'plus d’arrêt dans l’ancienne carrière');
  assert.equal(L[HAUT_STOP.y][HAUT_STOP.x], '.'); assert.ok(HAUT_STOP.y > HAUT_YA);
  const row = L[HAUT_YA - 1]; assert.ok(row.slice(HAUT_STAIR_X[0], HAUT_STAIR_X[2] + 1) === '^^^', 'les marches partent du bord de la fosse');
});

test('le chemin du nord de la ferme (vers la carrière) n’est jamais bouché par un caillou de la nature', { skip: ESC_CARRIERE }, async () => {
  const { freeSpot } = await import('../src/systems/nature.js'); const { makeGame } = await import('./helpers.js');
  const { S } = makeGame({ state: { scene: 'farm', x: 30, y: 30 } });
  for (let y = 1; y <= 10; y++) for (let x = 14; x <= 18; x++) assert.equal(freeSpot(S, 'farm', x, y), false, `${x},${y}`);
});
