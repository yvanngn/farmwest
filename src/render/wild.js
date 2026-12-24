import { HORS_LA_LOI } from '../data/horslaloi.js';
import { paintGrass, canopy, CANOPY } from './terrain.js';
import { decor } from './decors.js';
// Terres sauvages pré-rendues : herbe plus sombre et touffue, arbres serrés en bordure,
// rochers, sortie vers la ferme. Reconstruites à chaque saison.
import { CFG } from '../config.js';
import { LAYOUTS } from '../world/scenes.js';
import { rng } from '../world/map.js';
import { shade, disc } from './pixel.js';
import { GRASS } from './ground.js';
import { drawJelly, treeSprite, pineSprite, blitTree, drawChar } from './sprites.js';
// 18/12 : hors-la-loi dessinés d'après leur planche Gemini (comme les habitants) ; les autres gardent le dessin du code
const HL_PLANCHE = { hl_billy: 'billy_v3' };
const T = CFG.T;

// Caverne sombre : sol de pierre, parois rocheuses avec arêtes éclairées, piliers, cristaux,
// sortie lumineuse (D) et escalier qui descend (S).
function buildCave() {
  const L = LAYOUTS.wild, H = L.length, W = L[0].length;
  const c = document.createElement('canvas'); c.width = W * T; c.height = H * T;
  const g = c.getContext('2d'), r = rng(404);
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const wall = (x, y) => x < 0 || y < 0 || x >= W || y >= H || L[y][x] === 'T';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const px = x * T, py = y * T, ch = L[y][x];
    if (ch === 'T') {
      R(px, py, T, T, '#1d1a22');
      for (let k = 0; k < 4; k++) R(px + (r() * 12 | 0), py + (r() * 12 | 0), 4, 3, ['#2a2630', '#24212b', '#302b37'][k % 3]);
      if (!wall(x, y + 1)) { R(px, py + T - 6, T, 6, '#3e3846'); R(px, py + T - 6, T, 1, '#5a5266'); for (let k = 0; k < T; k += 5) R(px + k + (r() * 3 | 0), py + T - 5, 1, 4, '#2e2934'); }   // face de la paroi
      if (!wall(x, y - 1)) R(px, py, T, 2, '#4a4354');
      if (!wall(x - 1, y)) R(px, py, 2, T, '#3a3442');
      if (!wall(x + 1, y)) R(px + T - 2, py, 2, T, '#16141a');
      if (r() < .08) { R(px + 5, py + 4, 2, 4, '#7ad0e8'); R(px + 6, py + 3, 1, 1, '#d8f6ff'); }   // cristal dans la roche
      continue;
    }
    R(px, py, T, T, '#3a3540');
    for (let k = 0; k < 5; k++) R(px + (r() * 14 | 0), py + (r() * 14 | 0), 2, 1, ['#46404e', '#312d36', '#4e4856'][k % 3]);
    if (r() < .12) { R(px + 4 + (r() * 6 | 0), py + 9, 3, 2, '#5a5464'); R(px + 4, py + 9, 1, 1, '#6e6878'); }
    if (wall(x, y - 1)) R(px, py, T, 3, 'rgba(0,0,0,.35)');   // ombre au pied des parois
    if (ch === 'D') { R(px, py, T, T, '#c8b890'); R(px, py, 6, T, '#efe2b8'); R(px + 2, py + 4, 1, 8, '#fff6d8'); }
    if (ch === 'S') {   // escalier qui descend, encombré d'éboulis
      for (let k = 0; k < 4; k++) R(px + 2, py + 2 + k * 3, 12, 3, ['#24202a', '#1a171f', '#121016', '#09080b'][k]);
      R(px + 1, py + 1, 14, 1, '#5a5266'); R(px + 3, py + 9, 4, 3, '#6e6878'); R(px + 8, py + 11, 5, 3, '#5a5464'); R(px + 6, py + 7, 3, 2, '#7a7484');
    }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (L[y][x] === '#') {   // piliers / stalagmites
    const px = x * T, py = y * T;
    R(px + 2, py + 12, 12, 3, 'rgba(0,0,0,.35)');
    R(px + 3, py + 2, 10, 12, '#4a4454'); R(px + 5, py - 4, 6, 8, '#4a4454'); R(px + 7, py - 8, 2, 5, '#5a5266');
    R(px + 3, py + 2, 2, 12, '#625a6e'); R(px + 11, py + 2, 2, 12, '#2e2934'); R(px + 5, py - 4, 1, 8, '#6e6680');
  }
  return c;
}

