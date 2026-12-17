import test from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { inBook, offerOf, wantsTalk, offerTalk, sideCount, giveBack, initOffres } from '../src/systems/offres.js';
import { OFFRES, LIVRE_MAX } from '../src/data/offres.js';
import { QUESTS } from '../src/systems/quests.js';
import { NPCS } from '../src/data/npcs.js';

const partie = (o = {}) => makeGame({ state: { bed: false, recipes: [], chests: [], ...o } });
test('17/12 : chaque quête à accepter existe et a un habitant', () => { for (const id in OFFRES) { assert.ok(QUESTS[id] && !QUESTS[id].main, id); assert.ok(Object.values(NPCS).some(n => n.id === OFFRES[id].npc), id); } });
test('17/12 : une quête secondaire attend chez l’habitant, une à la fois, et n’entre dans le livre que si on l’accepte', () => {
  const { g, S } = partie(); let d; const say = (lines, x) => { d = { lines, ...x }; };
  assert.equal(sideCount(S), 0, 'rien ne s’empile'); assert.equal(offerOf(S, 'harry'), 'lit'); assert.ok(wantsTalk(S, 'harry')); assert.ok(!inBook(S, 'lit'));
  assert.ok(offerTalk(g, 'harry', say)); d.onChoose(1); assert.equal(offerOf(S, 'harry'), null, 'refus : il en reparle demain'); assert.equal(sideCount(S), 0);
  S.day++; offerTalk(g, 'harry', say); d.onChoose(0); assert.ok(inBook(S, 'lit')); assert.equal(sideCount(S), 1); assert.equal(offerOf(S, 'harry'), null, 'une seule à la fois');
  assert.ok(giveBack(g, 'lit')); assert.ok(!inBook(S, 'lit')); S.day++; assert.equal(offerOf(S, 'harry'), 'lit');
  S.bed = true; assert.ok(offerOf(S, 'harry') !== 'lit', 'faite sans l’avoir prise : il passe à la suite');
});
test('17/12 : livre plein → l’habitant attend ; anciennes parties : les quêtes commencées restent', () => {
  const { g, S } = partie({ tools: { hammer: 1, rod: 1 }, bigRock: { letter: true, read: true }, qacc: {}, coopJob: { wood: 0, stone: 0 }, animals: [] });
  const on = Object.keys(QUESTS).filter(id => !QUESTS[id].main); S.repair.house2 = { wood: 0, stone: 0 };
  for (const id of Object.keys(OFFRES)) S.qacc[id] = 1; const n = sideCount(S); assert.ok(n >= LIVRE_MAX, String(n) + on.length);
  delete S.qacc.grosrocher; let d; if (sideCount(S) >= LIVRE_MAX) { offerTalk(g, 'mineur', (l, x) => { d = { l, ...x }; }); assert.equal(d.choices, undefined); assert.ok(!inBook(S, 'grosrocher')); }
  const o = partie({ recipes: ['lit'], qacc: null }).S; initOffres(o); assert.ok(o.qacc.lit); assert.ok(!o.qacc.cabane2);
});
