// 19/12 : l'histoire d'Ed (le vieux cheval : approcher, soigner, dresser ; le confier contre de l'argent ou le harnais) et la monture
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { edTalk, edSoinTalk, edTick, chevalEd, toggleMonture, montureMult, harnaisIci, choixConfie, morceaux } from '../src/systems/ed.js';
import { ED_PRIX, HARNAIS, CHEVAL_ERRANT, CHEVAL_ENCLOS, MONTURE_MULT } from '../src/data/ed.js';
import { NPCS } from '../src/data/npcs.js';
import { ITEMS } from '../src/data/items.js';
import { isSolid } from '../src/world/map.js';

test('20/12 : Ed est un ancien chasseur de primes ; le cocher Eastwood reprend le vieux cheval', () => { assert.ok(NPCS.ed.traits.includes('Ancien chasseur de primes')); assert.ok(NPCS.cocher && NPCS.cocher.traits.some(t => /cocher/.test(t))); });

test('19/12 : Ed, le vieux cheval jusqu’à la monture', () => {
  const said = [], ev = [], S = { inv: {}, money: 0, scene: 'ranch', x: 1, y: 1, day: 1, season: 0, year: 1, nature: {} };
  let t = 0; const g = { S, now: () => t, rnd: () => .5, bus: { emit: (k, v) => ev.push([k, v]) } }, say = (l, x) => said.push([l, x]);
  const jeu = () => ev.filter(e => e[0] === 'minijeu').at(-1)[1], va = o => { S.x = o.x; S.y = o.y; g.edArme = true; return edTick(g); };
  assert.equal(edTalk(g, say, 2), false); assert.equal(chevalEd(S, 0), null);
  assert.equal(edTalk(g, say, 3), true); const c = chevalEd(S, 0); assert.equal(c.scene, 'ranch');
  assert.equal(va(c), 'carottes'); S.inv.carrot = 5; assert.equal(va(c), 'approche'); assert.equal(jeu().coup.g, 'patience');
  jeu().onFin(true); assert.ok(S.ed.ok.cheval && !S.inv.carrot);
  assert.equal(edTalk(g, say, 4), true); assert.ok(S.ed.fait.cheval);
  // 5 cœurs : le remède (Hailey ou Myst, 2 tisanes)
  assert.equal(edTalk(g, say, 5), true); assert.equal(edSoinTalk(g, 'franck', say), false); assert.equal(edSoinTalk(g, 'hailey', say), true, 'elle dit ce qu’il faut');
  S.inv.tisane = 2; assert.equal(edSoinTalk(g, 'myst', say), true); assert.equal(S.inv.remede_cheval, 1);
  assert.equal(va(chevalEd(S, 0)), 'soin'); assert.equal(edTalk(g, say, 5), true); assert.deepEqual(chevalEd(S, 0).x, CHEVAL_ENCLOS.x);
  // 8 cœurs : le dressage dans l'enclos
  assert.equal(edTalk(g, say, 8), true); assert.equal(va(chevalEd(S, 0)), 'dressage'); assert.equal(jeu().coup.g, 'tenir'); jeu().onFin(true);
  assert.equal(edTalk(g, say, 8), true); assert.ok(S.ed.fait.dressage);
  // 10 cœurs : pas assez d'argent, puis le harnais
  assert.equal(edTalk(g, say, 10), true); assert.equal(said.at(-1)[1].choices.length, 3);
  assert.equal(choixConfie(g, say, 0), false, 'trop cher'); assert.equal(choixConfie(g, say, 1), 'harnais');
  for (const k of ['montagne', 'plage']) { S.scene = HARNAIS[k].scene; assert.equal(harnaisIci(S).length, 1); S.x = HARNAIS[k].x + .5; S.y = HARNAIS[k].y + .6; assert.equal(edTick(g), k); }
  S.scene = 'carriere'; S.nature.carriere = { rocks: { '10,10': { t: 'rock' } } }; S.x = S.y = 0; edTick(g); assert.equal(S.ed.harnais.cKey, '10,10'); assert.equal(harnaisIci(S).length, 0, 'sous le caillou');
  delete S.nature.carriere.rocks['10,10']; edTick(g); S.x = 10.5; S.y = 10.6; assert.equal(edTick(g), 'carriere');
  S.scene = 'wild'; S.wild = { n: S.ed.harnais.salle, rocks: {}, trees: {} }; S.x = S.y = 0; edTick(g); const p = S.ed.harnais.cPos; assert.ok(p); S.x = p.x + .5; S.y = p.y + .6; assert.equal(edTick(g), 'caverne');
  assert.equal(morceaux(S), 4); assert.equal(edTalk(g, say, 10), true); assert.ok(S.ed.fait.confie && S.inv.cheval === 1 && S.monture);
  // la monture : plus vite, jamais à l'intérieur
  S.scene = 'ranch'; assert.ok(toggleMonture(g)); assert.equal(montureMult(S), MONTURE_MULT);
  S.scene = 'bar'; edTick(g); assert.equal(S.monture.on, false); assert.equal(toggleMonture(g), false);
  assert.ok(ITEMS.cheval.monture);
});

test('19/12 : Ed, payer le cheval ; lieux praticables', () => {
  const S = { inv: {}, money: ED_PRIX, ed: { fait: { cheval: 1, soin: 1, dressage: 1 }, vu: {}, ok: {} } }, g = { S, rnd: () => 0, bus: { emit: () => {} } };
  assert.equal(choixConfie(g, () => {}, 0), 'paye'); assert.equal(S.money, 0); assert.ok(S.monture);
  for (const o of [...Object.values(HARNAIS), CHEVAL_ENCLOS, CHEVAL_ERRANT]) assert.ok(!isSolid({ scene: o.scene, objs: {} }, Math.floor(o.x), Math.floor(o.y)), o.scene);
});
