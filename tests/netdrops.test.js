import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeGame } from './helpers.js';
import { scatter, pickDrops } from '../src/systems/inventory.js';
import { shareDrops, onNetDrop, netPickAt, onClaimed, onDropTaken, netDropsIn } from '../src/systems/netdrops.js';
import { applyPos, swingP, posMessage } from '../src/net/multiplayer.js';
import { siteRows, coopNear } from '../src/systems/chantier.js';

// Faux serveur : le premier qui réclame un objet l'a ; les autres apprennent qu'il est pris.
function fakeServer() {
  const taken = new Set(), clients = [];
  return { join(c) { clients.push(c); },
    claim(from, id) { const ok = !taken.has(id); if (ok) { taken.add(id); for (const c of clients) if (c !== from) onDropTaken(c.g, id); } onClaimed(from.g, id, ok); } };
}

test('27/11 (lot 5, [1]) : objets au sol visibles par tous ; le premier qui ramasse l’a, l’objet disparaît chez tout le monde', () => {
  const A = makeGame({ state: { scene: 'foret', inv: {} } }), B = makeGame({ state: { scene: 'foret', inv: {} } }), srv = fakeServer();
  const a = { g: A.g }, b = { g: B.g }; srv.join(a); srv.join(b); A.g.netOn = B.g.netOn = true;
  scatter(A.g, 'wood', 1, 10, 10); const sent = []; shareDrops(A.g, 'ua', (ev, p) => sent.push([ev, p]), s => s);
  assert.equal(sent.length, 1); assert.equal(sent[0][0], 'drop');
  onNetDrop(B.g, sent[0][1], 'foret'); assert.equal(netDropsIn(B.g, 'foret').length, 1, 'B voit l’objet de A');
  const d = A.S.drops[0]; A.clock.t += 1000; B.clock.t += 1000;
  assert.deepEqual(pickDrops(A.g, d.x, d.y), [], 'à plusieurs, pas de ramassage direct'); assert.equal(A.S.inv.wood, undefined);
  // B réclame le premier, puis A
  netPickAt(B.g, d.x, d.y, id => srv.claim(b, id)); netPickAt(A.g, d.x, d.y, id => srv.claim(a, id));
  assert.equal(B.S.inv.wood, 1, 'B l’a eu'); assert.equal(A.S.inv.wood, undefined, 'A non');
  assert.equal(A.S.drops.length, 0, 'disparu chez A'); assert.equal(netDropsIn(B.g, 'foret').length, 0, 'et chez B');
});

test('27/11 (lot 5, [1]) : les autres comme soi — sans nom au-dessus, placés d’un coup en changeant de zone, gestes et course', () => {
  const others = {}, now = 1000;
  applyPos(others, { id: 'b', x: 5, y: 5, d: 0, f: 0, s: 'foret' }, now); const o = others.b; o.x = 5; o.y = 5;
  applyPos(others, { id: 'b', x: 30, y: 2, d: 0, f: 0, s: 'carriere' }, now + 100); assert.deepEqual([o.x, o.y], [30, 2], 'pas de glissade');
  applyPos(others, { id: 'b', x: 30, y: 3, d: 0, f: 2, s: 'carriere', r: 1, w: 'axe' }, now + 200);
  assert.equal(o.run, true); assert.equal(o.swing.tool, 'axe'); assert.ok(swingP(o, now + 400) > 0); assert.equal(swingP(o, now + 5000), null);
  assert.notEqual(posMessage({ x: 1, y: 1, dir: 0, scene: 'farm' }, 2, 1), posMessage({ x: 1, y: 1, dir: 0, scene: 'farm' }, 2, 0), 'la course part avec la position');
  const R = readFileSync(new URL('../src/render/renderer.js', import.meta.url), 'utf8');
  assert.ok(!R.includes('label(o.name'), 'plus de nom au-dessus de la tête');
});

test('27/11 (lot 5, [1]) : chantier — en tout, reste à mettre, sur soi, pour chaque matériau', () => {
  assert.deepEqual(siteRows({ wood: 300, stone: 200 }, { wood: 120, stone: 200 }, { wood: 40 }), [{ k: 'wood', need: 300, put: 120, left: 180, bag: 40 }, { k: 'stone', need: 200, put: 200, left: 0, bag: 0 }]);
  const { S } = makeGame({ state: { coopJob: { wood: 10, stone: 0 }, inv: { stone: 5 }, x: 9, y: 9 }   /* 07/12 : poulailler à gauche */ });
  const site = coopNear(S); assert.ok(site); assert.equal(site.rows[1].bag, 5); assert.equal(site.rows[0].left, 290);
});

test('03/12 (patch 0.6.0, lot 1) : un objet réclamé sans réponse du serveur réapparaît et se réclame de nouveau', async () => {
  const { dropVisible, PEND_MS } = await import('../src/systems/netdrops.js');
  const { g } = makeGame({ net: true });
  onNetDrop(g, { nid: 'b:1', x: 3, y: 3, id: 'wood', n: 1 }, g.S.scene || 'farm');
  const d = netDropsIn(g, g.S.scene || 'farm')[0]; d.born = 0;
  const asks = []; assert.equal(netPickAt(g, 3, 3, id => asks.push(id)), 1);
  assert.equal(dropVisible(g, d), false, 'caché pendant la demande');
  d.pendT = g.now() - PEND_MS - 1; assert.equal(dropVisible(g, d), true, 'réapparaît sans réponse');
  assert.equal(netPickAt(g, 3, 3, id => asks.push(id)), 1, 'nouvelle demande');
});

test('03/12 : un outil posé par un autre joueur ne se prend pas (avertissement) ; le propriétaire le récupère dans ses outils', async () => {
  const { onClaimed } = await import('../src/systems/netdrops.js');
  const { g } = makeGame({ net: true }); g.myUid = 'moi'; const toasts = []; g.bus.on('toast', t => toasts.push(t));
  const sc = g.S.scene || 'farm';
  onNetDrop(g, { nid: 'lui:1', x: 4, y: 4, id: 'hammer', n: 1, o: 'lui' }, sc); netDropsIn(g, sc)[0].born = 0;
  const asks = []; assert.equal(netPickAt(g, 4, 4, id => asks.push(id)), 0); assert.equal(toasts.length, 1, 'avertissement');
  onNetDrop(g, { nid: 'moi:1', x: 5, y: 5, id: 'axe', n: 1, o: 'moi' }, sc); netDropsIn(g, sc).find(d => d.nid === 'moi:1').born = 0;
  assert.equal(netPickAt(g, 5, 5, id => asks.push(id)), 1); onClaimed(g, 'moi:1', true); assert.equal(g.S.tools.axe, 1);
});

// 04/12 (chantier qualité, test à deux) : bug trouvé par tools/duo.mjs — un joueur qui marchait sur un objet posé par un AUTRE joueur
// ne le ramassait pas (la boucle ne réclamait au serveur que si l'on avait soi-même un objet sur la case).
test('04/12 : la boucle du jeu réclame aussi les objets posés par les autres joueurs quand on marche dessus', async () => {
  const { readFileSync } = await import('node:fs');
  const m = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(m, /netDropsIn\(g, S\.scene \|\| 'farm'\)\.some\(d => d\.x === tx && d\.y === ty\)\) mp\.pick\(tx, ty\)/);
});
