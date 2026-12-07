// 06/12 : moteur des personnages (chantier atelier) : planches du héros / de l'héroïne, parties recolorées, pièces dessinées par le code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { normPerso, persoKey, recolorPerso, reperes, composePixels, PERSO_BASES, PERSO_DEFAUT, PERSO_COIFFURES, PERSO_CHAPEAUX, PERSO_MODELES, MARGE, persoCoiffures, marqueManches, marqueEclats } from '../src/render/perso.js';
import { SHEETS } from '../src/render/sheets.gen.js';

// case factice 20 × 30 : cheveux (2) lignes 2-8, visage (1) lignes 9-14 avec yeux (8), chemise (3) 15-18, salopette (5) 19-26, bottes (6) 27-28
function caseFactice() {
  const W = 20, H = 30, z = new Uint8ClampedArray(W * H * 4), d = new Uint8ClampedArray(W * H * 4);
  const set = (x, y, k, rgb) => { const i = (y * W + x) * 4; z[i] = k; z[i + 3] = 255; d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = 255; };
  for (let y = 1; y < 29; y++) for (let x = 3; x < 17; x++) set(x, y, 0, [40, 30, 30]);
  for (let y = 2; y <= 8; y++) for (let x = 4; x < 16; x++) set(x, y, 2, [120, 70, 30]);
  for (let y = 9; y <= 14; y++) for (let x = 5; x < 15; x++) set(x, y, 1, [240, 190, 150]);
  set(7, 11, 8, [60, 90, 160]); set(12, 11, 8, [60, 90, 160]);
  for (let y = 15; y <= 18; y++) for (let x = 4; x < 16; x++) set(x, y, 3, [200, 50, 40]);
  for (let y = 19; y <= 26; y++) for (let x = 4; x < 16; x++) set(x, y, 5, [50, 80, 200]);
  for (let y = 27; y <= 28; y++) for (let x = 4; x < 16; x++) set(x, y, 6, [90, 60, 40]);
  return { W, H, z, d };
}

test('réglage normalisé : valeurs par défaut, base h ou f seulement, même réglage même clé', () => {
  assert.equal(normPerso(null).base, 'h');
  assert.equal(normPerso({ base: 'zz' }).base, 'h');
  assert.equal(normPerso({ base: 'f' }).coiffure, PERSO_DEFAUT.coiffure);
  assert.equal(persoKey({ chapeau: 'cowboy' }), persoKey({ chapeau: 'cowboy', c: {} }));
  assert.ok(PERSO_COIFFURES.includes('longue') && PERSO_CHAPEAUX.includes('cowboy'));
});

test('recoloration : chaque partie prend sa couleur en gardant ses ombres, le contour ne bouge pas', () => {
  const { z, d } = caseFactice(), o = recolorPerso(d, z, { haut: '#3060c0' });
  const at = (x, y) => Array.from(o.slice((y * 20 + x) * 4, (y * 20 + x) * 4 + 3));
  assert.ok(at(8, 16)[2] > at(8, 16)[0], 'chemise devenue bleue');
  assert.deepEqual(at(3, 16), [40, 30, 30], 'contour intact');
  assert.deepEqual(at(8, 10), [240, 190, 150], 'peau intacte');
});

test('repères : tête, visage (autour des yeux), cou et taille', () => {
  const { W, H, z } = caseFactice(), R = reperes(z, W, 0, 0, W, H, 0);
  assert.equal(R.tete.y, 2);
  assert.ok(R.visage && R.visage.y0 === 9 && R.visage.y1 === 14);
  assert.equal(R.cou, 15);
  assert.ok(R.taille > 19 && R.taille < 26);
  assert.equal(reperes(z, W, 0, 0, W, H, 1).visage, null, 'jamais de visage de dos');
});

