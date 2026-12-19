// 17/12 : l'écran des coups de main : douze gestes réutilisables (data/coupsdemain.js dit lequel, avec quels dessins), 5 à 10 secondes.
// On ne perd jamais : une erreur fait recommencer, la croix remet à plus tard. Doigt, souris et clavier (flèches, Espace).
// Scène de 240 × 135 pixels du monde, avec les vraies planches des habitants, les décors et les objets du jeu.
import { drawChar, drawAnimal } from '../render/sprites.js';
import { drawDecor, decor } from '../render/decors.js';
import { itemArt } from '../render/itemart.js';
import { itemIcon } from '../render/itemicons.js';
import { ITEMS } from '../data/items.js';
import { FIGURANTS } from '../data/figurants.js';
import { COUPS_TXT as TX } from '../data/coupsdemain.js';
import { CFG } from '../config.js';
const W = 240, H = 135, K = 3, SOL = 116, PIG = 4;   // PIG : images de vol du pigeon
const el = (t, a = {}) => Object.assign(document.createElement(t), a);
const lim = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- Petits dessins pixel qui n'existent pas ailleurs : [largeur, hauteur, [x, y, l, h, couleur]…] ---------- */
const N = '#2a1a14';
const X = {
  chapeau: [20, 12, [5, 0, 10, 8, N], [0, 7, 20, 4, N], [6, 1, 8, 6, '#8a4a26'], [7, 1, 3, 5, '#a8643a'], [6, 6, 8, 2, '#2e2a26'], [1, 8, 18, 2, '#8a4a26'], [2, 8, 7, 1, '#a8643a']],
  chapeaumage: [18, 18, [8, 0, 3, 4, N], [6, 4, 7, 5, N], [4, 8, 10, 7, N], [0, 14, 18, 4, N], [9, 1, 1, 4, '#4a4aa8'], [7, 5, 5, 4, '#4a4aa8'], [5, 9, 8, 6, '#4a4aa8'], [1, 15, 16, 2, '#5a5ac0'], [7, 10, 2, 2, '#ffe27a'], [10, 6, 1, 1, '#ffe27a']],
  clou: [7, 16, [0, 0, 7, 4, N], [2, 3, 3, 11, N], [3, 13, 1, 3, N], [1, 1, 5, 2, '#b8b8c0'], [3, 3, 1, 10, '#9a9aa2']],
  planche: [40, 9, [0, 0, 40, 9, N], [1, 1, 38, 7, '#b8875a'], [1, 1, 38, 2, '#cf9f70'], [4, 4, 12, 1, '#8a5a32'], [22, 5, 13, 1, '#8a5a32'], [3, 3, 1, 1, N], [36, 3, 1, 1, N]],
  baton: [20, 5, [0, 0, 20, 5, N], [1, 1, 18, 3, '#8a5a32'], [2, 1, 14, 1, '#b8875a']],
  fer: [15, 15, [1, 0, 5, 12, N], [9, 0, 5, 12, N], [3, 9, 9, 6, N], [2, 1, 3, 10, '#8e929c'], [10, 1, 3, 10, '#7a7e88'], [4, 10, 7, 4, '#8e929c'], [3, 3, 1, 1, N], [3, 7, 1, 1, N], [11, 3, 1, 1, N], [11, 7, 1, 1, N]],
  sciure: [26, 12, [8, 0, 10, 4, N], [3, 3, 20, 5, N], [0, 7, 26, 5, N], [9, 1, 8, 4, '#e8c88a'], [4, 4, 18, 5, '#d8b070'], [1, 8, 24, 3, '#c89a58'], [7, 5, 4, 1, '#f4dca8'], [15, 7, 5, 1, '#f4dca8']],
  tuile: [13, 10, [0, 0, 13, 10, N], [1, 1, 11, 8, '#c0583a'], [1, 1, 11, 2, '#d87a54'], [4, 3, 1, 6, '#8a3a26'], [8, 3, 1, 6, '#8a3a26']],
  soufflet: [26, 14, [0, 3, 16, 10, N], [15, 6, 11, 4, N], [1, 4, 14, 2, '#8a5a32'], [1, 6, 14, 4, '#5a3a2a'], [1, 10, 14, 2, '#8a5a32'], [4, 6, 1, 4, '#3a241a'], [8, 6, 1, 4, '#3a241a'], [12, 6, 1, 4, '#3a241a'], [15, 7, 10, 2, '#9a9aa2']],
  epouvantail: [26, 34, [12, 10, 3, 24, N], [0, 13, 26, 6, N], [8, 2, 10, 10, N], [5, 0, 16, 4, N], [7, 12, 12, 13, N], [13, 24, 1, 10, '#8a5a32'], [1, 14, 24, 4, '#e0b860'], [8, 13, 10, 11, '#c0342e'], [8, 16, 10, 1, '#f4dca8'], [9, 4, 8, 7, '#e8c88a'], [10, 6, 1, 2, N], [15, 6, 1, 2, N], [11, 9, 4, 1, N], [6, 1, 14, 2, '#e6c870']],
  brioche: [18, 13, [5, 0, 8, 5, N], [1, 4, 16, 6, N], [3, 9, 12, 4, N], [6, 1, 6, 4, '#d8923a'], [7, 1, 3, 1, '#f4c878'], [2, 5, 14, 4, '#d8923a'], [4, 5, 6, 1, '#f4c878'], [4, 9, 10, 3, '#b8702a']],
  stella: [20, 18, [2, 0, 5, 5, N], [13, 0, 5, 5, N], [1, 3, 18, 11, N], [4, 12, 5, 6, N], [11, 12, 5, 6, N], [3, 1, 3, 3, '#e07a98'], [14, 1, 3, 3, '#e07a98'], [2, 4, 16, 9, '#f6a8bc'], [3, 4, 8, 2, '#ffc8d6'], [5, 13, 3, 4, '#e88aa4'], [12, 13, 3, 4, '#e88aa4'], [5, 7, 2, 2, N], [13, 7, 2, 2, N], [8, 8, 4, 3, '#e07a98'], [8, 9, 1, 1, N], [11, 9, 1, 1, N]],
  bunny: [16, 24, [3, 0, 4, 10, N], [9, 0, 4, 10, N], [1, 8, 14, 9, N], [2, 16, 12, 8, N], [4, 1, 2, 8, '#e8e0d4'], [10, 1, 2, 8, '#e8e0d4'], [4, 3, 1, 5, '#e8a0b0'], [11, 3, 1, 5, '#e8a0b0'], [2, 9, 12, 7, '#f4efe6'], [4, 11, 2, 2, N], [10, 11, 2, 2, N], [7, 13, 2, 1, '#d87a8a'], [3, 17, 10, 6, '#e8e0d4'], [6, 17, 4, 2, '#c0342e']],
  barque: [46, 16, [0, 0, 46, 8, N], [4, 7, 38, 9, N], [1, 1, 44, 3, '#b8875a'], [3, 4, 40, 4, '#8a5a32'], [6, 8, 34, 6, '#6e4426'], [10, 1, 4, 3, '#5a3620'], [30, 1, 4, 3, '#5a3620']],
  echelle: [20, 54, [0, 0, 4, 54, N], [16, 0, 4, 54, N], ...[5, 14, 23, 32, 41].flatMap(y => [[3, y, 14, 4, N], [3, y + 1, 14, 2, '#cf9f70']]), [1, 1, 2, 52, '#b8875a'], [17, 1, 2, 52, '#8a5a32']],
  filet: [44, 26, [0, 0, 44, 3, '#8a5a32'], ...Array.from({ length: 9 }, (_, i) => [i * 5 + 1, 3, 1, 22, '#d8ccb0']), ...Array.from({ length: 5 }, (_, i) => [1, 5 + i * 5, 41, 1, '#d8ccb0'])],
  tonneau: [20, 24, [3, 0, 14, 24, N], [1, 4, 18, 16, N], [4, 1, 12, 22, '#8a5a32'], [2, 5, 16, 14, '#8a5a32'], [5, 2, 3, 20, '#b8875a'], [11, 2, 1, 20, '#6e4426'], [15, 5, 1, 14, '#6e4426'], [3, 5, 14, 2, '#8e929c'], [3, 17, 14, 2, '#8e929c']],
  epine: [10, 18, [3, 0, 4, 6, N], [2, 5, 6, 6, N], [1, 10, 8, 8, N], [4, 1, 2, 6, '#b8d07a'], [3, 6, 4, 5, '#8aa850'], [2, 11, 6, 6, '#6a8a3a'], [3, 11, 2, 5, '#8aa850']],
  trace: [16, 12, [1, 0, 5, 8, '#6e4426'], [2, 9, 3, 3, '#6e4426'], [10, 0, 5, 8, '#6e4426'], [11, 9, 3, 3, '#6e4426']],
  craie: [14, 5, [0, 0, 14, 5, N], [1, 1, 12, 3, '#f4f2ea'], [1, 3, 12, 1, '#c8c4b8']],
  casque: [18, 12, [3, 0, 12, 8, N], [0, 7, 18, 5, N], [4, 1, 10, 7, '#e0a83a'], [5, 1, 4, 3, '#f4cc70'], [1, 8, 16, 3, '#c88a28'], [7, 2, 5, 5, N], [8, 3, 3, 3, '#fff4c0']],
  wagon: [36, 24, [0, 0, 36, 16, N], [5, 14, 10, 10, N], [21, 14, 10, 10, N], [1, 1, 34, 14, '#6a6e78'], [1, 1, 34, 3, '#8e929c'], [4, 0, 28, 3, '#8a7a6a'], [9, 6, 2, 8, '#4a4e58'], [25, 6, 2, 8, '#4a4e58'], [7, 16, 6, 6, '#9a9aa2'], [23, 16, 6, 6, '#9a9aa2'], [9, 18, 2, 2, N], [25, 18, 2, 2, N]]
};
const CACHE = new Map();
function pix(nom) { if (!CACHE.has(nom)) { const [w, h, ...R] = X[nom], c = el('canvas', { width: w, height: h }), x = c.getContext('2d'); for (const [a, b, l, k, col] of R) { x.fillStyle = col; x.fillRect(a, b, l, k); } CACHE.set(nom, c); } return CACHE.get(nom); }
// Émoji en gros pixels (24 × 24), pour rester dans le style du jeu.
function emo(e) { const k = 'e' + e; if (!CACHE.has(k)) { const g = el('canvas', { width: 96, height: 96 }), a = g.getContext('2d'); a.font = '76px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; a.textAlign = 'center'; a.textBaseline = 'middle'; a.fillText(e, 48, 53);
  const c = el('canvas', { width: 32, height: 32 }), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(g, 0, 0, 32, 32); CACHE.set(k, c); } return CACHE.get(k); }
