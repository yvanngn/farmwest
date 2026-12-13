// 19/11 : décors de la carrière (gravier gris-beige, parois en terrasses) et de la carrière profonde (canyon de grès rouge,
// sol veiné, cristaux dans les parois). Les bouches de tunnel « % » se dessinent comme la paroi ; celle du jour est ouverte
// par-dessus, dans le rendu (renderer.js).
import { HAUT_HOLE, HAUT_STAIR_X, HAUT_STAIR_Y, HAUT_ROUTE, HAUT_CX, HAUT_CY, HAUT_YA, HAUT_GEO, LAYOUTS } from '../world/scenes.js';
import { rng } from '../world/map.js';
import { T, paintCliff } from './terrain.js';
import { shade } from './pixel.js';

// 30/11 : la carrière du haut est dessinée d'après l'image de référence (assets/carriere_haut-v4.png), étirée sur la grille.
// Sans l'image (chargement lent), un dessin de secours en aplats.
// 05/12 : image en WebP (≈ 360 Ko), chargée seulement à l'approche (sentier ou carrière) et non au lancement du jeu.
// Si le décor a été construit avant la fin du chargement, il est repeint dès que l'image arrive (même toile, rien à refaire ailleurs).
let HAUT_IM = null; const enAttente = [];
export function prechargerCarriere() {
  if (HAUT_IM || typeof Image === 'undefined') return;
  HAUT_IM = new Image();
  HAUT_IM.onload = () => { for (const c of enAttente.splice(0)) { c.getContext('2d').drawImage(HAUT_IM, 0, 0, c.width, c.height); c.__dug = {}; } };
  HAUT_IM.src = 'assets/carriere_haut.webp?r=2';
}
function buildHautCanvas(L) {
  prechargerCarriere();
  const H = L.length, W = L[0].length, c = document.createElement('canvas'); c.width = W * T; c.height = H * T;
  const g = c.getContext('2d');
  if (HAUT_IM && HAUT_IM.complete && HAUT_IM.naturalWidth) { g.imageSmoothingQuality = 'high'; g.drawImage(HAUT_IM, 0, 0, c.width, c.height); }   // 30/11 (soir) : l'image (1448 × 1086) est ramenée à la grille (1200 × 896) : avant elle était coupée et décalée, d'où les hitbox fausses
  else { const COL = { '^': '#78746c', '.': '#d0b881', T: '#2f6a3a', b: '#6a4524', D: '#1c1510' };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { g.fillStyle = COL[L[y][x]] || '#d0b881'; g.fillRect(x * T, y * T, T, T); }
    if (HAUT_IM) enAttente.push(c); }
  return c;
}

