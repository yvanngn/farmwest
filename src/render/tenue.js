// 04/12 (demande de l'utilisateur) : personnages personnalisables (« tenues »). Un MANNEQUIN (planche Gemini où chaque partie
// du vêtement a sa couleur franche, docs/PROMPT_GEMINI_MANNEQUIN.md) + sa carte des zones (tools/persos/) suffisent pour toutes
// les tenues : chaque zone est recolorée en gardant les ombres du dessin, puis chapeau et outil sont accrochés à la tête et à la
// main, image par image. Le résultat est une planche ordinaire, composée UNE fois par tenue (cache) : aucun coût à l'affichage.
// Le même moteur sert au jeu (sprites.js, L.tenue) et à l'atelier (atelier.html, mode god).
import { SHEETS } from './sheets.gen.js';

export const TENUE_ZONES = ['peau', 'cheveux', 'haut', 'manches', 'bas', 'bottes', 'ceinture'];   // id 1 à 7 dans la carte des zones
export const TENUE_LABELS = { peau: 'Peau', cheveux: 'Cheveux', haut: 'Haut', manches: 'Manches', bas: 'Pantalon', bottes: 'Bottes', ceinture: 'Ceinture' };
export const TENUE_NUANCIER = {
  peau: ['#f1c9a5', '#d9a37a', '#b07a52', '#7d5236', '#5a3a26'], cheveux: ['#7a4a24', '#2e2018', '#c99a52', '#a8442a', '#d8d4cc', '#5c6b8a'],
  haut: ['#9aa3ad', '#3d6fb5', '#a8343c', '#4f7a3a', '#e6dcc5', '#3a3330'], manches: ['#e6dcc5', '#c9a86b', '#7a8a96', '#5c4030', '#a8343c'],
  bas: ['#5c4030', '#3a4a6a', '#4a4a40', '#7a6a50', '#2c2c32'], bottes: ['#5a3a24', '#2e2a26', '#7a5a3a', '#4a4a52'], ceinture: ['#6a4a2a', '#c9a040', '#2e2a26', '#8a2a2a'] };
export const TENUE_CHAPEAUX = { aucun: 'Sans chapeau', paille: 'Chapeau de paille', bonnet: 'Bonnet', casque: 'Casque' };
export const TENUE_OUTILS = { aucun: 'Mains libres', epee: 'Épée', pioche: 'Pioche', hache: 'Hache' };
export const TENUES = {
  vagabond: { n: 'Vagabond', c: { peau: '#d9a37a', cheveux: '#7a4a24', haut: '#9aa3ad', manches: '#c9a86b', bas: '#5c4030', bottes: '#5a3a24', ceinture: '#6a4a2a' }, chapeau: 'aucun', outil: 'aucun' },
  fermier: { n: 'Fermier', c: { peau: '#d9a37a', cheveux: '#7a4a24', haut: '#3d6fb5', manches: '#e6dcc5', bas: '#7a6a50', bottes: '#5a3a24', ceinture: '#6a4a2a' }, chapeau: 'paille', outil: 'aucun', acc: '#a8343c' },
  chevalier: { n: 'Chevalier', c: { peau: '#d9a37a', cheveux: '#2e2018', haut: '#a8b0bc', manches: '#7a8a96', bas: '#3a4a6a', bottes: '#4a4a52', ceinture: '#c9a040' }, chapeau: 'casque', outil: 'epee' },
  tisseur: { n: 'Tisseur', c: { peau: '#b07a52', cheveux: '#2e2018', haut: '#a8343c', manches: '#e6dcc5', bas: '#4f7a3a', bottes: '#7a5a3a', ceinture: '#c9a040' }, chapeau: 'bonnet', outil: 'aucun', acc: '#3b6fb0' } };
export const MANNEQUIN = 'mq_hv_n';
const MX = 8, MT = 6;   // marges ajoutées autour de chaque case (côtés, haut) pour le chapeau et l'outil ; pas de marge en bas (pieds au sol)

