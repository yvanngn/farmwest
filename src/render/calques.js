// 05/12 (essai « calques v3 », demande de l'utilisateur) : le héros assemblé à partir de pièces dessinées par Gemini
// (docs/sprites/calques, préparées par tools/persos/calques-build.py → assets/calques). Corps chauve aux zones de couleur franche
// (chemise rouge, manches magenta, pantalon bleu, bottes vertes, ceinture jaune) recoloré en gardant les ombres, puis la coiffure
// et le gilet posés dessus, recolorés eux aussi. Planche composée une fois par look (cache), profil droit en miroir préparé une fois.
// Marche : 5 × 3 cases (4 pas + debout ; face, dos, profil gauche). Geste de pioche (aussi pour la hache, en attendant) : 3 × 3.
export const CALQ = { marche: { cw: 150, ch: 205, cols: 5, rows: 3 }, pioche: { cw: 260, ch: 245, cols: 3, rows: 3 } };   // 05/12 (soir) : dessin de Gemini gardé en quasi pleine définition (voir assets/calques/calques.json)
export const CALQ_COIFFURES = ['', 'bataille', 'longs'];
export const CALQ_DEFAUT = { coiffure: 'bataille', cheveux: '#7a4b2a', chemise: '#c0342e', manches: '#c0342e', pantalon: '#3a5a9a', bottes: '#6a3e22', ceinture: '#8a5a32', gilet: '', giletC: '#a0602e' };
const IMG = {}, REV = '?r=10';
const img = n => { if (typeof Image === 'undefined') return null; if (!IMG[n]) { IMG[n] = new Image(); IMG[n].src = 'assets/calques/' + n + '.webp' + REV; } return IMG[n].complete && IMG[n].naturalWidth ? IMG[n] : null; };
export function preloadCalques() { for (const n of ['marche_corps', 'marche_bataille', 'marche_longs', 'marche_longs_arriere', 'marche_gilet', 'marche_gilet_arriere', 'pioche_corps', 'pioche_bataille', 'pioche_longs', 'pioche_longs_arriere']) img(n); }
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lum = (r, g, b) => .3 * r + .59 * g + .11 * b;
// Zone d'un pixel du corps (couleurs franches) : 1 chemise, 2 manches, 3 pantalon, 4 bottes, 5 ceinture ; 0 = peau, contour, yeux…
export function zoneOf(r, g, b) {
  if (lum(r, g, b) < 55) return 0;
  if (r > 150 && b > 90 && g < 100 && b > g + 30) return 2;
  if (r > 140 && g < 95 && b < 95 && r > g + 70) return 1;
  if (b > 110 && r < 110 && b > r + 30) return 3;
  if (g > 100 && r < 110 && b < 110 && g > r + 25) return 4;
  if (r > 170 && g > 140 && b < 100) return 5;
  return 0;
}
const ZONE_KEY = [null, 'chemise', 'manches', 'pantalon', 'bottes', 'ceinture'];
// Recolore : chaque pixel prend la couleur choisie, éclaircie ou assombrie comme il l'était par rapport à la teinte moyenne de sa zone.
export function recolor(data, pick) {
  const sum = {}, n = {};
  for (let i = 0; i < data.length; i += 4) { if (!data[i + 3]) continue; const z = pick(data[i], data[i + 1], data[i + 2]); if (!z) continue; sum[z.k] = (sum[z.k] || 0) + lum(data[i], data[i + 1], data[i + 2]); n[z.k] = (n[z.k] || 0) + 1; }
  for (let i = 0; i < data.length; i += 4) { if (!data[i + 3]) continue; const z = pick(data[i], data[i + 1], data[i + 2]); if (!z) continue;
    const k = lum(data[i], data[i + 1], data[i + 2]) / (sum[z.k] / n[z.k]), c = z.c;
    for (let j = 0; j < 3; j++) data[i + j] = Math.max(0, Math.min(255, Math.round(c[j] * k))); }
  return data;
}
const look = L => ({ ...CALQ_DEFAUT, ...(L.calq || {}) });
const CACHE = new Map();
function layer(name, pick, W, H) {
  const im = img(name); if (!im) return null;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
  if (pick) { const d = g.getImageData(0, 0, W, H); recolor(d.data, pick); g.putImageData(d, 0, 0); }
  return cv;
}
// Planche complète pour ce look et ce geste ('marche' ou 'pioche') : { img, mir } (mir = profil droit), null tant que les images chargent.
export function calqSheet(L, kind = 'marche') {
  const C = look(L), key = kind + JSON.stringify(C); if (CACHE.has(key)) return CACHE.get(key);
  if (typeof document === 'undefined') return null;
  const M = CALQ[kind], W = M.cw * M.cols, H = M.ch * M.rows;
  const zc = {}; for (let z = 1; z <= 5; z++) zc[z] = hex(C[ZONE_KEY[z]]);
  const corps = layer(kind + '_corps', (r, g, b) => { const z = zoneOf(r, g, b); return z ? { k: z, c: zc[z] } : null; }, W, H); if (!corps) return null;
  const out = document.createElement('canvas'); out.width = W; out.height = H; const g = out.getContext('2d');
  const hairC = hex(C.cheveux), solid = c => (r, gg, b) => lum(r, gg, b) < 40 ? null : { k: 1, c };
  // 05/12 : d'abord ce qui passe derrière le corps (arrière des cheveux longs, dos et col du gilet), puis le corps par-dessus
  if (C.coiffure === 'longs') { const hb = layer(kind + '_longs_arriere', solid(hairC), W, H); if (!hb) return null; g.drawImage(hb, 0, 0); }
  if (C.gilet && kind === 'marche') { const vb = layer('marche_gilet_arriere', solid(hex(C.giletC)), W, H); if (!vb) return null; g.drawImage(vb, 0, 0); }
  g.drawImage(corps, 0, 0);
  if (C.gilet && kind === 'marche') { const v = layer('marche_gilet', solid(hex(C.giletC)), W, H); if (!v) return null; g.drawImage(v, 0, 0);
    // 05/12 : les bras (manches + mains) repassent devant le gilet
    const src = layer(kind + '_corps', null, W, H), sd = src.getContext('2d').getImageData(0, 0, W, H).data, cd = corps.getContext('2d').getImageData(0, 0, W, H), bras = g.createImageData(W, H);
    for (let i = 0; i < sd.length; i += 4) if (sd[i + 3] && zoneOf(sd[i], sd[i + 1], sd[i + 2]) === 2) for (let j = 0; j < 4; j++) bras.data[i + j] = cd.data[i + j];
    const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; tmp.getContext('2d').putImageData(bras, 0, 0); g.drawImage(tmp, 0, 0); }
  if (C.coiffure) { const h = layer(kind + '_' + C.coiffure, solid(hairC), W, H); if (!h) return null; g.drawImage(h, 0, 0); }
  const mir = document.createElement('canvas'); mir.width = W; mir.height = H; const m = mir.getContext('2d');
  for (let c = 0; c < M.cols; c++) { m.save(); m.translate((c + 1) * M.cw, 0); m.scale(-1, 1); m.drawImage(out, c * M.cw, 2 * M.ch, M.cw, M.ch, 0, 2 * M.ch, M.cw, M.ch); m.restore(); }
  const r = { img: out, mir }; CACHE.set(key, r); return r;
}
const SCALE = 44 / 166.5;   // 05/12 (soir) : le personnage fait 166 px dans la planche → 44 px du monde ; réduction lissée (comme l'image d'origine)   // le personnage fait ~48 pixels dans la planche, ~44 pixels du monde (comme les autres héros)
function cell(c, S, M, col, row, d, ox, oy) {
  const src = d === 3 ? S.mir : S.img, w = M.cw * SCALE, h = M.ch * SCALE;
  const sm = c.imageSmoothingEnabled, q = c.imageSmoothingQuality; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';   // réduction propre d'un dessin détaillé (sinon des pixels sautent)
  c.drawImage(src, col * M.cw, row * M.ch, M.cw, M.ch, ox + 6 - w / 2, oy + 21 - h, w, h);
  c.imageSmoothingEnabled = sm; c.imageSmoothingQuality = q;
}
// d : 0 face, 1 dos, 2 gauche, 3 droite ; f : 0 arrêt, 1..8 marche.
export function drawCalques(c, ox, oy, L, d, f, t = 0, ms = 160) {   // 05/12 : pas au rythme des autres héros (une image toutes les « ms »), plus à chaque image du jeu
  const S = calqSheet(L, 'marche'); if (!S) return false;
  cell(c, S, CALQ.marche, f ? Math.floor(t / ms) % 4 : 4, d === 0 ? 0 : d === 1 ? 1 : 2, d, ox, oy); return true;
}
export function drawCalquesTool(c, ox, oy, L, d, p) {
  const S = calqSheet(L, 'pioche'); if (!S) return false;
  cell(c, S, CALQ.pioche, p < .3 ? 0 : p < .55 ? 1 : 2, d === 0 ? 0 : d === 1 ? 1 : 2, d, ox, oy); return true;
}
