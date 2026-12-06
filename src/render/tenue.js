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
// 06/12 (chantier atelier, lot 1) : plusieurs mannequins, des PIÈCES accrochées (tête, corps, main) et des rangées de GESTES.
// Une planche de mannequin = groupes de 3 rangées (face, dos, profil gauche) × 5 colonnes (4 images + debout) :
// groupe 0 la marche, puis un groupe par geste dessiné. Chaque image a son accroche [têteX, têteY, mainX, mainY, angle°].
export const MANNEQUINS = { mq_hv_n: { n: 'Homme' } };
export const GESTES = ['marche', 'haut_bas', 'cote', 'lancer'];
export const GESTE_OUTIL = { hache: 'haut_bas', pioche: 'haut_bas', marteau: 'haut_bas', epee: 'cote', canne: 'lancer' };
// code : dessin par le code (en attendant Gemini) ; img : { url, f: [[x, y, w, h] face, dos, profil], ax, ay (point accroché), arr: [face, dos, profil] derrière le corps }
export const TENUE_PIECES = {
  paille: { slot: 'tete', n: 'Chapeau de paille', code: 1 }, bonnet: { slot: 'tete', n: 'Bonnet', code: 1 }, casque: { slot: 'tete', n: 'Casque', code: 1 },
  epee: { slot: 'main', n: 'Épée', code: 1 }, pioche: { slot: 'main', n: 'Pioche', code: 1 }, hache: { slot: 'main', n: 'Hache', code: 1 },
  marteau: { slot: 'main', n: 'Marteau', code: 1 }, canne: { slot: 'main', n: 'Canne à pêche', code: 1 } };
export const TENUE_SLOTS = ['corps', 'tete', 'main'];
const piecesDe = slot => Object.fromEntries(Object.entries(TENUE_PIECES).filter(([, p]) => p.slot === slot).map(([k, p]) => [k, p.n]));
export const TENUE_CHAPEAUX = { aucun: 'Sans chapeau', ...piecesDe('tete') };
export const TENUE_OUTILS = { aucun: 'Mains libres', ...piecesDe('main') };
// Ancien format (chapeau, outil) → pièces. Pure.
export function normTenue(T) {
  const p = { ...(T && T.pieces) };
  if (T && T.chapeau && T.chapeau !== 'aucun' && !p.tete) p.tete = T.chapeau;
  if (T && T.outil && T.outil !== 'aucun' && !p.main) p.main = T.outil;
  for (const s of Object.keys(p)) if (!TENUE_PIECES[p[s]] || TENUE_PIECES[p[s]].slot !== s) delete p[s];
  return { base: (T && T.base) || MANNEQUIN, c: (T && T.c) || null, acc: (T && T.acc) || '', pieces: p };
}
// Rangée de la planche composée pour un geste et une direction (d : 0 face, 1 dos, 2 profil) ; null si le geste n'est pas dessiné.
export function rangeeGeste(S, geste, d) { const g = S && S.gestes ? S.gestes[geste] : (geste === 'marche' ? 0 : undefined); return g === undefined ? null : g + d; }
// Plan de composition, pur (testable) : pour chaque case, l'accroche et l'ordre des pièces (derrière / devant le corps).
export function planTenue(T0, S0, nRows) {
  const T = normTenue(T0), cases = [], acc = S0.accroches || [];
  for (let r = 0; r < nRows; r++) for (let c = 0; c < 5; c++) {
    const d = r % 3, geste = GESTES[Math.floor(r / 3)] || 'marche', a = acc[r * 5 + c] || acc[d * 5 + c] || [0, 0, 0, 0];
    const arr = [], dev = [];
    for (const s of TENUE_SLOTS) {
      const k = T.pieces[s]; if (!k) continue; const P = TENUE_PIECES[k];
      if (s === 'main' && d === 1 && !P.img) continue;
      const derriere = P.arr ? !!P.arr[d] : (s === 'main' && d === 2);
      (derriere ? arr : dev).push({ slot: s, k });
    }
    cases.push({ r, c, d, geste, a, arr, dev });
  }
  return cases;
}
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
export const tenueKey = T0 => { const T = normTenue(T0); return JSON.stringify([T.base, T.c, TENUE_SLOTS.map(s => T.pieces[s] || ''), T.acc]); };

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
function drawHat(x, k, acc, a, d, ox, oy) {
  const h = HATS[k]; if (!h) return;
  const ax = ox + a[0] + h.dx + (d === 2 ? 1 : 0), ay = oy + a[1] + h.o, A = acc || '#3b6fb0';
  const P = { O: '#3a2a1a', A, B: shade(A, .7), ...h.p };
  h.m.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== ' ') px(x, ax + i, ay + j, P[ch]); }));
}
// Outil dessiné par le code, la main en (0, 0) : le manche monte vers le haut ; s = -1 de profil (vers la gauche).
function drawToolCode(x, k, s) {
  if (k === 'epee') { line(x, s, -1, s * 6, -13, '#3a3a44'); line(x, 0, -1, s * 5, -13, '#dfe4ec'); line(x, -1, 0, 1, -2, '#b08a3a'); px(x, 0, 1, '#6a4a2a'); return; }
  if (k === 'canne') { line(x, -s, 3, s * 8, -16, '#7a5230'); line(x, 0, 3, s * 9, -16, '#a87a48'); px(x, s * 9, -17, '#d0d6de'); return; }
  line(x, -s, 3, s * 3, -10, '#7a5230'); line(x, 0, 3, s * 4, -10, '#a87a48');
  if (k === 'pioche') { line(x, -s * 2, -11, s * 9, -8, '#8a909a'); px(x, -s * 3, -10, '#5a606a'); px(x, s * 10, -7, '#5a606a'); }
  else if (k === 'marteau') { for (let j = 0; j < 3; j++) line(x, s * 1, -12 + j, s * 7, -12 + j, j ? '#6a6e78' : '#9aa0aa'); }
  else for (let j = 0; j < 4; j++) line(x, s * 4, -12 + j, s * 8, -13 + j, j ? '#9aa0aa' : '#d0d6de');
}
function drawPiece(o, it, T, cs, ox, oy, imgs) {
  const P = TENUE_PIECES[it.k], a = cs.a, main = it.slot === 'main', X = ox + (main ? a[2] : a[0]), Y = oy + (main ? a[3] : a[1]), ang = main ? (a[4] || 0) : 0;
  if (P.img) { const im = imgs && imgs[P.img.url], f = P.img.f[cs.d] || P.img.f[0]; if (!im || !f) return;
    o.save(); o.translate(X, Y); if (ang) o.rotate(ang * Math.PI / 180); o.drawImage(im, f[0], f[1], f[2], f[3], -(P.img.ax || 0), -(P.img.ay || 0), f[2], f[3]); o.restore(); return; }
  if (!main) return drawHat(o, it.k, T.acc, a, cs.d, ox, oy);
  o.save(); o.translate(X, Y); if (ang) o.rotate(ang * Math.PI / 180); drawToolCode(o, it.k, cs.d === 2 ? -1 : 1); o.restore();
}
// Toutes les images de pièces nécessaires à une tenue.
export const piecesUrls = T0 => { const T = normTenue(T0); return TENUE_SLOTS.map(s => T.pieces[s] && TENUE_PIECES[T.pieces[s]].img).filter(Boolean).map(i => i.url); };