const hex = h => [1, 3, 5].map(i => parseInt(String(h).slice(i, i + 2), 16) || 0);
const lum = (r, g, b) => .299 * r + .587 * g + .114 * b;
const shade = (h, f) => '#' + hex(h).map(v => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0')).join('');
export const tenueKey = T => JSON.stringify([T.base || MANNEQUIN, T.c || null, T.chapeau || '', T.outil || '', T.acc || '']);

// Recoloration pure (testable sans navigateur) : d = pixels RGBA du mannequin, z = carte des zones (RGBA, id dans le rouge).
// Chaque pixel prend la couleur choisie multipliée par sa luminosité relative à la moyenne de sa zone : ombres et reflets gardés.
export function recolorTenue(d, z, couleurs) {
  const out = new Uint8ClampedArray(d); if (!couleurs) return out;
  const sum = new Float64Array(8), n = new Float64Array(8);
  for (let i = 0; i < d.length; i += 4) { const k = z[i]; if (k >= 1 && k <= 7 && d[i + 3]) { sum[k] += lum(d[i], d[i + 1], d[i + 2]); n[k]++; } }
  const tgt = [null, ...TENUE_ZONES.map(nm => couleurs[nm] ? hex(couleurs[nm]) : null)];
  for (let i = 0; i < d.length; i += 4) {
    const k = z[i]; if (!(k >= 1 && k <= 7) || !d[i + 3] || !tgt[k] || !n[k]) continue;
    const L = lum(d[i], d[i + 1], d[i + 2]) / (sum[k] / n[k]);
    for (let j = 0; j < 3; j++) out[i + j] = Math.min(255, tgt[k][j] * L);
  }
  return out;
}

const HATS = {   // dessin à l'échelle du jeu ; o = décalage vertical depuis le haut des cheveux, dx = décalage horizontal
  paille: { o: -3, dx: -7, m: ['    OOOOOOO    ', '   OCCCCCCCO   ', '   OLCCCCCCO   ', '   OAAAAAAAO   ', 'OOOOCCCCCCCOOOO', 'OLCCCCCCCCCCCDO', 'OOOOOOOOOOOOOOO'], p: { C: '#d9b860', L: '#f0d890', D: '#a88838' } },
  bonnet: { o: -2, dx: -6, m: ['    OOOO    ', '   OAAAAO   ', '  OAAAAAAO  ', ' OAAAAAAAAO ', ' OAAAAAAAAO ', 'OBBBBBBBBBBO', 'OBBBBBBBBBBO', 'OOOOOOOOOOOO'], p: {} },
  casque: { o: -2, dx: -7, m: ['     OOOOO     ', '    OLLMMMO    ', '   OLMMMMMDO   ', '  OLMMMMMMMDO  ', ' OLMMMMMMMMMDO ', ' OMMMMMMMMMMDO ', 'ODDDDDDDDDDDDDO', 'OO           OO', 'OO           OO'], p: { L: '#eef2f6', M: '#b8c0cc', D: '#7a8494' } } };
const px = (x, X, Y, c) => { x.fillStyle = c; x.fillRect(X, Y, 1, 1); };
const line = (x, x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) px(x, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); };
function drawHat(x, T, a, row, ox, oy) {
  const h = HATS[T.chapeau]; if (!h) return;
  const ax = ox + a[0] + h.dx + (row === 2 ? 1 : 0), ay = oy + a[1] + h.o, acc = T.acc || '#3b6fb0';
  const P = { O: '#3a2a1a', A: acc, B: shade(acc, .7), ...h.p };
  h.m.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== ' ') px(x, ax + i, ay + j, P[ch]); }));
}
function drawTool(x, T, a, row, ox, oy) {
  if (!T.outil || T.outil === 'aucun' || row === 1) return;   // de dos, le corps cache l'outil
  const s = row === 2 ? -1 : 1, hx = ox + a[2], hy = oy + a[3];
  if (T.outil === 'epee') { line(x, hx + s, hy - 1, hx + s * 6, hy - 13, '#3a3a44'); line(x, hx, hy - 1, hx + s * 5, hy - 13, '#dfe4ec'); line(x, hx - 1, hy, hx + 1, hy - 2, '#b08a3a'); px(x, hx, hy + 1, '#6a4a2a'); return; }
  line(x, hx - s, hy + 3, hx + s * 3, hy - 10, '#7a5230'); line(x, hx, hy + 3, hx + s * 4, hy - 10, '#a87a48');
  if (T.outil === 'pioche') { line(x, hx - s * 2, hy - 11, hx + s * 9, hy - 8, '#8a909a'); px(x, hx - s * 3, hy - 10, '#5a606a'); px(x, hx + s * 10, hy - 7, '#5a606a'); }
  else for (let j = 0; j < 4; j++) line(x, hx + s * 4, hy - 12 + j, hx + s * 8, hy - 13 + j, j ? '#9aa0aa' : '#d0d6de');
}

// Planche composée (canvas) + ses dimensions, au format des autres planches (sw × sh par case, affichée à fw × fh).
// base, zones : images chargées du mannequin et de sa carte. Renvoie null hors navigateur.
export function composeTenue(T, base, zones, doc = typeof document !== 'undefined' ? document : null) {
  const S0 = SHEETS[T.base || MANNEQUIN]; if (!S0 || !doc) return null;
  const W = base.naturalWidth || base.width, H = base.naturalHeight || base.height;
  const cv = doc.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(base, 0, 0); const im = g.getImageData(0, 0, W, H); g.clearRect(0, 0, W, H); g.drawImage(zones, 0, 0);
  const z = g.getImageData(0, 0, W, H).data; im.data.set(recolorTenue(im.data, z, T.c)); g.putImageData(im, 0, 0);
  const sw = S0.sw + 2 * MX, sh = S0.sh + MT, out = doc.createElement('canvas'); out.width = sw * 5; out.height = sh * 3;
  const o = out.getContext('2d');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
    const a = S0.accroches[r * 5 + c], ox = c * sw + MX, oy = r * sh + MT;
    if (r === 2) drawTool(o, T, a, r, ox, oy);   // de profil, l'outil passe derrière le bras le plus proche
    o.drawImage(cv, c * S0.sw, r * S0.sh, S0.sw, S0.sh, ox, oy, S0.sw, S0.sh);
    if (r !== 2) drawTool(o, T, a, r, ox, oy);
    drawHat(o, T, a, r, ox, oy);
  }
  const k = S0.fw / S0.sw;   // même échelle d'affichage que le mannequin
  return { img: out, S: { sw, sh, fw: Math.round(sw * k), fh: Math.round(sh * (S0.fh / S0.sh)), n: 4, stand: 4 } };
}

// Version du jeu : charge le mannequin une fois, compose chaque tenue une fois. null tant que les images ne sont pas prêtes.
const CACHE = new Map(), IMGS = {};
const loadIm = src => { if (!IMGS[src] && typeof Image !== 'undefined') IMGS[src] = Object.assign(new Image(), { src }); return IMGS[src]; };
export function tenueSheet(T) {
  if (!T) return null;
  const key = tenueKey(T); if (CACHE.has(key)) return CACHE.get(key);
  const S0 = SHEETS[T.base || MANNEQUIN]; if (!S0) return null;
  const b = loadIm(S0.url), z = loadIm(S0.zones); if (!b || !z || !b.complete || !z.complete || !b.naturalWidth || !z.naturalWidth) return null;
  const r = composeTenue(T, b, z); if (r) { r.key = 'tenue' + key; CACHE.set(key, r); }
  return r;
}
