import { decor } from './decors.js';   // 07/12 : meubles dessinés
import { COLLECTIONS } from '../data/relics.js';
import { CASE_X } from '../systems/museum.js';
// Intérieurs pré-rendus (maison, poulailler, porcherie, bergerie) à partir des plans de world/scenes.js.
import { CFG } from '../config.js';
import { LAYOUTS, SCENES, DIM0, LAYOUT0 } from '../world/scenes.js';
import { rng } from '../world/map.js';
import { shade, disc } from './pixel.js';
const T = CFG.T;

const THEME = {
  ...Object.fromEntries(['forge', 'market', 'general', 'library', 'sheriff', 'carpenter', 'animals', 'bakery', 'butcher', 'fishmonger'].map(id => ['shop_' + id, { floor: '#b8946a', seam: '#9a7650', wall: id === 'forge' ? '#6a5a52' : id === 'general' ? '#a89a82' : id === 'library' ? '#c8b0a0' : id === 'sheriff' ? '#b8a080' : id === 'bakery' ? '#f0dcc0' : '#d8c4a0', wallD: '#c0a880', trim: '#8a4a2a', beam: '#3a2a20' }])),   // 20/11 : magasins
  shop_gare: { floor: '#b8946a', seam: '#9a7650', wall: '#7fa38a', wallD: '#5f8470', trim: '#5b3a22', beam: '#3a2a20' },   // 01/12 : hall de la gare
  maison: { floor: '#b07a48', seam: '#8a5a32', wall: '#7fa36a', wallD: '#5f8450', trim: '#6b4226', beam: '#4a2c18' },   // la cabane agrandie
  house: { floor: '#b07a48', seam: '#8a5a32', wall: '#7fa36a', wallD: '#5f8450', trim: '#6b4226', beam: '#4a2c18' },
  coop: { floor: '#d9c27a', seam: '#b49a52', wall: '#b8452f', wallD: '#93321f', trim: '#f0e6d0', beam: '#5a3a2a' },
  grange: { floor: '#6e5236', seam: '#5a4028', wall: '#7a5a3a', wallD: '#5b3f26', trim: '#4a3220', beam: '#2e2622' },
  franck: { floor: '#8a6a4e', seam: '#6e5238', wall: '#9aa4b0', wallD: '#86909c', trim: '#5a5f6a', beam: '#2e2a30' },
  musee_int: { floor: '#b8a888', seam: '#a09070', wall: '#e8e0cc', wallD: '#d4cab0', trim: '#6a5a4a', beam: '#3e3a44' },
  sara: { floor: '#c8a070', seam: '#a8804e', wall: '#e8d8b8', wallD: '#d4c09a', trim: '#6a8a5a', beam: '#4a3a2a' },
  luna: { floor: '#c49a6a', seam: '#a07850', wall: '#d8c2e8', wallD: '#bca4d0', trim: '#7a5a8a', beam: '#4a2c3a' },
  pigsty: { floor: '#c9a66a', seam: '#a8854a', wall: '#9a6a3c', wallD: '#7a4e2a', trim: '#c99560', beam: '#4a2c18' },
  clinique: { floor: '#dfe6e4', seam: '#c4cecb', wall: '#eef4f2', wallD: '#d6e2de', trim: '#5aa8a0', beam: '#3a4a48' },
  hailey: { floor: '#c8a47a', seam: '#a8845a', wall: '#f2dce0', wallD: '#e2c4ca', trim: '#7cc8c0', beam: '#4a3a3e' },
  myst: { floor: '#4a3a3a', seam: '#3a2c2c', wall: '#3e3848', wallD: '#2e2a36', trim: '#8a7ab0', beam: '#1c181c' },
  rouky: { floor: '#9a7a58', seam: '#7a5a3a', wall: '#a8bcc8', wallD: '#8ca2b0', trim: '#5a7aa8', beam: '#3a2a20' },   // lot 12 : cabane du pêcheur
  remy: { floor: '#a87a50', seam: '#8a5e38', wall: '#dce8f0', wallD: '#c4d4e0', trim: '#a8432f', beam: '#3a2a20' },
  resto: { floor: '#b8946a', seam: '#9a7650', wall: '#f0dcc0', wallD: '#e0c8a8', trim: '#a8432f', beam: '#3a2a20' },
  tour_merlin: { floor: '#4a4060', seam: '#3a3050', wall: '#5a4a8a', wallD: '#3e3266', trim: '#e0c040', beam: '#2a2040' },   // 14/12 : la tour de Merlin
  manu_cache: { floor: '#5a3a22', seam: '#4a2e1a', wall: '#6a4a3a', wallD: '#4e3428', trim: '#e8c26a', beam: '#2a1a10' },   // 25/11
  maison_etage: { floor: '#c49a6a', seam: '#a07850', wall: '#d8c49a', wallD: '#bca878', trim: '#6b4226', beam: '#4a2c18' },   // 27/11 (lot 8)
  cave_melodie: { floor: '#4e4842', seam: '#3e3832', wall: '#5a544e', wallD: '#46403a', trim: '#2e2622', beam: '#1e1a18' },   // 17/12
  maison_cave: { floor: '#6a6058', seam: '#544a42', wall: '#7a7068', wallD: '#5e554e', trim: '#4a3a2a', beam: '#2a2420' },
  ranch_etage: { floor: '#9a6a3e', seam: '#7a4e2a', wall: '#e0c8a0', wallD: '#c8ae84', trim: '#a8432f', beam: '#3a2a20' },   // 27/11 (lot 12)
  ranch_maison: { floor: '#8a5a32', seam: '#6a4426', wall: '#c49060', wallD: '#a8774a', trim: '#a8432f', beam: '#3a2a20' },
  bar: { floor: '#8a5a34', seam: '#7a4e2c', wall: '#7a3a4a', wallD: '#5a2a3a', trim: '#e8c26a', beam: '#2a1a14' },
  ed: { floor: '#b07a48', seam: '#8a5a32', wall: '#e8d8b8', wallD: '#d4c09c', trim: '#6a4a7a', beam: '#3a2a20' },
  ed_etage: { floor: '#c49a6a', seam: '#a07850', wall: '#f0d8e4', wallD: '#dcc0cc', trim: '#6a4a7a', beam: '#3a2a20' },
  barn: { floor: '#d4b870', seam: '#b0944c', wall: '#b8452f', wallD: '#93321f', trim: '#f0e6d0', beam: '#4a2c18' }
};

