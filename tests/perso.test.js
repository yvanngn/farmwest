import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newMatch, step, KICK, STOP_V } from '../src/systems/brawl.js';
import { EMOTES } from '../src/ui/emotes.js';
import { HERO_SKIN, HERO_EYE } from '../src/data/look.js';

// 26/11 (demande de l'utilisateur).
test('27/11 (soir) : moins de smileys, avec le lapin, un chat gris et un chat blanc', () => {
  assert.ok(EMOTES.length <= 9 && EMOTES.includes('🐰') && EMOTES.includes('catG') && EMOTES.includes('catW'));
});
test('03/12 (remplace le 26/11) : le smiley est dans sa propre bulle arrondie, au-dessus de la tête', () => {
  const r = readFileSync(new URL('../src/render/renderer.js', import.meta.url), 'utf8');
  const i = r.indexOf('const emo = [...b.t]'); const seg = r.slice(i, i + 1400);
  assert.match(seg, /const emo = \[\.\.\.b\.t\]\.length <= 2/);
  assert.ok(/if \(emo\)[\s\S]*?roundRect[\s\S]*?return;/.test(seg), 'bulle arrondie puis on sort avant le rectangle du chat');
});
test('26/11 : couleurs de peau et d’yeux proposées', () => {
  assert.ok(HERO_SKIN.length >= 4 && HERO_EYE.length >= 4);
  for (const c of [...HERO_SKIN, ...HERO_EYE]) assert.match(c, /^#[0-9a-f]{6}$/i);
});
test('26/11 : le ballon roule puis s’arrête en douceur (pas net ni à vitesse constante)', () => {
  const G = newMatch('prairie', () => .5);
  // on chasse les bots pour mesurer le ballon seul
  for (const b of G.bs) b.ko = 999;
  G.ball.holder = null; G.ball.x = 7.5; G.ball.y = 12.5; G.ball.vx = 0; G.ball.vy = -KICK;
  const speeds = []; let dist = 0, py = G.ball.y;
  for (let t = 0; t < 60; t++) { step(G, 1 / 30); const v = Math.hypot(G.ball.vx, G.ball.vy); speeds.push(v); dist += Math.abs(G.ball.y - py); py = G.ball.y; }
  assert.ok(dist > 2.5, 'il roule sur une bonne distance (' + dist.toFixed(1) + ')');
  // la vitesse décroît de façon monotone, puis tombe à 0
  for (let i = 1; i < speeds.length; i++) assert.ok(speeds[i] <= speeds[i - 1] + 1e-6, 'la vitesse ne remonte pas');
  assert.equal(speeds.at(-1), 0, 'finit par s’arrêter');
  const mid = speeds.findIndex(v => v > 0 && v < KICK * .5);
  assert.ok(mid > 3, 'ralentissement progressif, pas un arrêt net');
});

// 26/11 : petit décodeur PNG (RGBA 8 bits ou palette/gris convertis par zlib) pour vérifier les masques des planches.
import { inflateSync } from 'node:zlib';
function decodePng(b64) {
  const buf = Buffer.from(b64, 'base64'); let p = 8, w = 0, h = 0, ct = 0, idat = [];
  while (p < buf.length) { const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); ct = data[9]; } else if (type === 'IDAT') idat.push(data); p += 12 + len; }
  const ch = { 6: 4, 2: 3, 0: 1, 4: 2 }[ct], raw = inflateSync(Buffer.concat(idat)), stride = w * ch, out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) { const f = raw[y * (stride + 1)], row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) { const a = x >= ch ? out[y * stride + x - ch] : 0, b = y ? out[(y - 1) * stride + x] : 0, c = x >= ch && y ? out[(y - 1) * stride + x - ch] : 0;
      const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c), pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      out[y * stride + x] = (row[x] + [0, a, b, (a + b) >> 1, pr][f]) & 255; } }
  return { w, h, ch, px: (x, y) => out[y * stride + x * ch], at: (x, y, k) => out[y * stride + x * ch + k] };
}
test('26/11 : chaque image de chaque planche du héros a son masque de cheveux (sinon la couleur choisie saute sur certaines images)', async () => {
  const { SHEETS } = await import('../src/render/sheets.js'), bad = [];
  for (const n of Object.keys(SHEETS).filter(k => /^hero_[hf]_/.test(k))) {
    const S = SHEETS[n]; if (!S.mask) { bad.push(n + ' : pas de masque'); continue; }
    const M = decodePng(S.mask.split(',')[1]), sw = S.sw || S.fw, sh = S.sh || S.fh;
    for (let r = 0; r < Math.floor(M.h / sh); r++) for (let c = 0; c < Math.floor(M.w / sw); c++) {
      let n2 = 0; for (let y = r * sh; y < (r + 1) * sh; y++) for (let x = c * sw; x < (c + 1) * sw; x++) if (M.px(x, y) > 128) n2++;
      if (n2 < 40) bad.push(`${n} rangée ${r + 1} image ${c + 1} : ${n2} px`); }
  }
  assert.deepEqual(bad, []);
});
test('26/11 : le masque couvre toutes les mèches (aucun pixel couleur cheveux collé au masque qui en sort ; tools/hair-mask-fix.py)', async () => {
  const { SHEETS } = await import('../src/render/sheets.js'), bad = [];
  const skin = (r, g, b) => r > 150 && g > 95 && r >= b && r - b > 22 && r - g < 95 && r - g > 4;
  for (const n of Object.keys(SHEETS).filter(k => /^hero_[hf]_/.test(k) && SHEETS[k].mask)) {
    const I = decodePng(SHEETS[n].url.split(',')[1]), M = decodePng(SHEETS[n].mask.split(',')[1]), W = I.w, H = I.h;
    const al = (x, y) => I.ch < 4 || I.at(x, y, 3) > 0, c = (x, y) => [0, 1, 2].map(k => I.at(x, y, k)), inM = (x, y) => M.px(x, y) > 128;
    const cin = new Map(), cout = new Map(), low = {};
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (al(x, y)) { const k = c(x, y).join(), t = inM(x, y) ? cin : cout; t.set(k, (t.get(k) || 0) + 1); if (inM(x, y)) low[x] = Math.max(low[x] ?? -1, y); }
    const pal = [...cin].filter(([k, v]) => v >= 2 * (cout.get(k) || 0)).map(([k]) => k.split(',').map(Number));
    let n2 = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (inM(x, y) || !al(x, y) || y > (low[x] ?? -1)) continue; const p = c(x, y);
      if (p[0] * .3 + p[1] * .59 + p[2] * .11 < 45 || skin(...p) || !pal.some(q => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) <= 10)) continue;
      let touch = false, sk = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const X = x + a, Y = y + b; if ((a || b) && X >= 0 && Y >= 0 && X < W && Y < H) { if (inM(X, Y)) touch = true; if (al(X, Y) && skin(...c(X, Y))) sk++; } }
      if (touch && sk < 4) n2++; }
    if (n2) bad.push(`${n} : ${n2} px de cheveux hors masque`);
  }
  assert.deepEqual(bad, []);
});
test('26/11 : couleurs des vêtements — la 1re est celle d’origine des planches ; les choix du joueur sont bien lus', async () => {
  const { HERO_SHIRT, HERO_OVERALLS } = await import('../src/data/look.js'), Sp = await import('../src/render/sprites.js');
  assert.equal(HERO_SHIRT[0], Sp.DEFAULT_SHIRT); assert.equal(HERO_OVERALLS[0], Sp.DEFAULT_OVERALLS);
  assert.deepEqual(Sp.heroColors({ hairC: '#d8a850', skin: '#a9704a', shirt: '#3a7ad0', extraC: '#3a7a3a' }), { hairC: '#d8a850', skin: '#a9704a', shirt: '#3a7ad0', overalls: '#3a7a3a', eye: '' });
  assert.equal(Sp.heroColors({ hairC: '#123456' }).hairC, '', 'une couleur de cheveux inconnue est ignorée');
});

