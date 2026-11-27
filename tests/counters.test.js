import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { NPCS, HARRY, IGOR } from '../src/data/npcs.js';
import { registerNPC, placeNPC } from '../src/systems/social.js';
import { counterOpen, counterClosed, isSunday } from '../src/systems/counters.js';
import { act } from '../src/systems/actions.js';
import { readFileSync } from 'node:fs';

test('27/11 (lot 4, [4]) : un vendeur à son comptoir n’est nulle part ailleurs, toute la journée, toute la semaine', () => {
  const { g, S } = makeGame(); for (const n of [IGOR, HARRY, NPCS.sara]) registerNPC(g, n);
  for (let d = 1; d <= 7; d++) for (let m = 360; m < 1500; m += 10) {
    S.day = d; S.minute = m;
    for (const id of ['igor', 'harry', 'sara']) { const n = g.npcs[id]; placeNPC(n, S, 480, 1140);
      const atShop = String(n.scene).startsWith('shop_');
      assert.equal(atShop, counterOpen(S), `${id}, jour ${d}, ${m} min`); }
  }
  const R = readFileSync(new URL('../src/render/renderer.js', import.meta.url), 'utf8');
  assert.ok(!R.includes('{ igor: IGOR, harry: HARRY }[SHOP_VENDOR'), 'plus de vendeur dessiné en double derrière le comptoir');
});

test('27/11 (lot 4, [4]) : on n’achète qu’aux heures d’ouverture (9 h – 18 h, pas le dimanche), vendeur derrière', () => {
  const { g, S, toasts } = makeGame({ state: { scene: 'shop_carpenter', x: 4.5, y: 4.2, minute: 600, day: 1 } }); registerNPC(g, HARRY);
  placeNPC(g.npcs.harry, S, 480, 1140); assert.equal(act(g, 4, 3), 'carpenter');
  S.minute = 1100; placeNPC(g.npcs.harry, S, 480, 1140); assert.equal(act(g, 4, 3), 'closed'); assert.match(toasts().at(-1), /9 h et 18 h/);
  S.minute = 600; S.day = 7; assert.ok(isSunday(S)); assert.equal(act(g, 4, 3), 'closed'); assert.match(toasts().at(-1), /dimanche/);
  S.day = 1; S.coopJob = { wood: 0, stone: 0 }; placeNPC(g.npcs.harry, S, 480, 1140); assert.equal(counterClosed(S, 'carpenter', g.npcs), '🔒 Harry Fordson n’est pas là.', 'sur le chantier du poulailler');
});