test('planche composée : marge en haut de chaque case pour les chapeaux, chapeau dessiné dans la marge', () => {
  const { W, H, z, d } = caseFactice(), S = { sw: W, sh: H, fw: W, fh: H };
  const nu = composePixels({}, d, z, W, H, S), ch = composePixels({ chapeau: 'cowboy' }, d, z, W, H, S);
  assert.equal(nu.H, H + MARGE); assert.equal(nu.S.sh, H + MARGE);
  const brun = R => { let n = 0; for (let i = 0; i < R.D.length; i += 4) if (R.D[i + 3] && Math.abs(R.D[i] - 106) < 6 && Math.abs(R.D[i + 1] - 68) < 6 && Math.abs(R.D[i + 2] - 38) < 6) n++; return n; };
  assert.ok(brun(ch) > 20 && brun(nu) === 0, 'chapeau dessiné');
  // bord posé au front : 2 lignes au-dessus des yeux (ligne 11) au plus, jamais sur les yeux ; pas de cheveux au-dessus du bord
  const yeux = MARGE + 11; let bord = -1;
  for (let y = 0; y < ch.H && bord < 0; y++) { let n = 0; for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (ch.D[i + 3] && Math.abs(ch.D[i] - 106) < 30 && Math.abs(ch.D[i + 1] - 68) < 30) n++; } if (n >= W - 4) bord = y; }
  assert.ok(bord > 0 && bord < yeux, `bord du chapeau (${bord}) au-dessus des yeux (${yeux})`);
  for (let y = 0; y < bord; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; assert.ok(!(ch.D[i + 3] && ch.D[i] === 120 && ch.D[i + 1] === 70), 'cheveux d’origine effacés sous le chapeau'); }
});

test('barbe : couleur des cheveux par défaut ; coiffures selon le modèle (pas de chignon sous un chapeau dessiné)', () => {
  const { W, H, z, d } = caseFactice(), S = { sw: W, sh: H, fw: W, fh: H };
  const R = composePixels({ barbe: 'courte', c: { cheveux: '#3060c0' } }, d, z, W, H, S);
  let bleu = 0; for (let y = MARGE + 9; y <= MARGE + 14; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (R.D[i + 2] > R.D[i] + 40) bleu++; }
  assert.ok(bleu >= 4, 'barbe de la couleur des cheveux');
  assert.equal(PERSO_DEFAUT.barbeC, '');
  assert.ok(!persoCoiffures('fa').includes('chignon') && !persoCoiffures('hr').includes('chignon') && persoCoiffures('h').includes('chignon'));
  assert.ok(!persoCoiffures('fm').includes('chignon'), 'la mécano a déjà ses chignons');
});

test('manche d’outil levé compté dans les cheveux par la carte → bois (jamais recoloré, jamais effacé par un chapeau)', () => {
  const { W, H, z, d } = caseFactice(), z2 = new Uint8ClampedArray(z), d2 = new Uint8ClampedArray(d);
  const set = (x, y, k, rgb) => { const i = (y * W + x) * 4; z2[i] = k; z2[i + 3] = 255; d2[i] = rgb[0]; d2[i + 1] = rgb[1]; d2[i + 2] = rgb[2]; d2[i + 3] = 255; };
  for (let y = 0; y < 2; y++) { set(9, y, 0, [30, 20, 20]); set(10, y, 2, [150, 100, 60]); set(11, y, 0, [30, 20, 20]); }
  for (let y = 2; y < 5; y++) for (let x = 3; x < 17; x++) { const i = (y * W + x) * 4; z2[i + 3] = 0; d2[i + 3] = 0; }   // tête plus basse (cheveux dès la ligne 5) : de la place au-dessus pour le manche
  for (let y = 2; y < 5; y++) set(10, y, 2, [150, 100, 60]);   // le manche levé au-dessus de la tête, de la couleur des cheveux
  const zz = new Uint8ClampedArray(z2);
  assert.ok(marqueManches(d2, zz, W, 0, 0, W, H) >= 2);
  assert.equal(zz[(0 * W + 10) * 4], 10, 'au-dessus de la tête : bois');
  assert.equal(zz[(6 * W + 6) * 4], 2, 'les vrais cheveux restent des cheveux');
});