function objet(id) { const k = 'i' + id; if (!CACHE.has(k)) { const u = itemArt(id) || itemIcon(id), im = u && new Image(); if (im) im.src = u; CACHE.set(k, im || null); } const im = CACHE.get(k); return im && im.complete && im.naturalWidth ? im : emo(ITEMS[id] ? ITEMS[id].i : '❔'); }

/* ---------- Les décors de fond, peints une fois ---------- */
const FONDS = { town: 'rue', quartier: 'herbe', plage: 'plage', foret: 'foret', golgolas: 'foret', carriere: 'roche', shop_forge: 'forge', resto: 'cuisine', ecole: 'bois', tour_merlin: 'tour' };
function peindre(type) {
  const c = el('canvas', { width: W, height: H }), x = c.getContext('2d'), R = (a, b, l, h, k) => { x.fillStyle = k; x.fillRect(a, b, l, h); };
  let s = 7; const r = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296, sem = (n, y0, y1, cols, l = 2, h = 1) => { for (let i = 0; i < n; i++) R(r() * W | 0, y0 + r() * (y1 - y0) | 0, l, h, cols[r() * cols.length | 0]); };
  const mur = (haut, bas, joint, sol, sol2) => { R(0, 0, W, 66, haut); for (let a = 0; a < W; a += 14) { R(a, 0, 1, 62, joint); R(a + 1, 0, 1, 62, bas); } R(0, 60, W, 2, N); R(0, 62, W, 4, joint); R(0, 66, W, H, sol); for (let b = 66; b < H; b += 10) { R(0, b, W, 1, sol2); for (let a = (b * 7) % 50; a < W; a += 50) R(a, b, 1, 10, sol2); } };
  const ciel = (a, b, k) => { for (let i = 0; i < 6; i++) R(0, i * 10, W, 10, i < k ? a : b); };
  const herbe = (g, g2, g3) => { R(0, 56, W, H, g); sem(140, 58, H, [g2, g3], 2, 1); sem(60, 60, H, [g2, g3], 1, 2); };
  if (type === 'rue') { ciel('#9ed4ea', '#c4e6ee', 3); R(0, 34, W, 26, '#b87a4a'); for (let a = 0; a < W; a += 40) { R(a, 26 + (a % 80 ? 6 : 0), 38, 36, ['#a8643a', '#c08a58', '#8a5a42'][a / 40 % 3]); R(a, 26 + (a % 80 ? 6 : 0), 38, 2, '#5a3620'); R(a + 6, 40, 8, 10, '#5a3620'); R(a + 7, 41, 6, 8, '#f4d88a'); R(a + 22, 40, 9, 20, '#4a2c1a'); } R(0, 58, W, 3, '#6e4426'); R(0, 61, W, H, '#d8b27a'); sem(130, 63, H, ['#c89c62', '#e6c694', '#b88a54'], 3, 1); }
  else if (type === 'herbe') { ciel('#9ed4ea', '#cdeaea', 3); sem(40, 44, 58, ['#5a8a3a', '#6e9c44'], 14, 10); herbe('#86ae46', '#75a03c', '#9cc058'); R(0, 92, W, 14, '#c8a468'); sem(30, 93, 105, ['#b08a50', '#dcbc84'], 3, 1); sem(10, 64, 88, ['#f4e27a', '#f4f0e6', '#e88aa4'], 2, 2); }
  else if (type === 'plage') { ciel('#8fd0ea', '#bfe6ee', 4); R(0, 48, W, 34, '#3a86b4'); sem(60, 50, 80, ['#5aa4cc', '#8ac8e0'], 8, 1); R(0, 80, W, 3, '#e8f6f4'); R(0, 83, W, H, '#ecd49a'); sem(110, 84, H, ['#dcc080', '#f6e6bc'], 2, 1); }
  else if (type === 'foret') { R(0, 0, W, 60, '#2e5a3a'); for (let i = 0; i < 22; i++) { const a = r() * W | 0; R(a, 8 + r() * 16 | 0, 5 + r() * 4 | 0, 54, i % 2 ? '#4a3020' : '#3a2618'); } sem(90, 0, 34, ['#3c7046', '#4a8450', '#28502f'], 12, 6); herbe('#5a8a42', '#4a7a38', '#74a252'); }
  else if (type === 'nuit') { ciel('#141a36', '#1e2848', 3); sem(40, 2, 40, ['#f4f0d0', '#8a94c0'], 1, 1); for (const [a, b, l] of [[6, 0, 5], [8, 1, 5], [9, 3, 5], [10, 5, 4], [9, 9, 5], [8, 11, 5], [6, 13, 5]]) R(196 + a, 8 + b, l, b === 5 ? 4 : 2, '#f4ecc0'); R(0, 52, W, 8, '#16261f'); herbe('#2a4a38', '#22402f', '#365a44'); R(0, 92, W, 14, '#4a4450'); }
  else if (type === 'roche') { R(0, 0, W, 62, '#6a5a54'); sem(80, 0, 60, ['#7a6a62', '#5a4a46', '#8a7a70'], 14, 5); R(0, 62, W, H, '#a08a74'); sem(130, 64, H, ['#8e7862', '#b49e86'], 4, 2); R(0, 108, W, 2, '#5a4a3a'); R(0, 122, W, 2, '#5a4a3a'); for (let a = 4; a < W; a += 16) R(a, 106, 4, 20, '#6e4426'); }
  else if (type === 'forge') { mur('#5a4a46', '#665450', '#463834', '#6a5a52', '#544640'); R(88, 10, 64, 52, '#3a2c28'); R(96, 24, 48, 36, '#1e1412'); R(100, 40, 40, 18, '#e0602a'); R(106, 34, 28, 22, '#f2a03a'); R(114, 30, 12, 20, '#ffe27a'); }
  else if (type === 'cuisine') { mur('#e6d2a8', '#eddcb8', '#cdb488', '#b88a5c', '#a0744a'); R(0, 40, W, 22, '#8a5a32'); R(0, 38, W, 4, '#d8ccb8'); for (let a = 6; a < W; a += 34) { R(a, 45, 26, 14, '#a8744a'); R(a + 12, 50, 2, 4, '#f2c230'); } R(150, 6, 60, 3, '#6e4426'); for (let a = 154; a < 208; a += 12) { R(a, 9, 8, 8, '#b86a3a'); R(a + 2, 9, 2, 8, '#d8925a'); } }
  else if (type === 'tour') { mur('#4a4468', '#544e76', '#3a3454', '#5a5070', '#4a4260'); for (let a = 10; a < W; a += 60) { R(a, 14, 40, 3, '#8a6a4a'); R(a, 34, 40, 3, '#8a6a4a'); for (let b = 0; b < 5; b++) { R(a + 2 + b * 8, 6, 5, 8, ['#c0342e', '#3a8a5a', '#e0a83a', '#4a6aaa', '#a85ac0'][b]); R(a + 3 + b * 8, 28, 4, 6, ['#7ad0e0', '#f2a03a', '#b0e07a', '#e07ab0', '#f4f0d0'][b]); } } }
  else { mur('#b8875a', '#c4946a', '#8a5a32', '#a8764a', '#8e6038'); R(30, 12, 34, 26, '#5a3620'); R(32, 14, 30, 22, '#a8dcec'); R(46, 14, 2, 22, '#5a3620'); R(176, 12, 34, 26, '#5a3620'); R(178, 14, 30, 22, '#a8dcec'); R(192, 14, 2, 22, '#5a3620'); }
  return c;
}

