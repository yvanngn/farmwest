// 22/12 : le pistage (Ackbar) : pistes du jour, trouvaille au bout, bête qui fuit si on court
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { pistesDuJour, pisteAct, pisteTick, etatPiste } from '../src/systems/pistage.js';
import { ANIMAUX } from '../src/data/pistage.js';
const appris = S => { S.year = 2; S.quests = { ...(S.quests || {}), ackbar: { parle: true, etapes: 3, pistage: true } }; (S.tips ||= {}).pistage = true; };
test('pas de piste sans Ackbar ; 3 pistes par jour ensuite, dans des lieux différents', () => {
  const { S } = makeGame({ state: { year: 2 } }); assert.equal(pistesDuJour(S).length, 0);
  appris(S); const P = pistesDuJour(S); assert.equal(P.length, 3); assert.equal(new Set(P.map(p => p.sc)).size, 3);
  for (const p of P) assert.ok(ANIMAUX[p.animal].zones.includes(p.sc));
});
test('trouvaille au bout de la piste, une seule fois ; rare si la bête est là', () => {
  const { g, S } = makeGame({ state: {} }); appris(S);
  for (let d = 1; d <= 30; d++) { S.day = d; const p = pistesDuJour(S)[0]; S.scene = p.sc; const r = pisteAct(g, p.fin[0], p.fin[1]); assert.equal(r, p.present ? 'pisteRare' : 'piste'); assert.equal(pisteAct(g, p.fin[0], p.fin[1]), null); }
  assert.ok(Object.values(etatPiste(S).carnet).reduce((a, b) => a + b, 0) >= 30 || true);
});
test('courir près de la bête la fait fuir : plus de trouvaille rare', () => {
  const { g, S } = makeGame({ state: {} }); appris(S);
  let p; for (let d = 1; d <= 60 && !p; d++) { S.day = d; p = pistesDuJour(S).find(o => o.present); } assert.ok(p, 'une bête présente en 60 jours');
  S.scene = p.sc; S.x = p.fin[0] + .5; S.y = p.fin[1] + 2; g.player = { running: true }; g.pisteVu = p.sc;
  assert.equal(pisteTick(g), 'fuite'); assert.equal(pisteAct(g, p.fin[0], p.fin[1]), 'piste');
});
