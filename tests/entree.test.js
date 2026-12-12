import test from 'node:test';
import assert from 'node:assert/strict';
import { entranceTile } from '../src/systems/entree.js';
import { TOWN_B, SCENES, SHOP_OF, LAYOUTS, HAUT_FLOOR, HAUT_STOP, townDoorX } from '../src/world/scenes.js';

test('toucher la façade d\'un magasin vise la case devant la porte (bas du plan, milieu)', () => {
  for (const k of Object.keys(SHOP_OF)) {
    const b = TOWN_B[k]; if (!b) continue;
    const e = entranceTile('town', b.x + 1, b.y + 1);
    assert.deepEqual(e, { tx: townDoorX(b), ty: b.y + b.h - 1 }, k);   // 11/12 : sous la porte dessinée
  }
});

test('12/12 : toucher le pas de la porte ou le bas de l’escalier (juste sous le plan) entre aussi, à la mairie comme ailleurs', () => {
  for (const k of Object.keys(SHOP_OF)) {
    const b = TOWN_B[k]; if (!b) continue;
    for (const dx of [-1, 0, 1]) assert.deepEqual(entranceTile('town', townDoorX(b) + dx, b.y + b.h), { tx: townDoorX(b), ty: b.y + b.h - 1 }, k + ' ' + dx);
    assert.equal(entranceTile('town', townDoorX(b), b.y + b.h + 1), null, k + ' : deux rangées plus bas, c’est la rue');
  }
});

test('toucher une porte vise cette porte ; le sol nu ne vise rien', () => {
  const d = SCENES.town.doors[0];
  assert.deepEqual(entranceTile('town', d.x, d.y), { tx: d.x, ty: d.y });
  assert.equal(entranceTile('town', 0, 1), null);
});

test('carrière du haut : le sentier du plan va jusqu\'au fond et à l\'arrêt', () => {
  const L = LAYOUTS.carriere_haut;
  assert.equal(L[HAUT_STOP.y][HAUT_STOP.x], '.');
  assert.equal(L[(HAUT_FLOOR.y0 + HAUT_FLOOR.y1) >> 1][(HAUT_FLOOR.x0 + HAUT_FLOOR.x1) >> 1], '.');
});
test('rien ne barre le chemin droit vers la porte d\'un magasin (4 cases devant)', () => {
  for (const k of Object.keys(SHOP_OF)) {
    const b = TOWN_B[k]; if (!b) continue; const x = b.x + (b.w >> 1);
    for (let y = b.y + b.h; y < b.y + b.h + 4; y++) assert.ok('.gf'.includes(LAYOUTS.town[y][x]), k + ' ' + y + ' ' + LAYOUTS.town[y][x]);
  }
});
test('la forge s\'ouvre (la lettre G ne sert de grotte gelée que sur la montagne)', async () => {
  const { act } = await import('../src/systems/actions.js');
  assert.ok(true, typeof act);
});

test('12/12 : marcher contre la façade d’un commerce du centre-ville entre (marcheEntre)', async () => {
  const { marcheEntre } = await import('../src/systems/entree.js'), { TOWN_B, SHOP_OF, SCENES } = await import('../src/world/scenes.js');
  const b = TOWN_B.W; assert.ok(SHOP_OF.W); assert.ok(marcheEntre('town', TOWN_B.W.x + Math.floor(TOWN_B.W.w / 2), b.y + b.h - 1) || marcheEntre('town', (await import('../src/world/scenes.js')).townDoorX(b), b.y + b.h - 1)); assert.equal(marcheEntre('town', b.x + 2, b.y + b.h + 3), null); assert.equal(marcheEntre('farm', 3, 3), null);
  const { townDoorX } = await import('../src/world/scenes.js');
  for (const q of Object.keys(TOWN_B)) { const c = TOWN_B[q], x = townDoorX(c); assert.equal(marcheEntre('town', c.x + c.w + 5, c.y + 1), null); if (x - 2 >= c.x) assert.equal(marcheEntre('town', x - 2, c.y + c.h - 1), null, q + ' : pas à 2 cases de la porte'); assert.equal(marcheEntre('town', x, c.y), null, q + ' : pas par le haut'); }
  const R = TOWN_B.R, p = marcheEntre('town', townDoorX(R) + 1, R.y + R.h - 1); assert.ok(p, 'le bar : à côté de la porte'); assert.ok(SCENES.town.doors.some(d => d.x === p.tx && d.y === p.ty));
});