// 13/12 (l'utilisateur : « plus naturel, plus caverneux », en code pour l'instant) : roche brute de caverne (couleurs de la palette unique : sinon l'harmonisation les verdit).
// Dessus de la roche : masse sombre bosselée ; côté allée en dessous : paroi verticale à strates éclairée par le bas ;
// sur les côtés : bord irrégulier (blocs arrondis qui débordent), fissures et éclats ; pied de paroi assombri.
function paintRoche(R, r, px, py, x, y, L) {
  const sol = (X, Y) => L[Y] && L[Y][X] !== undefined && L[Y][X] !== '^';
  const bas = sol(x, y + 1), haut = sol(x, y - 1), g = sol(x - 1, y), d = sol(x + 1, y);
  const TOP = ['#40444c', '#535c67', '#40444c'], v = (x * 7 + y * 13) % 3;
  R(px, py, 16, 16, TOP[0]);   // 14/12 : même fond partout (une teinte par case dessinait un damier)
  if (v === 1) for (let k = 0; k < 3; k++) R(px + (r() * 10 | 0), py + (r() * 10 | 0), 4 + (r() * 5 | 0), 3 + (r() * 4 | 0), TOP[1]);   // plaques plus claires, à cheval sur les cases
  for (let k = 0; k < 5; k++) { const a = r() * 13 | 0, b = r() * 13 | 0, w = 2 + (r() * 4 | 0); R(px + a, py + b, w, 2 + (r() * 2 | 0), r() < .5 ? '#69564c' : '#40444c'); }   // bosses
  if (r() < .3) { let a = px + 3 + (r() * 9 | 0), b = py + 2; for (let k = 0; k < 6; k++) { R(a, b, 1, 2, '#5a331e'); a += r() < .5 ? -1 : 1; b += 2; } }   // fissure
  if (bas) {   // paroi visible : strates, de plus en plus claires vers le bas (lumière de l'allée)
    const C = ['#69564c', '#7b5231', '#877574', '#9c9286'];
    for (let i = 0; i < 4; i++) R(px, py + 6 + i * 2.5, 16, 3, C[i]);
    for (let k = 0; k < 4; k++) R(px + (r() * 14 | 0), py + 7 + (r() * 8 | 0), 2 + (r() * 3 | 0), 1, '#5a331e');   // joints de strates
    R(px, py + 5, 16, 1, '#5a331e'); R(px, py + 15, 16, 1, '#6c4628');
    if (!g) {} else R(px, py + 6, 2, 10, '#5a331e'); if (d) R(px + 14, py + 6, 2, 10, '#5a331e');
  }
  if (haut) { R(px, py, 16, 2, '#877574'); for (let k = 0; k < 4; k++) R(px + (r() * 14 | 0), py + 1, 2 + (r() * 2 | 0), 2, '#877574'); }   // arête éclairée côté allée du haut

  if (g) for (let k = 0; k < 16; k += 3) R(px, py + k, 1 + (r() * 3 | 0), 3, '#5a331e');
  if (d) for (let k = 0; k < 16; k += 3) { const e = 1 + (r() * 3 | 0); R(px + 16 - e, py + k, e, 3, '#5a331e'); }
}
export function buildQuarry(name, season) {
  if (name === 'carriere_haut') return buildHautCanvas(LAYOUTS[name]);
  const L0 = LAYOUTS[name], L = L0.map(r => r.replace(/%/g, '^')), H = L.length, W = L[0].length, deep = name === 'dedale';   // 21/11 : le style « canyon » servira au dédale profond (lot 30)
  const c = document.createElement('canvas'); c.width = W * T; c.height = H * T;
  const g = c.getContext('2d'), r = rng(name.length * 53 + season);
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const BASE = deep ? '#c47a4e' : name === 'carriere' ? '#8a7a64' : season === 3 ? '#d8d4cc' : '#b8ac96',   // 13/12 : sol de terre battue plus sombre dans la caverne
    D = shade(BASE, .82), Lt = shade(BASE, 1.12);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ch = L[y][x], px = x * T, py = y * T;
    if (ch === '^' && name === 'carriere') { paintRoche(R, r, px, py, x, y, L); continue; }   // 13/12 : roche de caverne
    if (ch === '^') { paintCliff(R, r, px, py, x, y, L, deep ? 1 : season); continue; }
    R(px, py, T, T, BASE);
    for (let k = 0; k < 7; k++) R(px + (r() * 15 | 0), py + (r() * 15 | 0), 1 + (r() * 2 | 0), 1, r() < .5 ? D : Lt);   // gravier
    if (r() < .18) { const a = px + (r() * 10 | 0), b = py + (r() * 10 | 0); R(a, b, 4, 3, shade(BASE, .7)); R(a, b, 3, 1, shade(BASE, 1.2)); }   // petit éclat
    if (deep && (x * 3 + y * 5) % 7 === 0) R(px, py + 6 + (x % 3), T, 1, shade(BASE, .86));   // veines du grès
    const haut = name === 'carriere_haut';
    if (haut && y >= HAUT_YA) {   // 29/11 : le petit chemin d'approche : terre battue, touffes d'herbe, arbres et cailloux
      if (HAUT_ROUTE.has(x + ',' + y)) R(px, py, T, T, 'rgba(130,100,62,.4)'); else if (r() < .35) { R(px + (r() * 12 | 0), py + (r() * 11 | 0), 2, 3, season === 3 ? '#e8eef0' : '#6c8a3a'); R(px + (r() * 12 | 0), py + (r() * 11 | 0), 1, 3, season === 3 ? '#cfd8dc' : '#85a548'); }
      if (ch === 'T') { const top = season === 3 ? '#eef3f5' : season === 2 ? '#c8742c' : '#4f9a48'; R(px + 3, py + 14, 10, 2, 'rgba(20,12,4,.3)'); R(px + 7, py + 9, 3, 7, '#5b3a22');
        for (let i = 0; i < 4; i++) { const w = 6 + i * 3, yy = py - 10 + i * 6; R(px + 8 - (w >> 1), yy, w, 7, '#2f6a3a'); R(px + 8 - (w >> 1), yy, w, 2, top); R(px + 8 - (w >> 1), yy + 5, w, 2, '#265a30'); } }
      else if (ch === 'o') { R(px + 1, py + 13, 14, 2, 'rgba(20,12,4,.3)'); R(px + 2, py + 5, 12, 9, '#6e675c'); R(px + 3, py + 4, 9, 2, '#8a8376'); R(px + 3, py + 6, 4, 3, '#9a9386'); R(px + 8, py + 10, 5, 3, '#585248'); }
    }
    if (haut && ch === 'P') {   // tas de cailloux : trois ou quatre pierres de tailles différentes
      R(px, py, T, T, BASE); R(px + 2, py + 9, 12, 4, 'rgba(20,12,4,.3)'); R(px + 3, py + 4, 7, 6, '#7a7468'); R(px + 8, py + 6, 6, 5, '#625c52'); R(px + 4, py + 2, 4, 3, '#9a9386'); R(px + 10, py + 3, 3, 3, '#8a8376');
    } else if (haut && HAUT_ROUTE.has(x + ',' + y) && ch === '.') {   // le sentier : terre battue plus claire, bordée de petits cailloux
      R(px, py, T, T, 'rgba(176,140,92,.55)'); R(px + (r() * 10 | 0), py + (r() * 12 | 0), 2, 1, 'rgba(90,70,44,.5)'); if (r() < .3) R(px + (r() * 14 | 0), py + (r() * 14 | 0), 2, 2, '#9a9386');
    }
    if (haut && ch === '=') {   // voie de wagonnets : traverses en bois et deux rails
      R(px, py + 5, T, 2, '#6a4a2e'); R(px + 1, py + 2, T - 2, 1, '#9aa0a8'); R(px + 1, py + 11, T - 2, 1, '#9aa0a8'); R(px + 3, py + 6, 2, 1, '#4a3520'); R(px + 10, py + 6, 2, 1, '#4a3520');
    } else if (haut && ch === 'w') {   // wagonnet plein de pierres
      R(px + 2, py + 5, 12, 7, '#4a4a52'); R(px + 3, py + 4, 10, 2, '#8a8376'); R(px + 4, py + 3, 3, 2, '#9a9386'); R(px + 9, py + 3, 3, 2, '#7a7468'); R(px + 3, py + 12, 3, 3, '#1c1c20'); R(px + 10, py + 12, 3, 3, '#1c1c20');
    } else if (haut && ch === 'b') {   // hutte en bois : planches, toit de tôle, porte
      R(px, py, T, T, '#8a5e36'); for (let k = 0; k < T; k += 4) R(px, py + k, T, 1, '#6a4524'); R(px, py, T, 4, '#5a6470'); R(px, py + 4, T, 1, '#3e4650');
      if (((x + y) & 1) === 0) R(px + 5, py + 8, 6, 8, '#2a1a10');
    } else if (haut && ch === 'k') {   // grue : mât, bras, poulie
      R(px, py, T, T, BASE); R(px + 6, py, 3, T, '#6a4a2e'); R(px, py + 2, T, 2, '#7a5a38'); R(px + 8, py + 4, 1, 8, '#3a2a18'); R(px + 6, py + 12, 6, 2, '#3a3a40');
    } else if (haut && ch === 'c') {   // caisse en bois
      R(px + 3, py + 4, 10, 9, '#9a6a3c'); R(px + 3, py + 4, 10, 1, '#c4905a'); R(px + 3, py + 8, 10, 1, '#6a4524'); R(px + 8, py + 4, 1, 9, '#6a4524');
    }
    if (ch === 'D' && haut && x >= HAUT_HOLE.x && x < HAUT_HOLE.x + HAUT_HOLE.w && y >= HAUT_HOLE.y && y < HAUT_HOLE.y + HAUT_HOLE.h) R(px, py, T, T, '#1c1510');   // le gros trou (l'échelle se dessine par-dessus)
    else if (ch === 'D') { R(px, py, T, T, shade(BASE, .9)); for (let k = 0; k < T; k += 4) R(px + 2, py + k, 12, 2, shade(BASE, .78)); }   // marches
  }
  if (name === 'carriere_haut') {   // 29/11 : impression de hauteur : on regarde la fosse d'en haut, plus on descend plus c'est sombre ; l'ombre du bord tombe sur la route
    const RO = HAUT_GEO.RY, RF = HAUT_GEO.FY, KK = HAUT_GEO.RY / HAUT_GEO.RX;   // fosse ovale : distances « en hauteur »
    const rad = (x, y) => Math.hypot((x - HAUT_CX) * KK, y - HAUT_CY), SIDES = [[0, -1, 'n'], [0, 1, 's'], [-1, 0, 'w'], [1, 0, 'e']];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const rr = rad(x, y), inPit = y < HAUT_YA, dep = !inPit ? 0 : Math.max(0, Math.min(1, (RO - rr) / (RO - RF))), px = x * T, py = y * T;
      if (dep > 0) R(px, py, T, T, `rgba(10,8,40,${(Math.pow(dep, 1.1) * (L[y][x] === '^' ? .78 : .92)).toFixed(3)})`);   // la route (claire) s'assombrit plus vite que la paroi   // plus on descend, plus c'est sombre et froid
      if (!inPit) continue;
      if (L[y][x] !== '^') {   // la route : côté paroi (en haut) une ombre, côté vide (en bas) un bord de pierre et le noir de la chute
        for (const [dx, dy, s4] of SIDES) { const X = x + dx, Y = y + dy; if (!L[Y] || L[Y][X] !== '^') continue;
          const drop = rad(X, Y) < rr, ex = s4 === 'n' ? [0, 0, T, 5] : s4 === 's' ? [0, T - 5, T, 5] : s4 === 'w' ? [0, 0, 5, T] : [T - 5, 0, 5, T];
          if (drop) { R(px + ex[0], py + ex[1], ex[2], ex[3], 'rgba(214,194,150,.55)'); const fx = s4 === 'n' ? [0, -12, T, 12] : s4 === 's' ? [0, T, T, 14] : s4 === 'w' ? [-12, 0, 12, T] : [T, 0, 14, T]; R(px + fx[0], py + fx[1], fx[2], fx[3], 'rgba(0,0,0,.6)'); R(px + fx[0] + (s4 === 'w' ? 0 : 0), py + fx[1], fx[2], fx[3] >> 1, 'rgba(0,0,0,.25)'); }   // bord du vide
          else R(px + ex[0], py + ex[1], ex[2], ex[3], 'rgba(0,0,0,.34)'); }   // pied de la paroi
      } else if (rr < RO + 1) {   // la paroi : strates de roche, plus claire en haut qu'en bas
        const up = L[y - 1] && L[y - 1][x] !== '^', down = L[y + 1] && L[y + 1][x] !== '^';
        if (up) R(px, py, T, 3, 'rgba(255,236,200,.28)');   // arête haute de la paroi (la route du dessus)
        if (down) R(px, py + T - 4, T, 4, 'rgba(0,0,0,.25)');
        for (let k = 3 + ((x * 5 + y * 3) % 4); k < T; k += 5) R(px + ((x * 7 + k) % 5), py + k, T - 5, 1, 'rgba(0,0,0,.16)');
      }
    }
    const hx = HAUT_HOLE.x * T, hy = HAUT_HOLE.y * T, hw = HAUT_HOLE.w * T, hh = HAUT_HOLE.h * T;   // le trou : bord de pierres, fond noir, échelle de bois
    R(hx - 3, hy - 3, hw + 6, 3, '#9a8c74'); R(hx - 3, hy + hh, hw + 6, 3, '#6a5e4c'); R(hx - 3, hy, 3, hh, '#8a7c66'); R(hx + hw, hy, 3, hh, '#8a7c66');
    for (let k = 0; k < 4; k++) R(hx + 4 + k * 3, hy + 3 + k * 5, hw - 8 - k * 6, 5, `rgba(0,0,0,${.12 + k * .1})`);
    const lx = hx + (hw >> 1) - 8; R(lx, hy - 8, 3, hh - 6, '#7a4e2a'); R(lx + 13, hy - 8, 3, hh - 6, '#7a4e2a'); R(lx + 1, hy - 8, 1, hh - 6, '#a8703c'); R(lx + 14, hy - 8, 1, hh - 6, '#a8703c');
    for (let k = 0, yy = hy - 4; yy < hy + hh - 10; k++, yy += 7) R(lx + 3, yy, 10, 2, k < 4 ? '#8a5a30' : '#5a3a20');
  }
  if (deep) {   // canyon : parois teintées de rouge sombre, cristaux qui brillent dans les parois
    g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(200,90,110,.55)';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (L[y][x] === '^') g.fillRect(x * T, y * T, T, T);
    g.restore();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (L[y][x] === '^' && (x * 7 + y * 11) % 9 === 0) { const px = x * T + 4 + (x % 3) * 2, py = y * T + 6; R(px, py, 3, 5, '#8ad8f0'); R(px + 1, py - 2, 2, 3, '#c8f4ff'); R(px + 1, py, 1, 1, '#ffffff'); }
  } else if (name === 'carriere') {   // carrière : wagonnet et rails abandonnés, panneau
    for (let x = 3; x < 9; x++) { R(x * T, 18 * T + 4, T, 2, '#6a5a4a'); R(x * T, 18 * T + 11, T, 2, '#6a5a4a'); for (let k = 2; k < T; k += 5) R(x * T + k, 18 * T + 3, 2, 11, '#5b3a22'); }
    const wx = 4 * T, wy = 17 * T + 6; R(wx, wy + 12, 22, 3, 'rgba(30,20,10,.3)'); R(wx, wy, 22, 12, '#5a5a66'); R(wx + 1, wy, 20, 3, '#7a7a86'); R(wx + 3, wy - 3, 16, 4, '#8a8478'); R(wx + 4, wy + 11, 4, 4, '#2a2a30'); R(wx + 14, wy + 11, 4, 4, '#2a2a30');
  }
  return c;
}

// 29/11 : les marches creusées de l'escalier de la carrière du haut sont peintes sur le décor déjà prêt (une seule fois chacune).
export function paintDug(canvas, hits) {
  const done = canvas.__dug ||= {}, g = canvas.getContext('2d');
  for (let i = 0; i < HAUT_STAIR_Y.length; i++) {
    if (done[i] || (hits[i] || 0) < 20) continue;
    done[i] = true;
    for (const x of HAUT_STAIR_X) { const px = x * T, py = HAUT_STAIR_Y[i] * T;
      g.fillStyle = '#a79a82'; g.fillRect(px, py, T, T); g.fillStyle = '#8e826c'; g.fillRect(px, py + T - 5, T, 3); g.fillStyle = '#c4b89e'; g.fillRect(px, py + T - 8, T, 2); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(px, py, T, 2); }
  }
}
