import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { SCENES as SCENES_C } from '../src/world/scenes.js';
import { genObjects, isSolid, isPlot, isFence } from '../src/world/map.js';
import { tryMove } from '../src/systems/movement.js';
import { act } from '../src/systems/actions.js';
import { applyPos, applyPresence, pruneStale, lerpOthers, STALE_MS } from '../src/net/multiplayer.js';

test('carte déterministe et zones réservées vides', () => {
  const a = genObjects(), b = genObjects();
  assert.deepEqual(a, b);
  for (const k in a) { const [x, y] = k.split(',').map(Number); assert.ok(!isPlot(x, y)); }
  assert.ok(!isFence(18, 6) && !isFence(18, 9), '27/11 (lot 7) : plus d’enclos imposé');
});

test('collisions : bords, maison, obstacles', () => {
  const { S } = makeGame();
  assert.ok(isSolid(S, -1, 0));
  assert.ok(isSolid(S, 3, 6));   // 05/12 : la cabane est descendue
  S.objs['7,7'] = { t: 'rock', hp: 2 };
  assert.ok(isSolid(S, 7, 7));
  S.x = 6.5; S.y = 7.5;
  tryMove(S, 1, 0);
  assert.equal(S.x, 6.5, 'bloqué par le rocher');
});

test('actions : plus de bac (19/11), maison = sommeil', () => {
  const { g, S } = makeGame({ state: { inv: { wheat: 1 }, money: 0 } });
  assert.notEqual(act(g, 8, 4), 'sell');
  assert.equal(S.money, 0, 'rien n’est vendu sans choisir');
  const d = S.day; assert.notEqual(act(g, 3, 3), 'sleep', 'trop tôt pour dormir'); assert.equal(S.day, d);
});

test('multijoueur : position, présence, départ', () => {
  const others = {};
  applyPresence(others, { me: [{}], bob: [{ name: 'Bob', look: { skin: '#fff' } }] }, 'me', 0);
  assert.deepEqual(Object.keys(others), ['bob']);
  applyPos(others, { id: 'bob', x: 10, y: 5, d: 2, f: 1 }, 0);
  lerpOthers(others, 1);
  assert.equal(others.bob.x, 10);
  assert.equal(others.bob.dir, 2);
  applyPresence(others, { me: [{}] }, 'me', 0);
  assert.equal(others.bob, undefined, 'Bob est parti');
});

test('multijoueur : joueurs muets supprimés', () => {
  const others = { x: { ts: 0 } };
  pruneStale(others, STALE_MS + 1);
  assert.deepEqual(others, {});
});

test('chaque joueur a sa ferme : on ne voit sur la sienne que ceux du même emplacement ; ailleurs on se croise', async () => {
  const { applyPos, sceneOut } = await import('../src/net/multiplayer.js');
  assert.equal(sceneOut('farm', 2), 'farm:2'); assert.equal(sceneOut('town', 2), 'town');
  const others = {};
  applyPos(others, { id: 'a', x: 1, y: 1, s: 'farm:1' }, 0, 0);
  assert.notEqual(others.a.scene, 'farm', 'sur une autre ferme : pas chez moi');
  applyPos(others, { id: 'a', x: 1, y: 1, s: 'farm:0' }, 0, 0);
  assert.equal(others.a.scene, 'farm');
  applyPos(others, { id: 'a', x: 1, y: 1, s: 'quartier' }, 0, 0);
  assert.equal(others.a.scene, 'quartier');
});

test('Farmwest 2d : ferme → forêt (à l’est) → caverne (fermée)', async () => {
  const { SCENES } = await import('../src/world/scenes.js');
  const { FARM_LINKS } = await import('../src/data/buildings.js'); assert.equal(FARM_LINKS[0].E, 'clairiere', '04/12 : la clairière à l’est de la ferme principale, puis la forêt'); assert.equal(SCENES_C.clairiere.doors.at(-1).to, 'foret');
  assert.equal(SCENES.farm.doors.some(d => d.to === 'town' || d.to === 'wild'), false);
  assert.ok(SCENES.foret.doors.some(d => d.to === 'clairiere') && SCENES.clairiere.doors.some(d => d.to === 'lot' && d.lot === 0) && SCENES.foret.doors.some(d => d.to === 'wild'));
  const { g, S } = makeGame({ state: { scene: 'foret' } });
  assert.equal(act(g, 29, 9), 'locked', 'la caverne est fermée');
  assert.equal(act(g, 0, 9), 'door'); assert.equal(S.scene, 'clairiere');
  assert.equal(act(g, 0, 9), 'door'); assert.equal(S.scene, 'farm');
});

