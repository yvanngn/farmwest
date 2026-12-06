// 06/12 (chantier atelier, décision de l'utilisateur) : personnalisation totale du héros À PARTIR DES PLANCHES QUI ONT LE BON
// RENDU (hero_h / hero_f : marche, hache, pioche, dessinées par Gemini). Chaque planche a sa carte des parties
// (tools/persos/zones-heros.py → <planche>.zones.webp). Le moteur :
//   1. recolore chaque partie en gardant les ombres du dessin (peau, cheveux, haut, bas, bottes, yeux, fer et bois de l'outil) ;
//   2. trouve, image par image, les repères du corps dans la carte (haut de la tête, visage, cou, taille) ;
//   3. pose par-dessus les pièces dessinées par le code (chapeaux, barbe, moustache, taches de rousseur, foulard, ceinture,
//      salopette ou pantalon). Plus tard, Gemini redessinera ces pièces : seul leur dessin changera, pas les repères.
// Résultat : une planche ordinaire (même grille que l'originale, avec une marge en haut pour les chapeaux), composée UNE fois par
// réglage (cache) : aucun coût à l'affichage. Les fonctions sans canvas (recolorPerso, reperes) sont testées dans tests/atelier-perso.test.js.

export const PERSO_ZONES = { peau: 1, cheveux: 2, haut: 3, manches: 4, bas: 5, bottes: 6, ceinture: 7, yeux: 8, fer: 9, bois: 10, dessus: 11, chapeau: 12 };
// Personnages tout prêts = les planches dessinées (héros, héroïne et leurs modèles 2), chacune avec sa carte des parties
// (classiques : tools/persos/zones-heros.py ; autres : tools/persos/zones-modeles.py d'après tools/persos/modeles.json).
// parties : ce que l'écran propose de recolorer ; chapeau : le modèle en porte un (pas de chapeau du code par-dessus) ;
// salopette : la salopette peut devenir un pantalon.
export const PERSO_MODELES = {
  h: { sexe: 'h', parties: ['peau', 'cheveux', 'yeux', 'haut', 'bas', 'bottes'], salopette: true },
  hv: { sexe: 'h', parties: ['peau', 'cheveux', 'yeux', 'dessus', 'manches', 'bas', 'bottes'] },
  hr: { sexe: 'h', parties: ['peau', 'yeux', 'chapeau', 'dessus', 'haut', 'bas', 'bottes'], chapeau: true },
  f: { sexe: 'f', parties: ['peau', 'cheveux', 'yeux', 'haut', 'bas', 'bottes'], salopette: true },
  fm: { sexe: 'f', parties: ['peau', 'cheveux', 'yeux', 'dessus', 'bas', 'bottes'] },
  fa: { sexe: 'f', parties: ['peau', 'cheveux', 'yeux', 'chapeau', 'dessus', 'haut', 'bas', 'bottes'], chapeau: true } };
export const PERSO_BASES = Object.fromEntries(Object.keys(PERSO_MODELES).map(k => { const s = 'hero_' + k; return [k, { marche: s + '_n', hache: s + '_axe', pioche: s + '_pick' }]; }));
export const PERSO_NUANCIER = {
  peau: ['#f4c8a0', '#e8b08a', '#c98a62', '#9a6442', '#6a4430'], cheveux: ['#7a4a26', '#2a2026', '#d8a850', '#b8482a', '#e8e0d0', '#6a6a72', '#3a5a9a'],
  haut: ['#c0342e', '#3d6fb5', '#4f7a3a', '#e6dcc5', '#3a3330', '#8a5aa8', '#d89a30'], bas: ['#3f62a8', '#5c4030', '#4a4a40', '#7a6a50', '#2c2c32', '#6a2a2a'],
  manches: ['#c9ad8c', '#e6dcc5', '#7a8a96', '#5c4030', '#a8343c'], dessus: ['#666f6f', '#603923', '#cc9230', '#577b42', '#3a5a9a', '#8a2a2a', '#d8c8a0'],
  bottes: ['#5a3a24', '#2e2a26', '#7a5a3a', '#4a4a52'], yeux: ['#5a3a22', '#3a6ab0', '#3a8a4a', '#6a6a72', '#a0522d'],
  fer: ['#9aa0aa', '#c9a040', '#6a6e78'], bois: ['#8a5a32', '#5a3a22', '#b08050'],
  chapeau: ['#6a4426', '#d9b860', '#2e2a26', '#a8343c', '#e6dcc5'], barbe: ['#5a3a22', '#2a2026', '#b8482a', '#d8a850', '#a0a0a0'],
  foulard: ['#c0392b', '#3a5a9a', '#f4f1de', '#4a8a3a', '#2e2a26'], ceinture: ['#6a4a2a', '#2e2a26', '#8a2a2a'] };