export function coup({ Z, info, fin, rnd, t, ov, abandon, coup: C, npcs = {}, scene, hero, tr = s => s, son = () => {} }) {
  const p = C.p, cv = el('canvas', { width: W * K, height: H * K }), c = cv.getContext('2d'), bas = el('div', { className: 'row', style: 'gap:8px;justify-content:center;flex-wrap:wrap;margin:0' }), dit = el('p', { className: 'info', style: 'min-height:1.4em;margin:0;font-weight:700;text-align:center' });
  cv.style.cssText = `width:min(100%,calc((100vh - ${C.g === 'choisir' ? 258 : ['moment', 'rythme', 'tenir', 'compter', 'course'].includes(C.g) ? 232 : 176}px) * ${W / H}),calc(60vh * ${W / H}));aspect-ratio:${W}/${H};touch-action:none;border-radius:10px;border:3px solid #5a3620;display:block;cursor:pointer;image-rendering:auto`;
  info.textContent = tr(C.aide); Z.append(cv, dit, bas);
  const fond = peindre(C.fond || FONDS[scene] || 'bois'), T0 = performance.now(); let now = 0, gagne = false, fig0 = rnd() * FIGURANTS.length | 0, cur = { x: W / 2, y: 80, on: false };
  const touches = {}, pt = { x: 0, y: 0, bas: false }, NOIR = s => { dit.textContent = s; };

  /* ----- dessins ----- */
  const perso = (L, x, y, d = 0, f = 0) => { if (L) drawChar(c, Math.round(x) - 6, Math.round(y) - 19, L, d, f, now); };
  const pas = () => 1 + ((now / 85 | 0) % 8);
  // spec, centre x, centre y, taille (hauteur visée pour les images) ; o : { rot, flip, marche, dir, a, n }
  function dessin(sp, x, y, t1 = 22, o = {}) {
    if (!sp) return;
    if (o.a != null) c.globalAlpha = o.a;
    const k = sp[1] === ':' ? sp[0] : '', id = k ? sp.slice(2) : sp;
    if (k === 'n') { c.fillStyle = N; c.fillRect(x - 10, y - 10, 20, 20); c.fillStyle = '#b8875a'; c.fillRect(x - 9, y - 9, 18, 18); c.fillStyle = '#d8ad7c'; c.fillRect(x - 9, y - 9, 18, 3); texte(id, x, y + 1, 11, '#fff7e2'); }
    else if (k === 'f' && o.petit) { c.save(); c.translate(x, y + 24); c.scale(.72, .72); drawChar(c, -6, -19, FIGURANTS[(fig0 + 2) % FIGURANTS.length], o.dir || 0, o.marche ? pas() : 0, now); c.restore(); }
    else if (k === 'f') perso(FIGURANTS[(fig0 + (o.n || 0)) % FIGURANTS.length], x, y + 24, o.dir || 0, o.marche ? pas() : 0);
    else if (k === 'p') perso(npcs[id] && npcs[id].look, x, y + 24, o.dir || 0, o.marche ? pas() : 0);
    else if (k === 'a') { const s = t1 / 22; c.save(); c.translate(x, y + 8); c.scale(s, s); if (o.rot) c.rotate(o.rot); drawAnimal(c, { type: id, x: 0, y: 0, moving: !!o.marche, f: !!o.flip }, now, null); c.restore(); }
    else {
      c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.flip) c.scale(-1, 1);
      if (k === 'd') { const im = decor(id), r = im ? im.naturalWidth / im.naturalHeight : 1, h = r > 1.6 ? t1 * 1.6 / r : t1; if (id === 'pigeon_vol' && im) { const f = im.naturalWidth / PIG, i = (now / 110 | 0) % PIG; c.drawImage(im, i * f, 0, f, im.naturalHeight, -t1 / 2, -t1 * im.naturalHeight / f / 2, t1, t1 * im.naturalHeight / f); } else if (!drawDecor(c, id, 0, h / 2, h * r)) c.drawImage(emo('📦'), -t1 / 2, -t1 / 2, t1, t1); }
      else { const im = k === 'x' ? pix(id) : k === 'i' ? objet(id) : emo(id), w0 = im.naturalWidth || im.width, h0 = im.naturalHeight || im.height, s = k === 'x' ? t1 / 22 : t1 / Math.max(w0, h0); c.imageSmoothingEnabled = k === 'i' && w0 > 40; c.drawImage(im, -w0 * s / 2, -h0 * s / 2, w0 * s, h0 * s); }
      c.restore();
    }
    c.globalAlpha = 1;
  }
  const qui = npcs[C.qui], estQui = s => s === 'p:' + C.qui;
  const cacheQui = !qui || estQui(p.obj) || estQui(p.suit);
  function decorum(avecHero = true) {   // l'habitant à gauche, le héros à droite, les figurants à côté de l'habitant
    c.imageSmoothingEnabled = false; c.drawImage(fond, 0, 0, W, H);
    for (let i = 0; i < (p.fig || 0); i++) dessin('f:', 48 + i * 22, SOL - 26, 22, { n: i, dir: i ? 2 : 3 });
    if (!cacheQui) perso(qui.look, 22, SOL, 0);
    if (avecHero) perso(hero, 218, SOL, gagne ? 0 : 2);
  }
  const ombre = (x, y, l) => { c.fillStyle = 'rgba(30,18,10,.25)'; c.beginPath(); c.ellipse(x, y, l, l / 3.2, 0, 0, 7); c.fill(); };
  const texte = (s, x, y, t1 = 10, col = '#fff') => { c.font = `bold ${t1}px Nunito, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = N; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); };
  const points = (n, max) => { for (let i = 0; i < max; i++) { const x = W / 2 - (max - 1) * 6 + i * 12; c.fillStyle = N; c.fillRect(x - 4, 5, 8, 8); c.fillStyle = i < n ? '#7ad05a' : '#f4e2b4'; c.fillRect(x - 3, 6, 6, 6); } };
  const etoiles = []; const eclat = (x, y, n = 8) => { for (let i = 0; i < n; i++) etoiles.push({ x, y, a: i / n * 6.3, v: 24 + rnd() * 20, t: .5 }); };
  const bouton = (txt, f, primaire = true) => { const b = el('button', { textContent: txt, className: primaire ? 'primaire' : '', style: 'min-width:120px;min-height:48px;font-size:17px' }); b.onclick = f; bas.append(b); return b; };
  const tenu = (txt, cle) => { const b = el('button', { textContent: txt, style: 'min-width:92px;min-height:52px;font-size:22px;touch-action:none' }); b.onpointerdown = e => { e.preventDefault(); touches[cle] = true; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => { touches[cle] = false; }; bas.append(b); return b; };
  const gagner = () => { if (gagne) return; gagne = true; NOIR(TX.bravo); eclat(W / 2, 60, 16); son('collect'); setTimeout(() => { nettoie(); fin(true); }, 700); };
  const bon = (x, y) => { son('collect'); eclat(x, y); };
  const rate = s => { son('denied'); NOIR(s || TX.encore); };
  const pres = (a, b, r = 18) => Math.hypot(a.x - b.x, a.y - b.y) < r;

  /* ----- les douze gestes : chacun rend { pas(dt), dessin(), tape(x, y), action() } ----- */
  const G = {
    fouiller() {
      const n = p.n, nb = p.nb || 1, hc = { 'd:meuble_banc_dossier': 24, 'd:meuble_rayonnages': 40 }[p.cache] || 26, haut = Math.ceil(n / 2);
      const L = Array.from({ length: n }, (_, i) => { const r = i < haut ? 0 : 1, k = r ? n - haut : haut, j = r ? i - haut : i; return { x: 56 + (j + .5) * 136 / k, y: r ? 108 : 74, vu: false, ou: 0 }; });
      for (let i = 0; i < nb;) { const k = L[rnd() * n | 0]; if (!k.la) { k.la = true; i++; } }
      let pris = 0;
      return { dessin() { decorum(); if (nb > 1) points(pris, nb);
        for (const k of L) { ombre(k.x, k.y + hc / 2 - 1, 13); if (k.vu && k.la) dessin(p.obj, k.x, k.y - (/^[pf]:/.test(p.obj) ? 18 : 2) - Math.min(8, k.ou * 30), 22); if (!k.vu || k.ou < .25) dessin(p.cache, k.x + (cur.on && pres(cur, k) ? Math.sin(now / 60) : 0), k.y - k.ou * 40, hc, { a: k.vu ? Math.max(0, 1 - k.ou * 4) : 1 }); else if (!k.la) { c.fillStyle = 'rgba(60,40,20,.3)'; c.beginPath(); c.ellipse(k.x, k.y + 8, 10, 4, 0, 0, 7); c.fill(); } } },
      pas(dt) { for (const k of L) if (k.vu) k.ou += dt; },
      tape(x, y) { const k = L.filter(a => !a.vu).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (!k || !pres(k, { x, y }, 24)) return; k.vu = true;
        if (k.la) { pris++; bon(k.x, k.y); NOIR(''); if (pris >= nb) gagner(); return; }
        son('ui'); const d = Math.min(...L.filter(a => a.la && !a.vu).map(a => Math.hypot(a.x - k.x, a.y - k.y))); NOIR(d < 45 ? TX.chaud : d < 80 ? TX.tiede : TX.froid); } };
    },
    attraper() {
      const m = p.mode, nb = p.nb; let pris = 0; const L = [];
      const neuf = (e = {}) => { Object.assign(e, { t: rnd() * 6, parti: 0 });
        if (m === 'vent') Object.assign(e, { x: -10 - rnd() * 60, y0: 40 + rnd() * 50, v: 34 + rnd() * 22 });
        else if (m === 'chute') Object.assign(e, { x: 60 + rnd() * 120, y: -10 - rnd() * 50, v: 34 + rnd() * 16, rot: rnd() * 6 });
        else if (m === 'saut') Object.assign(e, { x: 70 + rnd() * 100, t: -rnd() * 1.2, dx: rnd() * 40 - 20 });
        else if (m === 'vole') Object.assign(e, { a: rnd() * 6.3, r: 26 + rnd() * 26, w: (.7 + rnd() * .6) * (rnd() < .5 ? -1 : 1) });
        else Object.assign(e, { x: 60, y: 98, v: 78, s: 1 }); return e; };
      const simul = m === 'fuite' ? 1 : m === 'saut' ? 2 : m === 'vole' ? nb : Math.min(3, nb); for (let i = 0; i < simul; i++) L.push(neuf());
      const cx = W / 2, cy = p.cible ? 88 : 70;
      return { dessin() { decorum(); points(pris, nb);
        if (m === 'saut') { c.fillStyle = '#3a86b4'; c.fillRect(44, 96, 152, 26); c.fillStyle = '#8ac8e0'; for (let i = 0; i < 9; i++) c.fillRect(50 + i * 16 + Math.sin(now / 300 + i) * 3, 100 + (i % 3) * 7, 9, 1); }
        if (p.cible) { ombre(cx, cy + 12, 16); dessin(p.cible, cx, cy, 26); }
        for (const e of L) { if (e.fini) continue; const t1 = m === 'vole' ? 18 : 22;
          if (m === 'fuite') { ombre(e.x, e.y + 14, 10); dessin(p.obj, e.x, /^[fp]:/.test(p.obj) ? e.y - 8 : e.y + (/^a:/.test(p.obj) ? 0 : -Math.abs(Math.sin(now / 90)) * 4), 24, { marche: true, flip: /^a:/.test(p.obj) ? e.s < 0 : e.s > 0, dir: e.s > 0 ? 3 : 2, rot: p.obj === 'x:chapeau' ? now / 160 * e.s : 0 }); if (p.porte) dessin(p.porte, e.x + e.s * 13, e.y + 2, 12); }
          else if (m !== 'saut' || e.t > 0) dessin(p.obj, e.x, e.y, t1, { rot: m === 'vole' || p.obj[0] === 'a' ? 0 : Math.sin(now / 300 + e.t) * .4, flip: m === 'vole' && e.w > 0, a: e.parti ? Math.max(0, 1 - e.parti) : 1 }); } },
      pas(dt) { for (const e of L) { if (e.fini) continue; e.t += dt;
        if (e.parti) { e.parti += dt * 2; e.x += (e.x < cx ? -90 : 90) * dt; e.y -= 70 * dt; if (e.parti > 1) e.fini = true; continue; }
        if (m === 'vent') { e.x += e.v * dt; e.y = e.y0 + Math.sin(e.t * 2.2) * 14; if (e.x > W + 12) neuf(e); }
        else if (m === 'chute') { e.y += e.v * dt; if (e.y > 112) { neuf(e); NOIR(''); } }
        else if (m === 'saut') { const u = e.t / 1.5; e.X = e.x + e.dx * u; if (u > 1) neuf(e); else { e.y = 102 - Math.sin(Math.max(0, u) * Math.PI) * 60; e.x += e.dx * dt * .6; } }
        else if (m === 'vole') { e.a += e.w * dt; e.x = cx + Math.cos(e.a) * e.r * 1.6; e.y = (p.cible ? 62 : 66) + Math.sin(e.a * 1.7) * 20; }
        else { e.x += e.v * e.s * dt; e.y = 96 + Math.sin(e.t * 1.3) * 10; if (e.x > 196) e.s = -1; if (e.x < 46) e.s = 1; } } },
      tape(x, y) { const e = L.filter(a => !a.fini && !a.parti).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (!e || (m === 'saut' && e.t <= 0) || !pres(e, { x, y }, m === 'fuite' ? 24 : 20)) return; pris++; bon(e.x, e.y);
        if (pris >= nb) { if (m !== 'fuite') e.fini = true; return gagner(); }
        if (m === 'vole') e.parti = .01; else if (m === 'fuite') { e.s = -e.s; e.v += 14; e.t += 2; } else { const reste = nb - pris, en = L.filter(a => !a.fini && a !== e).length; if (en >= reste) e.fini = true; else neuf(e); } } };
    },
    moment() {
      const B = { x: 40, y: 22, l: 160 }; let n = 0, q = 0, s = 1, z = 70, zl = 40, bond = 9; const tire = () => { zl = 46 - n * 5; z = 14 + rnd() * (B.l - zl - 28); };
      tire(); bouton(p.verbe, () => r.action());
      const r = { dessin() { decorum(); points(n, p.nb); c.fillStyle = N; c.fillRect(B.x - 2, B.y - 2, B.l + 4, 14); c.fillStyle = '#6e4426'; c.fillRect(B.x, B.y, B.l, 10); c.fillStyle = '#6fbf4a'; c.fillRect(B.x + z, B.y, zl, 10); c.fillStyle = '#a8e07a'; c.fillRect(B.x + z, B.y, zl, 3); c.fillStyle = N; c.fillRect(B.x + q - 3, B.y - 5, 6, 20); c.fillStyle = '#fff'; c.fillRect(B.x + q - 2, B.y - 4, 4, 18);
        const h = bond < .5 ? Math.sin(bond * 6.3) * 10 : 0; ombre(W / 2, 108, 20); if (p.anim) dessin(p.anim, W / 2 + 34, /^[fp]:/.test(p.anim) ? 82 : 94, 26, { dir: 2, flip: true }); dessin(p.obj, W / 2 - (p.anim ? 12 : 0), 91 - h, 34); },
      pas(dt) { bond += dt; q += s * (84 + n * 10) * dt; if (q > B.l) { q = B.l; s = -1; } if (q < 0) { q = 0; s = 1; } },
      tape() { r.action(); }, action() { if (bond < .35) return; bond = 0; if (q >= z - 2 && q <= z + zl + 2) { n++; bon(W / 2, 84); NOIR(''); if (n >= p.nb) return gagner(); tire(); } else rate(); } };
      return r;
    },
    rythme() {
      let n = 0, u = 0, coup1 = 9, deja = false; const D = 1.15, CX = W / 2, CY = 50, R0 = 15;
      const ray = () => 44 - u * 38; bouton(p.verbe, () => r.action());
      const r = { pile: () => !deja && Math.abs(ray() - R0) < 7, dessin() { decorum(); points(n, p.nb); const b = coup1 < .3 ? Math.sin(coup1 * 10.5) * 8 : 0;
        ombre(CX, 112, 22); dessin(p.obj, CX, /^[fp]:/.test(p.obj) ? 88 - (p.saute ? Math.abs(Math.sin(Math.min(coup1, .5) * 6.3)) * 12 : b) : 94 - b, 34);
        if (p.saute) { c.strokeStyle = '#d8b070'; c.lineWidth = 2; c.beginPath(); c.ellipse(CX, 92, 30, 28 * Math.abs(Math.cos(u * 6.3)), 0, 0, 7); c.stroke(); }
        const pile = Math.abs(ray() - R0) < 7; c.lineWidth = 4; c.strokeStyle = N; c.beginPath(); c.arc(CX, CY, R0, 0, 7); c.stroke(); c.lineWidth = 2.5; c.strokeStyle = pile ? '#7ad05a' : '#ffe27a'; c.beginPath(); c.arc(CX, CY, R0, 0, 7); c.stroke();
        c.lineWidth = 2; c.strokeStyle = deja ? 'rgba(255,255,255,.3)' : '#fff'; c.beginPath(); c.arc(CX, CY, Math.max(2, ray()), 0, 7); c.stroke(); },
      pas(dt) { coup1 += dt; u += dt / D; if (u > 1) { u = 0; deja = false; } },
      tape() { r.action(); }, action() { if (deja) return; deja = true; coup1 = 0; if (Math.abs(ray() - R0) < 9) { n++; bon(CX, CY); NOIR(''); if (n >= p.nb) gagner(); } else rate(); } };
      return r;
    },
    porter() {
      const V = p.lent ? 36 : 44, bouge = !!p.obst && /^[af]:|pigeon|crab/.test(p.obst), h = { x: 40, y: 98, d: 3, m: false, t: 0 }, trace = [], but = { x: 212, y: 92 };
      const O = []; [88, 128, 168].forEach((x, i) => { if (bouge) O.push({ x, y: 96, ph: rnd() * 6, w: 1.2 + i * .2 }); else { const libre = rnd() * 3 | 0; [78, 97, 116].forEach((y, j) => { if (j !== libre) O.push({ x: x + rnd() * 8 - 4, y }); }); } });
      const gros = /^d:(bat|maison|saloon)/.test(p.cible), y0 = /^[fp]:/;
      return { dessin() { c.imageSmoothingEnabled = false; c.drawImage(fond, 0, 0, W, H); if (!cacheQui) perso(qui.look, 18, 96, 3);
        dessin(p.cible, but.x, gros ? 62 : y0.test(p.cible) ? 74 : 92, gros ? 62 : 34, { dir: 2, n: 3 });
        const L = [...O.map(o => ({ y: o.y, d: () => { ombre(o.x, o.y + 7, 9); dessin(p.obst, o.x, y0.test(p.obst) ? o.y - 20 : o.y, 18, { marche: bouge, n: 1 + (o.x | 0) % 3, dir: Math.cos(now / 1000 * o.w + o.ph) > 0 ? 0 : 1 }); } })), { y: h.y, d: () => { if (h.t > 0 && (now / 70 | 0) % 2) return; perso(hero, h.x, h.y + 4, h.d, h.m ? pas() : 0); if (p.obj) { if (p.roule) dessin(p.obj, h.x + 14, h.y - 4, 18, { rot: h.x / 8 }); else dessin(p.obj, h.x, h.y - 46, 17); } } }];
        if (p.suit) { const q = trace[0] || { x: h.x - 20, y: h.y, d: 3 }; L.push({ y: q.y - .1, d: () => dessin(p.suit, q.x, y0.test(p.suit) ? q.y - 20 : q.y - 4, 22, { marche: h.m, dir: q.d, flip: true, petit: p.petit }) }); }
        L.sort((a, b) => a.y - b.y).forEach(k => k.d());
        if (p.nuit) { const g = c.createRadialGradient(h.x, h.y - 30, 18, h.x, h.y - 30, 92); g.addColorStop(0, 'rgba(255,200,90,.16)'); g.addColorStop(.5, 'rgba(8,10,26,.35)'); g.addColorStop(1, 'rgba(8,10,26,.86)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
        if (!h.m && !gagne) texte('➜', h.x + 20 + Math.sin(now / 200) * 2, h.y - 12, 14, '#ffe27a'); },
      pas(dt) { h.t -= dt; for (const o of O) if (o.ph != null) o.y = 97 + Math.sin(now / 1000 * o.w + o.ph) * 20;
        let dx = (touches.d ? 1 : 0) - (touches.g ? 1 : 0), dy = (touches.b ? 1 : 0) - (touches.h ? 1 : 0); if (!dx && !dy && pt.bas) { dx = pt.x - h.x; dy = pt.y - (h.y - 10); if (Math.hypot(dx, dy) < 4) dx = dy = 0; }
        const l = Math.hypot(dx, dy); h.m = l > 0 && !gagne; if (!h.m) return; dx /= l; dy /= l; h.x = lim(h.x + dx * V * dt, 30, 222); h.y = lim(h.y + dy * V * dt, 74, 122); h.d = Math.abs(dx) > Math.abs(dy) ? dx < 0 ? 2 : 3 : dy < 0 ? 1 : 0;
        trace.push({ x: h.x, y: h.y, d: h.d }); if (trace.length > 14) trace.shift();
        if (h.t <= 0 && O.some(o => Math.abs(o.x - h.x) < 11 && Math.abs(o.y - h.y) < 9)) { h.x = Math.max(34, h.x - 26); h.t = .9; rate(); }
        if (h.x > but.x - 22) { bon(h.x, h.y - 40); gagner(); } } };
    },
    ordre() {
      const n = p.tailles || p.l.length, deux = n > 6, S = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [S[i], S[j]] = [S[j], S[i]]; } if (S.every((v, i) => v === i)) S.reverse();
      const par = deux ? Math.ceil(n / 2) : n, L = S.map((v, i) => ({ v, x: 50 + ((i % par) + .5) * 140 / par, y: deux ? (i < par ? 66 : 100) : 92, ok: false })); let fait = 0, montre = p.modele ? 2.8 : 0; if (montre) NOIR(TX.retiens);
      const sp = v => p.tailles ? p.obj : p.l[v], ta = v => p.tailles ? 12 + v * (26 / n) : deux ? 22 : 26;
      return { robot: f => { const k = L.find(a => a.v === fait); if (k && !montre) f(k.x, k.y); }, dessin() { decorum(); if (!montre) points(fait, n); if (p.puzzle) dessin(p.puzzle, W / 2, 46, 40, { a: .25 + .75 * fait / n }); if (p.noeuds) dessin(p.noeuds, W / 2, 46, 40); if (p.cible && fait === n) dessin(p.cible, W / 2, 50, 36); if (p.au && fait === n) dessin(p.au, W / 2, 46, 30);
        if (montre > 0) { const l = n * 30 + 10; c.fillStyle = N; c.fillRect(W / 2 - l / 2 - 2, 18, l + 4, 40); c.fillStyle = '#f4e2b4'; c.fillRect(W / 2 - l / 2, 20, l, 36); p.l.forEach((s, i) => dessin(s, W / 2 + (i - (n - 1) / 2) * 30, 38, 24)); return; }
        for (const k of L) { const a = k.ok ? .25 : 1; ombre(k.x, k.y + 13, 10); if (p.piste) dessin(p.piste, k.x, k.y - 16, 14, { a }); dessin(sp(k.v), k.x, k.y - (cur.on && pres(cur, k) ? 3 : 0), ta(k.v), { a }); } },
      pas(dt) { if (montre > 0) { montre -= dt; if (montre <= 0) { montre = 0; NOIR(''); } } },
      tape(x, y) { if (montre) return; const k = L.filter(a => !a.ok).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (!k || !pres(k, { x, y }, 22)) return;
        if (k.v === fait) { k.ok = true; fait++; bon(k.x, k.y); NOIR(''); if (fait === n) gagner(); } else { for (const a of L) a.ok = false; fait = 0; rate(TX.ordre); if (p.modele) montre = 2.2; } } };
    },
    bacs() {
      const L = [...p.l].sort(() => rnd() - .5); let i = 0, vole = null; const B = [{ x: 78, y: 98 }, { x: 162, y: 98 }];
      const met = b => { if (vole || i >= L.length) return; vole = { b, t: 0, ok: L[i][1] === b }; son('ui'); };
      const rb = { dessin() { decorum(); points(i, L.length); B.forEach((b, k) => { ombre(b.x, b.y + 16, 18); dessin('i:caisse', b.x, b.y + 2, 34); dessin(p.bacs[k], b.x, b.y - 22, 18); }); if (i < L.length) { const v = vole, u = v ? Math.min(1, v.t * 3) : 0, x = W / 2 + (v ? (B[v.b].x - W / 2) * u : 0), y = 48 + (v ? 44 * u - Math.sin(u * 3.1) * 14 : Math.sin(now / 250) * 2); dessin(L[i][0], x, y, 24); } texte('◀', 44, 96, 14); texte('▶', 196, 96, 14); },
      pas(dt) { if (!vole) return; vole.t += dt; if (vole.t > .36) { const v = vole; vole = null; if (v.ok) { i++; bon(B[v.b].x, B[v.b].y); NOIR(''); if (i >= L.length) gagner(); } else { rate(TX.mot); L.push(L.splice(i, 1)[0]); } } },
      tape(x) { met(x < W / 2 ? 0 : 1); }, cote: met }; return rb;
    },
    frotter() {
      const L = Array.from({ length: p.nb }, (_, i) => ({ ...(p.zone ? { x: W / 2 - p.zone[0] + (i % 4) * p.zone[0] * .5 + rnd() * 5, y: p.zone[1] + (i / 4 | 0) * (p.zone[2] - p.zone[1]) / 2.4 } : { x: W / 2 - 38 + (i % 4) * 25 + rnd() * 8, y: 46 + (i / 4 | 0) * 21 + rnd() * 8 }), r: 7 + rnd() * 3, v: 1 })); let der = null;
      return { dessin() { decorum(); ombre(W / 2, 112, 40); dessin(p.sur, W / 2, p.sur[0] === 'a' ? 94 : 74, p.sur[0] === 'a' ? 46 : 70); for (const k of L) { if (k.v <= 0) continue; c.globalAlpha = .35 + .6 * k.v; c.fillStyle = p.tache; if (p.craie) { for (let i = 0; i < 5; i++) c.fillRect(k.x - k.r + (i % 2) * 3, k.y - k.r + i * 4, k.r * 1.6, 1.5); } else for (const [a, b, l, h] of [[-.5, -1, 1, 2], [-1, -.5, 2, 1], [-.8, -.8, 1.6, 1.6]]) c.fillRect(k.x + a * k.r, k.y + b * k.r, l * k.r, h * k.r); c.globalAlpha = 1; } if (pt.bas || cur.on) dessin(p.terre ? '🖌️' : p.craie ? '🧽' : C.qui === 'sara' ? '🪥' : '🧽', pt.bas ? pt.x + 6 : cur.x + 6, pt.bas ? pt.y - 6 : cur.y - 6, 18); },
      pas(dt) { const a = pt.bas ? pt : cur.on ? cur : null; if (!a) { der = null; return; } const d = der ? Math.hypot(a.x - der.x, a.y - der.y) : 0; der = { x: a.x, y: a.y }; if (d < .4) return; for (const k of L) if (k.v > 0 && pres(k, a, 17)) { k.v -= dt * 3.4; if (k.v <= 0) bon(k.x, k.y); } if (L.every(k => k.v <= 0)) gagner(); } };
    },
    choisir() {
      let i = 0, ok = 9; const q = el('p', { style: 'margin:0;font-weight:700;text-align:center' }); Z.insertBefore(q, dit);
      const pose = () => { const T = p.tours[i]; bas.innerHTML = ''; q.textContent = tr(T.q); [...T.c.keys()].sort(() => rnd() - .5).forEach(k => bouton(tr(T.c[k]), () => { if (gagne) return; if (k === 0) { ok = 0; i++; bon(W / 2, 60); NOIR(''); if (i >= p.tours.length) { bas.innerHTML = ''; gagner(); } else pose(); } else rate(TX.mot); }, false).style.cssText = 'min-width:84px;min-height:46px;font-size:14px;padding:6px 10px'); };
      pose(); return { dessin() { decorum(); points(i, p.tours.length); if (p.montre) { ombre(W / 2, 96, 18); dessin(p.montre, W / 2, 74 - (ok < .4 ? Math.sin(ok * 7.8) * 8 : 0), 42); } else { const x = 40, y = 30; c.fillStyle = N; c.fillRect(x + 8, y - 12, 34, 24); c.fillStyle = '#fff7e2'; c.fillRect(x + 10, y - 10, 30, 20); texte('…?', x + 25, y, 11); } }, pas(dt) { ok += dt; } };
    },
    compter() {
      const n = p.min + (rnd() * (p.max - p.min + 1) | 0), cases = Array.from({ length: 15 }, (_, i) => i).sort(() => rnd() - .5).slice(0, n), L = cases.map(i => ({ x: 64 + (i % 5) * 27 + rnd() * 8, y: 54 + (i / 5 | 0) * 22 + rnd() * 6, vu: false }));
      const d = rnd() * 3 | 0; for (let k = 0; k < 3; k++) { const v = n - d + k; bouton(String(v), () => { if (gagne) return; if (v === n) gagner(); else { for (const a of L) a.vu = false; rate(TX.nombre); } }, false); }
      return { dessin() { decorum(); for (const k of L) { dessin(p.obj, k.x, k.y, 20); if (k.vu) texte('✓', k.x + 7, k.y - 6, 9, '#7ad05a'); } }, pas() {}, tape(x, y) { const k = L.find(a => pres(a, { x, y }, 13)); if (k) { k.vu = !k.vu; son('ui'); } } };
    },
    tenir() {
      let a = .25, v = 0, t1 = 0, force = .5, chg = 0; tenu('◀', 'g'); tenu('▶', 'd');
      return { etat: () => a + v * .5, dessin() { decorum(); const bonne = Math.abs(a) < .3; c.fillStyle = N; c.fillRect(58, 8, 124, 10); c.fillStyle = '#6e4426'; c.fillRect(60, 10, 120, 6); c.fillStyle = '#7ad05a'; c.fillRect(60, 10, 120 * Math.min(1, t1 / p.s), 6);
        c.strokeStyle = bonne ? 'rgba(122,208,90,.75)' : 'rgba(255,255,255,.45)'; c.lineWidth = 3; c.beginPath(); c.arc(W / 2, 112, 84, -Math.PI / 2 - .3, -Math.PI / 2 + .3); c.stroke();
        if (p.anim) dessin(p.anim, W / 2 + 30, 100, 26, { flip: true }); const grand = p.obj === 'a:horse' ? 34 : p.obj === 'x:echelle' ? 30 : p.obj === 'x:planche' ? 34 : 42;
        c.save(); c.translate(W / 2, 112); c.rotate(a * (p.obj === 'a:horse' ? .4 : 1)); if (p.obj === '🪁') { c.strokeStyle = '#f4efe6'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -50); c.stroke(); } dessin(p.obj, 0, p.obj === 'x:echelle' ? -38 : p.obj === '🪁' ? -62 : p.obj === 'a:horse' ? -16 : -grand * .62 - 6, grand); c.restore();
        const ai = W / 2 + Math.sin(a) * 84, ay = 112 - Math.cos(a) * 84; c.fillStyle = N; c.fillRect(ai - 4, ay - 4, 8, 8); c.fillStyle = bonne ? '#7ad05a' : '#f2a03a'; c.fillRect(ai - 3, ay - 3, 6, 6); },
      pas(dt) { if (gagne) return; chg -= dt; if (chg <= 0) { chg = .8 + rnd() * .9; force = (rnd() < .5 ? -1 : 1) * (.35 + rnd() * .45); } const g = touches.g || (pt.bas && pt.x < W / 2), d = touches.d || (pt.bas && pt.x >= W / 2);
        v += (force + a * .5 + (d ? 2.4 : 0) - (g ? 2.4 : 0)) * dt; v *= 1 - 1.6 * dt; a = lim(a + v * dt, -.75, .75); if (Math.abs(a) >= .75) v = 0; if (Math.abs(a) < .3) t1 += dt; else t1 = Math.max(0, t1 - dt * .3); if (t1 >= p.s) gagner(); } };
    },
    patience() {
      let u = 0, att = .6; const re = () => { if (gagne || att > 0) return; u = 0; att = .5; rate(TX.bouge); };
      return { dessin() { decorum(false); perso(hero, 84, SOL, 3); if (p.arbre) { dessin('d:chene_2', 168, 62, 100); dessin(p.obj, 168 - u * 50, 42 + Math.min(1, u * 1.6) * 62, 24, { marche: !gagne && u > 0, flip: false }); } else { const x = 214 - u * 100; ombre(x, 112, 12); dessin(p.obj, x, p.obj[0] === 'a' ? 102 : 94, p.obj[0] === 'a' ? 28 : 40, { marche: !gagne && u > 0 && (now / 900 | 0) % 3 !== 2, flip: false }); }
        c.fillStyle = N; c.fillRect(58, 8, 124, 10); c.fillStyle = '#6e4426'; c.fillRect(60, 10, 120, 6); c.fillStyle = '#7ad05a'; c.fillRect(60, 10, 120 * u, 6); if (gagne) dessin('❤️', 100, 66, 14); },
      pas(dt) { if (gagne) return; if (att > 0) { att -= dt; return; } u = Math.min(1, u + dt / p.s); if (u >= 1) gagner(); }, tape: re, action: re, bouge: re };
    },
    lancer() {   // 19/12 : lancer de fer à cheval (Igor) : on fixe la direction, puis la force ; il faut faire plus de points que l'adversaire, sinon on rejoue
      const PQ = { x: W / 2, y: 46 }, D0 = { x: W / 2, y: 122 }, L = []; let ph = 0, a = 0, f = 0, s = 1, tir = null, n = 0, moi = 0, lui = 0, att = 0;
      const adv = () => { lui = 0; for (let i = 0; i < p.nb; i++) { let u = rnd(), k = 0; while (k < 3 && u >= p.adv[k]) { u -= p.adv[k]; k++; } lui += k; } };
      const fer = (x, y, col = '#9aa0aa') => { c.lineWidth = 2.5; c.strokeStyle = N; c.beginPath(); c.arc(x, y, 4.5, Math.PI * .2, Math.PI * .8, true); c.stroke(); c.lineWidth = 1.5; c.strokeStyle = col; c.beginPath(); c.arc(x, y, 4.5, Math.PI * .2, Math.PI * .8, true); c.stroke(); };
      const vise = () => ({ x: D0.x + Math.sin(a) * f * 112, y: D0.y - Math.cos(a) * f * 112 });
      adv(); bouton(p.verbe || '🧲', () => r.action());
      const r = { score: () => ({ moi, lui, n }),
        dessin() { decorum(); points(n, p.nb); texte(p.lui.replace('{n}', lui), 48, 22, 10); texte(p.toi.replace('{n}', moi), 192, 22, 10, '#ffe27a');
          ombre(PQ.x, PQ.y + 6, 6); c.fillStyle = N; c.fillRect(PQ.x - 2, PQ.y - 10, 4, 17); c.fillStyle = '#8a5a32'; c.fillRect(PQ.x - 1, PQ.y - 9, 2, 15);
          for (const o of L) fer(o.x, o.y);
          if (ph < 2) { const l = 26, ex = D0.x + Math.sin(a) * l, ey = D0.y - Math.cos(a) * l; c.strokeStyle = N; c.lineWidth = 4; c.beginPath(); c.moveTo(D0.x, D0.y); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = '#ffe27a'; c.lineWidth = 2; c.beginPath(); c.moveTo(D0.x, D0.y); c.lineTo(ex, ey); c.stroke(); fer(D0.x, D0.y, '#c8ccd4'); }
          if (ph === 1) { c.fillStyle = N; c.fillRect(58, 30, 124, 9); c.fillStyle = '#6e4426'; c.fillRect(60, 32, 120, 5); c.fillStyle = f > .62 && f < .74 ? '#7ad05a' : '#f2a03a'; c.fillRect(60, 32, 120 * f, 5); }
          if (ph === 2) { const t1 = tir.t, x = D0.x + (tir.x - D0.x) * t1, y = D0.y + (tir.y - D0.y) * t1 - Math.sin(Math.PI * t1) * 24; ombre(D0.x + (tir.x - D0.x) * t1, D0.y + (tir.y - D0.y) * t1, 4); fer(x, y, '#c8ccd4'); } },
        pas(dt) { if (gagne) return;
          if (ph === 0) { a += s * 1.3 * dt; if (a > .6) { a = .6; s = -1; } if (a < -.6) { a = -.6; s = 1; } }
          else if (ph === 1) { f += s * 1.1 * dt; if (f > 1) { f = 1; s = -1; } if (f < .15) { f = .15; s = 1; } }
          else if (ph === 2) { tir.t = Math.min(1, tir.t + dt * 1.7); if (tir.t >= 1) { const d = Math.hypot(tir.x - PQ.x, tir.y - PQ.y), k = d < 5 ? 3 : d < 12 ? 2 : d < 22 ? 1 : 0; L.push({ x: tir.x, y: tir.y }); moi += k; n++; if (k) bon(tir.x, tir.y); else son('ui'); ph = 3; att = .7; } }
          else if (ph === 3) { att -= dt; if (att <= 0) { if (n >= p.nb) { if (moi > lui) return gagner(); rate(p.battu); n = 0; moi = 0; L.length = 0; adv(); } ph = 0; a = 0; s = 1; } } },
        tape() { r.action(); },
        action() { if (gagne) return; if (ph === 0) { ph = 1; f = .15; s = 1; NOIR(''); } else if (ph === 1) { ph = 2; tir = { ...vise(), t: 0 }; } } };
      return r;
    },
    course() {
      const A = { x: 20, t: 9 }, B = { x: 20 }; let der = ''; const pied = k => { if (gagne || der === k) return; der = k; A.x += 8; A.t = 0; son('ui'); if (A.x >= 204) { eclat(204, 80, 14); gagner(); } };
      const bg = bouton('◀', () => pied('g'), false), bd = bouton('▶', () => pied('d'), false); bg.style.fontSize = bd.style.fontSize = '22px';
      return { dessin() { c.imageSmoothingEnabled = false; c.drawImage(fond, 0, 0, W, H); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#fff' : N; c.fillRect(212, 66 + i * 5, 6, 5); } perso(npcs.lony && npcs.lony.look, B.x, 92, 3, gagne ? 0 : pas()); perso(hero, A.x, 122, 3, A.t < .25 ? pas() : 0); },
      pas(dt) { A.t += dt; if (!gagne) B.x = Math.min(196, B.x + (B.x > A.x + 24 ? 12 : 27) * dt); }, cote: k => pied(k ? 'd' : 'g') };
    }
  };
  const J = G[C.g](); cv.__geste = J;   // (lu par tools/coups-main.mjs, le robot qui joue les 125)

  /* ----- commandes ----- */
  const pos = e => { const r = cv.getBoundingClientRect(); pt.x = (e.clientX - r.left) * W / r.width; pt.y = (e.clientY - r.top) * H / r.height; };
  cv.onpointerdown = e => { e.preventDefault(); pos(e); pt.bas = true; cur.on = false; try { cv.setPointerCapture(e.pointerId); } catch { /* sans capture */ } if (!gagne && J.tape) J.tape(pt.x, pt.y); };
  cv.onpointermove = pos; cv.onpointerup = cv.onpointercancel = () => { pt.bas = false; };
  const FL = { ArrowLeft: 'g', ArrowRight: 'd', ArrowUp: 'h', ArrowDown: 'b' };
  const clavier = e => { const bas1 = e.type === 'keydown', f = FL[e.key], menu = C.g === 'choisir' || C.g === 'compter';
    if (e.key === 'Escape') { if (bas1) { e.preventDefault(); e.stopImmediatePropagation(); abandon(); } return; }
    if (f && !menu) { e.preventDefault(); e.stopImmediatePropagation(); touches[f] = bas1; if (bas1 && !e.repeat) { if (J.bouge) J.bouge(); if (J.cote && (f === 'g' || f === 'd')) J.cote(f === 'd' ? 1 : 0); } if (['fouiller', 'attraper', 'ordre', 'frotter'].includes(C.g)) cur.on = true; return; }
    if ((e.key === ' ' || e.key === 'Enter') && !menu) { e.preventDefault(); e.stopImmediatePropagation(); if (!bas1 || e.repeat || gagne) return; if (J.action) J.action(); else if (J.tape && cur.on) J.tape(cur.x, cur.y); } };
  addEventListener('keydown', clavier, true); addEventListener('keyup', clavier, true);
  function nettoie() { removeEventListener('keydown', clavier, true); removeEventListener('keyup', clavier, true); }
  let der = performance.now();
  t(setInterval(() => {
    if (!ov.classList.contains('on') || !cv.isConnected) { nettoie(); if (!gagne) abandon(); return; }   // fenêtre fermée autrement : rien de perdu
    const n1 = performance.now(), dt = Math.min(.05, (n1 - der) / 1000); der = n1; now = n1 - T0;
    if (cur.on) { cur.x = lim(cur.x + ((touches.d ? 1 : 0) - (touches.g ? 1 : 0)) * 150 * dt, 8, W - 8); cur.y = lim(cur.y + ((touches.b ? 1 : 0) - (touches.h ? 1 : 0)) * 150 * dt, 8, H - 8); }
    J.pas(dt); c.setTransform(K, 0, 0, K, 0, 0); J.dessin();
    for (let i = etoiles.length - 1; i >= 0; i--) { const e = etoiles[i]; e.t -= dt; if (e.t <= 0) { etoiles.splice(i, 1); continue; } const d = (.5 - e.t) * e.v * 1.6; c.fillStyle = i % 2 ? '#ffe27a' : '#fff'; c.fillRect(e.x + Math.cos(e.a) * d - 1, e.y + Math.sin(e.a) * d - 1, 2.5, 2.5); }
    if (cur.on) { c.strokeStyle = N; c.lineWidth = 3; c.strokeRect(cur.x - 6, cur.y - 6, 12, 12); c.strokeStyle = '#ffe27a'; c.lineWidth = 1.5; c.strokeRect(cur.x - 6, cur.y - 6, 12, 12); }
  }, 25));
}
