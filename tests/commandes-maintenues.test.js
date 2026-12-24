import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { defaultState } from '../src/core/state.js';
import { bushNear } from '../src/systems/cooking.js';
import { BUSHES } from '../src/data/recipes.js';

test('22/12 : le joystick capture bien le doigt (la ligne ne doit plus être dans un commentaire)', () => {
  const src = readFileSync(new URL('../src/ui/controls.js', import.meta.url), 'utf8');
  const ligne = src.split('\n').find(l => l.includes('setPointerCapture(id)') && l.includes('e.target'));
  assert.ok(ligne && !ligne.slice(0, ligne.indexOf('setPointerCapture')).includes('//'), 'capture du joystick active');
  assert.match(src, /addEventListener\('pointermove', e => \{ if \(id !== null && id !== TOUCH/);
});

test('22/12 : bouton d\'action devant ou à côté d\'un buisson : les baies tombent du premier coup', () => {
  const S = defaultState(); S.scene = 'farm'; const [bx, by] = BUSHES[0];
  S.x = bx + .5; S.y = by + 1.5;
  assert.deepEqual(bushNear(S, { tx: bx, ty: by }), { tx: bx, ty: by });   // devant
  const r = bushNear(S, { tx: bx + 1, ty: by + 1 });                       // regard de biais
  assert.ok(r && Math.hypot(r.tx + .5 - S.x, r.ty + .5 - S.y) < 1.6);
  S.x = bx + 8; S.y = by + 8;
  const loin = bushNear(S, { tx: bx + 8, ty: by + 7 });
  assert.ok(!loin || Math.hypot(loin.tx + .5 - S.x, loin.ty + .5 - S.y) < 1.6);
});

test('23/12 : graines de carotte au magasin au printemps sans la caravane (cheval d\'Ed)', async () => {
  const { isUnlocked } = await import('../src/systems/market.js');
  const { seasonSeeds } = await import('../src/data/veggies.js');
  assert.ok(isUnlocked({ caravan: { tokens: 0, unlocked: [] } }, 'carrot_seed'));
  assert.ok(seasonSeeds(0).includes('carrot_seed'));
});

test('24/12 : le tissu s\'apprend au niveau 5, plus au premier virevoltant', async () => {
  const { PLANS_OFFERTS } = await import('../src/systems/level.js');
  assert.equal(PLANS_OFFERTS.tissu_fibre, 5);
  const src = readFileSync(new URL('../src/systems/riviere.js', import.meta.url), 'utf8');
  assert.ok(!/recipes[^\n]*'tissu_fibre'\]/.test(src));
});

test('24/12 : lettre 3 du Maire = cueillir 5 baies (le panneau est fermé) ; Lony pas avant son arrivée', async () => {
  const { makeGame } = await import('./helpers.js');
  const { pickBush } = await import('../src/systems/cooking.js');
  const { lonyTalk } = await import('../src/systems/ecole.js');
  const { g, S } = makeGame({ state: { scene: 'farm' } }); const [bx, by] = BUSHES[0];
  pickBush(g, bx, by); assert.ok(S.stats.baies >= 3);
  assert.equal(lonyTalk(g, { name: 'Lony' }), false);
  const src = readFileSync(new URL('../src/systems/week1.js', import.meta.url), 'utf8'); assert.ok(!src.includes("tot(S, 'demandes')"));
});

test('24/12 : plus de texte provisoire ✏️ renvoyé quand un habitant a tout dit', () => {
  const src = readFileSync(new URL('../src/systems/social.js', import.meta.url), 'utf8');
  assert.match(src, /neutres\.length\) return neutres/);
});

test('24/12 : Jade et Lony ne demandent pas d\'objets ; pas de demande de fabrication avant la fin des lettres du Maire', async () => {
  const { makeGame } = await import('./helpers.js');
  const { craftRequest, BOARD } = await import('../src/systems/craftquests.js');
  const { WEEK1 } = await import('../src/systems/week1.js');
  const { g, S } = makeGame({ state: { recipes: ['tissu_fibre'], pxp: 9999 } });
  assert.equal(craftRequest(g, 'jade'), null); assert.equal(craftRequest(g, 'lony'), null);
  S.week1 = { v: 2, start: 1, got: 1, read: 1, base: {}, done: [], doneDay: {}, readDay: {} };
  assert.equal(craftRequest(g, BOARD), null);
  S.week1.done = WEEK1.map((_, i) => i);
  assert.ok(craftRequest(g, BOARD) !== undefined);
});

test('24/12 : Remy demande du tissu → la recette du tissu est apprise', async () => {
  const { makeGame } = await import('./helpers.js');
  const R = await import('../src/systems/remy.js');
  const { g, S } = makeGame(); S.recipes = [];
  R.remyTalk(g, () => {}, 3);
  assert.ok(S.recipes.includes('tissu_fibre'));
});

test('24/12 : l\'enclos de Manu se remplit en plusieurs fois (bois et pierres déposés)', async () => {
  const { makeGame } = await import('./helpers.js');
  const { hammerEnclos } = await import('../src/systems/manu.js');
  const { ENCLOS_MANU } = await import('../src/data/manu.js');
  const { g, S } = makeGame(); S.manu = { fait: {}, vu: { ranch: 1 } }; S.inv.wood = 100; S.inv.stone = 60;
  assert.equal(hammerEnclos(g), false); assert.equal(S.inv.wood || 0, 0); assert.equal(S.manu.depot.enclos.wood, 100);
  S.inv.wood = 100; S.inv.stone = 60; hammerEnclos(g); assert.equal(S.manu.materiaux, 1);
  for (let i = 0; i < ENCLOS_MANU.coups; i++) hammerEnclos(g);
  assert.equal(S.manu.enclos, 1);
});

test('24/12 : en solo, la roue des émojis n\'a plus les défis ⚔️ et 🕹️', () => {
  const src = readFileSync(new URL('../src/ui/emotes.js', import.meta.url), 'utf8');
  assert.match(src, /b\.hidden = solo && \(b\.dataset\.e === '⚔️' \|\| b\.dataset\.e === '🕹️'\)/);
});