export const PERSO_CHAPEAUX = ['', 'cowboy', 'paille', 'bonnet', 'bandana'];
export const PERSO_BARBES = ['', 'courte', 'longue'];
export const PERSO_COIFFURES = ['', 'longue', 'queue', 'chignon', 'rase'];
export const PERSO_DEFAUT = { base: 'h', c: {}, bas: 'salopette', coiffure: '', chapeau: '', chapeauC: '#6a4426', barbe: '', moustache: false, barbeC: '#5a3a22', rousseur: false, foulard: false, foulardC: '#c0392b', ceinture: false, ceintureC: '#6a4a2a' };
export const MARGE = 8;   // lignes ajoutées en haut de chaque case (chapeaux)

export const normPerso = P => ({ ...PERSO_DEFAUT, ...(P || {}), c: { ...((P && P.c) || {}) }, base: P && PERSO_MODELES[P.base] ? P.base : 'h' });
export const persoModele = P => PERSO_MODELES[normPerso(P).base];
export const persoKey = P => JSON.stringify(normPerso(P));

const hex = h => [1, 3, 5].map(i => parseInt(String(h).slice(i, i + 2), 16) || 0);
const lum = (r, g, b) => .299 * r + .587 * g + .114 * b;
const mix = (h, f) => hex(h).map(v => Math.max(0, Math.min(255, Math.round(v * f))));

// Recoloration pure : d = pixels RGBA de la planche, z = carte des parties (RGBA, identifiant dans le rouge), c = { partie: '#rrggbb' }.
// Chaque pixel prend la couleur choisie modulée par sa clarté rapportée à la clarté moyenne de sa partie (ombres et reflets gardés).
export function recolorPerso(d, z, c) {
  const out = new Uint8ClampedArray(d), tgt = new Array(16).fill(null), sum = new Float64Array(16), n = new Float64Array(16);
  for (const k in PERSO_ZONES) if (c && c[k]) tgt[PERSO_ZONES[k]] = hex(c[k]);
  for (let i = 0; i < d.length; i += 4) { const k = z[i]; if (d[i + 3] && z[i + 3] && tgt[k]) { sum[k] += lum(d[i], d[i + 1], d[i + 2]); n[k]++; } }
  for (let i = 0; i < d.length; i += 4) {
    const k = z[i]; if (!d[i + 3] || !z[i + 3] || !tgt[k] || !n[k]) continue;
    const L = Math.pow(lum(d[i], d[i + 1], d[i + 2]) / (sum[k] / n[k]), .85);
    for (let j = 0; j < 3; j++) out[i + j] = Math.min(255, tgt[k][j] * L);
  }
  return out;
}

