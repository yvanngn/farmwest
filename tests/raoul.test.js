import test from 'node:test'; import assert from 'node:assert';
import { raoulDays, raoulHere, raoulStock, raoulBuy, raoulTalk, raoulNotice } from '../src/systems/raoul.js';
import { RAOUL_UNIQUES } from '../src/data/raoul.js';
const mk = S => ({ S: { inv: {}, money: 5000, minute: 19 * 60, season: 0, year: 1, ...S }, bus: { emit() {} } });
test('25/11 : Raoul — 2 soirs de suite par semaine, annoncés, 18 h-23 h', () => {
  const g = mk({ day: 1 }); const [a, b] = raoulDays(g.S); assert.equal(b, a + 1); assert.ok(a >= 0 && b <= 6);
  g.S.day = a + 1; assert.ok(raoulHere(g.S)); g.S.minute = 12 * 60; assert.ok(!raoulHere(g.S));
  g.S.minute = 19 * 60; g.S.day = ((b + 1) % 7) + 1; if ((b + 1) % 7 !== a) assert.ok(!raoulHere(g.S));
  assert.match(raoulNotice(g.S), /Raoul/);
});
test('25/11 : Raoul vend son stock ; un objet unique ne se vend qu’une fois', () => {
  let found = null, g;
  for (let w = 0; w < 30 && !found; w++) { g = mk({ day: 1 + w * 7 % 30, season: Math.floor(w * 7 / 30) % 4 }); const [a] = raoulDays(g.S); g.S.day = g.S.day - ((g.S.day - 1) % 7) + a; found = raoulStock(g.S).find(id => RAOUL_UNIQUES[id]); }
  assert.ok(found, 'un objet unique de temps en temps');
  assert.ok(raoulBuy(g, found)); assert.equal(g.S.inv[found], 1); assert.ok(!raoulBuy(g, found), 'jamais deux fois');
  assert.equal(raoulTalk(g), 'raoul');
});