test('26/11 : un joueur immobile reste visible chez les autres (position renvoyée toutes les 3 s)', async () => {
  const M = await import('../src/net/multiplayer.js');
  assert.ok(M.HEARTBEAT_MS * 3 < M.STALE_MS, 'renvoyé bien avant d’être effacé');
  assert.equal(M.posDue('a', 'a', 1000, 0), false); assert.equal(M.posDue('a', 'a', 3000, 0), true); assert.equal(M.posDue('b', 'a', 10, 0), true);
  // sans renvoi, il était effacé au bout de 15 s ; avec, il reste
  const others = {}; M.applyPos(others, { id: 'x', x: 3, y: 4, s: 'farm:1' }, 0, 0);
  for (let t = 3000; t <= 30000; t += 3000) { M.applyPos(others, { id: 'x', x: 3, y: 4, s: 'farm:1' }, t, 0); M.pruneStale(others, t + 100); }
  assert.ok(others.x, 'toujours là après 30 s sans bouger');
});

test('26/11 : courir — bouton d’action maintenu en marchant (ou Maj) : plus rapide', async () => {
  const { updatePlayer, RUN_MULT } = await import('../src/systems/movement.js');
  const run = on => { const { g } = makeGame({ state: { scene: 'farm', x: 20.5, y: 18.5 } }); g.running = on; const x0 = g.S.x; for (let i = 0; i < 10; i++) updatePlayer(g, 0.02, { right: true }); return g.S.x - x0; };
  const walk = run(false), sprint = run(true); assert.ok(Math.abs(sprint / walk - RUN_MULT) < .01, `course ×${RUN_MULT}`);
  const fs = await import('node:fs'), c = fs.readFileSync(new URL('../src/ui/controls.js', import.meta.url), 'utf8');
  assert.match(c, /if \(walking\(\)\) \{ onRun\(\); g\.running = true; rep = setInterval/); assert.match(c, /heldAct\(walking\(\)/);   // 01/12 : appui en marchant = on court ; à l'arrêt, le bouton maintenu frappe
  assert.match(c, /g\.running = false/);
  // 17/12 : en courant contre un arbre, bouton toujours maintenu : la hache frappe
  const { heldAct } = await import('../src/systems/movement.js');
  const { g, S } = makeGame({ state: { scene: 'farm', x: 20.5, y: 18.5 } }); S.objs = { '22,18': { t: 'tree', k: 'oak', hp: 5, g: 1 } }; g.running = true;
  updatePlayer(g, .02, { right: true }); assert.ok(!g.player.blocked, 'champ libre'); for (let i = 0; i < 60; i++) updatePlayer(g, .02, { right: true });
  assert.ok(g.player.blocked && S.x < 22, 'bloqué par l’arbre');
  assert.ok(heldAct(true, true, 'axe') && heldAct(true, true, 'pick') && heldAct(false, false, null), 'on frappe'); assert.ok(!heldAct(true, false, 'axe') && !heldAct(true, true, 'hand'), 'on continue de courir');
});

test('01/12 : on peut dormir à toute heure (plus d’attente jusqu’à 18 h, lit et tente)', async () => {
  const fs = await import('node:fs'), rd = f => fs.readFileSync(new URL('../src/systems/' + f, import.meta.url), 'utf8');
  assert.ok(!/Trop tôt pour dormir/.test(rd('time.js')) && !/Trop tôt pour dormir/.test(rd('camp.js')));
  assert.ok(!/minute < CFG\.SLEEP_FROM\) \{ g\.bus\.emit\('toast', 'Trop tôt/.test(rd('time.js')));
});
