import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { farmSnapshot, farmView, receiveFarm, snapshotDue, versionWarnings, othersInView } from '../src/systems/farmview.js';
import { updatePlayer } from '../src/systems/movement.js';
import { act } from '../src/systems/actions.js';

// 25/11 (demande de l'utilisateur) : chez un autre joueur, on voit exactement l'état de SA ferme.
test('25/11 : le propriétaire envoie sa ferme ; le visiteur la voit (arbres, champs, animaux) avec lui dedans', () => {
  const owner = makeGame({ state: { farmLot: 2, objs: { '20,22': { t: 'tree', hp: 5 } }, plots: { '5,9': { crop: 'wheat' } }, drops: [{ scene: 'farm', x: 1, y: 1, id: 'wood', n: 2 }, { scene: 'town', x: 1, y: 1, id: 'stone', n: 1 }] } }).g;
  const snap = farmSnapshot(owner.S);
  assert.equal(snap.lot, 2); assert.ok(snap.objs['20,22']); assert.deepEqual(snap.drops.map(d => d.id), ['wood'], 'seulement ce qui est par terre sur sa ferme');
  assert.equal(snap.inv, undefined, 'ni son sac ni son argent'); assert.equal(snap.money, undefined);
  const { g } = makeGame({ state: { farmLot: 0, scene: 'farm:2', x: 10.5, y: 20.5, objs: { '3,3': { t: 'rock', hp: 2 } } } });
  assert.equal(farmView(g), null, 'rien reçu : pas de vue');
  assert.equal(receiveFarm(g, { lot: 0, data: snap }), false, 'jamais ma propre ferme');
  assert.ok(receiveFarm(g, { lot: 2, data: snap }));
  const V = farmView(g);
  assert.equal(V.scene, 'farm'); assert.equal(V.farmLot, 2); assert.equal(V.x, 10.5);
  assert.ok(V.objs['20,22'] && !V.objs['3,3'], 'les arbres du propriétaire, pas les miens');
  assert.equal(V.inv, g.S.inv, 'mon sac reste le mien'); assert.ok(g.S.objs['3,3'], 'ma ferme n’est pas touchée');
});
test('25/11 : chez un voisin, on se cogne à ses arbres, et on ne peut rien y casser', () => {
  const snap = farmSnapshot(makeGame({ state: { farmLot: 2, objs: { '12,20': { t: 'tree', hp: 5 } } } }).g.S);
  const { g } = makeGame({ state: { farmLot: 0, scene: 'farm:2', x: 11.5, y: 20.5, dir: 3, sel: 'axe', objs: { '12,20': { t: 'tree', hp: 5 } } } });
  receiveFarm(g, { lot: 2, data: snap });
  for (let i = 0; i < 20; i++) updatePlayer(g, 0.05, { right: true });
  assert.ok(g.S.x < 12, 'l’arbre du voisin bloque le passage');
  act(g, 12, 20); assert.equal(g.S.objs['12,20'].hp, 5, 'mon arbre au même endroit n’est pas coupé');
});
test('25/11 : l’état n’est envoyé que si quelqu’un est sur ma ferme, et seulement s’il change', () => {
  const { g } = makeGame({ state: { farmLot: 1 } }), st = {};
  g.others = {}; assert.equal(snapshotDue(g, 0, st), null, 'personne chez moi');
  g.others = { b: { scene: 'farm' } }; assert.ok(snapshotDue(g, 0, st), 'un visiteur arrive : envoi tout de suite');
  assert.equal(snapshotDue(g, 3000, st), null, 'rien n’a changé');
  g.S.objs['1,1'] = { t: 'rock', hp: 1 }; assert.equal(snapshotDue(g, 6000, st).objs['1,1'].t, 'rock', 'un caillou de plus : renvoyé');
  g.others.c = { scene: 'farm' }; assert.ok(snapshotDue(g, 6100, st), 'un 2e visiteur : renvoyé tout de suite');
});
test('25/11 : dans la vue, le propriétaire apparaît chez lui ; avertissement si les versions diffèrent', () => {
  const v = othersInView({ a: { scene: 'farm:2' }, b: { scene: 'farm' }, c: { scene: 'town' } }, 2, 0);
  assert.deepEqual([v.a.scene, v.b.scene, v.c.scene], ['farm', 'farm:0', 'town']);
  const seen = {}, others = { a: { name: 'Lou', v: '0.2.18' }, b: { name: 'Max', v: '0.2.20' }, c: { name: 'Ana' } };
  assert.deepEqual(versionWarnings(others, '0.2.20', seen), [{ name: 'Lou', v: '0.2.18' }]);
  assert.deepEqual(versionWarnings(others, '0.2.20', seen), [], 'une seule fois');
});