// Repères d'une case, purs : z = carte (RGBA), W = largeur de la planche, case (x0, y0, sw, sh). d = 0 face, 1 dos, 2 profil gauche.
export function reperes(z, W, x0, y0, sw, sh, d = 0) {
  const at = (x, y) => { const i = ((y0 + y) * W + x0 + x) * 4; return z[i + 3] ? z[i] : -1; };
  let top = sh, bot = -1, hairTop = sh;   // haut des cheveux : première ligne d'au moins 3 pixels de cheveux (un pixel isolé n'est pas la tête)
  for (let y = 0; y < sh; y++) { let nh = 0; for (let x = 0; x < sw; x++) { const v = at(x, y); if (v < 0) continue; if (y < top) top = y; if (y > bot) bot = y; if (v === 2) nh++; } if (nh >= 3 && y < hairTop) hairTop = y; }
  if (bot < 0 || hairTop >= sh) return null;   // pas de cheveux : pas de tête repérée, aucune pièce posée
  const rowW = (y, k) => { let a = sw, b = -1; for (let x = 0; x < sw; x++) if (at(x, y) === k) { if (x < a) a = x; if (x > b) b = x; } return b < 0 ? null : [a, b]; };
  // tête : largeur des cheveux 5 lignes sous le haut, centre de cette largeur
  const hr = rowW(Math.min(sh - 1, hairTop + 5), 2) || rowW(hairTop, 2) || [0, sw - 1];
  // visage : peau sous le haut des cheveux, dans la moitié haute de la silhouette (la plus grande tache de peau près de la tête)
  // plus grande tache de peau (avec les yeux) entre le haut des cheveux et le milieu du corps ; jamais de dos (d = 1)
  // yeux (partie 8) dans la moitié haute : quand on les voit, le visage est cherché autour d'eux (les mains levées devant la tête
  // sont aussi de la peau : sans cette borne, elles passent pour le visage)
  let mid = hairTop + (bot - hairTop) * .6, ex0 = sw, ex1 = -1, ey0 = sh, ey1 = -1;
  for (let y = hairTop; y < mid; y++) for (let x = 0; x < sw; x++) if (at(x, y) === 8) { if (x < ex0) ex0 = x; if (x > ex1) ex1 = x; if (y < ey0) ey0 = y; if (y > ey1) ey1 = y; }
  const yeux = ex1 < 0 ? null : { x0: ex0, x1: ex1, y0: ey0, y1: ey1 };
  let xa = 0, xb = sw - 1;
  if (yeux) { mid = Math.min(mid, yeux.y1 + 9); xa = yeux.x0 - (d === 2 ? 4 : 5); xb = yeux.x1 + (d === 2 ? 6 : 5); }
  const seen = new Set(); let best = null;
  if (d !== 1) for (let y = hairTop; y < mid; y++) for (let x = xa; x <= xb; x++) {
    const k = y * sw + x, v = at(x, y); if (seen.has(k) || (v !== 1 && v !== 8)) continue;
    const comp = [], st = [[x, y]]; seen.add(k);
    while (st.length) { const [a, b] = st.pop(); comp.push([a, b]);
      for (const [p, q] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) { if (p < xa || q < hairTop || p > xb || q >= mid) continue; const kk = q * sw + p, vv = at(p, q); if (!seen.has(kk) && (vv === 1 || vv === 8)) { seen.add(kk); st.push([p, q]); } } }
    if (comp.some(([a, b]) => [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([p, q]) => { const t = at(a + p, b + q); return t === 9 || t === 10; }))) continue;   // collée au manche : une main
    if (Math.min(...comp.map(p => p[1])) < hairTop + 8) continue;   // collée au haut des cheveux : une main levée, pas le visage
    const score = comp.length + (yeux && comp.some(([a, b]) => at(a, b) === 8) ? 1000 : 0);
    if (!best || score > best.score) { best = comp; best.score = score; }
  }
  let visage = !best || best.length < 12 ? null : { x0: Math.min(...best.map(p => p[0])), x1: Math.max(...best.map(p => p[0])), y0: Math.min(...best.map(p => p[1])), y1: Math.max(...best.map(p => p[1])) };
  if (visage) {   // menton : sous la ligne la plus large, la première ligne bien plus étroite est le cou (ou une main collée) : coupée
    const rw = {}; for (const [, b] of best) rw[b] = (rw[b] || 0) + 1;
    let wy = visage.y0; for (let y = visage.y0; y <= visage.y1; y++) if ((rw[y] || 0) > (rw[wy] || 0)) wy = y;
    for (let y = wy + 1; y <= visage.y1; y++) if ((rw[y] || 0) < rw[wy] * .6) { visage.y1 = y - 1; break; }
    const xs = best.filter(([, b]) => b <= visage.y1).map(p => p[0]); visage.x0 = Math.min(...xs); visage.x1 = Math.max(...xs);  }
  // taille : 30 % de la hauteur du bas (salopette) sous son haut
  let b0 = sh, b1 = -1; for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (at(x, y) === 5) { if (y < b0) b0 = y; if (y > b1) b1 = y; }
  const taille = b1 < 0 ? null : Math.round(b0 + (b1 - b0) * .32);
  // largeur de la tête bornée (queue de cheval, mèches) ; centrée sur le visage quand on le voit
  const tw = Math.min(hr[1] - hr[0] + 1, 18), tcx = d === 2 ? hr[0] + tw / 2 : d === 0 && visage ? (visage.x0 + visage.x1) / 2 : (hr[0] + hr[1]) / 2;   // de profil : la tête part du front (à gauche)
  return { top, bot, tete: { y: hairTop, x0: Math.round(tcx - tw / 2), x1: Math.round(tcx + tw / 2), cx: tcx, w: tw }, visage, yeux, cou: visage ? visage.y1 + 1 : null, taille, bas0: b1 < 0 ? null : b0 };
}