export function buildWild(season, name = 'wild') {
  if (name === 'wild') return buildCave();
  const L = LAYOUTS[name], H = L.length, W = L[0].length;
  const c = document.createElement('canvas'); c.width = W * T; c.height = H * T;
  const g = c.getContext('2d'), r = rng(77 + season);
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const B = shade(GRASS[season], .88), tones = [B, B, shade(B, .9), shade(B, 1.08)];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const px = x * T, py = y * T;
    paintGrass(R, r, px, py, x, y, B, season);   // Farmwest (7a) : herbe en brins
    for (let k = 0; k < 0; k++) { const sx = px + 1 + (r() * 12 | 0), sy = py + 2 + (r() * 10 | 0), d = shade(B, .75); R(sx, sy + 1, 1, 2, d); R(sx + 2, sy + 1, 1, 2, d); R(sx + 1, sy, 1, 3, d); }
    if (L[y][x] === ',' || (name === 'gforet' && L[y][x] === 'D')) { R(px, py, T, T, '#8a6a44'); R(px + (x * 5 % 11), py + (y * 7 % 13), 2, 1, '#a8865a'); R(px + (y * 3 % 13), py + (x * 11 % 12), 1, 1, '#6e5234'); }   // 27/11 (lot 9) : chemin de terre (grande forêt)
    else if (L[y][x] === 'D') { R(px, py, T, T, '#5a4a3a'); R(px + 2, py + 2, 10, 12, '#2a2220'); R(px, py, T, 2, '#8a7a68'); }
  }
  // rochers (#) puis arbres (T), triés de haut en bas
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (L[y][x] === '#') {
    const px = x * T + 8, py = y * T + 9; disc(g, px, py + 1, 8, '#3c3843'); disc(g, px - 1, py, 7, '#6a6672'); disc(g, px - 3, py - 3, 3, '#9a96a2');
  }
  canopy(g, W, H, (x, y) => (L[y] || '')[x] === 'T' && (name !== 'foret' || x === 0 || y === 0 || x === W - 1 || y === H - 1), season);   // lot 11b : canopée continue sur la bordure
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (L[y][x] === 'T' && !(name === 'foret' && x > 0 && y > 0 && x < W - 1 && y < H - 1)) {   // forêt : arbres intérieurs dessinés à part (on peut les couper)
    const v = (x * 7 + y * 3) % 4, im = (x + y) % 3 === 0 || (name === 'foret' && (x * y) % 5 === 1) ? pineSprite(season, v) : treeSprite(season, v);
    blitTree(g, im, x * T - 9, y * T - 26);
  }
  return c;
}