const NO_SPR = new Set(['bar', 'musee_int']);   // 07/12 : pièces dessinées à part
export function buildInterior(name, S = {}, old) {
  if (!old && name === 'musee_int' && DIM0[name]) {   // 12/12 : saloon et musée dessinés à l'ancienne taille, puis agrandis ×2 (murs de même épaisseur)
    const { W: w0, H: h0 } = DIM0[name], o = buildInterior(name, S, { L: LAYOUT0[name], W: w0, H: h0 }), W = SCENES[name].W, H = SCENES[name].H;
    const c = document.createElement('canvas'); c.width = W * T; c.height = H * T; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const xs = [[0, 1, 1], [1, w0 - 1, 2], [w0 - 1, w0, 1]], ys = [[0, 2, 1], [2, h0 - 1, 2], [h0 - 1, h0, 1]];   // [début, fin, facteur] en cases
    let X = 0; for (const [a, b, k] of xs) { let Y = 0; for (const [u, v, j] of ys) { g.drawImage(o, a * T, u * T, (b - a) * T, (v - u) * T, X, Y, (b - a) * T * k, (v - u) * T * j); Y += (v - u) * T * j; } X += (b - a) * T * k; }
    return c;
  }
  const L = old ? old.L : LAYOUTS[name], { W, H } = old || SCENES[name], th = THEME[name] || THEME[name.split('@')[0]] || THEME.house;   // 27/11 : chez un voisin (house@1…), le thème de la pièce d'origine (l'erreur « beam » cassait le dessin)
  const c = document.createElement('canvas'); c.width = W * T; c.height = H * T;
  const g = c.getContext('2d'), r = rng(7);
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };

  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = L[y][x], px = x * T, py = y * T;
    if (t === ' ') { R(px, py, T, T, '#0c0806'); continue; }   // 19/12 : le vide autour des pièces
    if (t === '#' && name === 'grange') { // roche
      R(px, py, T, T, '#3a3230'); for (let k = 0; k < 5; k++) R(px + (r() * 13 | 0), py + (r() * 13 | 0), 3, 2, ['#4a403c', '#2e2826', '#544844'][k % 3]);
      continue;
    }
    if (t === '#') { R(px, py, T, T, th.beam); R(px, py + T - 2, T, 2, shade(th.beam, .7)); continue; }
    if (t === 'W') {
      R(px, py, T, T, th.wall);
      if (name === 'cave_melodie') { for (let k = 0; k < T; k += 5) { R(px, py + k, T, 1, th.wallD); R(px + ((k * 3 + x * 5) % T), py + k, 1, 5, th.wallD); } if (x > 1 && x < 10 && x !== 5 && x !== 6) for (let k = 0; k < 5; k++) R(px + 2 + k * 3, py + 4 + (k + x) % 2, 1, 7, '#c8c0b0'); continue; }   // 17/12 : pierre, pas de fenêtre, des traits gravés
      if (name === 'franck') { for (let k = 2; k < T; k += 5) R(px + k, py, 1, 11, th.wallD); R(px, py + 11, T, 5, th.trim); if (x % 4 === 2) { R(px + 2, py + 1, 12, 9, '#4a3a5a'); R(px + 3, py + 2, 4, 8, '#6a5a7a'); R(px + 9, py + 2, 4, 8, '#6a5a7a'); } continue; }
      if (name === 'house' || name === 'maison' || name === 'luna') { for (let k = 2; k < T; k += 5) R(px + k, py, 1, 11, th.wallD); }
      else for (let k = 0; k < T; k += 4) R(px + k, py, 1, T, th.wallD);
      R(px, py + 11, T, 5, th.trim); R(px, py + 11, T, 1, shade(th.trim, 1.25));
      if (name === 'grange') { if (x % 5 === 2) { R(px + 6, py + 2, 3, 6, '#5b3a22'); R(px + 5, py, 5, 3, '#ffb347'); R(px + 6, py - 1, 3, 2, '#ffe08a'); } continue; }
      if (x % 4 === 2) { R(px + 2, py + 1, 12, 9, '#f0e6d0'); R(px + 3, py + 2, 10, 7, '#8fc4e2'); R(px + 3, py + 2, 10, 2, '#bfe0f2'); R(px + 7, py + 2, 1, 7, '#f0e6d0'); R(px + 1, py + 9, 14, 2, th.trim); }   // fenêtre et rebord
      else if (x % 6 === 5) {   // 7f : petit tableau western (mesa au couchant) dans un cadre doré
        R(px + 3, py + 1, 10, 8, '#8a6a2a'); R(px + 4, py + 2, 8, 6, '#f2a85a'); R(px + 4, py + 2, 8, 2, '#f6d08a'); R(px + 5, py + 5, 4, 3, '#a8432f'); R(px + 9, py + 6, 3, 2, '#8a3a2a');
      } else if (x % 6 === 0 && name !== 'clinique') {   // étagère avec bocaux
        R(px + 1, py + 7, 14, 2, th.beam); R(px + 2, py + 3, 3, 4, '#e8c26a'); R(px + 6, py + 4, 3, 3, '#8ac06a'); R(px + 10, py + 2, 3, 5, '#c84a4a'); R(px + 2, py + 3, 3, 1, '#f4ead2'); R(px + 10, py + 2, 3, 1, '#f4ead2');
      }
      continue;
    }
    // sol
    if (name !== 'grange' && name !== 'clinique' && name !== 'coop' && name !== 'barn' && name !== 'pigsty') {   // 7f : parquet en lames décalées, clous, nuances
      R(px, py, T, T, th.floor);
      for (let k = 0; k < T; k += 4) {
        const row = y * 4 + k / 4, tone = ((row * 7 + x * 3) % 5) - 2;
        if (tone) R(px, py + k, T, 4, shade(th.floor, 1 + tone * .035));
        R(px, py + k, T, 1, th.seam);
        const cut = (row * 11) % T; R(px + cut, py + k, 1, 4, th.seam); R(px + cut + 2, py + k + 2, 1, 1, shade(th.seam, .8));
        if ((row + x) % 3 === 0) R(px + ((row * 5) % 14) + 1, py + k + 1, 2, 1, shade(th.floor, 1.12));
      }
    } else if (name === 'grange') {
      R(px, py, T, T, th.floor);
      for (let k = 0; k < 8; k++) R(px + (r() * 14 | 0), py + (r() * 15 | 0), 2, 1, r() < .5 ? th.seam : '#86684a');
      if ((t === 'p' || t === 'r' || t === 'E') && t === 'E') { R(px, py, T, T, '#3a3230'); for (let k = 0; k < 9; k++) { const a = r() * 12 | 0, b = r() * 12 | 0; R(px + a, py + b, 5, 4, ['#6a605a', '#544844', '#7a706a'][k % 3]); } }
      if (x <= 8 && y <= 5 && r() < .25) for (let k = 0; k < 4; k++) R(px + (r() * 12 | 0), py + (r() * 14 | 0), 3, 1, '#d9b84a');
    } else if (name === 'clinique') { // carrelage propre
      R(px, py, T, T, (x + y) % 2 ? th.floor : '#e8eeec'); R(px, py, T, 1, th.seam); R(px, py, 1, T, th.seam);
  } else {
      R(px, py, T, T, th.floor);
      for (let k = 0; k < 10; k++) R(px + (r() * 14 | 0), py + (r() * 15 | 0), 2, 1, r() < .5 ? th.seam : '#efd98f');
    }
    if (t === 'D') { R(px, py, T, T, '#3b2414'); R(px + 2, py + 2, 12, 12, '#5a3a22'); R(px + 3, py + 8, 10, 1, '#d6b46a'); R(px + 4, py + 10, 8, 4, '#8a3a2a'); }
  }
  if (name === 'bar') { drawSaloon(R, g); return c; }
  if (name === 'musee_int') { drawMuseum(R, g, S); return c; }   // 25/11 : niveau 8   // 19/11 : saloon dessiné à part
  // meubles (dessinés après le sol, par blocs)
  const seen = new Set();
  const block = ch => { const pts = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (L[y][x] === ch) pts.push([x, y]); return pts; };
  const bbox = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs) * T, Math.min(...ys) * T, (Math.max(...xs) - Math.min(...xs) + 1) * T, (Math.max(...ys) - Math.min(...ys) + 1) * T]; };
  const bedC = ([x, y, w, h]) => { R(x + 1, y + 2, w - 2, h - 3, '#c4cecb'); R(x + 2, y + 3, w - 4, h - 6, '#ffffff'); R(x + 3, y + 4, w - 6, 5, '#f4f8f7'); R(x + 2, y + 12, w - 4, h - 16, '#7cc8c0'); R(x + 1, y + h - 2, 2, 2, '#6a7472'); R(x + w - 3, y + h - 2, 2, 2, '#6a7472'); };
  const draw = {
    R: ([x, y, w, h]) => { R(x + 1, y + 1, w - 2, h - 2, '#a8392c'); R(x + 3, y + 3, w - 6, h - 6, '#d0573f'); R(x + 5, y + 5, w - 10, h - 10, '#e8c26a'); R(x + 7, y + 7, w - 14, h - 14, '#a8392c'); for (let k = x + 3; k < x + w - 3; k += 4) { R(k, y, 1, 2, '#e8c26a'); R(k, y + h - 2, 1, 2, '#e8c26a'); } },
    B: ([x, y, w, h]) => { if ((name === 'house' || name === 'maison') && S.bed === false) { R(x + 2, y + 2, w - 4, 1, 'rgba(0,0,0,.18)'); R(x + 2, y + h - 3, w - 4, 1, 'rgba(0,0,0,.18)'); R(x + 2, y + 2, 1, h - 4, 'rgba(0,0,0,.18)'); R(x + w - 3, y + 2, 1, h - 4, 'rgba(0,0,0,.18)'); return; } R(x, y, w, h, '#5a3a22'); R(x + 1, y + 1, w - 2, 7, '#f4efe4'); R(x + 2, y + 2, w - 4, 4, '#ffffff'); R(x + 1, y + 9, w - 2, h - 11, '#3f6fb0'); for (let k = 0; k < w - 4; k += 4) R(x + 2 + k, y + 10, 2, h - 13, '#5b8fd0'); R(x + 1, y + h - 3, w - 2, 2, '#2f548a'); },
    K: ([x, y, w, h]) => { R(x, y, w, h, '#6b4226'); R(x, y, w, 4, '#c9b28a'); R(x, y + 4, w, 1, '#8a6a46'); for (let k = x + 2; k < x + w - 4; k += 8) { R(k, y + 6, 6, 8, '#835330'); R(k + 4, y + 9, 1, 2, '#e8c26a'); } R(x + w - 10, y - 2, 7, 4, '#3a3a40'); R(x + w - 9, y - 4, 5, 2, '#5a5a62'); },
    T: ([x, y, w, h]) => { R(x + 1, y + 3, w - 2, h - 8, '#8a5a32'); R(x + 1, y + 3, w - 2, 2, '#b07a48'); R(x + 2, y + h - 5, 2, 5, '#5a3a22'); R(x + w - 4, y + h - 5, 2, 5, '#5a3a22'); if (name === 'house' || name === 'maison') { R(x + w / 2 - 7, y + 5, 14, 9, '#5a2a1a'); R(x + w / 2 - 6, y + 6, 6, 7, '#f4ead2'); R(x + w / 2 + 1, y + 6, 5, 7, '#efe2c4'); R(x + w / 2 - 5, y + 8, 4, 1, '#9a8a70'); R(x + w / 2 - 5, y + 10, 4, 1, '#9a8a70'); R(x + w / 2 + 2, y + 8, 3, 1, '#9a8a70'); R(x + w / 2 + 3, y + 3, 1, 6, '#c84a4a'); return; }   // 19/11 : le journal ouvert
      disc(g, x + w / 2, y + 9, 3, '#f4efe4'); R(x + w / 2 - 1, y + 8, 2, 2, '#e08a3a'); },
    B: ([x, y, w, h]) => { R(x + 1, y + 7, w - 2, 4, '#8a5a32'); R(x + 1, y + 7, w - 2, 1, '#b07a48'); R(x + 1, y + 3, w - 2, 3, '#6e4526'); R(x + 1, y + 3, w - 2, 1, '#8a5a32'); R(x + 2, y + 11, 2, 4, '#5a3a22'); R(x + w - 4, y + 11, 2, 4, '#5a3a22'); },   // 01/12 : banc
    P: ([x, y, w, h]) => { R(x + 4, y + 9, 8, 7, '#b0603a'); R(x + 4, y + 9, 8, 2, '#c97a4f'); disc(g, x + 8, y + 5, 5, '#3e8a34'); disc(g, x + 6, y + 4, 2, '#6bb33f'); },
    // 19/12 : le coffre-fort de la banque (gros, en acier, roue et poignée)
    '&': ([x, y, w, h]) => { R(x + 1, y + 1, w - 2, h - 2, '#4a4e58'); R(x + 2, y + 2, w - 4, h - 4, '#6a707c'); R(x + 3, y + 3, w - 6, 2, '#8a909c'); const cx = x + w / 2, cy = y + h / 2; R(cx - 5, cy - 5, 10, 10, '#3a3e48'); R(cx - 4, cy - 4, 8, 8, '#c8a040'); R(cx - 1, cy - 6, 2, 12, '#3a3e48'); R(cx - 6, cy - 1, 12, 2, '#3a3e48'); R(x + w - 6, cy - 2, 3, 6, '#2a2e38'); },
    '%': b => draw['&'](b),   // le second coffre-fort (une lettre à part, pour ne pas fusionner les deux)
    // et ses guichets grillagés (barreaux dorés posés sur le comptoir)
    g: ([x, y, w, h]) => { R(x, y + h - 6, w, 6, '#6a4a2a'); R(x, y + h - 7, w, 1, '#8a6a3a'); for (let i = 1; i < w; i += 4) R(x + i, y, 1, h - 7, '#c8a040'); R(x, y, w, 1, '#c8a040'); },
    C: ([x, y, w, h]) => { R(x + 1, y + 4, w - 2, h - 5, '#8a5a32'); R(x + 1, y + 4, w - 2, 4, '#b07a48'); R(x + 1, y + 8, w - 2, 1, '#e8c26a'); R(x + 7, y + 7, 2, 3, '#e8c26a'); },
    H: ([x, y, w, h]) => { R(x, y + 4, w, h - 6, '#6b4226'); R(x + 1, y + 5, w - 2, 5, '#e3c45e'); for (let k = x + 2; k < x + w - 2; k += 3) R(k, y + 4, 1, 2, '#f2d77a'); R(x, y + h - 3, w, 1, '#4a2c18'); },
    E: ([x, y, w, h]) => { // établi : cassé (planche tombée) tant qu'il n'est pas réparé
      const ok = S.workbench;
      R(x + 1, y + 4, w - 2, 4, ok ? '#a8774a' : '#8a6a4a'); R(x + 1, y + 4, w - 2, 1, ok ? '#c99560' : '#9a7a5a');
      R(x + 3, y + 8, 2, h - 9, '#5b3a22'); R(x + w - 5, y + 8, 2, ok ? h - 9 : h - 13, '#5b3a22');
      if (ok) { R(x + 6, y + 1, 6, 3, '#9aa0a8'); R(x + 14, y + 2, 2, 2, '#e8c26a'); R(x + w - 10, y, 3, 4, '#7a4f2e'); }
      else { R(x + w - 12, y + h - 4, 10, 2, '#7a5a3a'); R(x + 8, y + 6, 3, 1, '#3a2a20'); }
    },
    A: ([x, y, w, h]) => { R(x + 4, y + 2, w - 8, h - 6, '#5a6a7a'); R(x + 2, y + 6, 4, h - 8, '#4a5866'); R(x + w - 6, y + 6, 4, h - 8, '#4a5866'); R(x + 6, y + 8, w - 12, 6, '#6e7e8e'); R(x + 5, y + h - 4, 2, 4, '#3a2a20'); R(x + w - 7, y + h - 4, 2, 4, '#3a2a20'); },
    X: () => { for (const [cx, cy, s2] of [[1, 2, 13], [2, 2, 11], [1, 3, 12]]) { const x = cx * T + 1, y = cy * T + 2; R(x, y, s2, s2 - 2, '#b8875a'); R(x, y, s2, 3, '#d4a878'); R(x + s2 / 2 - 1, y, 2, s2 - 2, '#e8dcc0'); R(x, y + s2 - 3, s2, 1, '#8a5a32'); } },
    G: ([x, y, w, h]) => { R(x + 2, y + 2, w - 4, h - 4, '#6e4a2e'); R(x + 4, y + 4, w - 8, h - 8, '#7d5636'); for (const [a, b] of [[6, 6], [w - 14, 9], [12, h - 10]]) { R(x + a, y + b, 6, 2, '#8f6642'); R(x + a + 1, y + b, 3, 1, '#a07650'); } },
    Y: ([x, y, w, h]) => { R(x + 1, y + 3, w - 2, h - 4, '#c9a330'); R(x + 1, y + 3, w - 2, 3, '#f5dd7a'); for (let k = x + 2; k < x + w - 2; k += 3) R(k, y + 6, 1, h - 8, '#a8862a'); R(x + 1, y + h - 2, w - 2, 1, '#7a5f1e'); },
    m: bedC, n: bedC,
    U: ([x, y, w, h]) => { R(x + 1, y + 2, w - 2, h - 3, '#d8dcd8'); R(x + 3, y + 4, w - 6, h - 7, '#4ab0c8'); R(x + 3, y + 4, w - 6, 2, '#8ad8e8'); for (let k = 6; k < w - 6; k += 7) { R(x + k, y + 9 + (k % 3), 2, 2, '#e8f8ff'); R(x + k + 3, y + 14, 1, 1, '#e8f8ff'); } R(x + w - 8, y + 2, 4, 3, '#b8b0a0'); },   // 27/11 (lot 12) : le spa
    M: ([x, y, w, h]) => { R(x + 1, y + 8, w - 2, h - 8, '#6a4a32'); R(x + 1, y + 8, w - 2, 2, '#8a6a4a'); R(x + 2, y - 2, w - 4, 11, 'rgba(190,225,240,.5)'); R(x + 2, y - 2, w - 4, 1, '#fff'); R(x + w / 2 - 3, y + 2, 6, 6, ['#e8c26a', '#c84a4a', '#7aa6c8', '#6bb33f'][(x / T) % 4 | 0]); },   // vitrine du mini-musée
    // 27/11 (lot 4, [6]) : rayonnages de la bibliothèque (L) et cellule de prison du shérif (j)
    L: ([x, y, w, h]) => { R(x, y, w, h, '#5a3a22'); for (let r2 = 0; r2 < 3; r2++) { R(x, y + 1 + r2 * 5, w, 1, '#3a2414'); for (let k = x + 1; k < x + w - 1; k += 3) R(k, y + 2 + r2 * 5, 2, 4, ['#c0392b', '#2a6ab0', '#e8c26a', '#3a8a4a', '#8a4a9a', '#e08a3a'][(k + r2) % 6]); } },
    j: ([x, y, w, h]) => { R(x, y, w, h, 'rgba(40,30,30,.25)'); R(x + 2, y + 4, w - 8, 5, '#8a7a6a'); R(x + 2, y + 4, w - 8, 1, '#a89a8a');   // banc de la cellule
      for (let k = x + 1; k < x + w; k += 4) R(k, y, 1, h, '#4a4a52'); R(x, y, w, 2, '#4a4a52'); R(x + w - 1, y, 1, h, '#4a4a52'); R(x, y + h - 2, w, 2, '#4a4a52'); },
    // 23/11 : clinique — chaises de la salle d'attente (u) et bureau de Hailey (q : plateau, dossiers, lampe)
    u: ([x, y, w, h]) => { for (let k = 0; k < w; k += T) { R(x + k + 2, y + 3, T - 4, 7, '#5aa8a0'); R(x + k + 2, y + 3, T - 4, 2, '#7cc8c0'); R(x + k + 2, y + 10, T - 4, 2, '#3a6a64'); R(x + k + 3, y + 12, 2, h - 13, '#6a7472'); R(x + k + T - 5, y + 12, 2, h - 13, '#6a7472'); } },
    q: ([x, y, w, h]) => { R(x, y + 3, w, h - 5, '#8a5a32'); R(x, y + 3, w, 3, '#b07a48'); R(x + 3, y + 1, 7, 5, '#f4efe4'); R(x + 4, y + 2, 5, 1, '#9aa8a4'); R(x + w - 9, y, 2, 6, '#3a4a48'); R(x + w - 11, y - 1, 6, 3, '#e8c26a'); R(x + 2, y + h - 2, 3, 2, '#5a3a22'); R(x + w - 5, y + h - 2, 3, 2, '#5a3a22'); },
    O: ([x, y, w, h]) => {   // four du restaurant : en panne (froid, fissuré, fumée grise) ou réparé (feu qui brille)
      const ok = !!(S.resto && S.resto.oven);
      R(x + 1, y + 1, w - 2, h - 1, '#5a4a44'); R(x + 1, y + 1, w - 2, 2, '#7a6a64'); R(x + 3, y + 5, w - 6, 8, ok ? '#e8702a' : '#1e1a1a');
      if (ok) { R(x + 5, y + 7, w - 10, 4, '#ffd04a'); R(x + 7, y + 9, 2, 2, '#fff2a0'); } else { R(x + 4, y + 2, 1, 4, '#2a2220'); R(x + 5, y + 4, 1, 3, '#2a2220'); R(x + 10, y + 1, 3, 3, 'rgba(200,200,200,.5)'); }
      R(x + 4, y + h - 3, w - 8, 2, '#3a2e2a');
    },
    Z: ([x, y, w, h]) => { for (let k = 0; k < w; k += T) { R(x + k + 2, y + 2, 12, 13, '#7a4f2e'); R(x + k + 2, y + 4, 12, 1, '#3a2a20'); R(x + k + 2, y + 11, 12, 1, '#3a2a20'); R(x + k + 6, y + 7, 4, 2, '#c99560'); } },   // tonneaux (bar)
    e: ([x, y, w, h]) => { for (let k = 0; k < 4; k++) { R(x + 1, y + 2 + k * 3, w - 2, 3, k % 2 ? '#8a5a32' : '#a8774a'); R(x + 1, y + 2 + k * 3, w - 2, 1, '#c99560'); } R(x + w - 3, y, 2, h, '#5b3a22'); },   // escalier
    c: ([x, y, w, h]) => { R(x, y + 4, w, h - 6, '#e6ece9'); R(x, y + 4, w, 2, '#ffffff'); R(x, y + h - 3, w, 2, '#9aa8a4'); R(x + 4, y - 2, 10, 8, '#3a4a48'); R(x + 5, y - 1, 8, 5, '#8fd0e8'); R(x + 18, y + 2, 7, 4, '#ffffff'); R(x + 19, y + 3, 5, 1, '#9aa8a4'); },
    N: ([x, y, w, h]) => { R(x + 1, y + 2, w - 2, h - 4, '#5a3a22'); for (let k = 0; k < h - 6; k += 8) { disc(g, x + 8, y + 8 + k, 5, '#c9a64e'); disc(g, x + 8, y + 8 + k, 3, '#8a6a2e'); } }
  };
  // 27/11 (lot 12) : chez le Maire, chaque meuble est dessiné à part (plusieurs lits, plantes, vitrines du même type)
  const comps = ch => { const pts = block(ch), left = new Set(pts.map(p => p.join(','))), out = [];
    for (const p of pts) { const k0 = p.join(','); if (!left.has(k0)) continue; left.delete(k0); const c0 = [p], q = [p];
      while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (left.has(k)) { left.delete(k); c0.push([x + a, y + b]); q.push([x + a, y + b]); } } }
      out.push(c0); } return out; };
  const groups = ch => name.startsWith('ranch_') || name === 'shop_gare' ? comps(ch) : [block(ch)];
  // 07/12 : meubles dessinés par Gemini (assets/decors/meuble_*.webp), un par meuble ; le dessin du code reste en secours
  const base = name.split('@')[0], ecole = base === 'ecole';
  const SPR = { B: 'meuble_lit', m: 'meuble_petit_lit', T: ecole ? 'meuble_pupitre' : 'meuble_table', K: 'meuble_cuisine', R: 'meuble_tapis', P: 'meuble_plante', U: 'meuble_salle_eau', e: 'meuble_escalier', ...(ecole ? { C: 'meuble_tableau', q: 'meuble_bureau' } : {}),
    E: S.workbench ? 'meuble_etabli' : 'meuble_etabli_casse', O: S.resto && S.resto.oven ? 'meuble_four' : 'meuble_four_casse',   // 07/12 : établi et four, cassés puis réparés
    A: 'meuble_canape', X: 'meuble_cartons', ...(base === 'pigsty' ? { G: 'meuble_bauge' } : {}),
    Z: 'meuble_tonneaux', L: 'meuble_rayonnages', M: 'meuble_vitrine', u: 'meuble_chaises', c: 'meuble_table_examen', j: 'meuble_banc_prison', Y: 'meuble_paille', H: base === 'pigsty' ? 'meuble_auge' : 'meuble_mangeoire', N: 'meuble_nid' };   // 07/12 : dans la porcherie, H est l'auge des cochons (G y est la bauge de boue)
  if (base.startsWith('shop_') && base !== 'shop_gare') { SPR.K = 'meuble_vitrine'; SPR.q = 'meuble_bureau'; }
  if (base === 'shop_bank') { delete SPR.K; draw.K = draw.g; }   // 19/12 : à la banque, un guichet grillagé   // 18/12 (l'utilisateur) : un comptoir de boutique, pas un plan de cuisine
  const spr = ch => !NO_SPR.has(base) && SPR[ch] && decor(SPR[ch]) ? SPR[ch] : null;
  const drawSpr = (n, [x, y, w, h]) => { const im = decor(n), k = Math.min(w / im.naturalWidth, (h + T * .5) / im.naturalHeight), dw = im.naturalWidth * k, dh = im.naturalHeight * k; g.imageSmoothingEnabled = true; if (base === 'myst') g.filter = 'brightness(.55) saturate(.6) hue-rotate(-25deg) contrast(1.15)'; g.drawImage(im, x + (w - dw) / 2, y + h - dh, dw, dh); g.filter = 'none'; };   // 07/12 (l'utilisateur) : chez Myst, des meubles sombres comme lui   // 07/12 : garde ses proportions, ne dépasse pas d'une demi-case vers le haut
  for (const ch of Object.keys(draw)) {
    if (seen.has(ch)) continue; seen.add(ch);
    const sp = spr(ch);
    for (const pts of (sp ? (ecole && ch === 'T' ? Object.values(block(ch).reduce((o, p) => ((o[((p[0] - 1) >> 1) + ',' + ((p[1] - 2) >> 1)] ||= []).push(p), o), {})) : comps(ch)) : groups(ch))) {
    if (!pts.length) continue;
    const bb = bbox(pts);
    if (sp) {
      g.fillStyle = 'rgba(30,15,5,.22)'; if (ch !== 'R' && ch !== 'G') g.fillRect(bb[0] + 2, bb[1] + bb[3] - 2, bb[2] - 1, 3);
      // 12/12 : un long comptoir de boutique = plusieurs éléments côte à côte (au lieu d'un seul petit meuble au milieu)
      const im = decor(sp), n = (ch === 'K' || ch === 'L') && (name.startsWith('shop_') || name.startsWith('ranch_')) ? Math.max(1, Math.floor(bb[2] / ((bb[3] + T * .5) * im.naturalWidth / im.naturalHeight))) : 1;
      for (let i = 0; i < n; i++) drawSpr(sp, [bb[0] + i * bb[2] / n, bb[1], bb[2] / n, bb[3]]);
      continue;
    }
    if (!'XRD'.includes(ch)) { g.fillStyle = 'rgba(30,15,5,.22)'; g.fillRect(bb[0] + 2, bb[1] + bb[3] - 2, bb[2] - 1, 3); }   // 7f : ombre des meubles au sol
    draw[ch](bb);
    }
  }
  if (name === 'sara') for (const [cx, cy, col, dk] of [[14.2, 16.4, '#f0a040', '#c07020'], [22.6, 18.2, '#3a3a3a', '#1a1a1a'], [17.6, 21.3, '#f4f0e8', '#b8b0a0'], [26.4, 15.1, '#8a8a90', '#5a5a60']]) {   // 19/12 : dans le salon de la nouvelle maison   // 25/11 : les 4 chats de Sara
    const x = cx * T, y = cy * T; R(x, y + 4, 10, 6, col); R(x + 7, y + 1, 6, 6, col); R(x + 7, y, 2, 2, dk); R(x + 11, y, 2, 2, dk); R(x - 3, y + 3, 4, 2, col); R(x + 8, y + 3, 1, 1, '#2a5a2a'); R(x + 11, y + 3, 1, 1, '#2a5a2a'); R(x, y + 9, 10, 1, 'rgba(0,0,0,.2)');
  }
  return c;
}

