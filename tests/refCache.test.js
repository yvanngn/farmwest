// 30/11 : référentiel unique des textes et prix modifiés (gardés sur l'appareil, compressés si gros).
import { test } from 'node:test';
import assert from 'node:assert/strict';

const mem = new Map(); let plein = false;
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), removeItem: k => mem.delete(k),
  setItem: (k, v) => { if (plein && v.length > 5000) throw new Error('quota'); mem.set(k, String(v)); } };
const { refLoad, refLoadGz, refGet, refSet, refReplace } = await import('../src/net/refCache.js');
const attendre = ms => new Promise(r => setTimeout(r, ms));

test('référentiel : reprend les anciennes clés séparées, une seule clé ensuite', async () => {
  mem.set('ferme_textes', JSON.stringify({ 'a.b': 'Salut' })); mem.set('ferme_prix', JSON.stringify({ berry: 9 }));
  refLoad(); assert.deepEqual(refGet(), { textes: { 'a.b': 'Salut' }, prix: { berry: 9 } });
  assert.ok(!mem.has('ferme_textes') && !mem.has('ferme_prix'));
  refSet('prix', 'crab', 12); refSet('textes', 'a.b', null); await attendre(400);
  assert.deepEqual(JSON.parse(mem.get('ferme_ref')), { textes: {}, prix: { berry: 9, crab: 12 } });
});
test('référentiel : un instantané remplace la partie et signale les clés disparues', () => {
  assert.deepEqual(refReplace('prix', { crab: 15 }), ['berry']); assert.deepEqual(refGet().prix, { crab: 15 });
});
test('référentiel : trop gros ou stockage plein → copie compressée, relue au démarrage suivant', async () => {
  const gros = {}; for (let i = 0; i < 400; i++) gros['npc.x.' + i] = 'Une réplique assez longue pour remplir le stockage ' + i;
  plein = true; refReplace('textes', gros); await attendre(500);
  assert.ok(!mem.has('ferme_ref') && mem.get('ferme_ref_gz'), 'copie claire retirée, copie compressée présente');
  assert.ok(mem.get('ferme_ref_gz').length < JSON.stringify(gros).length / 2, 'vraiment compressée');
  for (const k of Object.keys(refGet().textes)) refSet('textes', k, null); refSet('prix', 'crab', null);
  assert.equal(await refLoadGz(), true); assert.equal(Object.keys(refGet().textes).length, 400);
});