// Monstres : slimes vert ou bleu, cochon qui tire (sanglier sombre au lance-pierre).
// Arbre de la forêt (coupable) : même dessin que le fond ; souche quand il est coupé.
export function drawForestTree(c, x, y, season, cut) {
  if (cut) { c.fillStyle = '#5b3a22'; c.fillRect(x * T + 5, y * T + 9, 6, 4); c.fillStyle = '#c08a54'; c.fillRect(x * T + 5, y * T + 8, 6, 2); c.fillStyle = '#8a5a32'; c.fillRect(x * T + 7, y * T + 8, 2, 1); return; }
  // 04/12 (chantier qualité, Q6 : la forêt était la zone la plus coûteuse) : le dessin d'un arbre ne dépend que de la saison et de
  // sa variante (3) : il est peint une fois dans un petit canevas, puis recopié (avant : ~50 fillRect par arbre et par image).
  const v = (x * 7 + y * 3) % 3, k = season + ':' + v;
  let spr = FOREST_TREE_CACHE.get(k);
  if (!spr) { spr = document.createElement('canvas'); spr.width = spr.height = FT_BOX; paintForestTree(spr.getContext('2d'), FT_PAD, FT_PAD, season, v); FOREST_TREE_CACHE.set(k, spr); }
  c.drawImage(spr, x * T - FT_PAD, y * T - FT_PAD);
}
const FOREST_TREE_CACHE = new Map(), FT_PAD = 4, FT_BOX = T + 2 * FT_PAD + 4;
// Le dessin d'origine (lot 11 : murs du labyrinthe en gros buissons serrés), dans un repère où la case commence en (ox, oy).
function paintForestTree(c, ox, oy, season, v) {
  const P = CANOPY[season] || CANOPY[0], px = ox + 8, py = oy + 7, d = (cx, cy, r, col) => { c.fillStyle = col; for (let k = -r; k <= r; k++) { const w = Math.floor(Math.sqrt(r * r - k * k)); c.fillRect(cx - w, cy + k, 2 * w + 1, 1); } };
  c.fillStyle = 'rgba(20,30,10,.3)'; c.fillRect(ox, oy + 13, T, 3);
  d(px, py + 1, 9, shade(P[0], .8)); d(px, py, 8, P[0]); d(px - 2 + v, py - 2, 6, P[1]); d(px - 3, py - 4, 3, P[2]); c.fillStyle = P[2]; c.fillRect(px + 3, py - 1, 2, 2); c.fillRect(px - 5 + v, py + 2, 1, 1);
}
// 03/12 : bêtes dessinées (Gemini) : bande de 4 images (profil gauche pour les bêtes, rebond de face pour les gelées)
const MOB_IMG = { pig: ['mob_pig', 16], sanglier: ['mob_sanglier', 22], grand_sanglier: ['mob_sanglier', 38], marmotte: ['mob_marmotte', 16], slime_v: ['mob_slime_v', 16], slime_b: ['mob_slime_b', 16], roi_slime: ['mob_roi_slime', 34] };
export function drawMob(c, e, now) {
  if (HL_PLANCHE[e.type]) { const mv = Math.abs(e.vx || 0) + Math.abs(e.vy || 0) > .01, d = (e.vx || 0) > 0 || e.dir === 'right' ? 3 : (e.vx || 0) < 0 || e.dir === 'left' ? 2 : 0;
    if (e.hit > 0) c.filter = 'brightness(3)'; drawChar(c, Math.round(e.x * T - 6), Math.round(e.y * T - 19), { planche: HL_PLANCHE[e.type] }, d, mv ? 1 + Math.floor(now / 130) % 4 : 0); c.filter = 'none'; return; }
  if ((e.type === 'grizzly' || e.type === 'millepattes') && decor('boss_' + e.type)) {   /* 23/12 : le Mille-pattes de cristal aussi */   /* 23/12 : le Vieux Grizzly d'après Gemini (face, dos, profil gauche ; profil droit en miroir) */
    const im = decor('boss_' + e.type), fw = im.naturalWidth / 4, fh = im.naturalHeight / 3, h = 56, w = h * fw / fh, vx = e.vx || 0, vy = e.vy || 0;
    const side = Math.abs(vx) > Math.abs(vy) || ((e.dir === 'left' || e.dir === 'right') && !vy), row = side ? 2 : vy < 0 || e.dir === 'up' ? 1 : 0;
    const mv = Math.abs(vx) + Math.abs(vy) > .01, f = mv ? Math.floor(now / 160) % 4 : 0, px = Math.round(e.x * T), py = Math.round(e.y * T);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(px - w / 3, py + 1, w * 2 / 3, 4);
    c.save(); c.translate(px, 0); if (side && (vx > 0 || (!vx && e.dir === 'right'))) c.scale(-1, 1); if (e.hit > 0) c.filter = 'brightness(3)';
    c.drawImage(im, f * fw, row * fh, fw, fh, -w / 2, py + 4 - h, w, h); c.restore(); return; }
  { const M = MOB_IMG[e.type], im = M && decor(M[0]);
    if (im) { const fw = im.naturalWidth / 4, fh = im.naturalHeight, w = M[1] * fw / fh, h = M[1], px = Math.round(e.x * T), py = Math.round(e.y * T), slime = e.type.includes('slime'), f = Math.floor(now / (slime ? 160 : 130) + e.x) % 4;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(px - w / 3, py + 2, w * 2 / 3, 2);
      c.save(); c.translate(px, 0); if (!slime && (e.vx < 0 || e.dir === 'left')) c.scale(-1, 1);   /* 24/12 : les dessins regardent vers la droite (le sanglier reculait vers la gauche, et nous tournait le dos en combat) */ if (e.hit > 0) c.filter = 'brightness(3)';
      c.drawImage(im, f * fw, 0, fw, fh, -w / 2, py + 3 - h, w, h); c.restore(); return; } }
  const px = Math.round(e.x * T), py = Math.round(e.y * T), R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(px + a, py + b, w, h); };
  if (e.type === 'marmotte') {   // lot 30b : la marmotte à grandes griffes (dressée, grosses griffes claires)
    const f = e.hit > 0 ? '#ffffff' : '#8a5a34', d = '#5e3a20', l = '#c89a68', bob = Math.round(Math.sin(now / 180 + e.x) * 1);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(px - 7, py + 3, 14, 2);
    R(-6, -12 + bob, 12, 14, f); R(-6, -12 + bob, 2, 14, d); R(-3, -8 + bob, 6, 9, l);         // corps et ventre
    R(-5, -19 + bob, 10, 8, f); R(-4, -21 + bob, 2, 2, d); R(2, -21 + bob, 2, 2, d);             // tête, oreilles
    R(-3, -16 + bob, 2, 2, '#1a1010'); R(1, -16 + bob, 2, 2, '#1a1010'); R(-1, -14 + bob, 2, 1, '#3a2018'); R(-1, -13 + bob, 2, 2, '#f4ece0');   // yeux, nez, dents
    R(-10, -8 + bob, 4, 3, f); R(6, -8 + bob, 4, 3, f);                                            // bras
    for (let k = 0; k < 3; k++) { R(-11 + k, -5 + bob, 1, 4, '#ece4d4'); R(8 + k, -5 + bob, 1, 4, '#ece4d4'); }   // grandes griffes
    R(-5, 2, 4, 2, d); R(1, 2, 4, 2, d);
    return;
  }
  if (e.type === 'sanglier' || e.type === 'grand_sanglier') {   // 27/11 (lot 9) : sanglier (poil brun-noir, défenses) ; le boss est plus gros, avec une crête rousse
    const big = e.type === 'grand_sanglier', k = big ? 2 : 1, f = e.hit > 0 ? '#ffffff' : big ? '#3e2a22' : '#5a4034', d = big ? '#24160f' : '#3a2820', bob = Math.round(Math.sin(now / 150 + e.x) * 1);
    const Q = (a, b, w, h, col) => R(a * k, (b + bob) * k, w * k, h * k, col);
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(px - 8 * k, py + 3, 16 * k, 2 * k);
    Q(-8, -9, 14, 9, f); Q(-8, -10, 12, 2, d); Q(-8, 0, 14, 1, d);                 // corps, échine
    Q(5, -10, 7, 8, f); Q(11, -7, 2, 4, '#c49a8a'); Q(12, -6, 1, 1, '#2a1a1a');     // tête, groin
    Q(7, -8, 1, 1, big ? '#ff4a2a' : '#1a1010'); Q(6, -12, 2, 2, d);               // œil, oreille
    Q(10, -4, 1, 3, '#f4ece0'); Q(11, -5, 1, 1, '#f4ece0');                        // défense
    if (big) { for (let j = -6; j < 4; j += 2) Q(j, -12, 1, 2, '#c0582a'); }       // crête rousse du boss
    R(-6 * k, 1 * k, 2 * k, 3 * k, d); R(-1 * k, 1 * k, 2 * k, 3 * k, d); R(3 * k, 1 * k, 2 * k, 3 * k, d);
    return;
  }
  if (e.type === 'pig') {
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(px - 6, py + 3, 12, 2);
    const f = e.hit > 0 ? '#ffffff' : '#9a6a6a', d = '#6e4648', bob = Math.round(Math.sin(now / 160 + e.x) * 1);
    R(-7, -8 + bob, 13, 9, f); R(-7, 0 + bob, 13, 1, d); R(3, -11 + bob, 7, 8, f); R(9, -8 + bob, 2, 4, d); R(10, -7 + bob, 1, 1, '#3a2020');
    R(5, -9 + bob, 1, 1, '#ffd84a'); R(3, -13 + bob, 2, 2, d); R(7, -13 + bob, 2, 2, d);
    R(-6, 1, 2, 3, d); R(-1, 1, 2, 3, d); R(3, 1, 2, 3, d);
    R(-9, -9 + bob, 3, 1, '#5b3a22'); R(-10, -11 + bob, 1, 3, '#5b3a22'); R(-8, -11 + bob, 1, 3, '#5b3a22'); // lance-pierre
    return;
  }
  // 14/12 : nouveaux monstres (boss de la Caverne sombre, monstres des mines, dragon), dessinés par le code en attendant Gemini
  if (NOUVEAUX[e.type]) { NOUVEAUX[e.type](R, c, px, py, e, now); return; }
  if (e.type === 'roi_slime') {   // 27/11 (lot 10) : boss de la caverne, gros slime violet couronné
    c.save(); c.translate(px, py + 3); c.scale(2.2, 2.2); drawJelly(c, 0, 0, '#9a5ad0', now, e.x, e.hit > 0, 220); c.restore();
    c.fillStyle = '#f2c832'; c.fillRect(px - 8, py - 30, 16, 5); for (const k of [-8, -2, 4]) c.fillRect(px + k, py - 35, 4, 5); c.fillStyle = '#e04a4a'; c.fillRect(px - 1, py - 29, 2, 2);
    return;
  }
  drawJelly(c, px, py + 3, e.type === 'slime_b' ? '#4a8ae0' : '#56c45a', now, e.x, e.hit > 0, e.type === 'slime_b' ? 120 : 180);
}

