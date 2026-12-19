import test from 'node:test';
import assert from 'node:assert/strict';
import { entranceTile } from '../src/systems/entree.js';
import { TOWN_B, LAYOUTS, townDoorX } from '../src/world/scenes.js';
import { BAT_FERMES } from '../src/data/batiments.js';

test('banque et poste : sur le plan, porte accessible, texte dans le registre', () => {
  for (const k of Object.keys(BAT_FERMES)) {
    const b = TOWN_B[k], x = townDoorX(b);   // 11/12 : sous la porte dessinée
    assert.equal(LAYOUTS.town[b.y + b.h - 1][x], k);
    assert.equal(LAYOUTS.town[b.y + b.h][x], '.');
    assert.deepEqual(entranceTile('town', b.x, b.y), { tx: x, ty: b.y + b.h - 1 }, k);
    assert.ok(BAT_FERMES[k].msg && BAT_FERMES[k].name);
  }
});
import { SCENES } from '../src/world/scenes.js';
import { entranceTile as ent2 } from '../src/systems/entree.js';
test('gare : on entre par la façade, le hall a un guichet et des bancs', () => {
  assert.deepEqual(ent2('gare', 9, 2), { tx: 10, ty: 4 });
  const L = LAYOUTS.shop_gare;
  assert.ok(L.some(r => r.includes('K')) && L.some(r => r.includes('B')));
  assert.equal(SCENES.shop_gare.doors[0].to, 'gare');
});

test('12/12 : intérieurs doublés (boutiques, gare, clinique, resto, Rouky) et meubles deux fois plus grands', async () => {
  const { SCENES, LAYOUTS, SHOP_SPAWN, VENDOR_POS, AGRANDIS, behindCounter, tileAt } = await import('../src/world/scenes.js');
  for (const sc of ['shop_general', 'shop_gare', 'shop_mairie', 'shop_prison', 'shop_sheriff', 'shop_library', 'clinique', 'resto', 'rouky']) assert.ok(AGRANDIS.has(sc), sc);
  assert.equal(SCENES.shop_general.W, 38); assert.equal(SCENES.shop_general.H, 21);   // 19/12 : boutiques 20 × 12 avant doublement
  assert.equal(SCENES.shop_general.doors.length, 4, 'la porte de 2 cases en fait 4');
  for (const d of SCENES.shop_general.doors) assert.equal(tileAt('shop_general', d.x, d.y), 'D');
  assert.equal(LAYOUTS.shop_general.join('').match(/K/g).length, 20, '19/12 : comptoir de 5 cases → 10, sur 2 rangées');
  assert.equal(tileAt('shop_general', Math.floor(SHOP_SPAWN.x), Math.floor(SHOP_SPAWN.y)), '.', 'on arrive sur le sol');
  { const { SHOP_V, agC } = await import('../src/world/scenes.js'), v = agC('shop_general', { ...SHOP_V.general });   // 19/12 : chaque boutique a la place de son vendeur
    assert.equal(tileAt('shop_general', Math.floor(v.x), Math.floor(v.y)), '.', 'le vendeur est derrière le comptoir');
    assert.ok(behindCounter('shop_general', Math.floor(v.x), Math.floor(v.y)) && !behindCounter('shop_general', Math.floor(v.x), 18)); }
  assert.equal(LAYOUTS.ed[2][13], 'e'); assert.equal(LAYOUTS.ed[3][13], '.', 'l’escalier reste une case (il porte la porte)');
});

test('12/12 : bâtiments d’animaux et cachette doublés ; une vieille sauvegarde est recalée une seule fois', async () => {
  const { migrate } = await import('../src/core/state.js');
  const { SCENES, LAYOUTS, CACHE_CHEST_AT, tileAt } = await import('../src/world/scenes.js');
  assert.equal(SCENES.coop.W, 18); assert.equal(SCENES['coop@2'].W, 18, 'chez un voisin aussi');
  assert.equal(LAYOUTS['pigsty@1'], LAYOUTS.pigsty);
  assert.equal(tileAt('manu_cache', CACHE_CHEST_AT.x, CACHE_CHEST_AT.y), '.', 'le coffre est posé sur le sol');
  const vieille = migrate({ scene: 'coop', x: 4.5, y: 5.4 });
  assert.deepEqual([vieille.x, vieille.y], [8, 8.8]); assert.equal(vieille.intX2, true);
  const deja = migrate({ scene: 'coop', x: 8, y: 8.8, intX2: true }); assert.deepEqual([deja.x, deja.y], [8, 8.8]);
  const trop = migrate({ scene: 'shop_general', x: 19, y: 18.4 }); assert.deepEqual([trop.x, trop.y], [19, 18.4], 'déjà au nouveau plan : on ne recale pas');
  const coffre = migrate({ scene: 'farm', cachette: { chest: { x: 3, y: 3, items: {} } } }); assert.deepEqual([coffre.cachette.chest.x, coffre.cachette.chest.y], [CACHE_CHEST_AT.x, CACHE_CHEST_AT.y]);
});

test('12/12 : cabane doublée — meubles ×2, sauvegarde d’avant recalée (cabX2)', async () => {
  const { cabX2 } = await import('../src/systems/home.js');
  const { FURN } = await import('../src/data/furniture_data.js');
  assert.equal(FURN.table.w, 4); assert.equal(FURN.tapis.h, 4);
  const s = { scene: 'maison', x: 7.5, y: 9.4, furni: { maison: [{ id: 'table', x: 3, y: 4, r: 0 }] } };
  cabX2(s);
  assert.deepEqual([s.x, s.y], [14, 16.8]); assert.deepEqual([s.furni.maison[0].x, s.furni.maison[0].y], [5, 6]);
  const h = { scene: 'house', x: 5.5, y: 7.4 }; cabX2(h); assert.deepEqual([h.x, h.y], [10, 12.8]);
});

test('14/12 : grange doublée — cases cassées des vieilles sauvegardes toujours ouvertes, héros recalé', async () => {
  const { isBroken, og } = await import('../src/systems/grange.js'); const { migrate } = await import('../src/core/state.js');
  const S = { grange: { found: [], broken: ['9,2'] } };
  assert.ok(isBroken(S, 17, 2) && isBroken(S, 18, 3)); assert.deepEqual(og(18, 3), [9, 2]);
  const s = migrate({ name: 'x', scene: 'grange', x: 5.5, y: 5.6 }); assert.ok(s.x > 9 && s.y > 8);
});
