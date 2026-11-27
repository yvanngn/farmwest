import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HORSES, HORSE_PEN, horseAt } from '../src/systems/horses.js';
import { LAYOUTS } from '../src/world/scenes.js';

test('27/11 (lot 4, [13]) : les chevaux marchent, s’arrêtent pour brouter, font demi-tour, jamais dans une clôture', () => {
  const L = LAYOUTS.ranch; let moving = 0, grazing = 0, turns = 0;
  HORSES.forEach((h, i) => { let last = null;
    for (let t = 0; t < 600; t += .25) { const p = horseAt(i, t);
      assert.ok(p.x >= HORSE_PEN.x0 && p.x <= HORSE_PEN.x1 && p.y >= HORSE_PEN.y0 && p.y <= HORSE_PEN.y1, 'dans l’enclos');
      for (const dx of [-.6, 0, .6]) assert.notEqual(L[Math.floor(p.y)][Math.floor(p.x + dx)], 'f', `cheval ${i} sur la clôture à ${t}s`);
      if (p.moving) moving++; if (p.grazing) grazing++; if (last && last.left !== p.left) turns++; last = p; } });
  assert.ok(moving > 0 && grazing > 0 && turns > 4, `marche ${moving}, broute ${grazing}, demi-tours ${turns}`);
  const a = horseAt(0, 3), b = horseAt(0, 3.25); assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < .5, 'pas de saut');
});