export function drawZRock(c, x, y, o) {
  const px = x * T + 8 + (o.shake > 0 ? Math.round(Math.sin(o.shake * 40)) : 0), py = y * T + 9;
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(px - 7, py + 4, 14, 2);
  const base = o.t === 'zrock3' ? ['#3d5a7a', '#5a86b0', '#a8d8ff'] : o.t === 'zrock2' ? ['#5a4a5e', '#7e6a82', '#c9a0d8'] : ['#57535e', '#827e8a', '#b4afba'];
  disc(c, px, py, 6, base[0]); disc(c, px - 1, py - 1, 5, base[1]); disc(c, px - 3, py - 3, 2, base[2]);
  if (o.t !== 'zrock1') { c.fillStyle = o.t === 'zrock3' ? '#e0f6ff' : '#e05a8a'; c.fillRect(px + 1, py - 2, 2, 2); c.fillRect(px - 2, py + 1, 1, 1); }
}

// Champignons dessinés à la main, un motif par espèce (C chapeau, D ombre, H reflet, G lamelles, W/w pied,
// Y/y jaune, V volve, B noir). Petit = 1 pixel par case, moyen = 1,5, gros = 2.
const SHROOM_PIX = {
  cepe: ['  DDDD  ', ' DCCCCD ', 'DCHCCCCD', 'DCCCCCCD', ' GGGGGG ', '  WWWw  ', '  WWWw  ', ' WWWWww '],
  girolle: [' CC  CC ', 'CCHCCCCC', ' CCCCCC ', '  GCCG  ', '   CC   ', '   CD   ', '  CCCD  '],
  morille: ['   DD   ', '  DCDD  ', '  CDCD  ', ' DCDCDD ', ' CDCDCD ', ' DCDCDD ', '  WWWw  ', '  WWWw  '],
  oronge: [' DCCCCD ', 'DCHCCCCD', 'DCCCCCCD', ' YYYYYY ', '   YY   ', '   Yy   ', '  VVVV  '],
  truffe_blanche: ['  DCCD  ', ' CHCCCD ', 'DCCCDCCD', 'DCCCCCCD', ' DDDDDD '],
  pied_mouton: [' CCCCCC ', 'CHCCCCCC', 'CCCCCCCD', ' GGGGGG ', '  WWWw  ', '  WWWw  '],
  trompette: [' B    B ', ' BBBBBB ', '  BDDB  ', '  BDDB  ', '   BB   ', '   BB   '],
  mousseron: ['  DCCD  ', ' CHCCCC ', ' DDDDDD ', '   Ww   ', '   Ww   ', '   Ww   ']
};
const SHROOM_CACHE = {};
export function drawShroom(c, x, y, m, color) {
  const pat = SHROOM_PIX[m.sp] || SHROOM_PIX.cepe, k = m.size === 'l' ? 2 : m.size === 'm' ? 1.5 : 1, h = pat.length;
  const key = m.sp + m.size + color;
  let spr = SHROOM_CACHE[key];
  if (!spr) { // dessiné une seule fois, puis réutilisé
    spr = document.createElement('canvas'); spr.width = Math.ceil(8 * k) + 1; spr.height = Math.ceil(h * k) + 1;
    drawShroomPix(spr.getContext('2d'), pat, k, color); SHROOM_CACHE[key] = spr;
  }
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(Math.round(x * T + 8 - 4 * k), Math.round(y * T + 13), Math.round(8 * k), 2);
  c.drawImage(spr, Math.round(x * T + 8 - 4 * k), Math.round(y * T + 14 - h * k));
}
function drawShroomPix(c, pat, k, color) {
  const col = { C: color, D: shade(color, .72), H: shade(color, 1.45), G: '#e8dcc0', W: '#f4ead8', w: '#d2c6ae', Y: '#f2d23a', y: '#c8a82a', V: '#f4f0e6', B: '#2a2228' };
  for (let r = 0; r < pat.length; r++) for (let q = 0; q < 8; q++) {
    const ch = pat[r][q]; if (ch === ' ') continue;
    c.fillStyle = col[ch]; c.fillRect(Math.round(q * k), Math.round(r * k), Math.ceil(k), Math.ceil(k));
  }
}

