// 22/12 : Ackbar, le vieux trappeur (année 2) : rencontre, cabane en 3 étapes, pistage appris
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { NPCS } from '../src/data/npcs.js';
import { placeAckbar, ackbarTalk, ackbarAct, ackQ, CABANE, ETAPES, ETAPE_COUT, pistageAppris, ackbarSolide } from '../src/systems/ackbar.js';
test('Ackbar : absent l’année 1, sur la plage l’année 2', () => {
  assert.equal(placeAckbar({ year: 1, minute: 600 }).scene, 'none');
  assert.equal(placeAckbar({ year: 2, minute: 600 }).scene, 'plage');
});
test('Ackbar : rencontre, cabane en 3 étapes au marteau, puis pistage', () => {
  const { g, S } = makeGame({ state: { year: 2, scene: 'plage', minute: 600 } }); S.tools = { ...(S.tools || {}), hammer: 1 };
  const n = NPCS.ackbar; ackbarTalk(g, n); assert.ok(ackQ(S).parle);
  S.inv.wood = 0; assert.equal(ackbarAct(g, CABANE.x, CABANE.y), 'missing');
  for (let k = 0; k < ETAPES; k++) { S.inv.wood = ETAPE_COUT.wood; S.inv.stone = ETAPE_COUT.stone; assert.equal(ackbarAct(g, CABANE.x + 1, CABANE.y + 1), 'ackbarEtape'); }
  assert.ok(ackbarSolide(S, CABANE.x, CABANE.y)); assert.ok(!pistageAppris(S));
  ackbarTalk(g, n); assert.ok(pistageAppris(S));
  S.minute = 1300; assert.equal(placeAckbar(S).scene, 'none', 'la nuit dans sa cabane');
});

test('24/12 : avant l\'année 2, parler à Ackbar ne lance pas sa quête', async () => {
  const { makeGame } = await import('./helpers.js');
  const { ackbarTalk } = await import('../src/systems/ackbar.js');
  const { g, S } = makeGame({ state: { year: 1 } });
  assert.equal(ackbarTalk(g, { name: 'Ackbar' }), false);
  assert.ok(!(S.ackbar && S.ackbar.parle));
});
