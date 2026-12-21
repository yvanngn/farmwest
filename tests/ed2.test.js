// 20/12 : Ed, ancien chasseur de primes (rush, bagarre, confidence, mi-temps) ; le vieux cheval passe au cocher Eastwood
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { edBarTalk, ed2Tick, clientsIci, afficheAnnonce, edMiTemps } from '../src/systems/ed2.js';
import { NPCS } from '../src/data/npcs.js';
test('20/12 : histoire d’Ed de 3 à 10 cœurs', () => {
  const S = { inv: {}, money: 0, scene: 'ed', x: 1, y: 1, day: 3, season: 0, year: 1 }, ev = [], h = {}, g = { S, now: () => 0, rnd: () => .5, bus: { emit: k => ev.push(k), on: (k, f) => { h[k] = f; } } };
  const say = (l, o) => { o && o.onEnd && o.onEnd(); };
  assert.ok(edBarTalk(g, say, 3)); assert.equal(edBarTalk(g, say, 3), false);
  for (const c of clientsIci(S)) { S.x = c.x + .5; S.y = c.y + .6; ed2Tick(g); } assert.equal(clientsIci(S).length, 0);
  assert.ok(edBarTalk(g, say, 3)); assert.equal(S.money, 60);
  try { edBarTalk(g, say, 5); } catch (e) { /* le combat a besoin du vrai jeu */ }
  S.ed2.combat = 'gagne'; assert.ok(edBarTalk(g, say, 5)); assert.ok(S.ed2.fait.bagarre);
  assert.ok(edBarTalk(g, say, 8)); assert.ok(S.ed2.fait.passe);
  assert.ok(edBarTalk(g, say, 10)); assert.ok(afficheAnnonce(g)); assert.ok(edBarTalk(g, say, 10), 'il faut attendre un jour'); assert.ok(!edMiTemps(S));
  S.day = 4; assert.ok(edBarTalk(g, say, 10)); assert.ok(edMiTemps(S));
  assert.equal(NPCS.cocher.name, 'Eastwood');
});
test('21/12 : Ed à mi-temps : aux mines le matin, au bar l’après-midi ; l’apprenti le matin', async () => {
  const { placeNPC } = await import('../src/systems/social.js');
  const S = { year: 1, season: 0, day: 3, minute: 600, weather: 'sun', ed2: { fait: { equilibre: 1 }, vu: {}, servis: [] }, social: {}, quests: {} };
  const ed = { ...NPCS.ed }, ap = { ...NPCS.apprenti }, at = m => { S.minute = m; placeNPC(ed, S); placeNPC(ap, S); return [ed.scene, ap.scene]; };
  assert.deepEqual(at(600), ['none', 'none']);   // 10 h : Ed aux mines, le bar n'ouvre qu'à 11 h
  assert.deepEqual(at(700), ['none', 'bar']);    // 11 h 40 : l'apprenti au bar
  assert.deepEqual(at(900), ['bar', 'none']);    // 15 h : Ed au bar
  assert.deepEqual(at(1300), ['bar', 'none']);
  S.ed2.fait.equilibre = 0; assert.deepEqual(at(700), ['bar', 'none'], 'avant le mi-temps : Ed toute la journée, pas d’apprenti');
});
