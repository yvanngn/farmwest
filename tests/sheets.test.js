import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SHEETS } from '../src/render/sheets.js';
import * as N from '../src/data/npcs.js';

test('20/11 : chaque planche demandée existe, et sheets.js ne garde que les planches utilisées', () => {
  const used = new Set(['esprit2']);   // le fantôme (renderer.js, 21/11 : planche générée par l'utilisateur)
  for (const n of Object.values(N)) if (n && n.look && n.look.planche) { assert.ok(SHEETS[n.look.planche], `${n.name} : planche ${n.look.planche} absente`); used.add(n.look.planche); }
  for (const k of Object.keys(SHEETS)) assert.ok(used.has(k) || k.startsWith('hero_'), `planche inutilisée dans sheets.js : ${k}`);
  for (const k of Object.keys(SHEETS)) { const S = SHEETS[k]; assert.ok(S.sw && S.sh && S.fw && S.fh, `${k} : tailles sw/sh/fw/fh`); }
});

test('21/11 : Simplet et Myst affichés d’après sa planche (3 rangées de 4 images)', () => {
  assert.equal(N.MINEUR.look.planche, 'simplet_v2'); assert.equal(N.MYST.look.planche, 'myst_v3');
  const S = SHEETS.simplet_v2; assert.equal(S.n, 4); assert.ok(S.fh >= 40);
});

// 24/11 (règle de l'utilisateur) : arrêté, un personnage (habitant ou héros) se tient debout, jambes droites,
// dans toutes les orientations : chaque planche de marche a une 5e colonne « debout » (tools/stand-frames.py).
test('24/11 : chaque planche de marche a sa colonne « debout », utilisée à l’arrêt', async () => {
  const { standCol } = await import('../src/render/sprites.js');
  const pngW = u => Buffer.from(u.split(',')[1], 'base64').readUInt32BE(16);
  for (const [k, S] of Object.entries(SHEETS)) {
    if (S.n !== 4) continue;
    assert.equal(S.stand, 4, `${k} : pas de colonne debout (lancer python3 -I tools/stand-frames.py)`);
    assert.equal(pngW(S.url), 5 * S.sw, `${k} : l’image doit faire 5 cases de large`);
    if (S.mask) assert.equal(pngW(S.mask), 5 * S.sw, `${k} : le masque des cheveux aussi`);
    assert.equal(standCol(S), 4);
  }
  const src = (await import('node:fs')).readFileSync(new URL('../src/render/sprites.js', import.meta.url), 'utf8');
  assert.equal((src.match(/HERO_SHEET_MS\) % 4 : standCol\(S\)/g) || []).length, 2, 'héros et habitants prennent la case debout quand ils ne marchent pas');
});

test('26/11 : couleur des cheveux — conversion de couleurs fidèle (teinte gardée pour la gamme ombre → lumière)', async () => {
  const { hexHsl, hslRgb } = await import('../src/render/sprites.js'), { HERO_HAIR } = await import('../src/render/sprites.js');
  for (const c of HERO_HAIR.filter(Boolean)) { const back = hslRgb(...hexHsl(c)), want = [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)); back.forEach((v, i) => assert.ok(Math.abs(v - want[i]) <= 1, c)); }
});
