import { test } from 'node:test';
import assert from 'node:assert';
import { saraStory, saraIci, saraTick } from '../src/systems/sara.js';
const G = () => { const L = {}; return { S: { inv: {}, scene: 'town', x: 0, y: 0, money: 0, day: 1, season: 0, year: 1 }, bus: { emit(e, w) { (L[e] || []).forEach(f => f(w)); }, on(e, f) { (L[e] ||= []).push(f); } } }; };
const va = (g, sc) => { g.S.scene = sc; const [o] = saraIci(g.S); g.S.x = o.x + .5; g.S.y = o.y + .6; return saraTick(g); };
test('Sara : tombe d’Amy, lapin, cobayes, puis demandes de la semaine', () => {
  const g = G(), say = () => {};
  saraStory(g, say, 2); g.S.inv.bleuet = 3; assert.ok(saraStory(g, say, 2)); assert.equal(va(g, 'cimetiere'), 'tombe'); assert.ok(saraStory(g, say, 2)); assert.ok(g.S.sara.fait.amy);
  g.S.sara.fait.etudes = 1; saraStory(g, say, 6); assert.equal(va(g, 'mont_prairie'), 'lapin'); assert.ok(saraStory(g, say, 6)); assert.ok(g.S.sara.fait.lapin);
  saraStory(g, say, 8); assert.ok(g.S.sara.cage); for (let k = 0; k < 5; k++) g.bus.emit('battle', 'win'); assert.equal(g.S.inv.cobaye, 5);
  assert.ok(saraStory(g, say, 8)); assert.ok(saraStory(g, say, 10)); assert.equal(g.S.inv.potion_vie, 2);
  for (let k = 0; k < 3; k++) g.bus.emit('battle', 'win'); assert.ok(saraStory(g, say, 10)); assert.equal(g.S.money, 200); assert.ok(!saraStory(g, say, 10));
});