// 27/11 (lot 9) : animaux de la grande forêt (on les regarde, ils fuient) et le troll des bois.
export function drawCritter(c, a, now) {
  const px = Math.round(a.x * T), py = Math.round(a.y * T), m = a.left ? -1 : 1, step = (a.vx || a.vy) ? ((now / 120 | 0) % 2) : 0;
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(m > 0 ? px + x : px - x - w, py + y, w, h); };
  c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(px - 6, py + 2, 12, 2);
  if (a.k === 'lapin') { R(-4, -5, 7, 5, '#b8a08a'); R(2, -8, 4, 4, '#b8a08a'); R(3, -12, 1, 4, '#a08a74'); R(5, -12, 1, 4, '#a08a74'); R(5, -7, 1, 1, '#1a1010'); R(-5, -4, 2, 2, '#f4ece0'); R(-3, 0, 2, 1 + step, '#8a7460'); R(1, 0, 2, 2 - step, '#8a7460'); return; }
  R(-7, -12, 12, 7, '#a0683a'); R(-7, -6, 12, 1, '#7a4e2a'); R(4, -17, 5, 6, '#a0683a'); R(8, -15, 2, 2, '#3a2418'); R(6, -16, 1, 1, '#1a1010');   // cerf : corps, tête
  R(3, -22, 1, 5, '#e0cfa8'); R(1, -23, 3, 1, '#e0cfa8'); R(6, -22, 1, 5, '#e0cfa8'); R(6, -23, 3, 1, '#e0cfa8');   // bois
  R(-4, -10, 2, 2, '#f0e0c0'); R(-6, -5, 2, 5 - step, '#6a4224'); R(-2, -5, 2, 5, '#6a4224'); R(1, -5, 2, 5 - (1 - step), '#6a4224'); R(3, -5, 2, 5, '#6a4224');
}
export function drawTroll(c, x, y, now) {
  { const im = decor('mob_troll'); if (im) { const fw = im.naturalWidth / 4, fh = im.naturalHeight, h = 40, w = h * fw / fh, px = x * T + 8, py = y * T + 15, f = Math.floor(now / 450) % 4;   // 03/12 : troll dessiné (Gemini), de face, il se balance sur place
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(px - 12, py - 1, 24, 3); c.drawImage(im, f * fw, 0, fw, fh, Math.round(px - w / 2), Math.round(py - h), Math.round(w), h); return; } }
  const px = x * T + 8, py = y * T + 14, b = Math.round(Math.sin(now / 400) * 1), R = (a, bb, w, h, col) => { c.fillStyle = col; c.fillRect(px + a, py + bb, w, h); };
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(px - 11, py + 1, 22, 3);
  R(-9, -22 + b, 18, 18, '#6f8a52'); R(-9, -22 + b, 18, 3, '#86a464'); R(-7, -6, 5, 7, '#5a7040'); R(2, -6, 5, 7, '#5a7040');   // corps, jambes
  R(-8, -14 + b, 16, 8, '#7a5a3a'); R(-8, -14 + b, 16, 1, '#5a3e26');                                     // pagne / sacoche
  R(-6, -32 + b, 12, 11, '#7f9c5e'); R(-7, -29 + b, 2, 4, '#6f8a52'); R(5, -29 + b, 2, 4, '#6f8a52');       // tête, oreilles
  R(-4, -28 + b, 2, 2, '#f4e08a'); R(2, -28 + b, 2, 2, '#f4e08a'); R(-2, -25 + b, 4, 3, '#5a7040'); R(-4, -22 + b, 1, 2, '#f4ece0'); R(3, -22 + b, 1, 2, '#f4ece0');   // yeux, nez, crocs
  R(-13, -20 + b, 4, 12, '#6f8a52'); R(9, -20 + b, 4, 12, '#6f8a52');                                     // bras
  R(12, -26 + b, 3, 18, '#6a4426'); R(11, -30 + b, 6, 6, '#7a5030');                                     // massue
  R(-16, -6, 10, 5, '#8a5a32'); R(-15, -8, 3, 2, '#d0b070'); R(-11, -8, 2, 2, '#c84a4a');                // étal sur une souche
}