// ---- pièces dessinées par le code (en attendant Gemini) ----------------------------------------------------------------------
const OUT = [43, 26, 22];
function put(D, W, H, x, y, rgb, a = 255) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; D[i] = rgb[0]; D[i + 1] = rgb[1]; D[i + 2] = rgb[2]; D[i + 3] = a; }
function getZ(Z, W, x, y) { const i = (y * W + x) * 4; return Z[i + 3] ? Z[i] : -1; }
// Remplit une forme (fonction (x, y) → 0 vide, 1 corps, sans contour) avec ombrage haut/bas et contour sombre autour.
function shape(D, W, H, ox, oy, w, h, inside, col, light = 1.25, dark = .72) {
  const base = hex(col), L = mix(col, light), Dk = mix(col, dark);
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    const v = x >= 0 && y >= 0 && x < w && y < h && inside(x, y);
    if (v) put(D, W, H, ox + x, oy + y, y === 0 || !inside(x, y - 1) ? L : (y === h - 1 || !inside(x, y + 1) ? Dk : base));
    else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const X = x + a, Y = y + b; return X >= 0 && Y >= 0 && X < w && Y < h && inside(X, Y); })) put(D, W, H, ox + x, oy + y, OUT);
  }
}
function chapeau(D, Z, W, H, R, d, ox, oy, P) {
  const t = R.tete, col = P.chapeau === 'paille' ? '#d9b860' : P.chapeauC, w = t.w, cx = ox + Math.round(t.cx), y0 = oy + t.y;
  const brimY = y0 + (P.chapeau === 'bandana' ? 3 : 5), clearAbove = P.chapeau === 'bandana' ? -1 : brimY;
  // cheveux au-dessus du bord du chapeau effacés (le chapeau les couvre)
  for (let y = oy; y < clearAbove; y++) for (let x = ox; x < ox + R.sw; x++) if (getZ(Z, W, x, y) === 2) put(D, W, H, x, y, [0, 0, 0], 0);
  const fwd = d === 2 ? -1 : 0;
  if (P.chapeau === 'cowboy' || P.chapeau === 'paille') {
    const cw = Math.max(6, Math.round(w * .62)), ch = 6, bw = w + (d === 2 ? 4 : 6);
    shape(D, W, H, cx - (cw >> 1) + fwd, brimY - ch, cw, ch + 1, (x, y) => !(y === 0 && (x === 0 || x === cw - 1)) && !(y < 2 && x === (cw >> 1)), col);
    shape(D, W, H, cx - (bw >> 1) + fwd * 2, brimY, bw, 2, (x, y) => !(y === 1 && (x < 2 || x > bw - 3)), col, 1.1, .7);
    const band = P.chapeau === 'paille' ? hex('#a8343c') : mix(col, .55);
    for (let x = 1; x < cw - 1; x++) put(D, W, H, cx - (cw >> 1) + fwd + x, brimY - 1, band);
  } else if (P.chapeau === 'bonnet') {
    const bw = w + 2, bh = 9;   // dôme qui couvre le haut de la tête (large en bas, rond en haut) puis revers
    shape(D, W, H, cx - (bw >> 1), y0 - 2, bw, bh, (x, y) => { const dx = (x - (bw - 1) / 2) / (bw / 2), dy = (bh - 1 - y) / bh; return dx * dx + dy * dy <= 1.02; }, col);
    shape(D, W, H, cx - (bw >> 1), y0 + bh - 3, bw, 3, () => true, col, 1.05, .6);
    put(D, W, H, cx, y0 - 3, mix(col, 1.3)); put(D, W, H, cx - 1, y0 - 3, mix(col, 1.1));
  } else if (P.chapeau === 'bandana') {
    for (let y = brimY; y < brimY + 3; y++) for (let x = ox; x < ox + R.sw; x++) if (getZ(Z, W, x, y) === 2 || getZ(Z, W, x, y) === 1 && y < brimY + 2 && d === 1) put(D, W, H, x, y, y === brimY ? mix(col, 1.2) : (y === brimY + 2 ? mix(col, .7) : hex(col)));
    const kx = d === 2 ? ox + t.x1 + 1 : ox + t.x1;
    if (d !== 0) shape(D, W, H, kx, brimY + 2, 3, 3, (x, y) => x <= y, col);
  }
}
function visage(D, Z, W, H, R, d, ox, oy, P) {
  const v = R.visage; if (!v || d === 1) return;
  const fh = v.y1 - v.y0 + 1, isSkin = (x, y) => getZ(Z, W, x, y) === 1;
  if (P.barbe) {   // le long de la mâchoire (côtés du bas du visage) et sur les dernières lignes du menton ; bouche gardée.
    // courte : 1 pixel sur les côtés, 2 lignes de menton ; longue : 2 pixels, 3 lignes, et une pointe sous le menton
    const longue = P.barbe === 'longue', bc = hex(P.barbeC), Y1 = oy + v.y1, y0 = Y1 - Math.max(3, Math.round(fh * .45));
    const ep = longue ? 2 : 1, cb = longue ? 3 : 2, cx = ox + (v.x0 + v.x1) / 2;
    let sl = 0, sn = 0; for (let y = oy + v.y0; y <= Y1; y++) for (let x = ox + v.x0; x <= ox + v.x1; x++) if (isSkin(x, y)) { const i = (y * W + x) * 4; sl += lum(D[i], D[i + 1], D[i + 2]); sn++; }
    const moy = sl / Math.max(1, sn), col = (x, y, f) => put(D, W, H, x, y, bc.map(c => Math.min(255, c * f * ((x * 7 + y * 3) % 5 === 0 ? .8 : 1))));
    for (let y = y0; y <= Y1; y++) {
      let a = -1, b = -1; for (let x = ox + v.x0; x <= ox + v.x1; x++) if (isSkin(x, y)) { if (a < 0) a = x; b = x; }
      if (a < 0) continue;
      for (let x = a; x <= b; x++) {
        if (!isSkin(x, y)) continue;
        const i = (y * W + x) * 4, cote = x - a < ep || b - x < ep, menton = y > Y1 - cb;
        if (!cote && !menton) continue;
        if (d === 2 && x > ox + v.x0 + (v.x1 - v.x0) * .75) continue;   // de profil : pas sur l'oreille
        if (menton && !cote && lum(D[i], D[i + 1], D[i + 2]) < moy * .78) continue;   // bouche : gardée
        col(x, y, y === y0 ? .9 : 1);
      }
    }
    if (longue) for (let k = 1; k <= 3; k++) { const hw = Math.max(0, Math.round((v.x1 - v.x0) / 2) - 1 - k * 2), c0 = d === 2 ? ox + v.x0 + 2 : cx;
      for (let x = Math.round(c0 - hw); x <= Math.round(c0 + hw); x++) col(x, Y1 + k, k === 3 ? .7 : .85);
      put(D, W, H, Math.round(c0 - hw) - 1, Y1 + k, OUT); put(D, W, H, Math.round(c0 + hw) + 1, Y1 + k, OUT); }
  }
  const my = oy + v.y1 - Math.round(fh * .32), mx = ox + Math.round((v.x0 + v.x1) / 2) + (d === 2 ? -2 : 0);
  if (P.moustache) for (let x = -3; x <= 3; x++) { if (d === 2 && x > 1) continue; put(D, W, H, mx + x, my, mix(P.barbeC, Math.abs(x) === 3 ? .75 : 1)); if (Math.abs(x) >= 2) put(D, W, H, mx + x, my + 1, mix(P.barbeC, .7)); }
  if (P.rousseur) { const ry = oy + v.y0 + Math.round(fh * .55), c = [200, 120, 80];
    for (const [a, b] of [[-5, 0], [-4, 1], [-6, 1], [4, 0], [5, 1], [3, 1]]) { if (d === 2 && a > 0) continue; const X = mx + a, Y = ry + b; if (isSkin(X, Y)) put(D, W, H, X, Y, c); } }
}
// Coiffures ajoutées par-dessus les cheveux d'origine (longue, queue, chignon) ou à leur place (rasée). Les mèches gardent un
// contour sombre, sauf contre le visage et les cheveux ; elles passent devant la chemise (dos, épaules).
function meches(D, Z, W, H, ox, oy, sw, set, col) {
  const has = (x, y) => set.has(x + ',' + y), base = hex(col), L = mix(col, 1.22), Dk = mix(col, .7);
  for (const k of set) { const [x, y] = k.split(',').map(Number), z = getZ(Z, W, x, y);
    if (x < ox || x >= ox + sw || y < oy || z === 1 || z === 8) continue;
    put(D, W, H, x, y, !has(x, y - 1) ? L : !has(x, y + 1) || !has(x - 1, y) || !has(x + 1, y) ? Dk : (x + y) % 4 === 0 ? mix(col, .88) : base); }
  for (const k of set) { const [x, y] = k.split(',').map(Number);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (has(X, Y) || X < ox || X >= ox + sw || Y < oy) continue; const z = getZ(Z, W, X, Y); if (z !== 1 && z !== 2 && z !== 8) put(D, W, H, X, Y, OUT); } }
}
function coiffure(D, Z, W, H, R, d, ox, oy, P, cheveux) {
  const t = R.tete, set = new Set(), add = (x, y) => set.add((ox + Math.round(x)) + ',' + (oy + Math.round(y)));
  const cou = R.cou != null ? R.cou : t.y + Math.round(t.w * 1.15);
  if (P.coiffure === 'rase') {   // crâne seul : le volume des cheveux hors du crâne disparaît, le reste prend la peau ombrée de cheveux
    const pc = hex(P.c.peau || '#e0a878'), hc = hex(cheveux), rx = Math.min(t.w, 16) / 2 - .5, cy = t.y + 3 + 7.5, lim = R.visage ? R.visage.y0 + 2 : t.y + 12;
    const crane = (x, y) => { const a = (x - ox - t.cx) / rx, b = (y - oy - cy) / 7.5; return a * a + b * b <= 1; };
    const vide = new Set();
    for (let y = oy; y < oy + lim; y++) for (let x = ox; x < ox + R.sw; x++) { const z = getZ(Z, W, x, y); if ((z === 2 || z === 0) && !crane(x, y)) { put(D, W, H, x, y, [0, 0, 0], 0); vide.add(x + ',' + y); } }
    for (let y = oy; y < oy + R.sh; y++) for (let x = ox; x < ox + R.sw; x++) if (getZ(Z, W, x, y) === 2 && !vide.has(x + ',' + y)) { const i = (y * W + x) * 4, f = Math.pow(lum(D[i], D[i + 1], D[i + 2]) / 110, .5);
      for (let j = 0; j < 3; j++) D[i + j] = Math.min(255, (pc[j] * .75 + hc[j] * .25) * f); }
    for (const k of vide) { const [x, y] = k.split(',').map(Number);   // contour du crâne
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const i = ((y + b) * W + x + a) * 4; return !vide.has((x + a) + ',' + (y + b)) && D[i + 3] && getZ(Z, W, x + a, y + b) !== 0; })) put(D, W, H, x, y, OUT); }
    return;
  }
  if (P.coiffure === 'longue') {   // les cheveux d'origine prolongés vers le bas, colonne par colonne, en recopiant leur texture
    const y1 = cou + 7, vx0 = R.visage ? R.visage.x0 : t.cx - 4, vx1 = R.visage ? R.visage.x1 : t.cx + 4;
    for (let x = ox + t.x0 - 1; x <= ox + t.x1 + 1; x++) {
      const rx = x - ox;
      if (d === 0 && rx > vx0 + 1 && rx < vx1 - 1) continue;   // de face : seulement de part et d'autre du visage
      if (d === 2 && rx < t.cx - 1) continue;   // de profil : derrière la tête
      let yb = -1; for (let y = oy + t.y; y < oy + cou; y++) if (getZ(Z, W, x, y) === 2) yb = y;
      if (yb < 0 || yb < oy + t.y + 4) continue;
      const fin = oy + y1 - ((x * 5) % 3) - (d === 1 ? Math.round(Math.abs(rx - t.cx) / 3) : 0);
      for (let y = yb + 1; y <= fin; y++) { const s = ((yb - 1 - ((y - yb - 1) % 4)) * W + x) * 4, zz = getZ(Z, W, x, y);
        if (zz === 1 && d === 0 && y < oy + cou) continue;
        put(D, W, H, x, y, y === fin ? mix(cheveux, .62) : D[s + 3] && getZ(Z, W, x, (s >> 2) / W | 0) === 2 ? [D[s], D[s + 1], D[s + 2]] : hex(cheveux)); set.add(x + ',' + y); }
    }
    for (const k of set) { const [x, y] = k.split(',').map(Number);   // contour des mèches ajoutées : sur le vide ou sur les habits seulement
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1]]) { const X = x + a, Y = y + b, i = (Y * W + X) * 4; if (set.has(X + ',' + Y) || X < ox || X >= ox + R.sw) continue;
        const z = getZ(Z, W, X, Y); if (!D[i + 3] || z === 3 || z === 5 || z === 6) put(D, W, H, X, Y, OUT); } }
    return;
  } else if (P.coiffure === 'queue') {   // queue de cheval : attache derrière la tête, pointe vers le bas
    const ax = d === 2 ? t.x1 : t.cx, ay = d === 1 ? t.y + 11 : t.y + 6, n = 11;
    if (d !== 0) for (let k = 0; k < n; k++) { const w = k < 2 ? 2 : k < n - 3 ? 3 : n - k, cx = ax + (d === 2 ? 1 + Math.min(2, k >> 2) : 0);
      for (let x = Math.round(cx - w / 2); x < Math.round(cx - w / 2) + w; x++) add(x, ay + k); }
    else for (const s of [t.x0 - 1, t.x1]) for (let k = 0; k < 5; k++) add(s + (s < t.cx ? 0 : 1) - (k > 2 ? (s < t.cx ? -1 : 1) : 0), t.y + 9 + k);
  } else if (P.coiffure === 'chignon') {
    const cx = d === 2 ? t.x1 - 3 : t.cx, cy = d === 2 ? t.y + 2 : t.y - 1, r = 3.2;
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y <= r * r) add(cx + x, cy + y);
  }
  if (set.size) meches(D, Z, W, H, ox, oy, R.sw, set, cheveux);
}
function habits(D, Z, W, H, R, d, ox, oy, P, haut) {
  if (P.bas === 'pantalon' && R.taille != null) {   // salopette → pantalon : la bavette et les bretelles prennent la couleur du haut
    for (let y = 0; y < oy + R.taille; y++) for (let x = ox; x < ox + R.sw; x++) if (getZ(Z, W, x, y) === 5) { const i = (y * W + x) * 4, L = lum(D[i], D[i + 1], D[i + 2]) / 120; const h = hex(haut); for (let j = 0; j < 3; j++) D[i + j] = Math.min(255, h[j] * Math.pow(L, .85)); }
  }
  if (P.ceinture && R.taille != null) {
    const y = oy + R.taille, c = P.ceintureC;
    for (let x = ox; x < ox + R.sw; x++) for (const [dy, f] of [[0, 1.15], [1, .8]]) if (getZ(Z, W, x, y + dy) === 5) put(D, W, H, x, y + dy, mix(c, f));
    if (d === 0) { const bx = ox + Math.round(R.tete.cx) - 1; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) put(D, W, H, bx + a, y + b, a + b ? [200, 160, 60] : [240, 210, 110]); }
  }
  if (P.foulard && R.cou != null) {
    const y0 = oy + R.cou - 1, c = P.foulardC, cx = ox + Math.round(R.visage ? (R.visage.x0 + R.visage.x1) / 2 : R.tete.cx);
    for (let y = y0; y < y0 + 3; y++) for (let x = cx - 5; x <= cx + 5; x++) { const k = getZ(Z, W, x, y); if (k === 1 || k === 3 || k === 0 && y > y0) put(D, W, H, x, y, mix(c, y === y0 ? 1.2 : y === y0 + 2 ? .75 : 1)); }
    if (d !== 1) shape(D, W, H, cx - 2 + (d === 2 ? -1 : 0), y0 + 3, 5, 3, (x, y) => Math.abs(x - 2) <= 2 - y, c);
  }
}

