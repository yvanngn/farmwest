// 20/12 : les histoires de Suzie et de Jade
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { suzieTalk, jadeTalk, edInviteTalk, familleTick, familleIci } from '../src/systems/famille.js';
import { SUZIE_INDICES, JADE_BYNOU_SPOTS } from '../src/data/famille.js';
test('20/12 : Suzie et Jade, de 3 à 10 cœurs', () => {
  const S = { inv: {}, scene: 'quartier', x: 1, y: 1, day: 3, season: 0, year: 1 }, h = {}, g = { S, now: () => 0, rnd: () => .5, bus: { emit: () => {}, on: (k, f) => { h[k] = f; } } };
  const say = () => {}, va = () => { const [p] = familleIci(S); S.x = p.x + .5; S.y = p.y + .6; return familleTick(g); };
  assert.ok(suzieTalk(g, say, 3)); assert.equal(suzieTalk(g, say, 3), false); Object.assign(S.inv, { wood: 60, stone: 20 }); assert.ok(suzieTalk(g, say, 3));
  assert.ok(suzieTalk(g, say, 5)); for (const p of SUZIE_INDICES) { S.scene = p.sc; assert.equal(va(), 'indice'); } assert.ok(suzieTalk(g, say, 5));
  S.scene = 'quartier'; assert.ok(jadeTalk(g, say, 3)); for (const p of JADE_BYNOU_SPOTS) assert.equal(va(), 'bynou');
  assert.ok(suzieTalk(g, say, 5), 'Suzie défend Jade'); assert.ok(jadeTalk(g, say, 3)); assert.ok(S.jade2.fait.vibrisses);
  assert.ok(jadeTalk(g, say, 5)); assert.ok(suzieTalk(g, say, 5)); assert.ok(jadeTalk(g, say, 5)); assert.ok(S.jade2.fait.disputes);
  assert.ok(jadeTalk(g, say, 8)); for (let d = 0; d < 3; d++) { S.day = 10 + d; assert.ok(jadeTalk(g, say, 8)); }
  S.inv.tissu = 2; assert.ok(jadeTalk(g, say, 8)); assert.ok(S.jade2.costume);
  assert.ok(edInviteTalk(g, say)); assert.ok(suzieTalk(g, say, 8)); assert.ok(jadeTalk(g, say, 8)); assert.ok(S.jade2.fait.spectacle);
  assert.ok(suzieTalk(g, say, 8)); S.inv.tisane = 1; assert.ok(suzieTalk(g, say, 8)); assert.ok(suzieTalk(g, say, 10)); assert.ok(S.suzie.fait.separation);
  assert.ok(jadeTalk(g, say, 10)); S.scene = 'foret'; try { va(); } catch (e) { /* combat : vrai jeu */ } assert.ok(S.jade2.trouvee);
  h.battle('win'); assert.ok(suzieTalk(g, say, 10)); assert.ok(S.jade2.fait.fugue);
});
test('21/12 : pendant la fugue, Jade n\'est plus à sa place', async () => {
  const { placeNPC } = await import('../src/systems/social.js');
  const S = { inv: {}, scene: 'quartier', x: 1, y: 1, day: 3, season: 0, year: 1, minute: 600 }, n = { id: 'jade', scene: 'quartier', x: 5, y: 5, home: 'quartier', inside: { x: 5, y: 5 } };
  placeNPC(n, S); const avant = n.scene, x0 = n.x;
  S.jade2 = { fait: {}, vu: { fugue: 1 } }; n.scene = 'quartier'; placeNPC(n, S); assert.equal(n.scene, 'none', 'cachée pendant la fugue');
  S.jade2.fait.fugue = 1; placeNPC(n, S); assert.equal(n.scene, avant); assert.equal(n.x, x0);
});