// 27/11 (lot 10) : arbre géant ou rocher géant (2 × 2 cases) au centre d'une salle rare de la caverne.
export function drawBigCave(c, b, now) {
  const x = b.x * T, y = b.y * T, R = (a, bb, w, h, col) => { c.fillStyle = col; c.fillRect(x + a, y + bb, w, h); };
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x - 4, y + 28, 40, 5);
  if (b.kind === 'rock') { disc(c, x + 16, y + 18, 16, '#3c3843'); disc(c, x + 14, y + 15, 14, '#6a6672'); disc(c, x + 9, y + 9, 5, '#9a96a2'); R(18, 14, 3, 2, '#e05a8a'); R(10, 22, 2, 2, '#7ad0e8'); R(22, 8, 1, 6, '#2e2934'); return; }
  R(11, 6, 10, 26, '#4a3a30'); R(11, 6, 3, 26, '#6a5444'); R(6, 28, 20, 4, '#3a2c24');   // tronc pâle, racines
  for (const [a, bb, r] of [[16, -6, 16], [4, 4, 11], [28, 4, 11], [16, -14, 10]]) { disc(c, x + a, y + bb, r, '#2e4a3a'); disc(c, x + a - 2, y + bb - 2, r * .6 | 0, '#4a7a5a'); }
  if ((now / 500 | 0) % 2) { R(8, -2, 2, 2, '#b8f0c8'); R(24, -8, 2, 2, '#b8f0c8'); }   // lueurs
}

