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
  assert.deepEqual(at(900), ['bar', 'port']);    // 15 h : Ed au bar, l'apprenti au port
  assert.deepEqual(at(1300), ['bar', 'none']);   // l'apprenti est parti en barque
  S.ed2.fait.equilibre = 0; assert.deepEqual(at(700), ['bar', 'none'], 'avant le mi-temps : Ed toute la journée, pas d’apprenti');
});
test('21/12 : l’apprenti : transat au port l’après-midi, barque vers le sud à 18 h', async () => {
  const { placeNPC } = await import('../src/systems/social.js'), { apprentiBarque } = await import('../src/systems/apprenti.js');
  const S = { year: 1, season: 0, day: 3, minute: 600, weather: 'sun', ed2: { fait: { equilibre: 1 }, vu: {}, servis: [] }, social: {}, quests: {} };
  const ap = { ...NPCS.apprenti }, at = m => { S.minute = m; placeNPC(ap, S); return ap; };
  assert.equal(at(960).scene, 'port'); assert.ok(ap.sleeping, 'sur son transat');
  assert.equal(apprentiBarque(S).avec, false, 'barque amarrée');
  S.minute = 1110; const b = apprentiBarque(S); assert.ok(b.avec && b.y > 15.2); assert.equal(at(1110).scene, 'port');
  assert.equal(apprentiBarque({ ...S, minute: 1200 }), null, 'partie au sud'); assert.equal(at(1200).scene, 'none');
  assert.equal(apprentiBarque({ ...S, day: 1 }), null, 'pas le lundi');
});
test('21/12 : sous la pluie, l’apprenti reste sur son transat, parasol ouvert', async () => {
  const { placeNPC } = await import('../src/systems/social.js'), { parasolOuvert } = await import('../src/systems/apprenti.js');
  const S = { year: 1, season: 0, day: 3, minute: 960, weather: 'rain', ed2: { fait: { equilibre: 1 }, vu: {}, servis: [] }, social: {}, quests: {} };
  const ap = { ...NPCS.apprenti }; placeNPC(ap, S); assert.equal(ap.scene, 'port'); assert.ok(parasolOuvert(S)); assert.ok(!parasolOuvert({ weather: 'sun' }));
});
test('21/12 : Junior part du port à pied le matin', async () => {
  const { placeNPC } = await import('../src/systems/social.js');
  const S = { year: 1, season: 0, day: 3, minute: 621, weather: 'sun', ed2: { fait: { equilibre: 1 }, vu: {}, servis: [] }, social: {}, quests: {} };
  const ap = { ...NPCS.apprenti }; placeNPC(ap, S); assert.equal(ap.scene, 'port');
  S.minute = 640; placeNPC(ap, S); assert.ok(ap.walking, 'en route vers le bar');
  S.minute = 600; placeNPC(ap, S); assert.equal(ap.scene, 'none', 'avant : sur son île');
});
test('21/12 : réveil à la clinique à côté du lit, pas dedans', async () => {
  const { CLINIC_BED } = await import('../src/systems/clinic.js'), { tileAt, SOLID_TILES } = await import('../src/world/scenes.js');
  const t = tileAt('clinique', Math.floor(CLINIC_BED.x), Math.floor(CLINIC_BED.y)); assert.ok(t && !SOLID_TILES.includes(t), t);
});
test('21/12 : endormi dehors à 1 h : fondu qui explique, pas de « nuit passée dehors »', async () => {
  const { tickTime } = await import('../src/systems/time.js'), { makeGame } = await import('./helpers.js');
  const { g } = makeGame({ state: { minute: 1499 } }), ev = [], nights = []; g.bus.on('toast', t => ev.push(t)); g.bus.on('night', n => nights.push(n));
  tickTime(g, 1e4); assert.equal(g.S.scene, 'clinique'); assert.equal(nights.length, 1); assert.ok(nights[0].dehors);
  assert.ok(!ev.some(t => /aucune énergie/.test(t)));
});
