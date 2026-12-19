import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SHEETS } from '../src/render/sheets.js';
import * as N from '../src/data/npcs.js';
import { RAOUL_LOOK } from '../src/data/raoul.js';

test('20/11 : chaque planche demandée existe, et sheets.js ne garde que les planches utilisées', () => {
  const used = new Set(['esprit2', 'cocher_v3', 'mq_hv_n', 'billy_v3']);   // 18/12 : Billy the Kick (HL_PLANCHE, render/wild.js)   // 04/12 : mannequin des tenues (src/render/tenue.js)   // le fantôme (renderer.js, 21/11 : planche générée par l'utilisateur) ; 01/12 : le cocher (COCHER_LOOK, renderer.js)
  for (const n of Object.values(N)) if (n && n.look && n.look.planche) { assert.ok(SHEETS[n.look.planche], `${n.name} : planche ${n.look.planche} absente`); used.add(n.look.planche); }
  assert.ok(SHEETS[RAOUL_LOOK.planche], 'Raoul : planche absente'); used.add(RAOUL_LOOK.planche);   // 27/11 : Raoul (src/data/raoul.js, pas dans NPCS)
  for (const k of Object.keys(SHEETS)) assert.ok(used.has(k) || k.startsWith('hero_') || k.startsWith('ani_'), `planche inutilisée dans sheets.js : ${k}`);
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
  assert.ok((src.match(/% 4\) : standCol\(S\)|% 4 : standCol\(S\)/g) || []).length >= 2, 'héros et habitants prennent la case debout quand ils ne marchent pas');   // 19/12 : Igor qui boite a sa propre suite d'images
});

test('26/11 : couleur des cheveux — conversion de couleurs fidèle (teinte gardée pour la gamme ombre → lumière)', async () => {
  const { hexHsl, hslRgb } = await import('../src/render/sprites.js'), { HERO_HAIR } = await import('../src/render/sprites.js');
  for (const c of HERO_HAIR.filter(Boolean)) { const back = hslRgb(...hexHsl(c)), want = [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)); back.forEach((v, i) => assert.ok(Math.abs(v - want[i]) <= 1, c)); }
});

test('27/11 : héros 2 « le vagabond » : planche de marche choisie, gardée à la sauvegarde, outil dessiné par le code sans sa planche', async () => {
  const { heroSheetName, heroToolSheet } = await import('../src/render/sprites.js'), { toDoll } = await import('../src/core/state.js');
  assert.equal(heroSheetName({ body: 'h', model: 'v' }), 'hero_hv_n');
  assert.equal(heroSheetName({ body: 'h' }), 'hero_h_n');
  assert.equal(heroSheetName({ body: 'f', model: 'v' }), 'hero_f_n');
  assert.ok(SHEETS.hero_hv_n.mask && SHEETS.hero_hv_n.stand === 4, 'masque des cheveux et colonne debout');
  assert.equal(heroToolSheet({ doll: true, body: 'h', model: 'v' }, 'pick'), 'hero_hv_pick', 'sa pioche, jamais celle du héros classique');
  assert.equal(heroToolSheet({ doll: true, body: 'f', model: 'm' }, 'axe'), SHEETS.hero_fm_axe ? 'hero_fm_axe' : null, 'mécano sans planche de hache : outil dessiné par le code');
  assert.equal(toDoll({ body: 'h', model: 'v' }).model, 'v');
  assert.equal(toDoll({ body: 'f', model: 'v' }).model, undefined);
  assert.equal(heroSheetName({ body: 'f', model: 'm' }), 'hero_fm_n', 'héroïne 2 : la mécano');
  assert.equal(toDoll({ body: 'f', model: 'm' }).model, 'm');
  assert.equal(heroToolSheet({ doll: true, body: 'h', model: 'v' }, 'axe'), 'hero_hv_axe');
  assert.ok(SHEETS.hero_hv_axe.mask && SHEETS.hero_hv_pick.mask && SHEETS.hero_fm_n.stand === 4);
});

test('27/11 (lot 1, [10] [11]) : debout, Simplet garde ses bras ; Luna, Jojo et Igor de profil ont les deux pieds au sol', async () => {
  const fs = await import('node:fs'), src = fs.readFileSync(new URL('../tools/stand-fix.py', import.meta.url), 'utf8');
  for (const n of ['simplet_v2', 'luna_v3', 'jojo_v3', 'igor_v3']) assert.ok(src.includes(`'${n}'`), `${n} retouché par tools/stand-fix.py`);
  for (const n of ['simplet_v2', 'luna_v3', 'jojo_v3', 'igor_v3']) assert.equal(SHEETS[n].stand, 4);
});

// 04/12 (performances, sans perte) : le jeu charge sheets.gen.js (planches en WebP sans perte, assets/sheets/), généré depuis
// sheets.js (source des outils) par tools/sheets-externes.py. Ils doivent rester d'accord (sinon : relancer l'outil).
test('04/12 : sheets.gen.js à jour avec sheets.js (mêmes planches, mêmes champs, même image d’origine)', async () => {
  const { createHash } = await import('node:crypto'), { existsSync } = await import('node:fs');
  const G = (await import('../src/render/sheets.gen.js')).SHEETS;
  assert.deepEqual(Object.keys(G), Object.keys(SHEETS), 'planches ajoutées ou retirées : python3 -I tools/sheets-externes.py');
  for (const [k, s] of Object.entries(SHEETS)) for (const [f, v] of Object.entries(s)) {
    if (typeof v === 'string' && v.startsWith('data:image/png;base64,')) {
      const h = createHash('md5').update(v.slice('data:image/png;base64,'.length)).digest('hex').slice(0, 8);
      assert.match(G[k][f], new RegExp(`^assets/sheets/[\\w.]+\\.webp\\?h=${h}$`), `${k}.${f} périmée : python3 -I tools/sheets-externes.py`);
      assert.ok(existsSync(new URL('../' + G[k][f].split('?')[0], import.meta.url)), `${k}.${f} : fichier manquant`);
    } else assert.deepEqual(G[k][f], v, `${k}.${f}`);
  }
});

// 04/12 : tenues (mannequin recoloré) : chaque zone garde ses ombres, les pixels hors zones (contour, yeux) ne bougent pas
test('04/12 : tenue : recoloration par zone qui garde les ombres', async () => {
  const { recolorTenue, TENUES, MANNEQUIN, tenueKey } = await import('../src/render/tenue.js');
  const S = SHEETS[MANNEQUIN]; assert.ok(S && S.zones && S.accroches.length === 15, 'mannequin, carte des zones et 15 accroches');
  const d = new Uint8ClampedArray([100, 0, 0, 255, 200, 0, 0, 255, 10, 10, 10, 255]), z = new Uint8ClampedArray([3, 3, 3, 255, 3, 3, 3, 255, 8, 8, 8, 255]);
  const o = recolorTenue(d, z, { haut: '#0000ff' });
  assert.ok(o[2] < o[6], 'pixel sombre reste plus sombre'); assert.equal(o[0], 0); assert.deepEqual([...o.slice(8, 11)], [10, 10, 10], 'contour inchangé');
  assert.notEqual(tenueKey(TENUES.fermier), tenueKey(TENUES.chevalier));
});
