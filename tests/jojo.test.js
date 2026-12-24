import { test } from 'node:test';
import assert from 'node:assert';
import { roseTalk, jojoIci, jojoTick, etapeJojo } from '../src/systems/jojo.js';
import { MOBS } from '../src/data/wild.js';
import { ITEMS } from '../src/data/items.js';
const G = () => { const ev = []; return { ev, S: { inv: {}, scene: 'town', x: 0, y: 0, day: 1 }, rnd: () => .5, bus: { emit: (...a) => ev.push(a), on() {} } }; };
test('Jojo : médaillon trouvé sur le sentier puis rendu', () => {
  const g = G(), say = () => {};
  assert.equal(etapeJojo(g.S, 1), null);
  assert.ok(roseTalk(g, say, 2));
  g.S.scene = 'mont_sentier'; const [m] = jojoIci(g.S); assert.ok(m);
  g.S.x = m.x + .5; g.S.y = m.y + .6; assert.equal(jojoTick(g), 'medaillon'); assert.equal(g.S.inv.medaillon_rose, 1);
  g.S.scene = 'town'; assert.ok(roseTalk(g, say, 2)); assert.ok(g.S.jojo.fait.medaillon);
});
test('Jojo : objets et Lincoln existent', () => { assert.ok(MOBS.lincoln.hp > 0); assert.ok(ITEMS.etoile_adjoint && ITEMS.medaillon_rose); });