test('éclats de frappe (points détachés du corps) : fer, gardés dans leurs couleurs d’origine', () => {
  const { W, H, z } = caseFactice(), z2 = new Uint8ClampedArray(z);
  const set = (x, y, k) => { const i = (y * W + x) * 4; z2[i] = k; z2[i + 3] = 255; };
  set(18, 28, 1); set(19, 28, 1);   // éclat de 2 pixels, rangé dans la peau par la carte, loin du corps
  assert.ok(marqueEclats(z2, W, 0, 0, W, H) >= 2);
  assert.equal(z2[(28 * W + 18) * 4], 9, 'éclat → fer');
  assert.equal(z2[(10 * W + 8) * 4], z[(10 * W + 8) * 4], 'le corps ne change pas');
});

test('sauvegarde rechargée : le personnage de l’atelier et la personnalisation avancée sont gardés', async () => {
  const { migrate } = await import('../src/core/state.js');
  const P = { base: 'hv', c: { cheveux: '#3060c0' }, chapeau: 'cowboy' };
  assert.deepEqual(migrate({ name: 'x', look: { body: 'h', model: 'v', perso: P } }).look.perso, P);
  const a = migrate({ name: 'x', look: { body: 'h', avance: true, build: 'large' } }).look;
  assert.ok(a.avance && a.build === 'large');
  assert.equal(migrate({ name: 'x' }).look.perso, undefined, 'ancienne partie : rien d’ajouté');
});

test('coiffures : longue ajoute des mèches sous les cheveux ; « rasée » (retirée) revient à la coiffure d’origine', () => {
  const { W, H, z, d } = caseFactice(), S = { sw: W, sh: H, fw: W, fh: H };
  const n = R => { let k = 0; for (let i = 3; i < R.D.length; i += 4) if (R.D[i]) k++; return k; };
  const nu = composePixels({}, d, z, W, H, S);
  assert.ok(n(composePixels({ coiffure: 'longue' }, d, z, W, H, S)) >= n(nu));
  assert.deepEqual(composePixels({ coiffure: 'rase' }, d, z, W, H, S).D, nu.D);
  assert.ok(!PERSO_COIFFURES.includes('rase'));
});

test('chaque personnage tout prêt a ses 3 planches et leur carte des parties', () => {
  for (const g of Object.keys(PERSO_MODELES)) for (const k of Object.values(PERSO_BASES[g])) {
    assert.ok(SHEETS[k], `${k} existe`);
    assert.ok(fs.existsSync(new URL(`../assets/sheets/${k}.zones.webp`, import.meta.url)), `${k}.zones.webp : python3 -I tools/persos/zones-heros.py ou zones-modeles.py`);
  }
});

test('personnage tout prêt : modèle inconnu → héros, le modèle à chapeau ne reçoit pas de chapeau du code', () => {
  assert.equal(normPerso({ base: 'hv' }).base, 'hv');
  assert.equal(normPerso({ base: 'xx' }).base, 'h');
  assert.ok(PERSO_MODELES.hr.chapeau && PERSO_MODELES.fa.chapeau && !PERSO_MODELES.hv.chapeau);
  const { W, H, z, d } = caseFactice(), S = { sw: W, sh: H, fw: W, fh: H };
  const n = R => { let k = 0; for (let i = 3; i < R.D.length; i += 4) if (R.D[i]) k++; return k; };
  assert.equal(n(composePixels({ base: 'hr', chapeau: 'cowboy' }, d, z, W, H, S)), n(composePixels({ base: 'hr' }, d, z, W, H, S)));
});

// 07/12 (soir, l'utilisateur : « le nom de mon personnage est celui de mon profil, pas celui que je mets »)
test('nom du héros : celui tapé à la création ; le profil seulement si rien n’est tapé', async () => {
  const { heroName } = await import('../src/core/state.js');
  assert.equal(heroName('Calamity', 'yvan'), 'Calamity');
  assert.equal(heroName('  ', 'yvan'), 'yvan');
  assert.equal(heroName('', null), '');
});