// 25/11 : le musée — quatre vitrines (une par collection) et le comptoir où l'on rapporte les objets volés.
function drawMuseum(R, g, S) {
  const t = T, given = (S.museum && S.museum.given) || [];
  COLLECTIONS.forEach((C, k) => {
    if (C.mur) { C.items.forEach(([id], i) => { const fx = (3 + i * 1.6) * t, ok = given.includes(id); R(fx, t + 1, 10, 12, '#6a4426'); R(fx + 2, t + 3, 6, 8, ok ? '#f0e4c0' : 'rgba(60,50,40,.35)'); }); return; }   // 22/12 : lettres encadrées au mur
    if (!CASE_X[k]) return;
    const x = CASE_X[k][0] * t, y = 2 * t, w = 2 * t;
    R(x + 1, y + 10, w - 2, 6, '#6a4a32'); R(x + 1, y + 10, w - 2, 2, '#8a6a4a'); R(x + 2, y - 4, w - 4, 15, 'rgba(190,225,240,.45)'); R(x + 2, y - 4, w - 4, 1, '#ffffff');
    C.items.forEach(([id], i) => { const ok = given.includes(id), cx = x + 4 + (i % 5) * 6, cy = y + (i < 5 ? 1 : 7);   // 03/12 : jusqu'à 10 pièces par vitrine
      R(cx - 2, cy, 5, 4, ok ? ['#f4efe4', '#e8c26a', '#c9c0b0', '#6bb33f', '#e0b040', '#9ab0c8'][k] : 'rgba(60,50,40,.35)'); });
  });
  R(9 * t, 5 * t + 3, 4 * t, 11, '#6b4226'); R(9 * t, 5 * t + 3, 4 * t, 3, '#c9b28a');   // comptoir
  R(1 * t + 4, 1 * t + 1, 10, 9, '#8a6a2a'); R(1 * t + 5, 1 * t + 2, 8, 7, '#7aa6c8');   // petit tableau
}