test('27/11 (lot 6, [1]) : la couleur des yeux est indépendante de celle des cheveux (pas un pixel de l’un ne bouge avec l’autre)', async () => {
  const { recolorHero } = await import('../src/render/sprites.js');
  // visage 5 × 5 de peau, un œil bleu au centre, une rangée de cheveux en haut ; le masque des cheveux déborde sur l’œil
  const w = 5, h = 6, d = new Uint8ClampedArray(w * h * 4), m = new Uint8ClampedArray(w * h * 4), px = (x, y, c) => d.set([...c, 255], (y * w + x) * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px(x, y, y === 0 ? [122, 74, 42] : [244, 200, 160]);
  px(2, 3, [58, 106, 168]); px(3, 3, [250, 250, 250]);   // l’œil (iris) et son reflet blanc
  for (let x = 0; x < w; x++) m[x * 4] = 255; m[(3 * w + 2) * 4] = 255;   // cheveux (et l’œil, par erreur, dans le masque)
  const at = (o, x, y) => [...o.slice((y * w + x) * 4, (y * w + x) * 4 + 3)];
  const base = recolorHero(d, w, h, m, {}), hair = recolorHero(d, w, h, m, { hairC: '#d8a850' }), eye = recolorHero(d, w, h, m, { eye: '#4a8a4a' });
  assert.deepEqual(at(hair, 2, 3), at(base, 2, 3), 'changer les cheveux ne touche pas l’œil');
  assert.notDeepEqual(at(hair, 1, 0), at(base, 1, 0), 'les cheveux changent');
  assert.notDeepEqual(at(eye, 2, 3), at(base, 2, 3), 'l’œil change');
  for (let x = 0; x < w; x++) assert.deepEqual(at(eye, x, 0), at(base, x, 0), 'changer les yeux ne touche pas les cheveux');
});

test('05/12 : personnalisation avancée : le héros passe au dessin par le code, avec sa carrure', async () => {
  const { heroSpec, folkSpec, HERO_OPTS } = await import('../src/render/folk.js');
  const L = { hero: true, avance: true, build: 'stout', body: 'h', hair: 'long', hairC: HERO_OPTS.hairC2[9], hat: 'cowboy' };
  const s = heroSpec(L); assert.equal(s.stout, 1); assert.equal(s.hair, 'long'); assert.equal(s.mats.hair, HERO_OPTS.hairC2[9]);
  assert.equal(heroSpec({ ...L, avance: false }).stout, undefined, 'sans le mode avancé, pas de carrure');
  assert.ok(folkSpec(L)); for (const k of ['build', 'hairC2', 'skin2', 'eye2', 'cloth']) assert.ok(HERO_OPTS[k]);
});

test('05/12 : calques v3 : zones du corps reconnues, recoloration qui garde les ombres', async () => {
  const { zoneOf, recolor, CALQ_DEFAUT } = await import('../src/render/calques.js');
  assert.equal(zoneOf(214, 40, 40), 1); assert.equal(zoneOf(190, 50, 170), 2); assert.equal(zoneOf(50, 80, 190), 3); assert.equal(zoneOf(60, 160, 60), 4); assert.equal(zoneOf(230, 190, 40), 5); assert.equal(zoneOf(30, 20, 20), 0);
  const d = new Uint8ClampedArray([200, 40, 40, 255, 100, 20, 20, 255]); recolor(d, () => ({ k: 1, c: [0, 0, 200] }));
  assert.ok(d[2] > d[6], 'le pixel clair reste plus clair'); assert.equal(d[0], 0); assert.ok(CALQ_DEFAUT.chemise);
});