const NOUVEAUX = {
  golem(R, c, px, py, e, now) { const k = e.type === 'golem' ? 2 : 1.3, f = e.hit > 0 ? '#ffffff' : '#7a7468', d = '#4e4840', b = Math.round(Math.sin(now / 400) * k);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(px - 10 * k, py + 2, 20 * k, 3);
    R(-8 * k, -18 * k + b, 16 * k, 14 * k, f); R(-6 * k, -26 * k + b, 12 * k, 8 * k, f); R(-12 * k, -16 * k + b, 4 * k, 10 * k, d); R(8 * k, -16 * k + b, 4 * k, 10 * k, d);
    R(-7 * k, -4 * k, 5 * k, 6 * k, d); R(2 * k, -4 * k, 5 * k, 6 * k, d); R(-4 * k, -23 * k + b, 2 * k, 2 * k, '#8ad8f0'); R(2 * k, -23 * k + b, 2 * k, 2 * k, '#8ad8f0');
    R(-2 * k, -14 * k + b, 4 * k, 4 * k, e.type === 'golem' ? '#e070b0' : '#5a544c'); },
  reine_araignee(R, c, px, py, e, now) { const f = e.hit > 0 ? '#ffffff' : '#3a2a3a', l = Math.floor(now / 140) % 2;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(px - 18, py + 2, 36, 3);
    for (let i = 0; i < 4; i++) { const yy = -14 + i * 4; R(-22 - (i + l) % 2 * 2, yy, 10, 2, '#2a1a2a'); R(12 + (i + l) % 2 * 2, yy, 10, 2, '#2a1a2a'); }
    R(-12, -20, 24, 16, f); R(-8, -28, 16, 10, f); R(-6, -18, 12, 8, '#8a1020'); R(-5, -25, 2, 2, '#ff4040'); R(-1, -26, 2, 2, '#ff4040'); R(3, -25, 2, 2, '#ff4040');
    R(-6, -32, 12, 3, '#f2c832'); R(-6, -35, 2, 3, '#f2c832'); R(-1, -35, 2, 3, '#f2c832'); R(4, -35, 2, 3, '#f2c832'); },   // couronne
  // 22/12 : boss de la quête du train (dessinés par le code en attendant Gemini)
  grizzly(R, c, px, py, e, now) { const f = e.hit > 0 ? '#ffffff' : '#6a5a4a', d = '#4a3e32', l = '#8a7a68', b = Math.round(Math.sin(now / 500) * 2);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(px - 22, py + 2, 44, 4);
    R(-20, -30 + b, 40, 28, f); R(-16, -34 + b, 32, 6, l); R(-12, -46 + b, 24, 18, f); R(-14, -50 + b, 7, 7, d); R(7, -50 + b, 7, 7, d);   // corps, tête, oreilles
    R(-6, -38 + b, 12, 7, '#c8b8a0'); R(-2, -38 + b, 4, 3, '#2a1e18'); R(-8, -43 + b, 3, 3, '#1a1410'); R(5, -43 + b, 3, 3, '#1a1410');   // museau, nez, yeux
    R(-6, -46 + b, 2, 8, '#9a3a2a'); R(-20, -6, 10, 8, d); R(10, -6, 10, 8, d); R(-22, -2, 3, 3, '#e8e0d0'); R(19, -2, 3, 3, '#e8e0d0'); },   // cicatrice, pattes, griffes
  millepattes(R, c, px, py, e, now) { const f = e.hit > 0 ? '#ffffff' : '#5a7a9a', l = Math.floor(now / 120) % 2;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(px - 30, py + 2, 60, 3);
    for (let i = 0; i < 7; i++) { const x0 = -30 + i * 9, y0 = -12 - Math.round(Math.sin(now / 300 + i) * 3); R(x0, y0, 9, 9, f); R(x0 + 2, y0 - 5, 3, 5, '#a8e8ff'); R(x0 + 1, y0 + 9, 2, 4 + (i + l) % 2 * 2, '#2a3a4a'); R(x0 + 6, y0 + 9, 2, 4 + (i + l + 1) % 2 * 2, '#2a3a4a'); }
    R(30, -18, 12, 12, f); R(34, -15, 2, 2, '#ff60a0'); R(38, -15, 2, 2, '#ff60a0'); R(40, -22, 2, 5, '#a8e8ff'); R(34, -23, 2, 5, '#a8e8ff'); },
  chauve_souris(R, c, px, py, e, now) { const f = e.hit > 0 ? '#ffffff' : '#3a3040', a = Math.floor(now / 90) % 2, h = -14 + Math.round(Math.sin(now / 200 + e.x) * 3);
    R(-3, h, 6, 6, f); R(-9, h + (a ? -2 : 2), 6, 3, f); R(3, h + (a ? -2 : 2), 6, 3, f); R(-2, h + 2, 1, 1, '#ff6060'); R(1, h + 2, 1, 1, '#ff6060'); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(px - 4, py + 2, 8, 2); },
  squelette(R, c, px, py, e, now) { const f = e.hit > 0 ? '#ff8080' : '#e8e0c8', d = '#a8a090', s = Math.floor(now / 200) % 2;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(px - 6, py + 2, 12, 2);
    R(-4, -26, 8, 7, f); R(-3, -24, 2, 2, '#1a1010'); R(1, -24, 2, 2, '#1a1010'); R(-1, -19, 2, 8, f); for (let k = 0; k < 3; k++) R(-4, -17 + k * 2, 8, 1, d);
    R(-6, -17, 2, 8, f); R(4, -17, 2, 8, f); R(-3, -10 + s, 2, 10 - s, f); R(1, -10 + (1 - s), 2, 10 - (1 - s), f); R(6, -20, 1, 10, '#6a4a2e'); R(5, -21, 4, 2, '#9aa0a8'); },   // pioche
  dragon(R, c, px, py, e, now) { const f = e.hit > 0 ? '#ffffff' : '#a8302a', d = '#6a1a18', v = '#e8a040', a = Math.floor(now / 220) % 2, b = Math.round(Math.sin(now / 500) * 2);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(px - 36, py + 2, 72, 5);
    R(-34, -40 + b - a * 6, 22, 26, d); R(12, -40 + b - a * 6, 22, 26, d);   // ailes
    R(-22, -30 + b, 44, 28, f); R(-16, -20 + b, 32, 16, v); R(-26, -6, 10, 8, d); R(16, -6, 10, 8, d);   // corps, ventre, pattes
    R(16, -44 + b, 16, 16, f); R(28, -40 + b, 8, 8, f); R(20, -40 + b, 3, 3, '#f2c832'); R(18, -48 + b, 3, 5, '#e8e0c8'); R(26, -48 + b, 3, 5, '#e8e0c8');   // tête, œil, cornes
    if (a) { R(36, -36 + b, 10, 4, '#ff8a1e'); R(44, -37 + b, 6, 6, '#ffd23a'); }   // flamme
    R(-40, -14 + b, 18, 5, f); R(-46, -12 + b, 6, 3, d); },   // queue
};
NOUVEAUX.golem_mine = NOUVEAUX.golem;
// 17/12 : hors-la-loi : grand chapeau, foulard sur le nez, long manteau (couleurs dans data/horslaloi.js)
const bandit = ([ch, fo, ma], h = 1) => (R0, c, px, py, e, now) => { const f = k => e.hit > 0 ? '#ffffff' : k, R = h === 1 ? R0 : (x, y, w, H, k) => { const Y = y < -5 ? -5 + (y + 5) * h : y, Z = y + H < -5 ? -5 + (y + H + 5) * h : y + H; R0(x, Math.round(Y), w, Math.max(1, Math.round(Z) - Math.round(Y)), k); }, b = Math.floor(now / 320) % 2, s = Math.floor(now / 180) % 2 && (e.vx || e.vy);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(px - 8, py + 2, 16, 3);
  R(-5, -5, 4, 7, '#2a1a12'); R(1, -5 + (s ? 1 : 0), 4, 7 - (s ? 1 : 0), '#2a1a12');   // bottes
  R(-8, -19 + b, 16, 16, '#14100e'); R(-7, -18 + b, 14, 14, f(ma)); R(-1, -18 + b, 2, 14, '#14100e'); R(-7, -9 + b, 14, 2, '#5a3a1e'); R(-1, -9 + b, 3, 2, '#e8c24a');   // manteau, ceinturon
  R(-10, -17 + b, 3, 10, f(ma)); R(7, -17 + b, 3, 10, f(ma)); R(-10, -8 + b, 3, 3, '#e8b890'); R(7, -8 + b, 3, 3, '#e8b890');
  R(-6, -29 + b, 12, 11, '#14100e'); R(-5, -28 + b, 10, 9, f('#e8b890')); R(-4, -26 + b, 2, 2, '#1a1010'); R(2, -26 + b, 2, 2, '#1a1010'); R(-5, -23 + b, 10, 5, f(fo)); R(-2, -19 + b, 4, 3, f(fo));   // visage, foulard
  R(-11, -30 + b, 22, 3, '#14100e'); R(-10, -30 + b, 20, 2, f(ch)); R(-6, -37 + b, 12, 8, '#14100e'); R(-5, -36 + b, 10, 6, f(ch)); R(-5, -32 + b, 10, 1, f(fo)); };
for (const [id, H] of Object.entries(HORS_LA_LOI)) (H.bande || [['', 1]]).forEach(([, h], i) => { NOUVEAUX['hl_' + id + (i ? i + 1 : '')] = bandit(H.look, h); });
NOUVEAUX.lincoln = bandit(['#5a4a3a', '#c8c0b0', '#3a3a44'], 1.05);   // 24/12 : Lincoln, vieux cow-boy (chapeau brun, chemise grise, foulard sombre)
