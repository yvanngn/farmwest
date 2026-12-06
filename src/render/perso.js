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
// salopette : la salopette peut devenir un pantalon ; coiffures (facultatif) : celles qui lui vont (contrôle :
// python3 -I tools/persos/controle-persos.py <modèle> → sorties/controle/<modèle>.png).
// Nouveau personnage : ses 3 planches hero_<clé>_n/_axe/_pick, sa carte (zones-modeles.py), une ligne ici, son nom dans persotexts.js.
export const PERSO_MODELES = {
  h: { sexe: 'h', parties: ['peau', 'cheveux', 'yeux', 'haut', 'bas', 'bottes'], salopette: true },
  hv: { sexe: 'h', parties: ['peau', 'cheveux', 'yeux', 'dessus', 'manches', 'bas', 'bottes'] },
  hr: { sexe: 'h', parties: ['peau', 'yeux', 'chapeau', 'dessus', 'haut', 'bas', 'bottes'], chapeau: true },
  f: { sexe: 'f', parties: ['peau', 'cheveux', 'yeux', 'haut', 'bas', 'bottes'], salopette: true },
  fm: { sexe: 'f', parties: ['peau', 'cheveux', 'yeux', 'dessus', 'bas', 'bottes'], coiffures: ['', 'longue', 'queue'] },   // mécano : déjà deux chignons
  fa: { sexe: 'f', parties: ['peau', 'cheveux', 'yeux', 'chapeau', 'dessus', 'haut', 'bas', 'bottes'], chapeau: true, coiffures: ['', 'queue'] } };   // aventurière : natte déjà longue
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
// 06/12 : « rasée » retirée des choix (des cheveux dessinés ne s'effacent pas proprement : pointes couleur peau, contours qui
// flottent) ; elle reviendra avec l'outil en couches (corps chauve). Un ancien réglage « rase » revient à la coiffure d'origine.
export const PERSO_COIFFURES = ['', 'longue', 'queue', 'chignon'];
export const PERSO_DEFAUT = { base: 'h', c: {}, bas: 'salopette', coiffure: '', chapeau: '', chapeauC: '#6a4426', barbe: '', moustache: false, barbeC: '', rousseur: false, foulard: false, foulardC: '#c0392b', ceinture: false, ceintureC: '#6a4a2a' };
export const MARGE = 8;   // lignes ajoutées en haut de chaque case (chapeaux)

// coiffures proposées pour un modèle : son champ « coiffures » s'il en a un (cheveux déjà longs, natte…), sinon toutes,
// sans le chignon sous un chapeau dessiné
export const persoCoiffures = base => { const M = PERSO_MODELES[base] || PERSO_MODELES.h; return M.coiffures || PERSO_COIFFURES.filter(k => !(M.chapeau && k === 'chignon')); };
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
  // la tête : les cheveux, ou le chapeau d'un modèle qui en porte un (partie 12) quand on ne voit pas de cheveux
  const tete = v => v === 2 || v === 12;
  for (let y = 0; y < sh; y++) { let nh = 0; for (let x = 0; x < sw; x++) { const v = at(x, y); if (v < 0) continue; if (y < top) top = y; if (y > bot) bot = y; if (tete(v)) nh++; } if (nh >= 3 && y < hairTop) hairTop = y; }
  if (bot < 0 || hairTop >= sh) return null;   // ni cheveux ni chapeau : pas de tête repérée, aucune pièce posée
  const rowW = (y, k) => { let a = sw, b = -1; for (let x = 0; x < sw; x++) if (k === 2 ? tete(at(x, y)) : at(x, y) === k) { if (x < a) a = x; if (x > b) b = x; } return b < 0 ? null : [a, b]; };
  // tête : largeur des cheveux 5 lignes sous le haut, centre de cette largeur
  // sous un chapeau dessiné (partie 12), la largeur se prend sur les cheveux seuls, 3 lignes sous leur haut
  let cy = -1; for (let y = hairTop; y < sh && cy < 0; y++) { let n = 0, h = 0; for (let x = 0; x < sw; x++) { const v = at(x, y); if (v === 2) n++; if (v === 12) h++; } if (n >= 3 && !h) cy = y; }
  const seul = (y) => { let a = sw, b = -1; for (let x = 0; x < sw; x++) if (at(x, y) === 2) { if (x < a) a = x; if (x > b) b = x; } return b < 0 ? null : [a, b]; };
  let has12 = false; for (let y = 0; y < sh && !has12; y++) for (let x = 0; x < sw; x++) if (at(x, y) === 12) { has12 = true; break; }
  const hr = (has12 && cy >= 0 && seul(Math.min(sh - 1, cy + 3))) || rowW(Math.min(sh - 1, hairTop + 5), 2) || rowW(hairTop, 2) || [0, sw - 1];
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
    if (!comp.some(([a, b]) => at(a, b) === 8) && Math.min(...comp.map(p => p[1])) < hairTop + 8) continue;   // collée au haut des cheveux, sans les yeux : une main levée, pas le visage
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
  return { top, bot, tete: { y: has12 && cy >= 0 ? cy : hairTop, x0: Math.round(tcx - tw / 2), x1: Math.round(tcx + tw / 2), cx: tcx, w: tw }, visage, yeux, cou: visage ? visage.y1 + 1 : null, taille, bas0: b1 < 0 ? null : b0 };
}

