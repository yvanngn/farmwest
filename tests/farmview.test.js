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
  { const D = farmView(g); assert.ok(D && Object.values(D.objs).some(o => o.t === 'tree'), '27/11 (soir) : rien reçu : la ferme a quand même le modèle de la ferme principale (arbres…)'); }
  assert.equal(receiveFarm(g, { lot: 0, data: snap }), false, 'jamais ma propre ferme');
  assert.ok(receiveFarm(g, { lot: 2, data: snap }));
  const V = farmView(g);
  assert.equal(V.scene, 'farm'); assert.equal(V.farmLot, 2); assert.equal(V.x, 10.5);
  assert.ok(V.objs['20,22'] && !V.objs['3,3'], 'les arbres du propriétaire, pas les miens');
  assert.equal(V.inv, g.S.inv, 'mon sac reste le mien'); assert.ok(g.S.objs['3,3'], 'ma ferme n’est pas touchée');
});
test('25/11 : chez un voisin, on se cogne à ses arbres, et ma ferme n’est pas touchée', () => {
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

// 25/11 : aider chez les autres (couper, casser, ouvrir les coffres) — les changements partent chez le propriétaire.
test('25/11 : chez un voisin, je coupe son arbre : il disparaît chez lui, le bois et l’XP sont à moi', async () => {
  const { diffFarm, applyFarmPatch, receiveFarmEdit } = await import('../src/systems/farmview.js');
  const owner = makeGame({ state: { farmLot: 2, objs: { '12,20': { t: 'rock', hp: 1 } } } }).g;
  const { g } = makeGame({ state: { farmLot: 0, scene: 'farm:2', x: 11.5, y: 20.9, dir: 3, sel: 'pick', objs: { '12,20': { t: 'tree', hp: 9 } }, inv: {} } });
  const sent = []; g.bus.on('net', m => sent.push(m));
  receiveFarm(g, { lot: 2, data: farmSnapshot(owner.S) });
  const xp0 = g.S.pxp, r = act(g, 12, 20);
  assert.equal(r, 'hit'); assert.ok((g.S.drops || []).some(d => d.id === 'stone' && d.scene === 'farm:2'), '27/11 (soir) : les pierres tombent par terre chez lui (à ramasser, partagées)'); assert.ok(g.S.pxp > xp0, 'mon XP');
  assert.equal(g.S.objs['12,20'].hp, 9, 'mon arbre au même endroit n’est pas touché'); assert.equal(g.S.scene, 'farm:2');
  assert.equal(sent.at(-1).event, 'farmEdit'); assert.deepEqual(sent.at(-1).payload.patch.objs.del, ['12,20']);
  assert.ok(receiveFarmEdit(owner, sent.at(-1).payload)); assert.equal(owner.S.objs['12,20'], undefined, 'chez le propriétaire, le caillou a disparu');
  assert.equal(receiveFarmEdit(makeGame({ state: { farmLot: 1 } }).g, sent.at(-1).payload), false, 'pas pour une autre ferme');
  assert.equal(diffFarm({ objs: { a: 1 } }, { objs: { a: 1 } }), null); const S2 = { chests: [] }; applyFarmPatch(S2, { '=chests': [{ x: 1, y: 1, items: { wood: 3 } }] }); assert.equal(S2.chests[0].items.wood, 3);
});
test('25/11 : coffres : couleur et titre ; chez un voisin, on peut y prendre des objets', async () => {
  const { styleChest, takeOut } = await import('../src/systems/chests.js'), { withView, receiveFarmEdit } = await import('../src/systems/farmview.js');
  const c = styleChest({ x: 1, y: 1, items: {} }, { color: 'bleu', title: '  <b>Bois</b> de chêne du nord ' });
  assert.equal(c.color, 'bleu'); assert.equal(c.title, 'bBois/b de chêne', 'titre court, sans balises'); assert.equal(styleChest(c, { color: 'rose' }).color, 'bois');
  const owner = makeGame({ state: { farmLot: 2, chests: [{ x: 5, y: 9, items: { wood: 30 }, title: 'bois' }] } }).g;
  const { g } = makeGame({ state: { farmLot: 0, scene: 'farm:2', x: 5.5, y: 10.5, inv: {}, chests: [] } }), sent = []; g.bus.on('net', m => sent.push(m));
  receiveFarm(g, { lot: 2, data: farmSnapshot(owner.S) });
  withView(g, () => takeOut(g, g.S.chests[0], 'wood', 10));
  assert.equal(g.S.inv.wood, 10); receiveFarmEdit(owner, sent.at(-1).payload); assert.equal(owner.S.chests[0].items.wood, 20);
});
test('25/11 : remise à zéro locale : sauvegardes et parties effacées une fois, le nom reste', async () => {
  const { resetLocal } = await import('../src/net/save.js'), m = new Map([['ferme_save_v1', '{}'], ['ferme_save_v1:abc', '{}'], ['ferme_parties', '[]'], ['ferme_nom', 'Yvan']]);
  const st = { get length() { return m.size; }, key: i => [...m.keys()][i], getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) };
  assert.equal(resetLocal(st, 'x'), 3); assert.deepEqual([...m.keys()].sort(), ['ferme_nom', 'ferme_reset']); assert.equal(resetLocal(st, 'x'), 0);
});

test('25/11 : on entre dans la cabane et la grange d’un voisin (on y voit les siennes), puis on ressort chez lui', async () => {
  const { sceneTag, sceneHome } = await import('../src/systems/farmview.js'), { SCENES } = await import('../src/world/scenes.js');
  assert.equal(sceneTag('house', 2), 'house@2'); assert.equal(sceneTag('town', 2), 'town'); assert.equal(sceneHome('house@0', 0), 'house'); assert.equal(sceneHome('house@1', 0), 'house@1');
  const owner = makeGame({ state: { farmLot: 2, bed: true, workbench: true } }).g;
  const d = SCENES.farm.doors.find(x => x.to === 'house'), { g } = makeGame({ state: { farmLot: 0, scene: 'farm:2', x: d.x + .5, y: d.y + 1.2, dir: 1, bed: false, repair: {} } });
  receiveFarm(g, { lot: 2, data: farmSnapshot(owner.S) });
  act(g, d.x, d.y);
  assert.match(g.S.scene, /^(house|maison)@2$/, 'rien n’empêche d’entrer chez lui'); assert.equal(farmView(g).bed, true, 'son lit, pas le mien');
  const out = SCENES[g.S.scene].doors[0]; g.S.x = out.x + .5; g.S.y = out.y - .3; g.S.dir = 0; act(g, out.x, out.y);
  assert.equal(g.S.scene, 'farm:2', 'on ressort sur SA ferme');
});