// 17/12 (demande de l'utilisateur) : le grand saloon, à la taille des personnages. Bar avec miroir et bouteilles, scène à rideaux rouges,
// piano, tables de poker, table de black jack, bornes d'arcade, toilettes, lustres.
function drawSaloon(R, g) {
  const t = T, E = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); }, ombre = (x, y, w, h) => R(x, y, w, h, 'rgba(20,8,2,.35)');
  const cadre = (x, y, w, h, c, hi, lo) => { R(x - 1, y - 1, w + 2, h + 2, '#1c0f08'); R(x, y, w, h, c); R(x, y, w, 2, hi); R(x, y + h - 2, w, 2, lo); };
  // grand tapis de la porte à la salle
  R(19 * t, 9 * t, 6 * t, 16 * t, '#5a1a20'); R(19 * t + 3, 9 * t + 3, 6 * t - 6, 16 * t - 3, '#8a2a2e'); R(19 * t + 6, 9 * t + 6, 6 * t - 12, 1, '#e0b050'); for (const x of [19 * t + 6, 25 * t - 7]) R(x, 9 * t + 6, 1, 16 * t - 6, '#e0b050');
  for (let k = 0; k < 10; k++) { const y = 10 * t + k * 24; R(22 * t - 2, y, 4, 8, '#c8943a'); R(22 * t - 4, y + 2, 8, 4, '#c8943a'); R(22 * t - 1, y + 3, 2, 2, '#8a2a2e'); }
  // mur du bar : boiserie, grand miroir doré, étagères à bouteilles
  cadre(2 * t, 4, 17 * t, 3 * t - 8, '#4e2a16', '#7a4a28', '#341a0c');
  cadre(7 * t, 7, 7 * t, 30, '#c8943a', '#f0cc70', '#8a5f1e'); R(7 * t + 3, 10, 7 * t - 6, 24, '#8fb0ba'); R(7 * t + 3, 10, 7 * t - 6, 8, '#b4d0d4'); R(7 * t + 3, 28, 7 * t - 6, 6, '#6f8f9c');
  for (let k = 0; k < 24; k++) { R(8 * t + 10 + k, 33 - k, 5, 1, '#d8ecec'); R(8 * t + 20 + k, 33 - k, 2, 1, '#d8ecec'); R(11 * t + 18 + k, 33 - k, 4, 1, '#cfe4e6'); }
  R(10 * t + 3, 2, 10, 6, '#f0cc70'); R(10 * t + 5, 0, 6, 3, '#c8943a'); R(10 * t + 6, 3, 4, 3, '#b03030');   // fronton
  const BT = ['#3f7a44', '#9a4a24', '#c9a04a', '#5a5a96', '#dcd4b8', '#7a2a3a'];
  for (const [x0, n] of [[2 * t + 5, 8], [14 * t + 6, 8]]) for (const y of [19, 34]) { R(x0 - 3, y, 72, 3, '#8a5a30'); R(x0 - 3, y + 3, 72, 1, '#24120a');
    for (let k = 0; k < n; k++) { const c = BT[(k * 5 + y) % 6], x = x0 + k * 9, h = 8 + (k * 7 + y) % 3; R(x - 1, y - h - 1, 6, h + 1, '#1c0f08'); R(x, y - h, 4, h, c); R(x + 1, y - h - 3, 2, 4, '#1c0f08'); R(x + 1, y - h - 2, 2, 2, c); R(x, y - h + 1, 1, h - 2, '#f4ead2'); R(x, y - 4, 4, 2, '#f0e2b8'); } }
  // comptoir
  { const x = 2 * t, y = 5 * t - 4, w = 17 * t; ombre(x + 2, y + 36, w, 5); cadre(x, y, w, 35, '#6b3c1e', '#e0a868', '#3a1e0e'); R(x, y + 2, w, 8, '#b87a44'); R(x, y + 4, w, 1, '#d49a5c'); R(x, y + 10, w, 2, '#3a1e0e');
    for (let k = 0; k < 8; k++) { const a = x + 5 + k * 34; R(a, y + 14, 27, 14, '#4a2612'); R(a + 1, y + 15, 25, 12, '#7c4824'); R(a + 1, y + 15, 25, 1, '#a0683a'); R(a + 11, y + 19, 5, 4, '#a0683a'); }
    R(x, y + 31, w, 2, '#e8c05a'); R(x, y + 32, w, 1, '#9a6a20');
    for (const [a, c] of [[40, '#e8b040'], [52, '#e8b040'], [150, '#c84a4a'], [214, '#f0dca0']]) { R(x + a - 1, y - 3, 8, 10, '#1c0f08'); R(x + a, y - 2, 6, 8, c); R(x + a, y - 3, 6, 2, '#fff6e0'); R(x + a + 7, y, 2, 4, '#e8e0d0'); }
    R(x + 98, y - 8, 12, 15, '#1c0f08'); R(x + 99, y - 7, 10, 13, '#c8943a'); R(x + 100, y - 5, 8, 4, '#f4ead2'); R(x + 100, y + 1, 8, 3, '#7a4a1a');   // caisse
    for (let k = 0; k < 8; k++) { const a = x + 18 + k * 33, b = y + 45; ombre(a - 6, b + 8, 13, 3); R(a - 1, b, 3, 10, '#24120a'); R(a - 5, b + 8, 11, 2, '#24120a'); E(a + .5, b, 8, 5, '#1c0f08'); E(a + .5, b - 1, 7, 4, '#a82e2e'); E(a - 1, b - 2, 4, 1.6, '#d85a4a'); } }
  // porte de la cuisine
  { const x = 20 * t + 2; cadre(x, -2, 28, 33, '#7a4a28', '#b07a48', '#4a2612'); R(x + 13, 0, 2, 30, '#341a0c'); for (const a of [4, 18]) { R(x + a, 4, 7, 8, '#341a0c'); R(x + a + 1, 5, 5, 6, '#e8c878'); R(x + a, 17, 7, 9, '#5f3619'); } }
  // scène
  { const x = 25 * t, y = 2 * t, w = 18 * t, h = 6 * t; ombre(x - 2, y + h, w + 2, 6);
    R(x, 2, w, 62, '#4a1218'); for (let k = 0; k < w; k += 12) { R(x + k, 2, 5, 62, '#7a1e24'); R(x + k + 1, 2, 2, 62, '#9a2c30'); R(x + k + 9, 2, 2, 62, '#340c10'); }   // rideau du fond
    R(x, y + 32, w, h - 32, '#9a6234'); for (let k = 32; k < h - 14; k += 7) { R(x, y + k, w, 1, '#6a3c1c'); for (let a = (k * 5) % 40; a < w; a += 48) R(x + a, y + k, 1, 7, '#6a3c1c'); } R(x, y + 32, w, 4, '#5f3619');
    cadre(x, y + h - 15, w, 14, '#5f3619', '#e0a868', '#341a0c'); for (let k = 0; k < 18; k++) { R(x + k * 16 + 3, y + h - 11, 10, 7, '#7c4824'); }
    for (let k = 0; k < 9; k++) { const a = x + 10 + k * 33; E(a + 4, y + h - 16, 9, 5, 'rgba(255,220,120,.35)'); R(a - 1, y + h - 20, 10, 6, '#1c0f08'); R(a, y + h - 19, 8, 4, '#ffe08a'); R(a + 2, y + h - 19, 4, 2, '#fffbe8'); }   // rampe
    for (const a of [x, x + w - 26]) { R(a, 2, 26, h + 14, '#1c0f08'); for (let k = 0; k < 24; k += 6) { R(a + 1 + k, 2, 6, h + 13, '#b02a2a'); R(a + 2 + k, 2, 2, h + 13, '#d84a3e'); R(a + 6 + k, 2, 1, h + 13, '#7a1a1e'); } R(a, 60, 26, 5, '#e8c05a'); R(a, 64, 26, 1, '#8a5f1e'); }   // rideaux
    R(x, -2, w, 17, '#1c0f08'); for (let k = 0; k < 18; k++) { const a = x + k * 16; R(a, 0, 15, 11, '#b02a2a'); R(a + 2, 0, 3, 11, '#d84a3e'); E(a + 7.5, 11, 7, 5, '#b02a2a'); R(a + 2, 14, 11, 2, '#e8c05a'); } }
  // piano droit et tabouret
  { const x = 21 * t, y = 5 * t - 2; ombre(x + 2, y + 50, 46, 4); cadre(x, y, 48, 49, '#4a2616', '#8a5630', '#241008'); R(x + 5, y + 6, 38, 13, '#341a0c'); R(x + 6, y + 7, 36, 11, '#6a3c20'); R(x + 18, y + 5, 13, 12, '#f4ead2'); for (let k = 0; k < 4; k++) R(x + 20, y + 7 + k * 2, 9, 1, '#6a5a4a');
    R(x + 2, y + 22, 44, 11, '#1c0f08'); R(x + 3, y + 23, 42, 8, '#f8f0dc'); for (let k = 0; k < 14; k++) { R(x + 3 + k * 3, y + 23, 1, 8, '#b8ac98'); if (k % 7 !== 2 && k % 7 !== 6) R(x + 5 + k * 3, y + 23, 2, 5, '#1c0f08'); }
    R(x + 5, y + 37, 38, 9, '#5f3619'); for (const a of [4, 40]) { R(x + a, y + 4, 5, 2, '#e8c05a'); R(x + a + 1, y - 2, 3, 6, '#fff2c0'); R(x + a + 2, y - 5, 1, 3, '#ffb040'); } E(x + 24, y + 59, 9, 5, '#1c0f08'); E(x + 24, y + 58, 8, 4, '#a82e2e'); }
  // tables rondes : poker, verres
  const chaise = (x, y) => { ombre(x - 7, y + 9, 15, 3); R(x - 7, y - 10, 14, 20, '#1c0f08'); R(x - 6, y - 9, 12, 8, '#8a5430'); R(x - 4, y - 7, 2, 5, '#4a2612'); R(x + 2, y - 7, 2, 5, '#4a2612'); R(x - 6, y - 1, 12, 7, '#b07644'); R(x - 6, y - 1, 12, 1, '#d49a5c'); R(x - 6, y + 6, 3, 3, '#6b3c1e'); R(x + 3, y + 6, 3, 3, '#6b3c1e'); };
  const carte = (x, y, c) => { R(x - 1, y - 1, 7, 9, '#1c3020'); R(x, y, 5, 7, '#fbf5e4'); R(x + 1, y + 1, 2, 2, c); R(x + 2, y + 4, 2, 2, c); }, jetons = (x, y, c, n) => { for (let k = 0; k < n; k++) { R(x, y - k * 2, 5, 2, c); R(x + 1, y - k * 2, 1, 1, '#fff6e0'); } };
  [[5, 11], [13, 11], [29, 11], [37, 11], [9, 16], [33, 16], [6, 21], [14, 21]].forEach(([a, b], i) => { const x = a * t + 24, y = b * t + 14, poker = i % 2 === 0;
    chaise(x - 33, y + 1); chaise(x + 33, y + 1); ombre(x - 18, y + 18, 37, 4); R(x - 4, y + 8, 8, 12, '#341a0c'); E(x, y + 3, 25, 15, '#1c0f08'); E(x, y + 2, 24, 14, '#6b3c1e'); E(x, y, 24, 13, '#a86c3a');
    E(x, y, 20, 10, poker ? '#235a34' : '#bd8048'); if (poker) { E(x, y - 1, 18, 8, '#2f7444'); carte(x - 13, y - 4, '#c03030'); carte(x - 6, y - 6, '#202028'); carte(x + 7, y - 2, '#c03030'); jetons(x + 1, y + 2, '#c84040', 3); jetons(x - 5, y + 5, '#3a6ab0', 2); jetons(x + 8, y - 5, '#e8c05a', 2); }
    else { for (const [p, q, c] of [[-10, -2, '#e8b040'], [7, 2, '#e8b040']]) { R(x + p - 1, y + q - 7, 9, 10, '#1c0f08'); R(x + p, y + q - 6, 6, 8, c); R(x + p, y + q - 7, 6, 2, '#fff6e0'); } R(x - 1, y - 8, 4, 9, '#f4ead2'); R(x, y - 11, 2, 3, '#ffb040'); } });
  // table de black jack
  { const x = 24 * t, y = 16 * t - 2; ombre(x + 2, y + 34, 62, 5); cadre(x, y, 64, 34, '#6b3c1e', '#c98c50', '#341a0c'); R(x + 4, y + 4, 56, 24, '#1d4c2c'); R(x + 5, y + 5, 54, 22, '#2f7444'); for (let k = 0; k < 30; k++) R(x + 17 + k, y + 17 + Math.round(Math.sin(k / 29 * Math.PI) * 3), 1, 1, '#e8c05a');
    carte(x + 10, y + 8, '#c03030'); carte(x + 17, y + 8, '#202028'); carte(x + 40, y + 8, '#c03030'); carte(x + 47, y + 8, '#202028'); jetons(x + 28, y + 13, '#c84040', 3); jetons(x + 34, y + 13, '#e8c05a', 2); chaise(x - 10, y + 16); chaise(x + 74, y + 16); }
  // bornes d'arcade
  for (const [b, col] of [[14, '#d03a56'], [17, '#3a7ad0'], [20, '#4aa050']]) { const x = t + 1, y = b * t - 16; ombre(x + 2, y + 46, 26, 4); cadre(x, y, 24, 46, '#2c2444', '#5a4c84', '#16102a'); R(x + 2, y + 2, 20, 8, col); R(x + 5, y + 4, 14, 3, '#ffe89a'); R(x + 3, y + 12, 18, 15, '#0e0c18'); R(x + 4, y + 13, 16, 13, '#4cb04c'); R(x + 4, y + 19, 16, 1, '#c8f0c0'); R(x + 11, y + 17, 3, 3, '#fff'); R(x + 6, y + 15, 3, 3, '#3a6ad0'); R(x + 15, y + 22, 3, 3, '#e04040'); R(x + 1, y + 29, 22, 6, '#4a3e70'); R(x + 5, y + 28, 2, 5, '#ddd'); R(x + 4, y + 26, 4, 3, '#e04040'); R(x + 13, y + 31, 3, 2, '#ffd24a'); R(x + 18, y + 31, 3, 2, '#4ac0e0'); R(x + 8, y + 38, 8, 5, '#16102a'); }
  // toilettes : deux cabines en planches, portes à lune et à étoile
  { const x = 36 * t, y = 20 * t - 20, w = 7 * t, h = 4 * t + 20; ombre(x + 2, y + h, w, 5); cadre(x, y, w, h, '#7a5030', '#b07a48', '#4a2612'); for (let k = 8; k < w; k += 8) R(x + k, y + 2, 1, h - 4, '#54331a'); R(x - 3, y - 4, w + 3, 8, '#341a0c'); R(x - 2, y - 3, w + 1, 5, '#8a5a34');
    R(x + 38, y + 7, 36, 13, '#1c0f08'); R(x + 39, y + 8, 34, 11, '#f0e2b8'); const p = (a, b, w2, h2) => R(x + 48 + a, y + 10 + b, w2, h2, '#3a2010'); p(0, 0, 1, 7); p(3, 2, 1, 4); p(6, 0, 1, 7); p(1, 6, 2, 1); p(4, 6, 2, 1); p(10, 0, 1, 7); p(11, 0, 4, 1); p(11, 6, 4, 1);
    [[10, 0], [64, 1]].forEach(([a, k]) => { const X = x + a, Y = y + 24; cadre(X, Y, 36, h - 26, '#a8743e', '#d49a5c', '#5f3619'); for (let q = 7; q < 36; q += 7) R(X + q, Y + 2, 1, h - 30, '#7a5030'); if (k) { R(X + 14, Y + 12, 9, 3, '#24120a'); R(X + 17, Y + 8, 3, 10, '#24120a'); R(X + 15, Y + 15, 2, 4, '#24120a'); R(X + 20, Y + 15, 2, 4, '#24120a'); } else { E(X + 18, Y + 13, 6, 6, '#24120a'); E(X + 21, Y + 11, 5, 5, '#a8743e'); } R(X + 29, Y + 30, 3, 4, '#e8c05a'); }); }
  // crachoirs, tonneaux, plantes
  for (const [x, y] of [[20 * t - 6, 8 * t], [34 * t, 14 * t], [19 * t - 12, 19 * t]]) { E(x + 5, y + 8, 7, 3, 'rgba(20,8,2,.35)'); E(x + 5, y + 4, 6, 4, '#8a5f1e'); E(x + 5, y + 2, 6, 3, '#e8c05a'); E(x + 5, y + 2, 4, 1.6, '#4a2c10'); }
}