// ---- pièces dessinées par le code (en attendant Gemini) ----------------------------------------------------------------------
const OUT = [43, 26, 22];
let CASE = null;   // [x0, x1) de la case en cours : une pièce (bord de chapeau…) ne déborde jamais sur la case voisine
function put(D, W, H, x, y, rgb, a = 255) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H || CASE && (x < CASE[0] || x >= CASE[1])) return; const i = (y * W + x) * 4; D[i] = rgb[0]; D[i + 1] = rgb[1]; D[i + 2] = rgb[2]; D[i + 3] = a; }
function getZ(Z, W, x, y) { const i = (y * W + x) * 4; return Z[i + 3] ? Z[i] : -1; }
// Remplit une forme (fonction (x, y) → 0 vide, 1 corps, sans contour) avec ombrage haut/bas et contour sombre autour.
// ok (facultatif) : (x, y) absolus → false là où la forme passe derrière (mains, outil).
function shape(D, W, H, ox, oy, w, h, inside, col, light = 1.25, dark = .72, ok = null) {
  const base = hex(col), L = mix(col, light), Dk = mix(col, dark);
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    if (ok && !ok(ox + x, oy + y)) continue;
    const v = x >= 0 && y >= 0 && x < w && y < h && inside(x, y);
    if (v) put(D, W, H, ox + x, oy + y, y === 0 || !inside(x, y - 1) ? L : (y === h - 1 || !inside(x, y + 1) ? Dk : base));
    else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const X = x + a, Y = y + b; return X >= 0 && Y >= 0 && X < w && Y < h && inside(X, Y); })) put(D, W, H, ox + x, oy + y, OUT);
  }
}
// Chapeau posé au front : front = haut des cheveux + écart cheveux → haut du visage (R.front, le même pour toute la planche,
// calculé sur les cases où l'on voit le visage). Au-dessus du bord, les cheveux et leur contour sont effacés et le chapeau
// prend la largeur de la chevelure. Il ne passe jamais devant les mains, les manches ni l'outil levés au-dessus de la tête.
function chapeau(D, Z, W, H, R, d, ox, oy, P) {
  const t = R.tete, col = P.chapeau === 'paille' ? '#d9b860' : P.chapeauC, y0 = oy + t.y;
  const front = y0 + R.front, bandana = P.chapeau === 'bandana', brimY = bandana ? front - 2 : front - 1;
  // manche d'outil levé : trait sombre qui descend d'au-dessus de la tête (3 pixels ou plus) → gardé devant le chapeau
  const manche = new Set();
  const tige = (x, y) => { const z = getZ(Z, W, x, y); return z === 0 || z === 10 || z === 2 && y < y0; };   // au-dessus de la tête, un « cheveu » est le bois du manche
  for (let x = ox; x < ox + R.sw; x++) for (let y = oy; y < y0 - 1; y++) if (tige(x, y)) {
    const run = []; let yy = y; while (yy < brimY + 2 && tige(x, yy)) run.push(yy++);
    if (run.length >= 5 && run[0] <= y0 - 4 && yy >= y0) for (const v of run) manche.add(x + ',' + v);
    y = yy;
  }
  const libre = (x, y) => { const z = getZ(Z, W, x, y); return !manche.has(x + ',' + y) && (z === -1 || z === 0 || z === 2); };
  const hx = y => { let a = -1, b = -1; for (let x = ox; x < ox + R.sw; x++) if (getZ(Z, W, x, y) === 2) { if (a < 0) a = x; b = x; } return a < 0 ? null : [a, b]; };
  let ext = null; for (let y = y0; y <= brimY; y++) { const e = hx(y); if (e) ext = ext ? [Math.min(ext[0], e[0]), Math.max(ext[1], e[1])] : e; }
  if (!ext) ext = [ox + t.x0, ox + t.x1];
  if (ext[1] - ext[0] + 1 > t.w + 4) { const c = ox + t.cx; ext = [Math.round(c - t.w / 2 - 2), Math.round(c + t.w / 2 + 2)]; }   // mèche ou queue qui dépasse : bornée à la tête
  const hw = ext[1] - ext[0] + 1, cx = Math.round((ext[0] + ext[1]) / 2);
  if (!bandana) {   // cheveux au-dessus du bord effacés, puis le contour resté seul (collé seulement à du vide ou à du contour)
    // sur toute la largeur : une queue de cheval sort sous le bord, elle ne remonte pas derrière le chapeau (le manche d'outil,
    // en bois 10, est gardé)
    const xa = ox, xb = ox + R.sw - 1;
    const vide = new Set();
    for (let y = oy; y < brimY; y++) for (let x = xa; x <= xb; x++) if ((getZ(Z, W, x, y) === 2 || getZ(Z, W, x, y) === 12) && !manche.has(x + ',' + y)) { put(D, W, H, x, y, [0, 0, 0], 0); Z[(y * W + x) * 4 + 3] = 0; vide.add(x + ',' + y); }
    // contour : chaque morceau sombre au-dessus du bord, collé aux cheveux effacés, fin (trait de contour, pas le fer épais d'un outil)
    const vu = new Set(), N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
    for (let y = oy; y < brimY; y++) for (let x = xa; x <= xb; x++) {
      const k = x + ',' + y; if (vu.has(k) || getZ(Z, W, x, y) !== 0 || manche.has(k)) continue;
      const comp = [], st = [[x, y]]; vu.add(k);
      while (st.length) { const [a, b] = st.pop(); comp.push([a, b]);
        for (const [p, q] of N8) { const X = a + p, Y = b + q, kk = X + ',' + Y; if (X < xa || X > xb || Y < oy || Y >= brimY || vu.has(kk) || manche.has(kk) || getZ(Z, W, X, Y) !== 0) continue; vu.add(kk); st.push([X, Y]); } }
      const dedans = new Set(comp.map(([a, b]) => a + ',' + b)), epais = comp.filter(([a, b]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([p, q]) => dedans.has((a + p) + ',' + (b + q)))).length;
      if (epais > comp.length * .2 || !comp.some(([a, b]) => N8.some(([p, q]) => vide.has((a + p) + ',' + (b + q))))) continue;
      const outil = (a, b) => N8.some(([p, q]) => { const v = getZ(Z, W, a + p, b + q); return v === 9 || v === 10; });   // contour du manche ou du fer : gardé, pixel par pixel
      for (const [a, b] of comp) if (!outil(a, b)) { put(D, W, H, a, b, [0, 0, 0], 0); Z[(b * W + a) * 4 + 3] = 0; }
    }
    // miettes restées seules au-dessus du bord (pointes de mèches) : 5 pixels ou moins, hors manche → effacées
    const vu2 = new Set();
    for (let y = oy; y < brimY; y++) for (let x = xa; x <= xb; x++) {
      const k = x + ',' + y; if (vu2.has(k) || getZ(Z, W, x, y) === -1) continue;
      const comp = [], st = [[x, y]]; vu2.add(k);
      while (st.length && comp.length < 7) { const [a, b] = st.pop(); comp.push([a, b]);
        for (const [p, q] of N8) { const X = a + p, Y = b + q, kk = X + ',' + Y; if (X < xa || X > xb || Y < oy || Y > brimY + 1 || vu2.has(kk) || getZ(Z, W, X, Y) === -1) continue; vu2.add(kk); st.push([X, Y]); } }
      if (comp.length <= 5 && !comp.some(([a, b]) => manche.has(a + ',' + b) || getZ(Z, W, a, b) === 9 || getZ(Z, W, a, b) === 10)) for (const [a, b] of comp) { put(D, W, H, a, b, [0, 0, 0], 0); Z[(b * W + a) * 4 + 3] = 0; }
    }
    // coupe des cheveux restés sous le bord (queue de cheval, mèches) : un contour au-dessus, comme un trait de dessin
    // de profil, derrière le bord : la queue de cheval ne part pas à l'horizontale, elle tombe sous le chapeau (effacée jusqu'au cou)
    const dos = d === 2 ? ext[1] + (P.chapeau === 'bonnet' ? 0 : 2) : xb + 1, yq = R.cou != null ? oy + R.cou : brimY + 6;
    for (let x = dos + 1; x <= xb; x++) for (let y = brimY; y < yq; y++) if (getZ(Z, W, x, y) === 2 && !manche.has(x + ',' + y)) { put(D, W, H, x, y, [0, 0, 0], 0); Z[(y * W + x) * 4 + 3] = 0; }
    for (let k = 0; k < 2; k++) for (let x = dos + 1; x <= xb; x++) for (let y = brimY; y < yq; y++)   // contour resté seul derrière la tête
      if (getZ(Z, W, x, y) === 0 && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => { const v = getZ(Z, W, x + a, y + b); return v === -1 || v === 0; })) { put(D, W, H, x, y, [0, 0, 0], 0); Z[(y * W + x) * 4 + 3] = 0; }
    for (let x = xa; x <= xb; x++) { const yc = x > dos ? yq : brimY; if (getZ(Z, W, x, yc) === 2 && getZ(Z, W, x, yc - 1) === -1) put(D, W, H, x, yc - 1, OUT); }
  }
  const draw = (sx, sy, w, h, inside, c, l, k) => shape(D, W, H, sx, sy, w, h, inside, c, l, k, libre);
  const fwd = d === 2 ? -1 : 0, crown = Math.max(5, Math.min(P.chapeau === 'bonnet' ? 8 : 7, brimY - y0 + 1));   // hauteur bornée : chevelure haute ou tête penchée, jamais de haut-de-forme
  if (P.chapeau === 'cowboy' || P.chapeau === 'paille') {
    const cw = Math.max(7, Math.round(hw * .78)), bw = hw + (d === 2 ? 5 : 6), sx = cx - (cw >> 1) + fwd;
    draw(sx, brimY - crown, cw, crown + 1, (x, y) => !(y === 0 && (x === 0 || x === cw - 1)) && !(y === 0 && d !== 2 && Math.abs(x - (cw - 1) / 2) < 1), col);
    draw(cx - (bw >> 1) + fwd * 2, brimY, bw, 2, (x, y) => !(y === 1 && (x < 2 || x > bw - 3)), col, 1.1, .7);
    const band = P.chapeau === 'paille' ? hex('#a8343c') : mix(col, .55);
    for (let x = 1; x < cw - 1; x++) if (libre(sx + x, brimY - 1)) put(D, W, H, sx + x, brimY - 1, band);
  } else if (P.chapeau === 'bonnet') {   // bonnet : dôme ajusté à la chevelure, revers sur le front, petit pompon
    const bw = hw, bh = crown, sx = cx - (bw >> 1);
    draw(sx, brimY - bh + 1, bw, bh, (x, y) => { const dx = (x - (bw - 1) / 2) / (bw / 2), dy = (bh - 1 - y) / bh; return dx * dx + dy * dy <= 1.05; }, col);
    draw(sx, brimY - 1, bw, 2, () => true, col, 1.05, .62);
    for (let x = sx + 1; x < sx + bw - 1; x += 2) for (const y of [brimY - 1, brimY]) if (libre(x, y)) put(D, W, H, x, y, mix(col, .78));   // côtes du tricot
    const py = brimY - bh - 1; if (libre(cx, py)) { put(D, W, H, cx, py, mix(col, 1.35)); put(D, W, H, cx - 1, py, mix(col, 1.15)); }
  }
  if (!bandana) { prolongeManche(D, Z, W, H, ox, oy, R.sw, R.sh); orphelins(D, Z, W, H, ox, oy, R.sw, R.sh); }
  if (bandana) {
    for (let y = brimY; y < brimY + 3; y++) for (let x = ox; x < ox + R.sw; x++) if (getZ(Z, W, x, y) === 2 || getZ(Z, W, x, y) === 1 && y < brimY + 2 && d === 1) put(D, W, H, x, y, y === brimY ? mix(col, 1.2) : (y === brimY + 2 ? mix(col, .7) : hex(col)));
    const kx = d === 2 ? ext[1] + 1 : ext[1];
    if (d !== 0) draw(kx, brimY + 2, 3, 3, (x, y) => x <= y, col);
  }
}
// Outil levé détaché du corps par le chapeau (le manche passait dans les cheveux effacés) : le manche est prolongé dans son
// axe, du fer vers le bois, jusqu'à toucher le chapeau ou le corps (8 pixels au plus ; sinon rien).
function prolongeManche(D, Z, W, H, ox, oy, sw, sh) {
  const op = (x, y) => x >= ox && y >= oy && x < ox + sw && y < oy + sh && D[(y * W + x) * 4 + 3], vu = new Map(), comps = [];
  for (let y = oy; y < oy + sh; y++) for (let x = ox; x < ox + sw; x++) {
    if (!op(x, y) || vu.has(y * W + x)) continue;
    const c = [], st = [[x, y]], id = comps.length; vu.set(y * W + x, id);
    while (st.length) { const [a, b] = st.pop(); c.push([a, b]); for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const X = a + p, Y = b + q; if (op(X, Y) && !vu.has(Y * W + X)) { vu.set(Y * W + X, id); st.push([X, Y]); } } }
    comps.push(c);
  }
  const grand = comps.reduce((m, c, i) => c.length > comps[m].length ? i : m, 0);
  comps.forEach((c, id) => {
    if (id === grand) return;
    const fer = c.filter(([a, b]) => getZ(Z, W, a, b) === 9), bois = c.filter(([a, b]) => getZ(Z, W, a, b) === 10);
    if (fer.length < 3) return;
    const moy = L => [L.reduce((s, p) => s + p[0], 0) / L.length, L.reduce((s, p) => s + p[1], 0) / L.length];
    const [fx, fy] = moy(fer); let dx = 0, dy = 1, col;
    if (bois.length) { const [bx, by] = moy(bois); dx = bx - fx; dy = by - fy; const n = Math.hypot(dx, dy); if (n < 1) return; dx /= n; dy /= n; }
    const L = bois.length ? bois : c, bout = L.reduce((m, p) => (p[0] - fx) * dx + (p[1] - fy) * dy > (m[0] - fx) * dx + (m[1] - fy) * dy ? p : m);
    if (bois.length) { const i0 = (bout[1] * W + bout[0]) * 4; col = [D[i0], D[i0 + 1], D[i0 + 2]]; }
    else {   // pointe de fer seule (outil levé tout droit derrière la tête) : manche vertical, du brun du manche de la case s'il y en a un
      if (bout[1] - oy > sh * .35) return;
      const m = []; for (let y = oy; y < oy + sh; y++) for (let x = ox; x < ox + sw; x++) if (op(x, y) && getZ(Z, W, x, y) === 10) m.push((y * W + x) * 4);
      col = m.length ? [0, 1, 2].map(j => m.reduce((s, i) => s + D[i + j], 0) / m.length) : [106, 68, 38];
    }
    const trait = [];
    for (let t = 1; t <= 8; t++) {
      const x = Math.round(bout[0] + dx * t), y = Math.round(bout[1] + dy * t);
      if (x < ox || y < oy || x >= ox + sw || y >= oy + sh) return;
      if (op(x, y) && vu.get(y * W + x) !== id) { for (const [a, b, k] of trait) { put(D, W, H, a, b, k); Z[(b * W + a) * 4] = 10; Z[(b * W + a) * 4 + 3] = 255; } return; }
      if (!op(x, y)) trait.push([x, y, col]);
      const [ax, ay] = Math.abs(dy) >= Math.abs(dx) ? [x + 1, y] : [x, y + 1];   // 2 pixels d'épaisseur, le second dans l'ombre
      if (!op(ax, ay) && ax < ox + sw && ay < oy + sh) trait.push([ax, ay, col.map(v => v * .7)]);
    }
  });
}
// Après le chapeau : petits morceaux sombres (contour, bout de mèche) restés détachés du corps → effacés. L'outil (9, 10) et les
// éclats clairs dessinés sur la frappe sont gardés.
function orphelins(D, Z, W, H, ox, oy, sw, sh) {
  const op = (x, y) => x >= ox && y >= oy && x < ox + sw && y < oy + sh && D[(y * W + x) * 4 + 3], vu = new Set(), comps = [];
  for (let y = oy; y < oy + sh; y++) for (let x = ox; x < ox + sw; x++) {
    if (!op(x, y) || vu.has(y * W + x)) continue;
    const c = [], st = [[x, y]]; vu.add(y * W + x);
    while (st.length) { const [a, b] = st.pop(); c.push([a, b]); for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const X = a + p, Y = b + q; if (op(X, Y) && !vu.has(Y * W + X)) { vu.add(Y * W + X); st.push([X, Y]); } } }
    comps.push(c);
  }
  const grand = Math.max(...comps.map(c => c.length));
  for (const c of comps) {
    if (c.length === grand || c.length > 40) continue;
    if (c.every(([a, b]) => { const z = getZ(Z, W, a, b); return z === 0 || z === 2 || z === 12; })) { for (const [a, b] of c) { D[(b * W + a) * 4 + 3] = 0; Z[(b * W + a) * 4 + 3] = 0; } continue; }   // îlot de contour ou de cheveux détaché par le chapeau
    if (c.length <= 10 && c.every(([a, b]) => { const z = getZ(Z, W, a, b); return z === 10 || z === 0 || z === 2; })) { for (const [a, b] of c) { D[(b * W + a) * 4 + 3] = 0; Z[(b * W + a) * 4 + 3] = 0; } continue; }   // bout de manche seul (ni fer ni main), coupé par le chapeau
    if (c.length > 15) continue;
    const miette = c.length <= 6 &&c.every(([a, b]) => { const i = (b * W + a) * 4; return lum(D[i], D[i + 1], D[i + 2]) < 110; });   // bout de manche ou de mèche coupé par le chapeau (les éclats, clairs, restent)
    if (!miette && !c.every(([a, b]) => { const i = (b * W + a) * 4, z = getZ(Z, W, a, b); return z !== 9 && z !== 10 && (z === 2 || lum(D[i], D[i + 1], D[i + 2]) < 75); })) continue;
    for (const [a, b] of c) { D[(b * W + a) * 4 + 3] = 0; Z[(b * W + a) * 4 + 3] = 0; }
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
    const moy = sl / Math.max(1, sn), col = (x, y, f) => {   // ombres du visage gardées (clarté de la peau rapportée à sa moyenne), poils plus clairs ou plus sombres par endroits
      const i = (y * W + x) * 4, L = isSkin(x, y) ? Math.min(1.25, Math.max(.6, Math.pow(lum(D[i], D[i + 1], D[i + 2]) / moy, .85))) : 1, g = (x * 7 + y * 3) % 5 === 0 ? .82 : (x * 3 + y) % 7 === 0 ? 1.15 : 1;
      put(D, W, H, x, y, bc.map(c => Math.min(255, Math.max(14, c * f * L * g + 45 * (f * L * g - 1) + 16)))); };   // + 16 : une barbe noire garde du relief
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
  if (P.coiffure === 'longue') {   // les cheveux d'origine prolongés vers le bas, colonne par colonne, en recopiant leur texture
    const y1 = cou + 7, vx0 = R.visage ? R.visage.x0 : t.cx - 4, vx1 = R.visage ? R.visage.x1 : t.cx + 4;
    for (let x = ox + t.x0 - 1; x <= ox + t.x1 + 1; x++) {
      const rx = x - ox;
      if (d === 0 && rx >= vx0 && rx <= vx1) continue;   // de face : seulement de part et d'autre du visage
      if (d === 2 && rx < t.cx - 1) continue;   // de profil : derrière la tête
      let yb = -1; for (let y = oy + t.y; y < oy + cou; y++) if (getZ(Z, W, x, y) === 2) yb = y;
      if (yb < 0 || yb < oy + t.y + 4) continue;
      const fin = oy + y1 - ((x * 5) % 3) - (d === 1 ? Math.round(Math.abs(rx - t.cx) / 3) : 0);
      for (let y = yb + 1; y <= fin; y++) { const s = ((yb - 1 - ((y - yb - 1) % 4)) * W + x) * 4, zz = getZ(Z, W, x, y);
        if (d !== 1 && zz !== -1) continue;   // de face et de profil, les cheveux passent derrière le corps (bras, épaules, visage) ; de dos, devant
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
// Manche d'outil levé au-dessus de la tête que la carte compte dans les cheveux (même brun) : trait vertical qui descend d'au-dessus
// de la chevelure → bois (10), jamais recoloré ; il est suivi dans les cheveux tant que la couleur reste celle du manche.
export function marqueManches(d, z, W, x0, y0, sw, sh, outil = true) {
  const at = (x, y) => { const i = ((y0 + y) * W + x0 + x) * 4; return z[i + 3] ? z[i] : -1; };
  // pixel « bois » seul au bord des cheveux (erreur de la carte) : sans autre bois ni fer autour, collé aux cheveux → cheveux
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (at(x, y) === 10) {
    let bois = 0, chev = 0; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) if (p || q) { const v = x + p >= 0 && x + p < sw && y + q >= 0 && y + q < sh ? at(x + p, y + q) : -1; if (v === 10 || v === 9) bois++; if (v === 2) chev++; }
    if (!bois && chev) z[((y0 + y) * W + x0 + x) * 4] = 2;
  }
  let ht = -1; for (let y = 0; y < sh && ht < 0; y++) { let n = 0; for (let x = 0; x < sw; x++) if (at(x, y) === 2) n++; if (n >= 3) ht = y; }
  if (ht < 3) return outil ? manchesDepuisFer(d, z, W, x0, y0, sw, sh) : 0;
  let n = 0;
  for (let x = 0; x < sw; x++) {
    const run = []; for (let y = 0; y < ht; y++) { const v = at(x, y); if (v === 0 || v === 2 || v === 10) run.push(y); else run.length = 0; }
    if (run.length < 3 || run[run.length - 1] !== ht - 1) continue;
    const core = run.filter(y => at(x, y) === 2); if (!core.length) continue;
    const ref = [0, 1, 2].map(j => core.reduce((s, y) => s + d[((y0 + y) * W + x0 + x) * 4 + j], 0) / core.length);
    const dist = y => { const i = ((y0 + y) * W + x0 + x) * 4; return Math.hypot(d[i] - ref[0], d[i + 1] - ref[1], d[i + 2] - ref[2]); };
    for (const y of core) { z[((y0 + y) * W + x0 + x) * 4] = 10; n++; }
    for (let y = ht; y < Math.min(sh, ht + 14) && at(x, y) === 2 && dist(y) < 20; y++) { z[((y0 + y) * W + x0 + x) * 4] = 10; n++; }
  }
  return n + (outil ? manchesDepuisFer(d, z, W, x0, y0, sw, sh) : 0);
}
// Manche en biais (hache, pioche de profil) : il part du fer (gris clair) et se suit par sa couleur de bois, un brun plus
// jaune que celui des cheveux ; la carte le range dans les cheveux ou les habits.
const px = (d, W, x, y) => { const i = (y * W + x) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; };
const ferFonce = p => p[3] && Math.max(p[0], p[1], p[2]) - Math.min(p[0], p[1], p[2]) < .2 * Math.max(p[0], p[1], p[2]) && lum(p[0], p[1], p[2]) >= 60;   // fer dans l'ombre (profil de l'aventurière)
const bois = p => p[3] && p[0] > p[1] && p[1] > p[2] && p[1] >= .55 * p[0] && p[2] <= .85 * p[1] && lum(p[0], p[1], p[2]) >= 55 && lum(p[0], p[1], p[2]) <= 150;
export function manchesDepuisFer(d, z, W, x0, y0, sw, sh) {
  const zi = (x, y) => ((y0 + y) * W + x0 + x) * 4, P = (x, y) => px(d, W, x0 + x, y0 + y), dans = (x, y) => x >= 0 && y >= 0 && x < sw && y < sh;
  const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]], vu = new Set(); let n = 0;
  const htHors = (xa, xb) => { for (let y = 0; y < sh; y++) { let k = 0; for (let x = 0; x < sw; x++) if ((x < xa || x > xb) && z[zi(x, y) + 3] && z[zi(x, y)] === 2) k++; if (k >= 3) return y; } return sh; };   // haut des cheveux, loin du fer
  const dansCheveux =(x, y) => { let k = 0; for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) if (dans(x + p, y + q) && z[zi(x + p, y + q) + 3] && z[zi(x + p, y + q)] === 2) k++; return k > 13; };   // une mèche au milieu de la chevelure n'est pas un manche
  const estFer =(x, y) => z[zi(x, y) + 3] && (z[zi(x, y)] === 9 || ferFonce(P(x, y)));   // gris d'outil, ou fer déjà marqué par la carte (fer foncé de profil)
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
    if (vu.has(x + ',' + y) || !estFer(x, y)) continue;
    const comp = [], st = [[x, y]]; vu.add(x + ',' + y);
    while (st.length) { const [a, b] = st.pop(); comp.push([a, b]); for (const [p, q] of N8) { const X = a + p, Y = b + q; if (dans(X, Y) && !vu.has(X + ',' + Y) && estFer(X, Y)) { vu.add(X + ',' + Y); st.push([X, Y]); } } }
    if (comp.length < 6 || comp.length > 90) continue;   // fer d'outil : ni une miette ni un vêtement gris
    const vide2 = (a, b) => { for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) if (!dans(a + p, b + q) || !z[zi(a + p, b + q) + 3]) return true; return false; };   // le contour sépare le fer du vide
    const bord = comp.filter(([a, b]) => vide2(a, b)).length;
    if (bord < comp.length * .3) continue;   // un fer dépasse dans le vide ; un reflet gris de vêtement est entouré d'habit
    const graines = [];   // bois à 2 pixels au plus du fer (souvent un contour entre les deux)
    for (const [a, b] of comp) for (let q = -3; q <= 3; q++) for (let p = -3; p <= 3; p++) { const X = a + p, Y = b + q, v = z[zi(X, Y)];
      if (dans(X, Y) && z[zi(X, Y) + 3] && [0, 2, 3, 5, 11, 12].includes(v) && bois(P(X, Y)) && !(v === 2 && dansCheveux(X, Y)) && !graines.some(g => g[0] === X && g[1] === Y)) graines.push([X, Y]); }
    const ref = [0, 1, 2].map(j => graines.reduce((s, [a, b]) => s + P(a, b)[j], 0) / graines.length), pris = new Set(graines.map(g => g[0] + ',' + g[1])), file = [...graines];
    while (file.length && pris.size < 45) { const [a, b] = file.shift(), c0 = P(a, b);
      for (const [p, q] of N8) { const X = a + p, Y = b + q, k = X + ',' + Y; if (!dans(X, Y) || pris.has(k) || !z[zi(X, Y) + 3]) continue; const v = z[zi(X, Y)], c = P(X, Y);
        // de proche en proche (ombre et reflet du bois), sans s'éloigner de la teinte des graines
        if (![0, 2, 3, 5, 10, 11, 12].includes(v) || !bois(c) || v === 2 && dansCheveux(X, Y) || Math.hypot(c[0] - c0[0], c[1] - c0[1], c[2] - c0[2]) > 30 || Math.abs(c[1] / c[0] - ref[1] / ref[0]) > .11) continue; pris.add(k); file.push([X, Y]); } }
    // un manche est un trait fin qui mène à une main (ou à du bois déjà repéré) ; sinon (cheveux près de lunettes grises…) rien
    // un manche est droit : seuls les pixels à 1,6 pixel au plus de l'axe principal restent (les mèches du même brun s'en vont)
    let L = [...pris].map(k => k.split(',').map(Number));
    for (const lim of [4, 2.5, 1.6]) {   // axe recalculé à chaque tour, sans les pixels écartés
      if (L.length < 3) break;
      const mx = L.reduce((s, p) => s + p[0], 0) / L.length, my = L.reduce((s, p) => s + p[1], 0) / L.length;
      let sxx = 0, syy = 0, sxy = 0; for (const [a, b] of L) { sxx += (a - mx) ** 2; syy += (b - my) ** 2; sxy += (a - mx) * (b - my); }
      const th = Math.atan2(2 * sxy, sxx - syy) / 2, ux = Math.cos(th), uy = Math.sin(th);
      L = L.filter(([a, b]) => Math.abs(-(a - mx) * uy + (b - my) * ux) <= lim);
    }
    const xs = L.map(p => p[0]), ys = L.map(p => p[1]);
    const long = L.length ? Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) + 1 : 0;
    const main = L.some(([a, b]) => { for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) { const X = a + p, Y = b + q; if (dans(X, Y) && z[zi(X, Y) + 3] && (z[zi(X, Y)] === 1 || z[zi(X, Y)] === 10) && !pris.has(X + ',' + Y)) return true; } return false; });   // main à 2 pixels au plus (contour entre les deux)
    const derriere = L.some(([a, b]) => dansCheveux(a, b) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([p, q]) => dans(a + p, b + q) && dansCheveux(a + p, b + q)));   // manche qui passe derrière la tête (main cachée)
    const manche = long >= 3 && L.length >= 3 && L.length <= 3.6 * long && (main || derriere && long >= 4);   // manche de 3 pixels d'épaisseur au plus
    if (!manche && !(bord >= comp.length * .5 && Math.min(...comp.map(p => p[1])) < 3 + htHors(Math.min(...comp.map(p => p[0])) - 3, Math.max(...comp.map(p => p[0])) + 3))) continue;   // sans manche visible : fer qui dépasse au-dessus des cheveux
    if (manche) for (const [a, b] of L) if (z[zi(a, b)] !== 10) { z[zi(a, b)] = 10; n++; }
    // le fer de cet outil (et ses ombres grises) n'est pas un vêtement gris : fer (9), jamais recoloré
    const gris = p => p[3] && Math.max(p[0], p[1], p[2]) - Math.min(p[0], p[1], p[2]) < .16 * Math.max(p[0], p[1], p[2]) && lum(p[0], p[1], p[2]) >= 45;
    const vf = new Set(comp.map(([a, b]) => a + ',' + b)), ff = [...comp];
    while (ff.length) { const [a, b] = ff.pop(); const v = z[zi(a, b)]; if (v === 3 || v === 4 || v === 5 || v === 11 || v === 2 || v === 12 || v === 0) { z[zi(a, b)] = 9; n++; }
      for (const [p, q] of N8) { const X = a + p, Y = b + q, k = X + ',' + Y;
        if (dans(X, Y) && z[zi(X, Y) + 3] && (z[zi(X, Y)] === 2 || z[zi(X, Y)] === 12) && lum(...P(X, Y).slice(0, 3)) < 75) { z[zi(X, Y)] = 0; n++; }   // contour sombre du fer pris pour des cheveux : contour
        if (vf.size < comp.length + 25 && dans(X, Y) && !vf.has(k) && z[zi(X, Y) + 3] && [3, 4, 5, 11].includes(z[zi(X, Y)]) && gris(P(X, Y))) { vf.add(k); ff.push([X, Y]); } } }
  }
  return n;
}
// Éclats de Gemini (petits points détachés du corps, sur la frappe) : fer (9), gardés dans leurs couleurs d'origine.
export function marqueEclats(z, W, x0, y0, sw, sh) {
  const op = (x, y) => x >= 0 && y >= 0 && x < sw && y < sh && z[((y0 + y) * W + x0 + x) * 4 + 3], vu = new Set(); let n = 0;
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
    if (!op(x, y) || vu.has(x + ',' + y)) continue;
    const c = [], st = [[x, y]]; vu.add(x + ',' + y);
    while (st.length) { const [a, b] = st.pop(); c.push([a, b]); for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const X = a + p, Y = b + q; if (op(X, Y) && !vu.has(X + ',' + Y)) { vu.add(X + ',' + Y); st.push([X, Y]); } } }
    if (c.length <= 6) for (const [a, b] of c) { const i = ((y0 + b) * W + x0 + a) * 4; if (z[i] !== 9) { z[i] = 9; n++; } }
  }
  return n;
}
export function composePixels(P0, d0, z00, W, H0, S) {
  const z0 = new Uint8ClampedArray(z00);
  for (let r = 0; r < Math.round(H0 / S.sh); r++) for (let c = 0; c < Math.round(W / S.sw); c++) marqueEclats(z0, W, c * S.sw, r * S.sh, S.sw, S.sh);
  for (let r = 0; r < Math.round(H0 / S.sh); r++) for (let c = 0; c < Math.round(W / S.sw); c++) marqueManches(d0, z0, W, c * S.sw, r * S.sh, S.sw, S.sh, S.stand == null);   // marche (colonne « debout ») : pas d'outil
  const P = normPerso(P0), M = PERSO_MODELES[P.base], rec = recolorPerso(d0, z0, P.c);
  if (M.chapeau) P.chapeau = '';   // le modèle porte déjà son chapeau (recoloré par la partie « chapeau »)
  if (!M.salopette) P.bas = '';
  if (!M.parties.includes('cheveux') || !persoCoiffures(P.base).includes(P.coiffure)) P.coiffure = '';
  const rows = Math.round(H0 / S.sh), cols = Math.round(W / S.sw), sh = S.sh + MARGE, H = sh * rows;
  const D = new Uint8ClampedArray(W * H * 4), Z = new Uint8ClampedArray(W * H * 4);
  for (let r = 0; r < rows; r++) for (let y = 0; y < S.sh; y++) {   // chaque rangée descend de MARGE lignes (place des chapeaux)
    const a = ((r * S.sh + y) * W) * 4, b = ((r * sh + MARGE + y) * W) * 4; D.set(rec.subarray(a, a + W * 4), b); Z.set(z0.subarray(a, a + W * 4), b);
  }
  const haut = P.c.haut || '#c0342e', RS = [], ecarts = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const R = reperes(Z, W, c * S.sw, r * sh, S.sw, sh, r % 3); RS.push(R);
    if (R && R.visage && R.yeux && R.yeux.y0 >= R.visage.y0 && R.yeux.y1 <= R.visage.y1) ecarts.push(Math.min(R.visage.y0, R.yeux.y0 - 2) - R.tete.y);   // visage sûr : il contient les yeux ; front 2 lignes au-dessus d'eux au plus
  }
  ecarts.sort((a, b) => a - b);
  const front = ecarts.length ? ecarts[ecarts.length >> 1] : null;   // écart haut des cheveux → front, commun à la planche (dos compris)
  if (!P.barbeC) P.barbeC = P.c.cheveux || teinte(D, Z, W, 0, 0, W, H, 2, '#5a3a22');   // barbe : couleur des cheveux par défaut
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const d = r % 3, R = RS[r * cols + c]; if (!R) continue; R.sw = S.sw; R.sh = sh;
    R.front = Math.max(4, Math.min(Math.round(R.tete.w * .7), front != null ? front : Math.round(R.tete.w * .5)));
    const ox = c * S.sw, oy = r * sh; CASE = [ox, ox + S.sw];
    habits(D, Z, W, H, R, d, ox, oy, P, haut);
    if (P.coiffure && !(P.coiffure === 'chignon' && (M.chapeau || P.chapeau && P.chapeau !== 'bandana'))) coiffure(D, Z, W, H, R, d, ox, oy, P, P.c.cheveux || teinte(D, Z, W, ox, oy, S.sw, sh, 2, '#6a4426'));
    visage(D, Z, W, H, R, d, ox, oy, P);
    if (P.chapeau) chapeau(D, Z, W, H, R, d, ox, oy, P);
  }
  CASE = null;
  return { D, H, S: { ...S, sh, fh: Math.round(sh * S.fh / S.sh) } };
}
