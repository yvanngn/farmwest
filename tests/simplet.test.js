// 20/12 : l'histoire de Simplet (flash-back en classe façon Digger, rocher à 8 cœurs, dédale à 10)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simpletTalk, setEnterSceneSimplet, enClasse, notePassageDedale, rocherPermis } from '../src/systems/simplet.js';
import { ROCK_HITS } from '../src/systems/bigrock.js';
test('20/12 : Simplet de 3 à 10 cœurs', () => {
  const S = { inv: {}, scene: 'carriere', x: 3, y: 3 }, ev = [], g = { S, bus: { emit: (k, v) => { ev.push(k); if (k === 'minijeu') v.onFin(true); } } };
  setEnterSceneSimplet((g2, to, sp) => { S.scene = to; S.x = sp.x; S.y = sp.y; });
  const say = (l, o) => { o && o.onEnd && o.onEnd(); };
  assert.ok(simpletTalk(g, say, 3)); assert.ok(ev.includes('minijeu')); assert.equal(S.scene, 'carriere'); assert.ok(!enClasse(S));
  assert.ok(simpletTalk(g, say, 3)); assert.ok(S.simplet.fait.classe);
  assert.ok(!rocherPermis(S, 5)); assert.ok(rocherPermis(S, 8));
  assert.ok(simpletTalk(g, say, 8)); assert.equal(simpletTalk(g, say, 8), false, 'rocher pas encore cassé');
  S.bigRock = { hits: ROCK_HITS }; assert.ok(simpletTalk(g, say, 8)); assert.ok(S.simplet.fait.rocher);
  S.scene = 'dedale'; notePassageDedale(S); assert.ok(simpletTalk(g, say, 10)); assert.ok(S.simplet.fait.dedale);
});