// Planche composée pour le jeu, calculée une fois par réglage et par geste (marche, hache, pioche), gardée en cache.
// null tant que la planche ou sa carte charge (le jeu dessine alors la planche habituelle).
const CACHE = new Map(), IMGS = {};
const loadIm = src => { if (!IMGS[src] && typeof Image !== 'undefined') IMGS[src] = Object.assign(new Image(), { src }); return IMGS[src]; };
const pret = i => i && i.complete && i.naturalWidth;
export const persoPlanche = (P, geste = 'marche') => PERSO_BASES[normPerso(P).base][geste] || null;
export function persoSheet(P, geste, SHEETS) {
  const name = persoPlanche(P, geste), S0 = name && SHEETS[name]; if (!S0) return null;
  const key = name + persoKey(P); if (CACHE.has(key)) return CACHE.get(key);
  const b = loadIm(S0.url), z = loadIm('assets/sheets/' + name + '.zones.webp'); if (!pret(b) || !pret(z)) return null;
  const r = composePerso(P, b, z, S0); if (!r) return null;
  r.key = 'perso' + key; if (CACHE.size > 24) CACHE.delete(CACHE.keys().next().value); CACHE.set(key, r); return r;
}
// couleur moyenne d'une partie dans une case (cheveux d'origine quand le joueur n'en a pas choisi)
function teinte(D, Z, W, ox, oy, sw, sh, k, def) {
  const s = [0, 0, 0]; let n = 0;
  for (let y = oy; y < oy + sh; y++) for (let x = ox; x < ox + sw; x++) if (getZ(Z, W, x, y) === k) { const i = (y * W + x) * 4; s[0] += D[i]; s[1] += D[i + 1]; s[2] += D[i + 2]; n++; }
  return n ? '#' + s.map(v => Math.round(v / n).toString(16).padStart(2, '0')).join('') : def;
}
// Planche composée. base, zones : images chargées ; S = { sw, sh, fw, fh, n, stand } de la planche d'origine. null hors navigateur.
export function composePerso(P0, base, zones, S, doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || !base || !zones) return null;
  const P = normPerso(P0), W = base.naturalWidth || base.width, H0 = base.naturalHeight || base.height;
  const cv = doc.createElement('canvas'); cv.width = W; cv.height = H0; const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(zones, 0, 0); const z0 = g.getImageData(0, 0, W, H0).data; g.clearRect(0, 0, W, H0); g.drawImage(base, 0, 0);
  const d0 = g.getImageData(0, 0, W, H0).data, R = composePixels(P, d0, z0, W, H0, S);
  const out = doc.createElement('canvas'); out.width = W; out.height = R.H;
  out.getContext('2d').putImageData(new ImageData(R.D, W, R.H), 0, 0);
  return { img: out, S: R.S };
}
// Calcul pur des pixels de la planche composée (testable sans navigateur) : d0, z0 = pixels RGBA de la planche et de sa carte.
export function composePixels(P0, d0, z0, W, H0, S) {
  const P = normPerso(P0), M = PERSO_MODELES[P.base], rec = recolorPerso(d0, z0, P.c);
  if (M.chapeau) P.chapeau = '';   // le modèle porte déjà son chapeau (recoloré par la partie « chapeau »)
  if (!M.salopette) P.bas = '';
  if (!M.parties.includes('cheveux')) P.coiffure = '';
  const rows = Math.round(H0 / S.sh), cols = Math.round(W / S.sw), sh = S.sh + MARGE, H = sh * rows;
  const D = new Uint8ClampedArray(W * H * 4), Z = new Uint8ClampedArray(W * H * 4);
  for (let r = 0; r < rows; r++) for (let y = 0; y < S.sh; y++) {   // chaque rangée descend de MARGE lignes (place des chapeaux)
    const a = ((r * S.sh + y) * W) * 4, b = ((r * sh + MARGE + y) * W) * 4; D.set(rec.subarray(a, a + W * 4), b); Z.set(z0.subarray(a, a + W * 4), b);
  }
  const haut = P.c.haut || '#c0342e';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const d = r % 3, R = reperes(Z, W, c * S.sw, r * sh, S.sw, sh, d); if (!R) continue; R.sw = S.sw; R.sh = sh;
    const ox = c * S.sw, oy = r * sh;
    habits(D, Z, W, H, R, d, ox, oy, P, haut);
    if (P.coiffure && !(P.coiffure === 'chignon' && P.chapeau && P.chapeau !== 'bandana')) coiffure(D, Z, W, H, R, d, ox, oy, P, P.c.cheveux || teinte(D, Z, W, ox, oy, S.sw, sh, 2, '#6a4426'));
    visage(D, Z, W, H, R, d, ox, oy, P);
    if (P.chapeau) chapeau(D, Z, W, H, R, d, ox, oy, P);
  }
  return { D, H, S: { ...S, sh, fh: Math.round(sh * S.fh / S.sh) } };
}