// Planche composée (canvas) + ses dimensions, au format des autres planches (sw × sh par case, affichée à fw × fh).
// base, zones : images chargées du mannequin et de sa carte ; imgs : images des pièces par url. Renvoie null hors navigateur.
export function composeTenue(T0, base, zones, doc = typeof document !== 'undefined' ? document : null, imgs = {}) {
  const T = normTenue(T0), S0 = SHEETS[T.base]; if (!S0 || !doc) return null;
  const W = base.naturalWidth || base.width, H = base.naturalHeight || base.height, nRows = Math.max(3, Math.round(H / S0.sh));
  const cv = doc.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(base, 0, 0); const im = g.getImageData(0, 0, W, H); g.clearRect(0, 0, W, H); g.drawImage(zones, 0, 0);
  const z = g.getImageData(0, 0, W, H).data; im.data.set(recolorTenue(im.data, z, T.c)); g.putImageData(im, 0, 0);
  const sw = S0.sw + 2 * MX, sh = S0.sh + MT, out = doc.createElement('canvas'); out.width = sw * 5; out.height = sh * nRows;
  const o = out.getContext('2d'); o.imageSmoothingEnabled = false;
  for (const cs of planTenue(T, S0, nRows)) {
    const ox = cs.c * sw + MX, oy = cs.r * sh + MT;
    for (const it of cs.arr) drawPiece(o, it, T, cs, ox, oy, imgs);
    o.drawImage(cv, cs.c * S0.sw, cs.r * S0.sh, S0.sw, S0.sh, ox, oy, S0.sw, S0.sh);
    for (const it of cs.dev) drawPiece(o, it, T, cs, ox, oy, imgs);
  }
  const gestes = {}; GESTES.forEach((n, i) => { if (i * 3 + 3 <= nRows) gestes[n] = i * 3; });
  const k = S0.fw / S0.sw;   // même échelle d'affichage que le mannequin
  return { img: out, S: { sw, sh, fw: Math.round(sw * k), fh: Math.round(sh * (S0.fh / S0.sh)), n: 4, stand: 4, rows: nRows, gestes } };
}

// Version du jeu : charge le mannequin et les pièces une fois, compose chaque tenue une fois. null tant que les images ne sont pas prêtes.
const CACHE = new Map(), IMGS = {};
const loadIm = src => { if (!IMGS[src] && typeof Image !== 'undefined') IMGS[src] = Object.assign(new Image(), { src }); return IMGS[src]; };
const pret = i => i && i.complete && i.naturalWidth;
export function tenueSheet(T) {
  if (!T) return null;
  const key = tenueKey(T); if (CACHE.has(key)) return CACHE.get(key);
  const S0 = SHEETS[normTenue(T).base]; if (!S0) return null;
  const b = loadIm(S0.url), z = loadIm(S0.zones), urls = piecesUrls(T), pi = urls.map(loadIm);
  if (!pret(b) || !pret(z) || !pi.every(pret)) return null;
  const r = composeTenue(T, b, z, undefined, Object.fromEntries(urls.map((u, i) => [u, pi[i]]))); if (r) { r.key = 'tenue' + key; CACHE.set(key, r); }
  return r;
}
