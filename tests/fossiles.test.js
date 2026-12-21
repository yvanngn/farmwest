// 22/12 : les fossiles : sites du jour, fouille réussie (petit fossile ou pièce de T-rex), ratée, une fois par site
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { sitesDuJour, finFouille, fossileAct, TREX, squelette } from '../src/systems/fossiles.js';
import { rollRelic } from '../src/systems/museum.js';
test('2 sites par jour, dans des lieux différents', () => { const { S } = makeGame({ state: {} }); const L = sitesDuJour(S); assert.equal(L.length, 2); assert.notEqual(L[0].sc, L[1].sc); });
test('fouille : réussie = un fossile ; ratée = rien ; une seule fois par site', () => {
  const { g, S } = makeGame({ state: {} }); const o = sitesDuJour(S)[0]; S.scene = o.sc; const ev = []; g.bus.on('minijeu', m => ev.push(m));
  assert.equal(fossileAct(g, o.x, o.y), 'fouille'); assert.equal(ev[0].jeu, 'fouille');
  assert.ok(finFouille(g, o, true)); assert.equal(finFouille(g, o, true), null); assert.equal(fossileAct(g, o.x, o.y), null);
  const o2 = sitesDuJour(S)[1]; assert.equal(finFouille(g, o2, false), 'rate');
});
test('le T-rex se complète par les fouilles (hors du musée) ; complet → décor', () => {
  const { g, S } = makeGame({ state: { pxp: 1e5 } }); g.rnd = () => 0;   // chance du musée à chaque tas
  for (let k = 0; k < 80; k++) { const r = rollRelic(g); if (r) assert.ok(!TREX.includes(r), r); }
  const Q = squelette(S);
  for (let d = 1; d <= 300 && !TREX.every(id => Q.includes(id)); d++) { S.day = 1 + (d % 30); S.season = (d / 30 | 0) % 4; S.year = 1 + (d / 120 | 0); for (const o of sitesDuJour(S)) finFouille(g, o, true); if (!TREX.every(id => Q.includes(id))) S.inv = {}; }
  assert.ok(TREX.every(id => Q.includes(id))); assert.equal(S.inv.deco_trex, 1);
});
test('vieille sauvegarde : les pièces de T-rex du musée passent aux fossiles', async () => {
  const { museum } = await import('../src/systems/museum.js');
  const S = { museum: { found: ['rx_crane', 'tb_joconde'], given: ['rx_dent'] } }; museum(S);
  assert.deepEqual(S.museum.found, ['tb_joconde']); assert.deepEqual(S.museum.given, []); assert.deepEqual(squelette(S).sort(), ['rx_crane', 'rx_dent']);
});
