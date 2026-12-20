import { drawCalques, drawCalquesTool } from './calques.js';   // 05/12 : essai calques v3
import { drawDecor, decor, drawDecorOmbre } from './decors.js';
// Sprites pixel art procéduraux, ombrés et contourés, mis en cache.
import { CFG } from '../config.js';
import { CROPS } from '../data/crops.js';
import { cropProgress } from '../systems/farming.js';
import { shade, disc, canvas, outline, makeCache, groundShadow, hex6, harmonize, SHADOW } from './pixel.js';
import { rng } from '../world/map.js';
import { SHEETS } from './sheets.gen.js';
import { tenueSheet } from './tenue.js';
import { persoSheet } from './perso.js';   // 06/12 : atelier des personnages (planches du héros, parties recolorées, pièces)   // 04/12 : personnages en tenue (mannequin recoloré + chapeau + outil)   // 04/12 : planches en fichiers WebP (sheets.js = source des outils)
import { drawDoll } from './heroDoll.js';
import { drawPaperDoll } from './paperdoll.js';
import { drawFolk } from './folk.js';
const T = CFG.T;
const cache = makeCache(400);
const SHOE = '#4a2e1e', EYE = '#2a1d18';
export const WALK_N = 8;   // marche : cycle de 8 images (walkFrame 1..8, 0 = à l'arrêt)
const f4 = f => f ? [1, 2, 3, 0][(f - 1) >> 1] : 0;   // face / dos : 4 poses tirées des 8 images

/* ---------------- Personnage façon Stardew (16 × 31, contour coloré inclus : canvas 18 × 33) ---------------- */
// Grosse tête (10 × 10), yeux avec du blanc, 3 tons par couleur (lumière en haut à gauche), contour brun.
// L.body : 'h' | 'f' ; L.bottom : 'pant' | 'skirt' | 'robe' ; L.hair : 0 court, 1 long, 2 épis, 3 chignon, 4 queue, 5 couettes.
// d : 0 face, 1 dos, 3 profil droit (2 = miroir) ; f : 0 à l'arrêt, 1..8 marche.
function rawChar(c, L, d, f, blink, noArm = false) {
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(1 + x, 1 + y, w, h); };
  const S = hex6(L.skin), Sd = shade(S, .84), Sh = hex6(L.shirt), Shd = shade(Sh, .74), Shl = shade(Sh, 1.2);
  const P = hex6(L.overalls || L.pants), Pd = shade(P, .72), Pl = shade(P, 1.18), H = hex6(L.bald ? L.skin : L.hairC), Hl = shade(H, 1.4), Hd = shade(H, .7);
  const fem = L.body === 'f', robe = L.bottom === 'robe', skirt = L.bottom === 'skirt' || robe, st = L.hair, long = st === 1;
  const CH = '#8a5a32', SP = '#e8c26a', B = L.shoes || SHOE, Bl = shade(SHOE, 1.4), LIPS = '#c8586a', BLUSH = '#f0907a';
  const walking = !!f, ph = walking ? (f - 1) / WALK_N * Math.PI * 2 : 0;
  const bob = walking && Math.abs(Math.sin(ph)) > .7 ? 1 : 0;   // le corps descend quand les jambes sont écartées
  const u = (x, y, w, h, col) => r(x, y + bob, w, h, col);
  // ----- jambes et pieds
  const legs = () => {
    if (d === 3) {
      const leg = (p, dark) => { const sw = walking ? Math.round(Math.sin(p) * 2) : 0, lift = walking && -Math.cos(p) > .3 ? 1 : 0, col = skirt ? (dark ? Sd : S) : L.chaps ? (dark ? shade(CH, .8) : CH) : (dark ? Pd : P);
        r(6 + sw, 22 + bob, 3, 5 - lift, col); r(6 + sw, 27 - lift, 4, 2, dark ? shade(B, .8) : B); r(6 + sw, 27 - lift, 4, 1, Bl); if (L.spurs) r(5 + sw, 28 - lift, 1, 1, SP); };
      leg(ph + Math.PI, true); leg(ph, false); return;
    }
    const g4 = walking ? [1, 2, 3, 0][(f - 1) >> 1] : 0, l1 = g4 === 1 ? 1 : 0, l2 = g4 === 3 ? 1 : 0;
    if (skirt) { r(5, 25 - l1, 2, 2, S); r(9, 25 - l2, 2, 2, Sd); r(4, 27 - l1, 3, 2, B); r(9, 27 - l2, 3, 2, B); r(4, 27 - l1, 3, 1, Bl); return; }
    const LC = L.chaps ? CH : P;
    r(4, 22, 4, 5 - l1, LC); r(8, 22, 4, 5 - l2, L.chaps ? shade(CH, .85) : Pd); r(4, 22, 1, 5 - l1, L.chaps ? '#c99560' : Pl); r(7, 23, 1, 4 - l1, Pd);
    r(3, 27 - l1, 5, 2, B); r(8, 27 - l2, 5, 2, shade(B, .85)); r(3, 27 - l1, 5, 1, Bl); r(8, 27 - l2, 5, 1, B);   // bottes
    if (L.spurs) { r(2, 28 - l1, 1, 1, SP); r(13, 28 - l2, 1, 1, SP); }
  };
  // ----- buste, bras
  const body = () => {
    if (d === 3) {
      const a = walking ? Math.round(Math.sin(ph + Math.PI) * 2) : 0;
      if (!noArm) { /* bras arrière */ }
      u(5, 13, 6, 9, Sh); u(5, 13, 1, 9, Shl); u(10, 13, 1, 9, Shd);
      if (L.plaid) { u(5, 15, 6, 1, Shd); u(5, 18, 6, 1, Shd); u(7, 13, 1, 9, Shd); }
      if (L.coat) { u(4, 13, 7, 13, Sh); u(4, 13, 1, 13, Shl); u(10, 13, 1, 13, Shd); }
      if (L.vest) { u(5, 13, 3, 8, L.vest); u(5, 13, 1, 8, shade(L.vest, 1.15)); }
      if (L.bandana) u(8, 13, 3, 2, L.bandana);
      if (skirt) { u(4, 20, 8, 4, P); u(3, 23, 10, 2, Pd); u(4, 20, 1, 4, Pl); if (robe) { u(3, 24, 10, 2, P); u(3, 26, 10, 1, '#f4ead2'); } }
      else u(5, 21, 6, 1, Pd);
      if (!noArm) { u(7 + a, 14, 2, 6, Shd); u(7 + a, 20, 2, 2, S); }   // bras qui balance
      return;
    }
    const g4 = walking ? [1, 2, 3, 0][(f - 1) >> 1] : 0, s1 = g4 === 1 ? 1 : g4 === 3 ? -1 : 0, tw = fem ? 1 : 0;
    u(3, 13, 10, 9, Sh); u(3 + tw, 19, 1, 3, Sh); u(3, 13, 1, 7, Shl); u(4, 13, 3, 1, Shl); u(11, 14, 2, 8, Shd);
    if (fem) { u(3, 19, 1, 3, Sh); }
    if (L.plaid) { for (const y of [15, 18]) u(3, y, 10, 1, Shd); for (const x of [6, 9]) u(x, 13, 1, 9, Shd); }
    if (d === 0) { u(6, 13, 4, 1, S); u(7, 14, 2, 1, S); }   // col ouvert
    if (L.coat) { u(2, 13, 12, 14, Sh); u(2, 13, 1, 14, Shl); u(12, 13, 2, 14, Shd); if (d === 0) { u(7, 14, 2, 13, Shd); u(6, 13, 4, 1, S); } }
    if (L.vest) { const V = L.vest; if (d === 1) u(3, 13, 10, 8, V); else { u(3, 13, 3, 8, V); u(10, 13, 3, 8, V); } u(3, 13, 1, 8, shade(V, 1.15)); }
    if (L.bandana && d === 0) { u(5, 13, 6, 2, L.bandana); u(7, 15, 2, 1, L.bandana); }
    if (skirt) { u(3, 20, 10, 3, P); u(2, 23, 12, 2, Pd); u(3, 20, 1, 3, Pl); if (robe) { u(2, 24, 12, 2, P); u(1, 26, 14, 1, '#f4ead2'); for (let k = 2; k < 14; k += 3) u(k, 24, 1, 2, Pd); } }
    else u(3, 21, 10, 1, Pd);   // ceinture
    u(1, 14 + s1, 2, 6, Shd); u(1, 14 + s1, 1, 5, Sh); u(1, 20 + s1, 2, 2, S);                // bras gauche
    if (!noArm) { u(13, 14 - s1, 2, 6, Shd); u(14, 14 - s1, 1, 5, shade(Shd, .85)); u(13, 20 - s1, 2, 2, Sd); }   // bras droit
  };
  // ----- tête (8 × 10 : un peu plus petite pour garder des proportions justes)
  const head = () => {
    if (d === 3) {
      u(5, 2, 7, 9, S); u(6, 1, 5, 1, S); u(11, 4, 1, 6, Sd); u(6, 11, 5, 1, Sd); u(12, 6, 1, 2, S); u(8, 12, 2, 1, Sd);   // nez, cou
      if (blink) u(9, 7, 2, 1, EYE); else { u(9, 5, 1, 3, EYE); u(10, 5, 1, 2, '#ffffff'); }
      u(10, 9, 2, 1, fem ? LIPS : shade(S, .7)); if (!L.sad) u(8, 8, 1, 1, BLUSH);
      u(5, 0, 7, 3, H); u(4, 1, 3, 8, H); u(5, 3, 2, 3, H); u(7, 0, 3, 1, Hl); u(4, 2, 1, 6, Hd);
      if (long) u(3, 4, 3, 10, H); if (st === 4) { u(2, 3, 3, 8, H); u(2, 4, 1, 6, Hd); u(3, 3, 2, 1, '#e8c26a'); }
      if (st === 5) { u(3, 6, 2, 6, H); u(3, 6, 2, 1, '#e8c26a'); } if (st === 3) { u(2, -1, 5, 4, H); u(3, -1, 2, 1, Hl); }
      if (st === 2) { u(6, -1, 1, 1, H); u(9, -1, 1, 1, H); u(11, 0, 1, 1, H); }
      return;
    }
    u(4, 2, 8, 9, S); u(5, 1, 6, 1, S); u(5, 11, 6, 1, Sd); u(11, 3, 1, 8, Sd); u(4, 10, 1, 1, Sd);
    u(7, 12, 2, 1, Sd);   // cou
    if (d === 0) {
      if (blink) { u(5, 7, 2, 1, EYE); u(9, 7, 2, 1, EYE); }
      else { u(5, 5, 1, 3, '#ffffff'); u(6, 5, 1, 3, EYE); u(9, 5, 1, 3, EYE); u(10, 5, 1, 3, '#ffffff'); u(6, 5, 1, 1, '#5a4a6a'); u(9, 5, 1, 1, '#5a4a6a'); if (fem) { u(5, 4, 2, 1, EYE); u(9, 4, 2, 1, EYE); } }
      if (L.sad) { u(5, 4, 2, 1, Hd); u(9, 4, 2, 1, Hd); u(7, 9, 2, 1, shade(S, .62)); u(6, 10, 1, 1, shade(S, .7)); u(9, 10, 1, 1, shade(S, .7)); }
      else { u(7, 9, 2, 1, fem ? LIPS : shade(S, .66)); u(5, 8, 1, 1, BLUSH); u(10, 8, 1, 1, BLUSH); }
    }
    if (d === 1) { u(4, 0, 8, 11, H); u(5, 1, 3, 2, Hl); u(11, 2, 1, 9, Hd); if (long) u(4, 11, 8, 5, H); if (st === 4) { u(7, 10, 2, 7, H); u(7, 10, 2, 1, '#e8c26a'); } if (st === 3) { u(6, -2, 4, 3, H); u(7, -2, 2, 1, Hl); } if (st === 5) { u(1, 5, 2, 7, H); u(13, 5, 2, 7, H); } return; }
    u(4, 0, 8, 3, H); u(3, 2, 2, 5, H); u(11, 2, 2, 5, H); u(5, 3, 2, 1, H); u(9, 3, 2, 1, H); u(7, 3, 2, 1, H);   // frange
    u(6, 0, 3, 1, Hl); u(5, 1, 2, 1, Hl); u(12, 3, 1, 4, Hd);
    if (long) { u(2, 5, 3, 10, H); u(11, 5, 3, 10, H); u(2, 5, 1, 10, Hd); u(13, 5, 1, 10, Hd); }
    if (st === 2) { u(5, -1, 1, 1, H); u(7, -1, 2, 1, H); u(10, -1, 1, 1, H); }
    if (st === 3) { u(6, -2, 4, 3, H); u(7, -2, 2, 1, Hl); }
    if (st === 4) { u(12, 4, 2, 7, H); u(13, 4, 1, 7, Hd); }
    if (st === 5) { u(1, 5, 2, 7, H); u(13, 5, 2, 7, H); u(1, 5, 2, 1, '#e8c26a'); u(13, 5, 2, 1, '#e8c26a'); }
  };
  // ----- détails des tenues (d'après la planche de personnages de l'utilisateur, 17/11)
  const extras = () => {
    const front = d === 0, side = d === 3, X = side ? 5 : 3, W = side ? 6 : 10;
    if (L.stout) { if (!side) { u(2, 14, 1, 8, Sh); u(13, 14, 1, 8, Shd); r(3, 22, 1, 5, P); r(12, 22, 1, 5, Pd); } }   // carrure large
    if (L.tank) { if (!side) { u(1, 14, 2, 7, L.muscle ? S : S); u(13, 14, 2, 7, Sd); u(1, 14, 1, 7, shade(S, 1.08)); if (L.muscle) { u(0, 15, 1, 5, S); u(15, 15, 1, 5, Sd); } } else u(7, 14, 2, 6, S); }   // bras nus
    if (L.bandage) { if (!side) { u(1, 19, 2, 2, '#f4f0e6'); u(13, 19, 2, 2, '#e4ddd0'); } }
    if (L.jacket) { const J = L.jacket, Jd = shade(J, .72), Jl = shade(J, 1.2);   // veste / sweat ouvert sur le haut
      if (side) { u(5, 13, 6, 9, J); u(5, 13, 1, 9, Jl); u(7, 14, 2, 6, Jd); }
      else if (front) { u(3, 13, 3, 9, J); u(10, 13, 3, 9, J); u(3, 13, 1, 9, Jl); u(12, 13, 1, 9, Jd); u(1, 14, 2, 7, J); u(13, 14, 2, 7, Jd); u(5, 12, 6, 1, J); u(5, 21, 1, 1, Jd); u(10, 21, 1, 1, Jd); }
      else { u(3, 13, 10, 9, J); u(4, 12, 8, 2, Jd); u(1, 14, 2, 7, J); u(13, 14, 2, 7, Jd); } }
    if (L.knit) { for (let y = 14; y < 22; y += 2) u(X, y, W, 1, Shd); if (!side) { u(5, 12, 6, 2, Sh); u(5, 12, 6, 1, Shl); } }   // pull en maille, col roulé
    if (L.overalls) { const O = L.overalls, Od = shade(O, .72);   // salopette
      if (front) { u(5, 16, 6, 6, O); u(5, 13, 1, 3, O); u(10, 13, 1, 3, O); u(5, 16, 1, 1, '#e8c26a'); u(10, 16, 1, 1, '#e8c26a'); u(7, 17, 2, 2, Od); }
      else if (d === 1) { u(5, 13, 1, 4, O); u(10, 13, 1, 4, O); u(6, 16, 4, 1, O); u(3, 18, 10, 4, O); }
      else { u(6, 13, 1, 4, O); u(5, 16, 6, 6, O); } }
    if (L.apron) { const A = L.apron;   // tablier de cuir
      if (front) { u(4, 15, 8, 10, A); u(4, 15, 1, 10, shade(A, 1.15)); u(5, 13, 1, 2, A); u(10, 13, 1, 2, A); u(6, 18, 4, 2, shade(A, .78)); }
      else if (side) u(9, 15, 3, 10, A); }
    if (L.suspenders && !side) { u(5, 13, 1, 9, L.suspenders); u(10, 13, 1, 9, L.suspenders); }
    if (L.towel && !side) { u(10, 12, 3, 6, '#f4f4ee'); u(10, 14, 3, 1, '#a8c0d8'); u(12, 12, 1, 6, '#d8d8d0'); }
    if (L.stetho && front) { u(5, 13, 1, 3, '#8a8f96'); u(10, 13, 1, 3, '#8a8f96'); u(6, 16, 4, 1, '#8a8f96'); u(7, 17, 1, 3, '#8a8f96'); u(6, 20, 3, 2, '#c2c6cc'); }
    if (L.buttons && front) { for (const y of [14, 16, 18, 20]) { u(6, y, 1, 1, shade(Sh, .7)); u(9, y, 1, 1, shade(Sh, .7)); } u(3, 13, 10, 1, shade(Sh, .9)); }   // veste de chef croisée
    if (L.toolbelt) { u(X, 21, W, 1, '#4a2e1a'); if (!side) { u(3, 21, 2, 3, '#8a5a32'); u(11, 21, 2, 3, '#8a5a32'); u(12, 22, 1, 2, '#c2c6cc'); } else u(9, 21, 2, 3, '#8a5a32'); }
    if (L.checkPants && !skirt) { const g4 = walking ? [1, 2, 3, 0][(f - 1) >> 1] : 0; if (!side) for (let y = 22; y < 27; y += 2) { r(4, y, 8, 1, shade(P, 1.35)); } for (const x of side ? [7] : [5, 9]) r(x, 22, 1, 5, shade(P, 1.35)); }
    if (L.fur && L.coat) { if (!side) { u(2, 12, 12, 2, L.fur); u(6, 14, 1, 13, L.fur); u(9, 14, 1, 13, L.fur); u(2, 25, 12, 2, L.fur); } else { u(4, 12, 7, 2, L.fur); u(4, 25, 7, 2, L.fur); } }
    // visage : barbe, moustache, masque
    if (L.beard) { const Bd = L.beard; if (front) { u(4, 8, 8, 4, Bd); u(5, 12, 6, 1, Bd); u(7, 9, 2, 1, '#8a3a2a'); u(4, 7, 1, 1, Bd); u(11, 7, 1, 1, Bd); } else if (side) { u(6, 8, 6, 4, Bd); u(7, 12, 4, 1, Bd); } }
    if (L.mustache) { if (front) { u(5, 8, 6, 1, L.mustache); u(5, 9, 1, 1, L.mustache); u(10, 9, 1, 1, L.mustache); } else if (side) u(10, 8, 3, 1, L.mustache); }
    if (L.mask) { const M = L.mask; if (front) { u(4, 7, 8, 5, M); u(5, 12, 6, 1, M); u(5, 8, 6, 1, shade(M, 1.3)); } else if (side) { u(7, 7, 6, 5, M); } }   // foulard qui cache le bas du visage
    if (L.pipe && (front || side)) { u(side ? 12 : 10, 9, 3, 1, '#5a3a22'); u(side ? 14 : 12, 7, 2, 2, '#5a3a22'); }
    if (L.pencil && L.hair === 3) u(9, -3, 4, 1, '#f2c832');
    if (L.hood) { const Hc = shade(Sh, .8); if (front) { u(4, 12, 8, 2, Hc); u(7, 14, 1, 3, '#f4f4f0'); u(8, 14, 1, 3, '#f4f4f0'); u(5, 18, 6, 3, Hc); } else if (d === 1) { u(4, 11, 8, 4, Hc); u(5, 11, 6, 1, shade(Sh, 1.1)); } else u(4, 12, 4, 3, Hc); }   // sweat à capuche, poche
    if (L.gloves) { const G = L.gloves; if (!side) { u(1, 20, 2, 2, G); u(13, 20, 2, 2, G); } else u(7, 20, 2, 2, G); }
    if (L.apronFlowers && L.apron && front) for (const [x, y, c2] of [[5, 17, '#e07ab0'], [8, 19, '#6aa84a'], [10, 16, '#e8c04a'], [6, 22, '#e07ab0'], [9, 23, '#6aa84a']]) u(x, y, 1, 1, c2);
    if (false && L.backpack) { const Bp = L.backpack, Bd = shade(Bp, .72);   // 27/11 (soir) : plus de sac à dos (il en restait un bout sur certains dessins)
      if (d === 1) { u(4, 13, 8, 8, Bp); u(4, 13, 8, 1, shade(Bp, 1.2)); u(5, 16, 6, 3, Bd); u(7, 17, 2, 1, '#e8c26a'); }
      else if (side) { u(2, 13, 3, 8, Bp); u(2, 13, 1, 8, Bd); }
      else { u(3, 13, 1, 6, Bd); u(12, 13, 1, 6, Bd); } }
  };
  legs(); body(); head(); extras();
}

function charSprite(L, d, f, blink, noArm = false) {
  const k = (noArm ? 'n' : 'c') + JSON.stringify(L) + d + f + blink;   // toutes les pièces de la tenue
  return cache(k, () => {
    const s = canvas(18, 33), c = s.getContext('2d');
    if (d === 2) { c.translate(18, 0); c.scale(-1, 1); }
    rawChar(c, L, d === 2 ? 3 : d, f, blink, noArm);
    if (L.hat) drawHat(c, L, d === 2 ? 3 : d, f);
    return outline(s, shade(hex6(L.hairC || '#5a3a22'), .45));   // contour coloré (teinte des cheveux, jamais noir)
  });
}

// Farmwest (7e) : chapeaux western — 'cowboy' (bords relevés, ruban), 'melon' (rond, noir), 'paille'.
export const HATS = { cowboy: ['#8a5a32', '#6a4426', '#3a2a20'], melon: ['#2a2630', '#1a1820', '#8a2a2a'], paille: ['#e6c870', '#c9a84a', '#a83a2a'], blanc: ['#f2ead8', '#d8ccb0', '#8a2a2a'], large: ['#24222a', '#18161c', '#3a3640'], cap: ['#3a5a9a', '#f2ead8', '#2a3a6a'], plat: ['#6a6a6e', '#4a4a50', '#2a2a2e'], toque: ['#ffffff', '#e4e4ea', '#c8c8d0'], bandeau: ['#2a2a2e', '#1a1a1e', '#3a3a40'], haut: ['#2a2428', '#1a161a', '#6a2a2a'] };
function drawHat(c, L, d, f) {
  const [A, Bc, rib] = HATS[L.hat] || HATS.cowboy, r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(1 + x, 1 + y, w, h); };
  const ph = f ? (f - 1) / WALK_N * Math.PI * 2 : 0, by = f && Math.abs(Math.sin(ph)) > .7 ? 1 : 0;
  if (L.hat === 'large') { r(-2, 2 + by, 20, 2, Bc); r(-2, 2 + by, 20, 1, shade(A, 1.4)); r(3, -3 + by, 10, 5, A); r(4, -4 + by, 8, 1, A); r(3, 0 + by, 10, 1, rib); r(4, -3 + by, 2, 2, shade(A, 1.5)); return; }   // grand chapeau noir (Myst)
  if (L.hat === 'cap') { r(3, -1 + by, 10, 4, A); r(4, -2 + by, 8, 1, A); r(4, -1 + by, 3, 1, shade(A, 1.3)); if (d === 0) { r(5, 0 + by, 6, 2, Bc); r(7, 0 + by, 2, 1, rib); r(3, 3 + by, 10, 1, shade(A, .7)); } else if (d === 3) r(11, 2 + by, 4, 1, shade(A, .7)); return; }   // casquette (Ed)
  if (L.hat === 'plat') { r(3, -1 + by, 10, 3, A); r(2, 0 + by, 12, 2, A); r(4, -1 + by, 4, 1, shade(A, 1.35)); for (let k = 3; k < 13; k += 2) r(k, 0 + by, 1, 1, Bc); if (d !== 1) r(d === 3 ? 10 : 3, 2 + by, d === 3 ? 5 : 10, 1, Bc); return; }   // casquette plate (Harry)
  if (L.hat === 'toque') { r(4, -7 + by, 8, 7, A); r(3, -6 + by, 10, 5, A); r(3, -6 + by, 3, 3, '#ffffff'); r(9, -5 + by, 3, 4, Bc); r(4, 0 + by, 8, 2, Bc); r(4, 0 + by, 8, 1, rib); return; }   // toque de chef (Remy)
  if (L.hat === 'bandeau') { r(3, 3 + by, 10, 2, A); r(3, 3 + by, 10, 1, shade(A, 1.12)); if (d !== 0) { r(d === 3 ? 3 : 7, 4 + by, 2, 3, Bc); } return; }   // bandeau (Igor)
  if (L.hat === 'haut') { r(2, 2 + by, 12, 1, Bc); r(4, -7 + by, 8, 9, A); r(4, -7 + by, 8, 1, shade(A, 1.4)); r(4, 0 + by, 8, 1, rib); r(5, -6 + by, 1, 6, shade(A, 1.5)); return; }   // haut-de-forme (cocher)
  if (L.hat === 'melon') { r(3, 2 + by, 10, 1, A); r(4, -2 + by, 8, 4, A); r(5, -3 + by, 6, 1, A); r(4, 1 + by, 8, 1, rib); r(5, -2 + by, 2, 1, shade(A, 1.7)); return; }
  if (d === 3) { r(1, 2 + by, 14, 1, Bc); r(1, 1 + by, 1, 1, Bc); r(14, 1 + by, 1, 1, Bc); r(4, -2 + by, 9, 4, A); r(6, -3 + by, 5, 1, A); r(4, 1 + by, 9, 1, rib); r(5, -2 + by, 2, 1, shade(A, 1.3)); return; }
  r(1, 2 + by, 14, 1, Bc); r(1, 1 + by, 1, 1, Bc); r(14, 1 + by, 1, 1, Bc); r(4, -2 + by, 8, 4, A); r(4, -3 + by, 3, 1, A); r(9, -3 + by, 3, 1, A); r(3, 1 + by, 10, 1, rib); r(4, -2 + by, 2, 1, shade(A, 1.3));
}
// ox, oy : coin haut-gauche de l'ancien gabarit 12 × 20 (les pieds en oy + 18). t : horloge pour le clignement.
// Planches de sprites (personnages dessinés d'après la planche de référence) : chargées une fois, ramenées à la palette.
const SHEET_IMG = {}, SHEET_RETRY_MS = 15000;   // 💡 délai avant de redemander une planche qui n'a pas pu se charger
function sheetImage(name) {
  if (SHEET_IMG[name] !== undefined) return SHEET_IMG[name];
  SHEET_IMG[name] = null;
  if (typeof Image === 'undefined' || !SHEETS[name]) return null;
  const im = new Image();
  im.onload = () => { SHEET_IMG[name] = im; };   // (pas ramenée à la palette : elle perdait le crème et le bordeaux)
  im.onerror = () => setTimeout(() => { if (SHEET_IMG[name] === null) delete SHEET_IMG[name]; }, SHEET_RETRY_MS);   // 07/12 (soir) : réseau instable : on la redemande plus tard
  im.src = SHEETS[name].url;
  return null;
}
// 20/11 : toutes les planches sont chargées dès le démarrage (sinon, à sa première apparition, un personnage s'affichait
// un instant avec le dessin de secours, le temps que sa planche se charge).
export function preloadSheets() {
  for (const name in SHEETS) { sheetImage(name); const S = SHEETS[name]; if (S.mask && typeof Image !== 'undefined' && !S._maskIm) S._maskIm = Object.assign(new Image(), { src: S.mask }); }
}
// 20/11 : profil droit = miroir du profil gauche, préparé une seule fois par planche (et par couleur de cheveux) au lieu
// d'un retournement à chaque image et pour chaque personnage.
const MIRRORED = new Map();
function mirrored(key, img, sw, sh) {
  let m = MIRRORED.get(key); if (m && m.src === img) return m.cv;
  const w = img.width || img.naturalWidth, h = img.height || img.naturalHeight, cv = canvas(w, h), k = cv.getContext('2d');
  for (let x = 0; x + sw <= w; x += sw) { k.save(); k.translate(x * 2 + sw, 0); k.scale(-1, 1); k.drawImage(img, x, 0, sw, h, x, 0, sw, h); k.restore(); }
  MIRRORED.set(key, { src: img, cv }); return cv;
}
// Dessine l'image (col, row) d'une planche ; d === 3 → profil droit (miroir préparé).
function drawCell(c, key, img, S, col, row, d, x, y) {
  const src = d === 3 ? mirrored(key, img, S.sw, S.sh) : img;
  c.drawImage(src, col * S.sw, row * S.sh, S.sw, S.sh, x, y, S.fw, S.fh);
}
// 19/11 : le héros et l'héroïne viennent des planches fournies par l'utilisateur (tools/hero-sheets.py), avec ou sans sac à dos.
// Les cheveux se recolorent (masque des cheveux, teinte choisie modulée par la lumière d'origine). Une pose toutes les 150 ms.
export const HERO_SHEET_MS = 150;
// 24/11 (règle de l’utilisateur) : un personnage arrêté se tient debout, jambes droites, quelle que soit son orientation.
// Les planches n'ont que des pas : tools/stand-frames.py ajoute une 5e colonne « debout » (champ stand de la planche).
export const standCol = S => S.stand ?? 0;
export const HERO_HAIR = ['', '#2a2026', '#4a2c1a', '#d8a850', '#b8482a', '#e8e0d0', '#6a6a72', '#3a5a9a'];   // '' = naturel
export const heroSheetName = L => { const sx = L.body === 'f' ? 'f' : 'h', m = 'hero_' + sx + (L.model || '') + '_n'; return L.model && SHEETS[m] ? m : 'hero_' + sx + '_n'; };   // 27/11 : modèle de héros au choix (L.model : '' classique, 'v' vagabond)   // 21/11 (décision de l'utilisateur) : plus de sac à dos sur les héros, une seule planche par personnage
const HERO_RECOLOR = new Map();
const hexHsl = hex => { const c = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16) / 255), mx = Math.max(...c), mn = Math.min(...c), l = (mx + mn) / 2, dd = mx - mn;
  if (!dd) return [0, 0, l]; const s = dd / (1 - Math.abs(2 * l - 1)); let h = mx === c[0] ? ((c[1] - c[2]) / dd) % 6 : mx === c[1] ? (c[2] - c[0]) / dd + 2 : (c[0] - c[1]) / dd + 4; return [h * 60, s, l]; };
const hslRgb = (h, s, l) => { h = ((h % 360) + 360) % 360; const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return [r, g, b].map(v => Math.round((v + m) * 255)); };
export { hexHsl, hslRgb };
export const DEFAULT_SKIN = '#f4c8a0';   // teinte de peau des planches hero_* (on ne recolore que si on en choisit une autre)
export const DEFAULT_SHIRT = '#c0342e', DEFAULT_OVERALLS = '#3f62a8';   // chemise rouge à carreaux et salopette bleue des planches
// 26/11 (demande de l'utilisateur) : zones de la planche du héros, reconnues à leur couleur (sans refaire les planches) :
// peau (chaude, claire), chemise (rouge), salopette (bleue). Les cheveux, eux, ont leur masque.
const isSkinPx = (r, g, b) => r > 150 && g > 95 && r >= b && r - b > 22 && r - g < 95 && r - g > 4;
const isShirtPx = (r, g, b) => r - g > 40 && r > 95 && r > b + 30;
const isOverallPx = (r, g, b) => b > r + 8 && r * .3 + g * .59 + b * .11 >= 35;
export const heroColors = L => ({ hairC: L.hairC && HERO_HAIR.includes(L.hairC) ? L.hairC : '', skin: L.skin || '', shirt: L.shirt || '', overalls: L.extraC || '', eye: L.eye || '' });   // 27/11 (lot 6) : yeux (vide = ceux de la planche)
// 27/11 (lot 6 du patch 0.3.0, [1]) : la couleur des yeux est indépendante de celle des cheveux. Un œil = pixel coloré entouré
// de peau, de couleur éloignée de celles des cheveux (un sourcil, brun comme les cheveux, n'en est pas un). Un œil n'est jamais
// recoloré comme un cheveu (même s'il est dans le masque), et un cheveu jamais comme un œil.
// Recoloration pure (sans canvas) : d = pixels RGBA, m = masque des cheveux (RGBA, rouge > 128) ou null. Renvoie les pixels.
export function recolorHero(d, w, h, m, C) {
  const want = c => c && c.toLowerCase();
  const doHair = !!C.hairC && !!m, doSkin = !!C.skin && want(C.skin) !== DEFAULT_SKIN, doShirt = !!C.shirt && want(C.shirt) !== DEFAULT_SHIRT, doOver = !!C.overalls && want(C.overalls) !== DEFAULT_OVERALLS, doEye = !!C.eye;
  const lum = i => d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, inHair = i => m && m[i] > 128;
  const skinAt = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return false; const k = (y * w + x) * 4; return d[k + 3] && isSkinPx(d[k], d[k + 1], d[k + 2]) && !(m && m[k] > 128); };
  const inFace = i => { const p = i / 4, x = p % w, y = (p / w) | 0; let n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && skinAt(x + a, y + b)) n++; return n >= 4; };   // un œil, un sourcil : entouré de peau
  const nearHair = i => { if (!m) return false; const p = i / 4, x = p % w, y = (p / w) | 0; let n = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < w && Y < h && m[(Y * w + X) * 4] > 128) n++; } return n >= 3; };   // mèche hors du masque
  // un œil : pixel coloré (iris, pupille) collé au reflet blanc de l'œil, ce reflet étant dans le visage (de la peau tout près)
  const white = k => d[k + 3] && Math.min(d[k], d[k + 1], d[k + 2]) > 195;
  const skinNear = (x, y, r) => { let n = 0; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (skinAt(x + a, y + b)) n++; return n; };
  const isEye = i => { const r = d[i], gg = d[i + 1], b = d[i + 2]; if (isSkinPx(r, gg, b) || white(i) || lum(i) < 15) return false;
    const p = i / 4, x = p % w, y = (p / w) | 0;
    for (let bb = -1; bb <= 1; bb++) for (let aa = -1; aa <= 1; aa++) { const X = x + aa, Y = y + bb; if ((aa || bb) && X >= 0 && Y >= 0 && X < w && Y < h) { const k = (Y * w + X) * 4; if (white(k) && !(m && m[k] > 128) && skinNear(X, Y, 2) >= 3) return true; } }
    return false; };
  const zoneOf = i => { if (isEye(i)) return doEye ? 4 : -1; if (inHair(i)) return doHair ? 0 : -1; const r = d[i], gg = d[i + 1], b = d[i + 2];
    if (isSkinPx(r, gg, b)) return doSkin ? 1 : -1; if (lum(i) < 40) return -1; if (doShirt && isShirtPx(r, gg, b) && !inFace(i) && !nearHair(i)) return 2; if (doOver && isOverallPx(r, gg, b) && !inFace(i) && !nearHair(i)) return 3; return -1; };
  const cols = [doHair ? C.hairC : null, doSkin ? C.skin : null, doShirt ? C.shirt : null, doOver ? C.overalls : null, doEye ? C.eye : null], lift = [null, .5, .55, .5, .5];
  const zone = new Int8Array(w * h).fill(-1), lo = [255, 255, 255, 255, 255], hi = [0, 0, 0, 0, 0];
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const z = zoneOf(i); if (z < 0 || !cols[z]) continue; zone[i / 4] = z; const l = lum(i); if (l < lo[z]) lo[z] = l; if (l > hi[z]) hi[z] = l; }
  const HSL = cols.map(c => c ? hexHsl(c) : null), out = new Uint8ClampedArray(d);
  const band = (i, z) => { const [H, Sa, Li] = HSL[z], t = (lum(i) - lo[z]) / Math.max(1, hi[z] - lo[z]), lf = lift[z] ?? (Li > .8 ? .34 : .46), L2 = Math.max(.06, Math.min(.96, Li + (t - .55) * lf)), S2 = Math.min(1, Sa * (1.08 - t * .25)); return hslRgb(H - (1 - t) * 8, S2, L2); };
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const z = zone[i / 4]; if (z >= 0) { const [r, gg, b] = band(i, z); out[i] = r; out[i + 1] = gg; out[i + 2] = b; continue; }
    if (doHair && lum(i) < 72 && !inFace(i)) { const p = i / 4, x = p % w, y = (p / w) | 0;   // contour touchant les cheveux : teinte foncée de la couleur choisie (pas la pupille)
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => { const X = x + a, Y = y + c; return X >= 0 && Y >= 0 && X < w && Y < h && m[(Y * w + X) * 4] > 128; })) {
        const [hH, hSa, hLi] = HSL[0]; const [r, gg, b] = hslRgb(hH, Math.min(1, hSa * .7), Math.max(.08, Math.min(.24, hLi * .3))); out[i] = r; out[i + 1] = gg; out[i + 2] = b; } }
  }
  return out;
}
function heroSheetImage(name, L = {}) {
  const base = sheetImage(name); if (!base || !base.complete || !base.naturalWidth) return base && base.complete ? base : null;
  const C = heroColors(L), want = c => c && c.toLowerCase();
  const doHair = !!C.hairC, doSkin = !!C.skin && want(C.skin) !== DEFAULT_SKIN, doShirt = !!C.shirt && want(C.shirt) !== DEFAULT_SHIRT, doOver = !!C.overalls && want(C.overalls) !== DEFAULT_OVERALLS, doEye = !!C.eye;
  if (!doHair && !doSkin && !doShirt && !doOver && !doEye) return base;
  const key = [name, doHair ? C.hairC : '', doSkin ? C.skin : '', doShirt ? C.shirt : '', doOver ? C.overalls : '', doEye ? C.eye : ''].join('|'); if (HERO_RECOLOR.has(key)) return HERO_RECOLOR.get(key);
  const S = SHEETS[name];
  const w = base.naturalWidth, h = base.naturalHeight, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(base, 0, 0); const im = g.getImageData(0, 0, w, h);
  let m = null;
  if (S.mask) { const mk = S._maskIm || (S._maskIm = Object.assign(new Image(), { src: S.mask }));
    if (mk.complete && mk.naturalWidth) { const mc = document.createElement('canvas'); mc.width = w; mc.height = h; const mg = mc.getContext('2d'); mg.drawImage(mk, 0, 0); m = mg.getImageData(0, 0, w, h).data; }
    else return base; }   // masque pas encore chargé : on réessaiera à l'image suivante (rien n'est gardé)
  im.data.set(recolorHero(im.data, w, h, m, C));
  g.putImageData(im, 0, 0); HERO_RECOLOR.set(key, cv); return cv;
}
const heroKey = (name, L) => { const C = heroColors(L); return name + C.hairC + C.skin + C.shirt + C.overalls + C.eye; };
// 19/11 : coup de pioche dessiné d'après la planche fournie (héroïne pour l'instant) : levée haute, levée, frappe.
export const heroToolSheet = (L, tool = 'pick') => { if (L.calques) return tool === 'pick' || tool === 'axe' ? 'calques' : null;   // 05/12 : essai calques v3
  if (L.perso) return tool === 'pick' || tool === 'axe' ? 'perso' : null;   // 06/12 : atelier, gestes des planches du héros
  if (L.tenue) return null;   // 04/12 : en tenue, pas de geste dessiné pour l'instant (outil dessiné par le code)
  const n = 'hero_' + (L.body === 'f' ? 'f' : 'h') + (L.model || '') + '_' + tool; return (L.hero || L.doll) && !L.avance && SHEETS[n] ? n : null; };   // 05/12 : personnalisation avancée → dessin par le code   // 27/11 : un autre modèle sans sa planche d'outil → outil dessiné par le code (jamais le geste de l'autre personnage)   // 19/11 : pioche, hache
export function drawHeroPick(c, ox, oy, L, d, p, tool = 'pick') {
  if (L.calques) return drawCalquesTool(c, ox, oy, L, d, p);   // 05/12
  if (L.perso) { const R = persoSheet(L.perso, tool === 'axe' ? 'hache' : 'pioche', SHEETS); if (!R) return false;
    const col = p < .3 ? 0 : p < .55 ? 1 : 2, row = d === 0 ? 0 : d === 1 ? 1 : 2;
    drawCell(c, R.key, R.img, R.S, col, row, d, Math.round(ox + 6 - R.S.fw / 2), oy + 20 - R.S.fh); return true; }
  const name = heroToolSheet(L, tool), S = SHEETS[name], img = name && heroSheetImage(name, L); if (!img) return false;
  const col = p < .3 ? 0 : p < .55 ? 1 : 2, row = d === 0 ? 0 : d === 1 ? 1 : 2, x = Math.round(ox + 6 - S.fw / 2), y = oy + 20 - S.fh;
  drawCell(c, heroKey(name, L), img, S, col, row, d, x, y);
  return true;
}
const PROFIL_OK = {};   // 02/12 : vagabond aussi corrigé à la source (heros-vagabond-v2.png) ;   // 02/12 : mécano retirée (planche source corrigée, heroine-mecano-v2.png) ;   // vagabond et mécano de profil : les images 1 et 3 de la planche ont le torse tourné de dos
// 29/11 : pour ces deux-là, le cycle de profil est : pas (image 0), passage, pas (image 2), passage. Le passage est l'image « debout »
// (5e colonne : mêmes jambes jointes, même profil, bras le long du corps), levée d'un pixel. Tout vient de la planche d'origine.
// 30/11 : dans l'image « debout » de ces deux planches, les pieds pointent vers l'arrière (le visage regarde à gauche, les bouts de
// bottes à droite). On retourne les jambes seulement (de la hanche aux bottes) dans une copie de la planche, calculée une fois.
const STAND_FIX = { hero_hv_n: [33, 5, 23], hero_fm_n: [33, 8, 19] };   // [ligne des hanches, x début, x fin] dans l'image
const STAND_FIXED = new Map();
function standFixed(name, key, img, S) {
  if (STAND_FIXED.has(key)) return STAND_FIXED.get(key);
  let out = img;
  try {
    const [hy, x0, x1] = STAND_FIX[name], cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0);
    const ox = standCol(S) * S.sw, oy = 2 * S.sh + hy, w = x1 - x0, h = S.sh - hy;
    g.clearRect(ox + x0, oy, w, h); g.save(); g.translate(ox + x0 + w, oy); g.scale(-1, 1); g.drawImage(img, ox + x0, oy, w, h, 0, 0, w, h); g.restore();
    out = cv;
  } catch { /* hors navigateur (tests) : image d'origine */ }
  STAND_FIXED.set(key, out); return out;
}
function drawHeroPlanche(c, ox, oy, L, d, f, t = 0) {
  if (L.perso) { const R = persoSheet(L.perso, 'marche', SHEETS);   // 06/12 : atelier ; tant que la planche charge, planche habituelle
    if (R) { const row = d === 0 ? 0 : d === 1 ? 1 : 2, col = f ? Math.floor(t / HERO_SHEET_MS) % 4 : standCol(R.S);   // 07/12 : l'image « debout » des planches est déjà dans le bon sens (STAND_FIX ne sert plus : il retournait le vagabond)
      drawCell(c, R.key, R.img, R.S, col, row, d, Math.round(ox + 6 - R.S.fw / 2), oy + 20 - R.S.fh); return true; } }
  if (L.tenue) { const R = tenueSheet(L.tenue);   // 04/12 : tenue personnalisée ; tant que le mannequin charge, planche habituelle
    if (R) { const row = d === 0 ? 0 : d === 1 ? 1 : 2, col = f ? Math.floor(t / HERO_SHEET_MS) % 4 : standCol(R.S);
      drawCell(c, R.key, R.img, R.S, col, row, d, Math.round(ox + 6 - R.S.fw / 2), oy + 20 - R.S.fh); return true; } }
  const name = heroSheetName(L), S = SHEETS[name]; if (!S) return false;
  const img = heroSheetImage(name, L); if (!img) return false;
  const row = d === 0 ? 0 : d === 1 ? 1 : 2, cut = row === 2 && PROFIL_OK[name], x = Math.round(ox + 6 - S.fw / 2), y = oy + 20 - S.fh, key = heroKey(name, L);
  if (cut) {
    const p = f ? Math.floor(t / HERO_SHEET_MS) % 4 : 1;
    if (p % 2 === 0) drawCell(c, key, img, S, p, row, d, x, y);
    else drawCell(c, key + '#d', standFixed(name, key, img, S), S, standCol(S), row, d, x, y - (f ? 1 : 0));
    return true;
  }
  const col = f ? Math.floor(t / HERO_SHEET_MS) % 4 : standCol(S);
  drawCell(c, key, img, S, col, row, d, x, y);
  return true;
}
function drawNpcPlanche(c, ox, oy, L, d, f, t = 0) {
  const S = SHEETS[L.planche], img = S && sheetImage(L.planche); if (!img) return false;
  // 19/12 (essai, l'utilisateur) : L.boite : il boite : pas inégal (on reste plus longtemps sur la bonne jambe) et le corps plonge d'un pixel sur la mauvaise
  const BOITE = [0, 0, 1, 2, 3, 3], k = Math.floor(t / (L.boite ? HERO_SHEET_MS * .8 : HERO_SHEET_MS)), col = f ? (L.boite ? BOITE[k % 6] : k % 4) : standCol(S), row = d === 0 ? 0 : d === 1 ? 1 : 2, x = Math.round(ox + 6 - S.fw / 2), y = oy + 20 - S.fh + (L.boite && f && col === 2 ? 1 : 0);
  drawCell(c, L.planche, img, S, col, row, d, x, y);
  return true;
}
function drawSheet(c, ox, oy, L, d, f) {
  const img = sheetImage(L.sheet); if (!img) return false;
  const S = SHEETS[L.sheet], n = S.n || 4, col = f ? ((f - 1) * n / WALK_N | 0) % n : 0, row = d === 0 ? 0 : d === 1 ? 1 : 2;
  const x = Math.round(ox + 6 - S.fw / 2), y = oy + 19 - S.fh;
  const sw = S.sw || S.fw, sh = S.sh || S.fh;   // planche haute définition (sw × sh par image) affichée à fw × fh pixels du monde
  if (d === 3) { c.save(); c.translate(x + S.fw, y); c.scale(-1, 1); c.drawImage(img, col * sw, row * sh, sw, sh, 0, 0, S.fw, S.fh); c.restore(); }   // profil droit = miroir
  else c.drawImage(img, col * sw, row * sh, sw, sh, x, y, S.fw, S.fh);
  return true;
}
// 27/11 (soir) : l'ancien héros recoloré depuis la planche « heros » (avec sac à dos) est retiré : le héros vient de ses planches (hero_h / hero_f, modèles 2).
export function drawChar(c, ox, oy, L, d, f, t = 0, noArm = false) {
  groundShadow(c, ox + 6, oy + 19, L.stout || L.muscle ? 9 : L.kid ? 6 : 7, 2);
  if (L.calques && drawCalques(c, ox, oy, L, d, f, t, HERO_SHEET_MS)) return;   // 05/12 : essai « calques v3 » (pièces Gemini assemblées)
  if ((L.hero || L.doll) && !L.avance && !L.calques && drawHeroPlanche(c, ox, oy, L, d, f, t)) return;   // 05/12 : en personnalisation avancée, le héros est dessiné par le code (folk.js), pièce par pièce
  if (L.planche && drawNpcPlanche(c, ox, oy, L, d, f, t)) return;   // 19/11 : habitants d'après les nouvelles planches (Luna, Manu)   // 19/11 : héros / héroïne d'après les planches fournies
  if (!L.oldDraw && drawFolk(c, ox, oy, L, d, f)) return;   // 18/11 (soir) : personnages en « pixel moderne » (src/render/folk.js)
  if (!L.oldDraw && drawPaperDoll(c, ox, oy, L, d, f)) return;   // 18/11 : tout le monde en poupée dessinée par le code (src/render/paperdoll.js)
  if (L.sheet && drawSheet(c, ox, oy, L, d, f)) return;
  if (L.doll) { drawDoll(c, ox, oy, L, d, f); return; }   // héros : poupée de sprites (calques)
     // héros : planche recolorée   // planche de sprites si elle existe
  const blink = (t % 4200) < 130, spr = charSprite(L, d, f || 0, blink, noArm), x = ox - 3, y = oy - 12;
  if (L.kid) {   // enfant : tête entière, buste et jambes raccourcis
    c.drawImage(spr, 0, 0, 18, 15, x, y + 6, 18, 15);
    c.drawImage(spr, 0, 20, 18, 13, x, y + 20, 18, 13);
  } else if (L.tall) {   // grand : buste allongé de 3 pixels
    c.drawImage(spr, 0, 0, 18, 20, x, y - 3, 18, 20);
    c.drawImage(spr, 0, 17, 18, 16, x, y + 17, 18, 16);
  } else c.drawImage(spr, x, y);
}

/* ---------------- Icônes pixel des outils (roues, bouton d'action) ---------------- */
// Renvoie une URL d'image 16×16 (null pour la main, qui garde son émoji).
export function toolIcon(id) {
  if (!TOOL_PIX[id]) return null;
  return cache('icon' + id, () => {
    const s = canvas(17, 22), c = s.getContext('2d');
    c.translate(8, 14); TOOL_PIX[id](c); // l'outil entier, pixels nets
    return outline(s, '#1b1226').toDataURL();
  });
}

/* ---------------- Outils tenus en main (animation de coup) ---------------- */
export function drawToolPix(c, id) { const f = TOOL_PIX[id]; if (f) f(c); }
// Outils dessinés pixel par pixel (13 × 21, la main du héros en (0, 0), la tête de l'outil vers le haut).
// b bois, B bois foncé, h bois clair, s acier, S acier foncé, w reflet, g laiton, r rouge, k noir, l fil, c liège, e cuir.
const TP = { b: '#8a5a32', B: '#5b3a22', h: '#c08a54', s: '#a8afb8', S: '#5e646e', w: '#f2f6fa', g: '#e8c26a', G: '#a8842a', r: '#d8402e', k: '#2a2228', l: '#e8eef4', c: '#f4f0e6', e: '#6a3a22' };
const TOOL_ART = {
  axe: [           // hache (16/11) : lame verticale à gauche, tranchant clair, collier et talon autour du manche
    '.SSS.........', 'SwssS........', 'SwssBhbBS....', 'SwssshbsS....', 'SwssBhbBS....', 'SwssShb......', '.SSS.hb......', '.....hb......', '.....hb......', '.....hb......', '.....hb......', '.....hb......', '.....hb......', '.....hb......', '.....hb......', '.....hB......', '.....hb......', '.....eB......', '.....ee......', '.....eB......', '.....ee......'],
  pick: [          // pioche (16/11) : tête en arc au-dessus du manche, deux pointes vers le bas
    '....SSSSS....', '..SSswwwsSS..', '.SssSBhBSssS.', 'Sss..BhB..ssS', 'Ss...hb....sS', 'S....hb.....S', '.....hb......', '.....hb......', '.....hb......', '.....hb......', '.....hb......', '.....hb......', '.....hb......', '.....hb......', '.....hb......', '.....hB......', '.....hb......', '.....eB......', '.....ee......', '.....eB......', '.....ee......'],
  hammer: [        // marteau : tête carrée d'un côté, panne fendue (arrache-clou) de l'autre
    '.............', '.............', 'SS.SSSSSSS...', 'Ss.SwwsssSS..', 'SssSwsssssS..', '.SsSssssssS..', '..SSSSSSSS...', '.....hb......',
    '.....hb......', '.....hb......', '.....hB......', '.....hb......', '.....hb......', '.....eB......', '.....ee......', '.....eB......', '.....hb......', '.....hb......', '.....BB......', '.............', '.............'],
  shovel: [        // pelle : fer arrondi, manche, poignée en D
    '....SSSSS....', '...SswwssS...', '...SswsssS...', '...SswsssS...', '...SssssS....', '....SsssS....', '.....SgS.....', '.....hb......',
    '.....hb......', '.....hb......', '.....hb......', '.....hB......', '.....hb......', '.....hb......', '.....hb......', '....BhbB.....', '...B...B.....', '...BhhhB.....', '....BBB......', '.............', '.............'],
  sword: [         // épée : lame fine à arête claire, garde dorée, poignée de cuir, pommeau
    '......w......', '.....wsS.....', '.....wsS.....', '.....wsS.....', '.....wsS.....', '.....wsS.....', '.....wsS.....', '.....wsS.....',
    '.....wsS.....', '.....wsS.....', '.....wsS.....', '.....wsS.....', '..GggggggG...', '...GGgGG.....', '.....ee......', '.....eB......', '.....ee......', '.....gG......', '.............', '.............', '.............'],
  rod: [           // canne à pêche : scion fin, anneaux, moulinet, bouchon rouge et blanc au bout du fil
    '..........h..', '.........hl..', '........hb.l.', '........hb..l', '.......hb...l', '.......hb..rr', '......hb...cc', '......hb.....',
    '.....hb......', '.....hb......', '....hbSSk....', '....hbSwSk...', '....hbSSk....', '....eB.......', '....ee.......', '....eB.......', '....ee.......', '....BB.......', '.............', '.............', '.............'],
  knife: [         // couteau du cuistot : lame large à pointe, tranchant clair, mitre, manche de bois rivé
    '......S......', '.....SwS.....', '.....wsS.....', '.....wsS.....', '....SwsS.....', '....wssS.....', '....wssS.....', '....wssS.....', '....SSSS.....', '...gGGGGg....', '.....eB......', '.....eg......', '.....eB......', '.....ee......', '.....eg......', '.....BB......', '.............', '.............', '.............', '.............', '.............'],
  sickle: [        // faucille : lame en croissant
    '...SSSS......', '..Swwwss.....', '.Sw....sS....', 'Sw......sS...', 'Sw.......sS..', 'Sw.......sS..', '.S.......sS..', '........SsS..',
    '.......SsS...', '......hgS....', '......hb.....', '......hb.....', '......hB.....', '......hb.....', '......eB.....', '......ee.....', '......BB.....', '.............', '.............', '.............', '.............']
};
const TOOL_PIX = {};
for (const [id, rows] of Object.entries(TOOL_ART)) TOOL_PIX[id] = c => {
  for (let y = 0; y < rows.length; y++) for (let x = 0; x < rows[y].length; x++) { const k = rows[y][x]; if (k !== '.') { c.fillStyle = TP[k]; c.fillRect(x - 6, y - 13, 1, 1); } }
};
TOOL_PIX.hand = null;
// Hache, pioche, faucille, épée : arc de mouvement selon la direction (p de 0 à 1).
export function drawSwing(c, S, tool, p) {
  const draw = TOOL_PIX[tool]; if (!draw) return;
  const hx = [6, 6, 3, 9][S.dir], hy = [13, 10, 12, 12][S.dir];
  const e = p < .35 ? -(p / .35) * .3 : (p - .35) / .65; // petit élan puis coup
  const arcs = { 0: [-.3, 2.9], 1: [.2, -.3], 2: [.4, -1.8], 3: [-.4, 1.8] };
  const [a0, a1] = arcs[S.dir], a = a0 + (a1 - a0) * Math.max(0, e);
  const step = Math.round(a / (Math.PI / 8)) * (Math.PI / 8); // angles quantifiés : rendu pixel net
  const ox = Math.round(S.x * T - 6), oy = Math.round(S.y * T - 19), L = S.look || {};
  const armPix = (pts, hand) => {   // bras : contour sombre, manche, puis avant-bras et main
    c.fillStyle = shade(L.hairC || '#5a3a22', .45); for (const [x, y] of pts) c.fillRect(x - 2, y - 2, 4, 4);   // contour coloré comme le personnage
    c.fillStyle = shade(L.shirt || '#d04a3a', .78); pts.slice(0, -2).forEach(([x, y]) => c.fillRect(x - 1, y - 1, 2, 2));
    c.fillStyle = L.skin || '#f6d2b0'; pts.slice(-3).forEach(([x, y]) => c.fillRect(x - 1, y - 1, 2, 2)); c.fillRect(hand[0] - 1, hand[1] - 1, 3, 3);
  };
  if (S.dir < 2) { // de face / de dos : l'outil monte au-dessus de la tête puis s'abat vers l'avant (vu en raccourci)
    const th = -0.5 + (S.dir === 0 ? 3.1 : 2.4) * Math.max(0, e), f = Math.round(Math.cos(th) * 4) / 4;
    const sx = ox + 11, sy = oy + 4, hy = Math.round(sy - 8 * f);
    const pts = []; for (let k = 0; k <= 8; k++) pts.push([sx, Math.round(sy + (hy - sy) * k / 8)]);
    if (S.dir === 0) armPix(pts, [sx, hy]);
    const fs = Math.abs(f) < .25 ? (f < 0 ? -.25 : .25) : f;
    if (tool === 'pick') {   // 19/11 : la tête de la pioche reste à l'endroit (pointes vers le sol), seul le manche suit le raccourci
      const rows = TOOL_ART.pick, px = (r0, r1, X, Y, sc) => { for (let y = r0; y < r1; y++) for (let x = 0; x < rows[y].length; x++) { const k = rows[y][x]; if (k !== '.') { c.fillStyle = TP[k]; c.fillRect(X + x - 6, Math.round(Y + (y - 13) * sc), 1, Math.max(1, Math.ceil(Math.abs(sc)))); } } };
      px(6, rows.length, sx + 2, hy, fs);
      const yTop = Math.round(hy + (6 - 13) * fs) + (fs < 0 ? 0 : -6);
      px(0, 6, sx + 2, yTop + 13, 1);
    } else { c.save(); c.translate(sx + 2, hy); c.scale(1, fs); draw(c); c.restore(); }
    if (S.dir === 1) armPix(pts, [sx, hy]);
    return;
  }
  // de profil : le bras suit l'outil, levé pendant l'élan, abaissé pendant le coup
  const sh = [[11, 4], [11, 4], [6, 4], [6, 4]][S.dir];   // épaule du nouveau personnage (16 × 31)
  const dx = Math.sin(step), dy = -Math.cos(step);
  const AL = 8, hxp = Math.round(ox + sh[0] + dx * AL), hyp = Math.round(oy + sh[1] + dy * AL);
  const pt = k => [Math.round(ox + sh[0] + dx * k), Math.round(oy + sh[1] + dy * k)];
  c.fillStyle = shade(L.hairC || '#5a3a22', .45); for (let k = 0; k <= AL; k++) { const [x, y] = pt(k); c.fillRect(x - 2, y - 2, 4, 4); }   // contour sombre : le bras se détache du corps
  c.fillStyle = shade(L.shirt || '#d04a3a', .78); for (let k = 0; k <= AL - 2; k++) { const [x, y] = pt(k); c.fillRect(x - 1, y - 1, 2, 2); }   // manche
  c.fillStyle = L.skin || '#f6d2b0'; for (let k = AL - 2; k <= AL; k++) { const [x, y] = pt(k); c.fillRect(x - 1, y - 1, 2, 2); }   // avant-bras et main
  c.fillRect(hxp - 1, hyp - 1, 3, 3);
  c.save(); c.translate(hxp, hyp); c.rotate(step);
  draw(c); c.restore();
}

/* ---------------- Arbres ---------------- */
const TREE_PAL = [
  ['#2c5f2a', '#4a8f36', '#78bd4a', '#f3a6c4'],
  ['#234f25', '#3b7f31', '#62a73f', null],
  ['#7e3417', '#c25e1d', '#eea13a', null],
  ['#4f5d63', '#7d9096', '#eef5f7', null]
];
function treeSprite0(season, v) {
  return cache('t' + season + v, () => {
    const s = canvas(34, 44), c = s.getContext('2d'), p = TREE_PAL[season], r = rng(v * 97 + 3);   // 7d : canopée sur 0-31
    // tronc + racines
    c.fillStyle = '#5b3a22'; c.fillRect(14, 26, 6, 16); c.fillRect(11, 39, 12, 3);
    c.fillStyle = '#7a4f2e'; c.fillRect(15, 26, 2, 15);
    c.fillStyle = '#3f2615'; c.fillRect(19, 27, 1, 14); c.fillRect(16, 32, 1, 2);
    // Farmwest (7d) : feuillage plus volumineux, lumière en haut à gauche, ombre en bas à droite
    const cx = 17 + (v % 3) - 1, dk = shade(p[0], .78);
    c.fillStyle = '#7a4f2e'; c.fillRect(11, 25, 4, 2); c.fillRect(20, 24, 4, 2);   // branches
    for (const [x, y, rad] of [[cx, 18, 13], [cx - 9, 21, 8], [cx + 9, 21, 8], [cx, 9, 10], [cx - 7, 12, 7], [cx + 7, 12, 7]]) disc(c, x, y, rad, dk);
    for (const [x, y, rad] of [[cx, 17, 12], [cx - 9, 20, 7], [cx + 8, 20, 7], [cx, 9, 9], [cx - 6, 12, 6], [cx + 7, 12, 6]]) disc(c, x, y, rad, p[0]);
    for (const [x, y, rad] of [[cx - 2, 15, 9], [cx - 9, 18, 5], [cx + 5, 17, 5], [cx - 1, 8, 7], [cx - 7, 11, 4]]) disc(c, x, y, rad, p[1]);
    for (const [x, y, rad] of [[cx - 4, 6, 4], [cx - 9, 15, 3], [cx + 1, 12, 3], [cx - 5, 13, 2], [cx + 4, 8, 2]]) disc(c, x, y, rad, p[2]);
    for (const [x, y] of [[cx + 4, 25], [cx - 3, 26], [cx + 10, 23]]) { c.fillStyle = dk; c.fillRect(x, y, 3, 1); }   // dessous dans l'ombre
    // tramage pour la texture
    for (let i = 0; i < 40; i++) { const x = 6 + r() * 22 | 0, y = 2 + r() * 26 | 0; c.fillStyle = r() < .5 ? p[0] : p[2]; if (c.getImageData(x, y, 1, 1).data[3]) c.fillRect(x, y, 1, 1); }
    if (p[3]) for (let i = 0; i < 8; i++) { const x = 6 + r() * 22 | 0, y = 4 + r() * 20 | 0; if (c.getImageData(x, y, 1, 1).data[3]) { c.fillStyle = p[3]; c.fillRect(x, y, 2, 2); } }
    return outline(s, '#1e2a17');
  });
}
// Sapin : étages de branches en triangle, reste vert l'hiver (neige sur les branches).
const PINE_PAL = [['#1f4a34', '#2f6b47', '#4f9461'], ['#1c4530', '#2b6342', '#468a58'], ['#1f4a34', '#2f6b47', '#5a9461'], ['#1f4234', '#2c5c45', '#eef5f7']];
function pineSprite0(season, v) {
  return cache('p' + season + v, () => {
    const s = canvas(34, 46), c = s.getContext('2d'), p = PINE_PAL[season], r = rng(v * 53 + 11);
    c.fillStyle = '#5b3a22'; c.fillRect(15, 34, 4, 10); c.fillStyle = '#7a4f2e'; c.fillRect(15, 34, 1, 10);
    for (let k = 0; k < 4; k++) {
      const top = 2 + k * 8, h = 13, half = 6 + k * 3;
      for (let y = 0; y < h; y++) {
        const w = Math.round(1 + (y / h) * half);
        c.fillStyle = p[0]; c.fillRect(17 - w, top + y, w * 2, 1);
        c.fillStyle = p[1]; c.fillRect(17 - w, top + y, w, 1);
        if (y === h - 1 || y === h - 2) { c.fillStyle = p[2]; c.fillRect(17 - w + 1, top + y, Math.max(1, w - 2), 1); }
      }
    }
    for (let i = 0; i < 30; i++) { const x = 4 + r() * 26 | 0, y = 4 + r() * 34 | 0; if (c.getImageData(x, y, 1, 1).data[3]) { c.fillStyle = r() < .5 ? p[0] : p[2]; c.fillRect(x, y, 1, 1); } }
    return outline(s, '#13281c');
  });
}
// Bouleau : tronc blanc tacheté de noir, feuillage léger et clair.
const BIRCH_PAL = [['#4f8a35', '#79b54a', '#b4dc6e'], ['#47802f', '#6fa843', '#a2d062'], ['#b8761a', '#e6ad2c', '#ffe07a'], [null, null, null]];
function birchSprite0(season, v) {
  return cache('b' + season + v, () => {
    const s = canvas(34, 46), c = s.getContext('2d'), p = BIRCH_PAL[season], r = rng(v * 31 + 7);
    c.fillStyle = '#e9e4d6'; c.fillRect(15, 18, 4, 26); c.fillStyle = '#c9c2b0'; c.fillRect(18, 18, 1, 26);
    c.fillStyle = '#2d2a26'; for (const [a, b] of [[15, 22], [17, 27], [16, 32], [15, 37], [17, 41]]) c.fillRect(a, b, 2, 1);
    c.fillStyle = '#e9e4d6'; c.fillRect(19, 24, 5, 1); c.fillRect(11, 28, 4, 1);
    if (p[0]) {
      const cx = 17 + (v % 3) - 1;
      for (const [x, y, rad] of [[cx, 14, 10], [cx - 7, 19, 7], [cx + 7, 18, 7], [cx + 1, 6, 7]]) disc(c, x, y, rad, p[0]);
      for (const [x, y, rad] of [[cx - 1, 12, 8], [cx - 7, 17, 5], [cx + 6, 16, 5], [cx, 5, 5]]) disc(c, x, y, rad, p[1]);
      for (let i = 0; i < 34; i++) { const x = 6 + r() * 22 | 0, y = 1 + r() * 24 | 0; if (c.getImageData(x, y, 1, 1).data[3]) { c.fillStyle = p[2]; c.fillRect(x, y, 1, 1); } }
    } else {
      c.strokeStyle = '#8a8478'; c.lineWidth = 1; c.beginPath();
      for (const [a, b, d, e] of [[17, 18, 9, 6], [17, 20, 26, 8], [17, 14, 14, 2], [17, 16, 22, 3], [12, 11, 7, 7]]) { c.moveTo(a, b); c.lineTo(d, e); }
      c.stroke(); c.fillStyle = '#eef5f7'; for (const [x, y] of [[9, 6], [25, 8], [14, 2], [21, 3]]) c.fillRect(x - 1, y, 3, 1);
    }
    return outline(s, '#1e2a17');
  });
}
// Farmwest (7d) : cactus saguaro (bras levés, côtes, épines, fleur au printemps) et petites pierres du désert.
export function cactusSprite(season, v) {
  return cache('cac' + season + v, () => {
    const s = canvas(22, 34), c = s.getContext('2d'), G = '#3f8a4a', D = '#2c6638', Lt = '#6cb86a';
    const col = (x, y, w, h) => { c.fillStyle = G; c.fillRect(x, y, w, h); c.fillStyle = D; c.fillRect(x + w - 2, y, 2, h); c.fillStyle = Lt; c.fillRect(x + 1, y + 1, 1, h - 2); disc(c, x + w / 2, y, w / 2, G); c.fillStyle = Lt; c.fillRect(x + 1, y - 1, 2, 1); };
    col(8, 6, 6, 27);
    if (v % 2 === 0) { col(2, 12, 4, 8); c.fillStyle = G; c.fillRect(2, 18, 7, 3); }
    if (v !== 1) { col(16, 9, 4, 9 + v); c.fillStyle = G; c.fillRect(13, 16 + v, 7, 3); }
    c.fillStyle = '#f0ecd0'; for (const [x, y] of [[9, 10], [12, 15], [9, 21], [12, 27], [3, 15], [17, 13]]) c.fillRect(x, y, 1, 1);
    if (season === 0) { disc(c, 11, 4, 2, '#f07ab0'); c.fillStyle = '#ffe07a'; c.fillRect(11, 4, 1, 1); }
    if (season === 3) { c.fillStyle = '#eef5f7'; c.fillRect(8, 3, 6, 2); }
    return outline(s, '#16301c');
  });
}
export function pebbleSprite(v) {
  return cache('peb' + v, () => {
    const s = canvas(14, 10), c = s.getContext('2d');
    disc(c, 6, 6, 4, '#a0663e'); disc(c, 5, 5, 3, '#c98a56'); c.fillStyle = '#e0aa78'; c.fillRect(4, 3, 2, 1);
    if (v) { disc(c, 11, 7, 2, '#8a5a36'); c.fillStyle = '#b07a48'; c.fillRect(10, 6, 1, 1); }
    return outline(s, '#4a2a18');
  });
}
// 21/11 (demande de l'utilisateur) : tous les arbres viennent de la planche fournie — chêne → arbre en fleurs, sapin → sapin,
// bouleau → cyprès. Même taille d'image que les anciens arbres (les fonds pré-dessinés restent alignés) ; ancien dessin en secours.
const TREE_SUB = new Map();
function viaDecor(orig, name, w) {
  return (season, v) => {
    const base = orig(season, v); if (!decor(name)) return base;
    const k = name + season + ':' + v; let c = TREE_SUB.get(k); if (c) return c;
    // 07/12 (soir, l'utilisateur : « les arbres ont leur haut coupé ») : la toile s'agrandit vers le haut et sur les côtés si
    // l'image est plus grande que l'ancien arbre ; ox / oy disent de combien (dessiner avec blitTree).
    const im = decor(name), dh = Math.ceil(w * im.naturalHeight / im.naturalWidth) + 1, ox = Math.max(0, Math.ceil((w + 2 - base.width) / 2)), oy = Math.max(0, dh - base.height);
    c = canvas(base.width + 2 * ox, base.height + oy); c.ox = ox; c.oy = oy; const g = c.getContext('2d');
    drawDecor(g, name, c.width / 2, c.height - 1, w); TREE_SUB.set(k, c); return c;
  };
}
export const blitTree = (g, im, x, y) => { if (im) g.drawImage(im, x - (im.ox || 0), y - (im.oy || 0)); };   // x, y : coin de l'ancien arbre
export const treeSprite = viaDecor(treeSprite0, 'arbre_fleurs', 34), pineSprite = viaDecor(pineSprite0, 'sapin', 26), birchSprite = viaDecor(birchSprite0, 'cypres', 14);
// 03/12 : le chêne a enfin son image (une par saison) ; le cerisier en fleurs reste un arbre de décor
const OAKS = [0, 1, 2, 3].map(s => viaDecor(treeSprite0, 'chene_' + s, 34));
export const oakSprite = (season, v) => OAKS[(season | 0) % 4](season, v);
export const KIND_SPRITE = { oak: oakSprite, pine: pineSprite, birch: birchSprite };
const TREE_DECOR = { pine: 'sapin', cypres: 'cypres', fleurs: 'arbre_fleurs', oak: 'chene_0', birch: 'cypres' }, TREE_W = { sapin: 26, cypres: 14, arbre_fleurs: 34, chene_0: 34 };
const KIND_IDS = ['oak', 'pine', 'birch'];
// Jeune arbre : pousse (jour 0), arbuste (jour 1), petit arbre (jour 2), puis adulte.
function saplingSprite(kind, stage, season) {
  return cache('s' + kind + stage + season, () => {
    const s = canvas(20, 26), c = s.getContext('2d');
    const leaf = kind === 'pine' ? PINE_PAL[season][1] : kind === 'birch' ? (BIRCH_PAL[season][1] || '#8a8478') : (TREE_PAL[season][1]);
    const light = kind === 'pine' ? PINE_PAL[season][2] : kind === 'birch' ? (BIRCH_PAL[season][2] || '#eef5f7') : TREE_PAL[season][2];
    const trunk = kind === 'birch' ? '#e9e4d6' : '#6b4429';
    if (stage === 0) {
      c.fillStyle = '#4a3020'; c.fillRect(7, 23, 6, 2);
      c.fillStyle = leaf; c.fillRect(9, 18, 2, 6); c.fillRect(6, 17, 3, 2); c.fillRect(11, 16, 3, 2);
      c.fillStyle = light; c.fillRect(6, 17, 1, 1); c.fillRect(13, 16, 1, 1);
    } else if (stage === 1) {
      c.fillStyle = trunk; c.fillRect(9, 15, 2, 10);
      if (kind === 'pine') for (let y = 0; y < 12; y++) { const w = 1 + (y / 2 | 0); c.fillStyle = leaf; c.fillRect(10 - w, 5 + y, w * 2, 1); }
      else { disc(c, 10, 11, 5, leaf); disc(c, 9, 10, 3, light); }
    } else {
      c.fillStyle = trunk; c.fillRect(9, 12, 3, 13);
      if (kind === 'pine') for (let y = 0; y < 18; y++) { const w = 1 + (y / 2 | 0) % 6 + (y / 6 | 0); c.fillStyle = y % 6 > 3 ? light : leaf; c.fillRect(10 - w, 1 + y, w * 2, 1); }
      else { disc(c, 10, 8, 7, leaf); disc(c, 6, 11, 4, leaf); disc(c, 14, 11, 4, leaf); disc(c, 9, 7, 4, light); }
    }
    return outline(s, '#1e2a17');
  });
}
export function drawTree(c, x, y, o, season, t = 0) {
  const px = x * T, py = y * T, sh = o.shake > 0 ? Math.round(Math.sin(o.shake * 40) * 1.5) : 0;
  const kind = o.k || KIND_IDS[(x * 7 + y * 3) % 3], g = o.g ?? 3;
  if (g < 3) {
    groundShadow(c, px + 8, py + 14, 3 + g * 2, 1 + (g > 0), .25);
    c.drawImage(saplingSprite(kind, g, season), px - 2 + sh, py - 10);
    return;
  }
  { const n = TREE_DECOR[kind]; if (n && drawDecorOmbre(c, n, px + 8 + sh, py + 15, TREE_W[n], px + 8 + sh, py + 14, Math.round(9 * SHADOW.sx), 3, .3, SHADOW.dx)) return; }   // 20/12 (perfs) : arbre et ombre en une copie
  groundShadow(c, px + 8, py + 14, 9, 3, .3);
  { const n = TREE_DECOR[kind]; if (n && drawDecor(c, n, px + 8 + sh, py + 15, TREE_W[n])) return; }   // lot 32 : sapin, cyprès, arbre en fleurs (planche fournie)
  c.drawImage((KIND_SPRITE[kind] || KIND_SPRITE.oak)(season, (x * 7 + y * 3) % 4), px - 9 + sh, py - (kind === 'oak' ? 28 : 30));
}

/* ---------------- Rochers ---------------- */
function boulderSprite() {
  return cache('bould', () => {
    const s = canvas(24, 20), c = s.getContext('2d');
    disc(c, 12, 12, 9, '#4d4955'); disc(c, 11, 11, 8, '#76727f'); disc(c, 8, 8, 4, '#a7a2ad'); disc(c, 15, 13, 3, '#5d5966');
    c.fillStyle = '#3c3843'; c.fillRect(13, 7, 1, 5); c.fillRect(14, 12, 3, 1); c.fillRect(7, 14, 4, 1);
    c.fillStyle = '#c98a4a'; c.fillRect(6, 11, 2, 1); c.fillRect(16, 9, 1, 2);
    c.fillStyle = '#3a3641'; c.fillRect(6, 19, 13, 1); c.fillRect(17, 16, 3, 3);   // 7d : base dans l'ombre
    c.fillStyle = '#d9d4de'; c.fillRect(6, 5, 4, 1); c.fillRect(5, 6, 1, 2);
    c.fillStyle = '#5f8a3a'; c.fillRect(4, 15, 4, 2); c.fillRect(5, 14, 2, 1);   // mousse
    return outline(s, '#25222b');
  });
}
function bigRockSprite(v) {
  return cache('rb' + v, () => {
    const s = canvas(22, 18), c = s.getContext('2d');
    disc(c, 11, 11, 7, '#524e5a'); disc(c, 10, 10, 6, '#7b7784'); disc(c, 15, 12, 4, '#6a6672'); disc(c, 7, 7, 3, '#aba6b2');
    c.fillStyle = '#423e48'; c.fillRect(12, 6, 1, 4); c.fillRect(13, 10, 3, 1); c.fillRect(6, 13, 3, 1);
    c.fillStyle = '#433f4a'; c.fillRect(6, 16, 11, 1); c.fillRect(15, 14, 3, 2);   // 7d : ombre et facettes
    c.fillStyle = '#d6d1db'; c.fillRect(6, 5, 3, 1); c.fillRect(5, 6, 1, 2);
    if (v) { c.fillStyle = '#6f9a45'; c.fillRect(3, 15, 4, 1); c.fillRect(17, 15, 3, 1); c.fillRect(4, 14, 1, 1); }
    return outline(s, '#27232c');
  });
}
function rockSprite(v) {
  return cache('r' + v, () => {
    const s = canvas(18, 15), c = s.getContext('2d');
    disc(c, 9, 9, 6, '#57535e'); disc(c, 8, 8, 5, '#827e8a'); disc(c, 6, 6, 2, '#b4afba');
    c.fillStyle = '#4a4650'; c.fillRect(10, 7, 1, 3); c.fillRect(11, 10, 2, 1);
    c.fillStyle = '#45414c'; c.fillRect(5, 13, 8, 1); c.fillRect(12, 11, 2, 2);   // 7d : dessous dans l'ombre
    c.fillStyle = '#d6d1db'; c.fillRect(5, 5, 2, 1); c.fillRect(4, 6, 1, 1);   // reflet
    if (v) { c.fillStyle = '#6f9a45'; c.fillRect(4, 12, 3, 1); c.fillRect(5, 11, 1, 1); }
    return outline(s, '#2a2630');
  });
}
// Pierre trop dure pour la pioche actuelle : même dessin, bien plus foncé (avec des reflets violets).
const DARK = new WeakMap();
function darkOf(spr) {
  let d = DARK.get(spr);
  if (!d) { d = canvas(spr.width, spr.height); const x = d.getContext('2d'); x.drawImage(spr, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(28,20,40,.62)'; x.fillRect(0, 0, d.width, d.height); x.fillStyle = 'rgba(150,120,220,.5)'; for (let i = 3; i < d.width - 3; i += 5) x.fillRect(i, 3 + (i % 3), 1, 1); DARK.set(spr, d); }
  return d;
}
const ROCK_DECOR = ['caillou', 'cailloux', 'rocher_bas', 'roche_plate', 'cailloux', 'caillou'], ROCK_W = { caillou: 13, cailloux: 17, rocher_bas: 20, roche_plate: 19 };
export function drawRock(c, x, y, o, hard = false) {
  const px = x * T + (o.shake > 0 ? Math.round(Math.sin(o.shake * 40)) : 0), py = y * T, sk = s => hard ? darkOf(s) : s;
  if (!hard) {   // lot 32 : cailloux de formes et de tailles variées (planche fournie)
    const n = o.t === 'boulder' ? 'rocher_grand' : o.t === 'rock_big' ? 'roche_pilier' : ROCK_DECOR[(x * 7 + y * 13) % ROCK_DECOR.length], w = o.t === 'boulder' ? 28 : o.t === 'rock_big' ? 26 : ROCK_W[n];
    groundShadow(c, px + 8, py + 14, w / 2 - 1, 2, .25);
    if (drawDecor(c, n, px + 8, py + 15, w)) return;
  }
  if (o.t === 'boulder') { groundShadow(c, px + 8, py + 14, 10, 3, .3); c.drawImage(sk(boulderSprite()), px - 4, py - 5); return; }
  if (o.t === 'rock_big') { groundShadow(c, px + 8, py + 14, 8, 2, .28); c.drawImage(sk(bigRockSprite((x + y) % 2)), px - 3, py - 2); return; }
  groundShadow(c, px + 8, py + 13, 7, 2, .25);
  c.drawImage(sk(rockSprite((x + y) % 2)), px - 1, py);
}

/* ---------------- Cultures ---------------- */
const STEM = '#3f7a28', LEAF = '#64ad3c', LEAF_L = '#8fd05a';
export function drawCrop(c, x, y, p, now) {
  const pr = cropProgress(p, now), px = x * T, py = y * T, R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(px + a, py + b, w, h); };
  if (p.crop === 'pommier') {   // 04/12 : l'arbre fruitier (agriculture niveau 5) : jeune pousse, puis arbre ; pommes rouges quand c'est mûr (⏳ dessin Gemini)
    const grand = pr >= 1 || p.adulte;
    { const n = !grand && pr < .5 ? 'lg_pommier_jeune' : pr >= 1 ? 'lg_pommier_fruits' : 'lg_pommier';   // 20/12 : dessins Gemini
      if (decor(n) && drawDecor(c, n, px + 8, py + 15, n === 'lg_pommier_jeune' ? 12 : 32)) return; }
    if (!grand && pr < .5) { R(7, 4, 2, 9, '#6a4a2a'); R(4, 2, 8, 5, LEAF); R(5, 1, 6, 2, LEAF_L); return; }
    R(6, 4, 4, 10, '#6a4a2a'); R(0, -10, 16, 15, '#3a8a3a'); R(2, -12, 12, 4, '#4aa04a'); R(1, -8, 4, 3, LEAF_L);
    if (pr >= 1) for (const [a2, b2] of [[3, -6], [10, -8], [6, -2], [12, -2], [4, 0]]) { R(a2, b2, 2, 2, '#d8342a'); R(a2, b2, 1, 1, '#f07a6a'); }
    return;
  }
  if (pr < .25) { R(5, 10, 6, 2, '#5e391e'); R(7, 9, 2, 1, '#94643a'); return; }
  if (pr < .6) { R(7, 7, 2, 5, STEM); R(4, 6, 3, 2, LEAF); R(9, 5, 3, 2, LEAF); R(4, 6, 1, 1, LEAF_L); return; }
  const ripe = pr >= 1, b = ripe && Math.sin(now / 220 + x * 1.7) > .8 ? -1 : 0;
  if (ripe) { const im = decor('lg_' + p.crop); if (im) {   // 20/12 : légumes mûrs dessinés (Gemini), au plus 22 pixels de haut
    const w = Math.min(16, 22 * im.naturalWidth / im.naturalHeight); drawDecor(c, 'lg_' + p.crop, px + 8, py + 15 + b, w);
    if (((now / 260 | 0) + x) % 6 === 0) { R(12, 0, 1, 1, '#fff'); R(11, 1, 3, 1, '#fff9'); } return; } }
  if (p.crop === 'wheat') {
    const col = ripe ? '#d9a93a' : '#8fb84a', head = ripe ? '#f2d16b' : '#a9cc5c';
    for (const sx of [3, 6, 9, 12]) { R(sx, 3 + b, 1, 10, col); R(sx - 1, 1 + b, 2, 4, head); if (ripe) R(sx, 2 + b, 1, 1, '#a8781e'); }
  } else if (p.crop === 'corn') {
    R(7, -6 + b, 2, 18, STEM); R(3, 2, 4, 2, LEAF); R(9, -1, 4, 2, LEAF); R(4, 7, 3, 1, LEAF_L);
    if (ripe) { R(9, -5 + b, 3, 6, '#f2d13b'); R(9, -5 + b, 1, 6, '#c9a320'); R(12, -4 + b, 1, 5, LEAF); }
  } else if (p.crop === 'hay') {
    const col = ripe ? '#c9b04a' : '#7fae4a', top = ripe ? '#e6d27a' : '#a6cc66';
    for (const [sx, h] of [[2, 9], [4, 11], [6, 8], [8, 12], [10, 9], [12, 10]]) { R(sx, 13 - h + b, 1, h, col); R(sx, 13 - h + b, 1, 2, top); }
  } else {
    R(4, 2 + b, 2, 7, LEAF); R(7, 0 + b, 2, 9, LEAF_L); R(10, 2 + b, 2, 7, LEAF); R(6, 4 + b, 4, 3, LEAF);
    if (ripe) { R(5, 9, 6, 3, '#ef7b2a'); R(5, 9, 6, 1, '#f9a35b'); }
  }
  if (ripe && ((now / 260 | 0) + x) % 6 === 0) { R(12, 0, 1, 1, '#fff'); R(11, 1, 3, 1, '#fff9'); }
}

/* ---------------- Poule ---------------- */
function chickenSprite(flip, st = 0) {   // 7e : pattes et aile qui bougent en marchant
  return cache('k' + flip + st, () => {
    const s = canvas(14, 14), c = s.getContext('2d');
    if (flip) { c.translate(14, 0); c.scale(-1, 1); }
    const R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(a, b, w, h); };
    R(2, 6, 9, 5, '#fbf6ec'); R(2, 10, 9, 1, '#d9cfbd'); R(4, 7, 4, 3, '#e6dccb'); R(1, 5, 2, 3, '#efe7d8');
    R(8, 2, 4, 5, '#fbf6ec'); R(9, 0, 2, 2, '#d8342a'); R(12, 4, 2, 1, '#f0a020'); R(10, 3, 1, 1, '#2a1d18'); R(10, 6, 1, 2, '#d8342a');
    R(5 - st, 11, 1, 2, '#e08a1a'); R(8 + st, 11, 1, 2, '#e08a1a'); R(4 - st, 12, 1, 1, '#e08a1a'); R(9 + st, 12, 1, 1, '#e08a1a');
    R(4, 7 - st, 4, 2, '#d9cfbd'); R(1, 4 - st, 1, 2, '#e8dccb');   // aile et queue
    return outline(s, '#3a2a20');
  });
}
export function drawChicken(c, a, now) {
  const px = Math.round(a.x * T), py = Math.round(a.y * T + (a.moving ? Math.sin(now / 80) : 0));
  groundShadow(c, px, py + 5, 5, 2);
  { const im = aniSprite('chicken', !!a.f, a.moving ? (now / 120 | 0) % 2 : 0, animalView(a)); c.drawImage(im, px - (im.width >> 1), py + 6 - im.height); }
  if (a.produced) { bubble(c, px, py - 14); c.fillStyle = '#fdf6e3'; c.fillRect(px - 2, py - 18, 4, 5); c.fillRect(px - 1, py - 19, 2, 1); }
  if (a.heart > 0) { const hy = py - 14 - (1 - a.heart) * 8; c.fillStyle = '#ff5a7a'; c.fillRect(px - 3, hy, 2, 2); c.fillRect(px + 1, hy, 2, 2); c.fillRect(px - 3, hy + 1, 6, 2); c.fillRect(px - 2, hy + 3, 4, 1); c.fillRect(px - 1, hy + 4, 2, 1); }
}
function bubble(c, x, y) {
  c.fillStyle = '#2b1b14'; c.fillRect(x - 5, y - 7, 10, 9);
  c.fillStyle = '#fff6e0'; c.fillRect(x - 4, y - 6, 8, 7); c.fillRect(x - 1, y + 1, 2, 2);
}

/* ---------------- Slime ---------------- */
function slimeSprite(hit) {
  return cache('s' + hit, () => {
    const s = canvas(16, 13), c = s.getContext('2d'), base = hit ? '#ffffff' : '#56c45a';
    disc(c, 8, 9, 6, shade(base, .8)); disc(c, 8, 8, 5, base); disc(c, 6, 6, 2, shade(base, 1.3));
    c.fillRect(2, 9, 12, 3); c.fillStyle = shade(base, .7); c.fillRect(2, 11, 12, 1);
    c.fillStyle = '#123'; c.fillRect(5, 7, 2, 2); c.fillRect(9, 7, 2, 2);
    return outline(s, '#1d3a1e');
  });
}
export function drawSlime(c, e, now) { drawJelly(c, Math.round(e.x * T), Math.round(e.y * T) + 4, '#56c45a', now, e.x, e.hit > 0, 180); }

// Slime : goutte de gelée à fond plat qui s'écrase et s'étire en sautillant, contour sombre,
// cœur translucide, gros reflet brillant, deux yeux et une petite bouche.
export function drawJelly(c, px, py, col, now, seed, hit, speed = 180) {
  const ph = Math.sin(now / speed + seed * 3), up = Math.max(0, ph) * 4 | 0;   // saut
  const sq = ph < 0 ? -ph : 0, w = Math.round(7 + sq * 2), h = Math.round(9 - sq * 2 + (up ? 1 : 0));
  const base = hit ? '#ffffff' : col, dark = shade(base, .55), mid = shade(base, .8), light = shade(base, 1.25);
  groundShadow(c, px, py, w - up / 2, 2, .3);
  const top = py - h - up, R = (x, y, ww, hh, cc) => { c.fillStyle = cc; c.fillRect(x, y, ww, hh); };
  for (let i = 0; i <= h; i++) {   // dôme rangée par rangée
    const t = (h - i) / h, hw = i === h ? w - 1 : Math.max(1, Math.round(w * Math.sqrt(1 - t * t * .92)));
    R(px - hw - 1, top + i, 1, 1, dark); R(px + hw, top + i, 1, 1, dark);
    R(px - hw, top + i, hw * 2, 1, i > h * .6 ? mid : base);
  }
  R(px - w + 1, top + h + 1, w * 2 - 2, 1, dark);                                // fond plat
  R(px - w + 2, top - 1, (w - 2) * 2, 1, dark);                                    // sommet
  c.globalAlpha = .35; R(px - 2, top + h - 4, 5, 3, light); c.globalAlpha = 1;     // cœur translucide
  R(px - w + 2, top + 2, 2, 2, '#ffffff'); R(px - w + 4, top + 1, 2, 1, light);    // reflet
  const ey = top + Math.round(h * .45);
  R(px - 3, ey, 2, 3, '#1a1420'); R(px + 2, ey, 2, 3, '#1a1420'); R(px - 3, ey, 1, 1, '#fff'); R(px + 2, ey, 1, 1, '#fff');
  R(px - 1, ey + 4, 3, 1, dark);                                                   // bouche
  if (!up) { R(px + w - 3, top + h + 1, 1, 2, mid); }                              // petite goutte
}

/* ---------------- Lapin, mouton, chat ---------------- */
// Animaux façon Stardew (dessinés en pixels, tête à gauche ; retournés selon le sens de marche) : 3 tons, contour coloré.
const ANI = {
  chicken: { pal: { o: '#6a4a3a', W: '#fffaf0', w: '#e8dccc', g: '#c8b8a6', R: '#e0402a', Y: '#f2b030', e: '#2a2030', l: '#e89a30' }, rows: [
    '......oRo.......', '.....oRRRo......', '.....oWWWWo.....', '...ooWeWWWo.....', '..oYYWWWWWo.....', '...ooRWWWWo..ooo',
    '.....oWWWWWooWWo', '....oWWWWWWWWWwo', '...oWWWWWWWWWwwo', '...oWWwwwWWWwwo.', '...oWWwggwWwwwo.', '....owwwwwwwwo..', '.....oooooooo...'],
    legs: [['.......l..l.....', '......ll.ll.....'], ['......l...l.....', '.....ll...ll....']] },
  pig: { pal: { o: '#6e3a3a', P: '#f0a8a8', p: '#d08484', q: '#ffd4d4', n: '#e68c8c', N: '#8a4a4a', e: '#2a2030' }, rows: [
    '....oo..............', '...oPPo..oooooooo...', '..oPPPPooqqqqqqqqo..', '.onnPePPPqPPPPPPPPo.', 'onNnPPPPPPPPPPPPPPo.',
    'onnnPPPPPPPPPPPPPPpo', '.onnPPPPPPPPPPPPPppo', '..oPPPPPPPPPPPPPppo.', '..opPPPPPPPPPPPpppo.', '...oppppppppppppoo..'],
    legs: [['...opo.opo..opo.opo.', '...ooo.ooo..ooo.ooo.'], ['..opo..opo...opo.opo', '..ooo..ooo...ooo.ooo']] },
  sheep: { pal: { o: '#4a3a3a', W: '#f6f2ea', V: '#d6cec2', f: '#3a3036', e: '#f2e8d0' }, rows: [
    '.......ooo.ooo.oo...', '.....ooWWWoWWWoWWo..', '..oooWWWVWWWVWWWVWo.', '.offfoWWWWWWWWWWWWWo', 'offefoWVWWWVWWWWVWWo',
    'offfffWWWWWWWWWWWWVo', '.offfoWWWVWWWWVWWWWo', '..ooooWWWWWWWWWWWWo.', '.....oVWWWVWWWVWWo..', '......ooooooooooo...'],
    legs: [['......ofo.ofo.ofo.ofo', '......ooo.ooo.ooo.ooo'], ['.....ofo..ofo..ofo.of', '.....ooo..ooo..ooo.oo']] },
  rabbit: { pal: { o: '#7a6a5a', W: '#f4efe6', w: '#ddd4c6', k: '#f2b8c6', e: '#2a2030', n: '#f08aa0' }, rows: [
    '...oo.oo........', '..oWkoWko.......', '..oWkoWko.......', '..oWWoWWo.......', '.oWWWWWWWo......', 'oeWWWWWWWoooo...',
    'onWWWWWWWWWWWo..', '.owWWWWWWWWWWWo.', '..owWWWWWWWWWWWo', '...owwWWWWWWwwo.', '....oooooooooo..'],
    legs: [['.....ow..ow.....', '.....oo..oo.....'], ['....ow....ow....', '....oo....oo....']] },
  dog: { pal: { o: '#5a3a22', C: '#c99560', c: '#a8774a', l: '#e8c08a', d: '#8a5a32', e: '#2a2030', n: '#3a2a20', R: '#c0392b' }, rows: [
    '..ooooo.............', '.oCCCCCo............', 'odCCCeCCoo..........', 'odCCCCCCCno.........', '.odCCCCCCCo.......o.',
    '..oRRRRCCCoooooooooCo', '...oRRlCCCCCCCCCCCo.', '....oClllCCCCCCCCco.', '....oCCCCCCCCCCCcco.', '.....occccccccccco..'],
    legs: [['.....odo.odo..odo.odo', '.....ooo.ooo..ooo.ooo'], ['....odo..odo.odo..odo', '....ooo..ooo.ooo..ooo']] },
  cat: { pal: { o: '#6a3a1a', O: '#e08a3a', d: '#b8642a', l: '#f5e2c8', k: '#f2b8a0', e: '#2a6a2a', n: '#f08aa0' }, rows: [
    '.o...o..........', 'oOo.oOo.........', 'okOOOkO.........', 'oOeOOeOo........', 'oOOnOOOo.....o..', '.olllOOOoooooOo.',
    '..oOdOOdOOdOOOo.', '..oOOdOOdOOdOOo.', '...oOOOOOOOOOo..'],
    legs: [['...oOo...oOo....', '...ooo...ooo....'], ['..oOo.....oOo...', '..ooo.....ooo...']] }
};

// Vues de face et de dos (en marchant vers le bas / le haut) et poses assises du chien et du chat (à l'arrêt).
const VIEWS = {
  chicken: { front: ['....oRRo....', '...oRRRRo...', '...oWWWWo...', '..oWeWWeWo..', '..oWWYYWWo..', '..oWWRRWWo..', '.oWWWWWWWWo.', 'owWWWWWWWWwo', 'owWWWWWWWWwo', '.owwWWWWwwo.', '..oowwwwoo..', '....oooo....'],
    back: ['....oRRo....', '...oWWWWo...', '...oWWWWo...', '..oWWWWWWo..', '..oWWWWWWo..', '.oWWWWWWWWo.', 'owWWWWWWWWwo', 'owWwWWWWwWwo', 'owWWWWWWWWwo', '.owwWWWWwwo.', '..owwwwwwo..', '...oooooo...'],
    legs: [['....l..l....', '...ll..ll...'], ['.....l..l...', '....ll..ll..']] },
  pig: { front: ['.oo........oo.', 'oPPo......oPPo', 'oPPPooooooPPPo', '.oPPPPPPPPPPo.', 'oPPePPPPPPePPo', 'oPPPPnnnnPPPPo', 'oPPPnNnnNnPPPo', 'oPPPPnnnnPPPPo', '.oPPPPPPPPPPo.', '.opPPPPPPPPpo.', '..oppppppppo..'],
    back: ['.oo........oo.', 'oPPo......oPPo', 'oPPPooooooPPPo', '.oqqqqqqqqqqo.', 'oPPPPPPPPPPPPo', 'oPPPPPPPPPPPPo', 'oPPPPPPPPPPPPo', 'oPPPPPPPPPPPPo', '.oPPPPPPPPPPo.', '.opPPPPnPPPpo.', '..oppppppppo..'],
    legs: [['..opo....opo..', '..ooo....ooo..'], ['..opo....ooo..', '..ooo.........']] },
  sheep: { front: ['...oooooooo...', '..oWWVWWVWWo..', '.oWWWWWWWWWWo.', 'oWoffffffffoWo', 'oWofeffffefoWo', 'oWoffffffffoWo', 'oWWoffffffoWWo', 'oWWWoffffoWWWo', '.oVWWooooWWVo.', '..oWWVWWVWWo..', '...oooooooo...'],
    back: ['...oooooooo...', '..oWWVWWVWWo..', '.oWWWWWWWWWWo.', 'oWWVWWWWVWWWWo', 'oWWWWWVWWWWVWo', 'oWVWWWWWWVWWWo', 'oWWWWVWWWWWWWo', 'oWWVWWWWVWWVWo', '.oVWWWWWWWWVo.', '..oWWVWWVWWo..', '...oooooooo...'],
    legs: [['...ofo..ofo...', '...ooo..ooo...'], ['...ofo..ooo...', '...ooo........']] },
  rabbit: { front: ['.oWko..oWko.', '.oWko..oWko.', '.oWWooooWWo.', 'oWWWWWWWWWWo', 'oWeWWWWWWeWo', 'oWWWWnnWWWWo', '.oWWWWWWWWo.', 'oWWWWWWWWWWo', 'owWWWWWWWWwo', '.owwwwwwwwo.', '..oooooooo..'],
    back: ['.oWWo..oWWo.', '.oWWo..oWWo.', '.oWWooooWWo.', 'oWWWWWWWWWWo', 'oWWWWWWWWWWo', 'oWWWWWWWWWWo', '.oWWWWWWWWo.', 'oWWWWWWWWWWo', 'owWWWkkWWWwo', '.owwwkkwwwo.', '..oooooooo..'],
    legs: [['...ow..wo...', '...oo..oo...'], ['..ow....wo..', '..oo....oo..']] },
  dog: { front: ['..ooo....ooo..', '.odCCo..oCCdo.', '.oddCCooCCddo.', '.odCCCCCCCCdo.', '..oCeCCCCeCo..', '..oCCCnnCCCo..', '..oCCllllCCo..', '...oRRRRRRo...', '..oCCRRRRCCo..', '.oCCllllllCCo.', '.oCCCCCCCCCCo.', '..occcccccccco'],
    back: ['..ooo....ooo..', '.odCCo..oCCdo.', '.oddCCooCCddo.', '.odCCCCCCCCdo.', '..oCCCCCCCCo..', '..oCCCCCCCCo..', '...oRRRRRRo...', '..oCCCCCCCCo..', '.oCCCCCCCCCCo.', '.oCCCCdCCCCCo.', '..occcccccccco'],
    sit: ['..ooooo.......', '.oCCCCCo......', 'odCCCeCCoo....', 'odCCCCCCCno...', '.odCCCCCCCo...', '..oRRRRCCo....', '...oRRlCCCo...', '...oCllCCCCo..', '...oCllCCCCCo.', '...oCCCCCCCCo.', '..odoCCCCCCCCo', '..oooccccccco.'],
    legs: [['..odo....odo..', '..ooo....ooo..'], ['..odo....ooo..', '..ooo.........']] },
  cat: { front: ['.o......o.', 'oOo....oOo', 'okOooooOko', 'oOOOOOOOOo', 'oOeOOOOeOo', 'oOOOnnOOOo', '.oOllllOo.', '.oOdOOdOo.', 'oOOdOOdOOo', 'oOOOOOOOOo', '.oooooooo.'],
    back: ['.o......o.', 'oOo....oOo', 'okOooooOko', 'oOOOOOOOOo', 'oOOOOOOOOo', 'oOdOOOOdOo', '.oOOOOOOo.', '.oOdOOdOo.', 'oOOdOOdOOo', 'oOOOOOOOOo', '.ooooooooOo'],
    sit: ['.o...o......', 'oOo.oOo.....', 'okOOOkO.....', 'oOeOOeOo....', 'oOOnOOOo....', '.olllOOOo...', '..oOdOOdOo..', '..oOOdOOdOo.', '..oOOOOOOOOo', '..ooOOOOOOOo', '...ooooooooO'],
    legs: [['.oOo..oOo.', '.ooo..ooo.'], ['.oOo..ooo.', '.ooo......']] }
};
function aniSprite(type, flip, st, view = 'side') {
  return cache('A' + type + flip + st + view, () => {
    const A = ANI[type], V = VIEWS[type] || {}, rows = view === 'side' || !V[view] ? [...A.rows, ...A.legs[st ? 1 : 0]] : view === 'sit' ? V.sit : [...V[view], ...V.legs[st ? 1 : 0]], w = Math.max(...rows.map(x => x.length)), h = rows.length;
    const s = canvas(w, h), c = s.getContext('2d');
    if (!flip && (view === 'side' || view === 'sit')) { c.translate(w, 0); c.scale(-1, 1); }   // dessiné tête à gauche : on le retourne pour regarder à droite
    rows.forEach((row, y) => [...row].forEach((ch, x) => { const col = A.pal[ch]; if (col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); } }));
    return harmonize(s);
  });
}
function animalSprite(type, flip, sit, st = 0, view = 'side') { return aniSprite(ANI[type] ? type : 'cat', flip, st, view); }
// Vue selon le déplacement : de face en descendant, de dos en montant, de profil sinon ; chien et chat s'assoient à l'arrêt.
export function animalView(a) {
  if (!a.moving) return a.type === 'dog' || a.type === 'cat' ? 'sit' : 'side';
  const g = a.goal; if (!g) return 'side';
  const dx = g.x - a.x, dy = g.y - a.y;
  return Math.abs(dy) > Math.abs(dx) * 1.2 ? (dy > 0 ? 'front' : 'back') : 'side';
}

// 02/12 (demande de l'utilisateur) : animaux dessinés d'après leur planche (4 × 3 : face, dos, profil gauche ; 5e colonne debout).
function drawAnimalPlanche(c, a, now, def) {
  const name = 'ani_' + a.type, S = SHEETS[name], img = S && sheetImage(name); if (!img) return false;
  const v = animalView(a), row = v === 'front' ? 0 : v === 'back' ? 1 : 2, d = row < 2 ? row : (a.f ? 2 : 3);
  const col = a.moving ? Math.floor(now / (a.type === 'rabbit' || a.type === 'cat' ? 110 : 150)) % 4 : standCol(S);
  const px = Math.round(a.x * T), py = Math.round(a.y * T);
  const sit = !a.moving && (a.type === 'dog' || a.type === 'cat') ? 'ani_' + a.type + '_sit_s' : null, si = sit && decor(sit);   // 02/12 : assis à l'arrêt (profil)
  if (si) { const H = a.type === 'dog' ? 18 : 19; groundShadow(c, px, py + 5, Math.max(4, S.fw / 3 | 0), 2); drawDecor(c, sit, px, py + 6, H * si.naturalWidth / si.naturalHeight, !a.f); }
  else {
  groundShadow(c, px, py + 5, Math.max(4, S.fw / 3 | 0), 2);
  drawCell(c, name, img, S, col, row, d, Math.round(px - S.fw / 2), py + 6 - S.fh); }
  if (a.produced && def && def.prod) { bubble(c, px, py - S.fh); c.fillStyle = PROD_COL[def.prod] || '#fff'; c.fillRect(px - 3, py - S.fh - 5, 6, 4); }
  if (a.heart > 0) { const hy = py - S.fh - (1 - a.heart) * 8; c.fillStyle = '#ff5a7a'; c.fillRect(px - 3, hy, 2, 2); c.fillRect(px + 1, hy, 2, 2); c.fillRect(px - 3, hy + 1, 6, 2); c.fillRect(px - 2, hy + 3, 4, 1); c.fillRect(px - 1, hy + 4, 2, 1); }
  return true;
}
const PROD_COL = { egg: '#fdf6e3', wool: '#ffffff', rabbit_wool: '#f6dfe6', truffle: '#6b4a36' };
export function drawAnimal(c, a, now, def) {
  if (drawAnimalPlanche(c, a, now, def)) return;   // 02/12 : planche Gemini (ani_<type>) quand elle existe
  if (a.type === 'chicken') return drawChicken(c, a, now);
  const px = Math.round(a.x * T), py = Math.round(a.y * T + (a.moving ? Math.sin(now / (a.type === 'rabbit' ? 60 : 110)) * (a.type === 'rabbit' ? 2 : 1) : 0));
  groundShadow(c, px, py + 5, a.type === 'sheep' ? 7 : 5, 2);
  { const im = animalSprite(a.type, !!a.f, 0, a.moving ? (now / 150 | 0) % 2 : 0, animalView(a)); c.drawImage(im, px - (im.width >> 1), py + 6 - im.height); }   // pattes au sol
  if (a.produced && def && def.prod) { bubble(c, px, py - 15); c.fillStyle = PROD_COL[def.prod] || '#fff'; c.fillRect(px - 3, py - 20, 6, 4); }
  if (a.heart > 0) { const hy = py - 15 - (1 - a.heart) * 8; c.fillStyle = '#ff5a7a'; c.fillRect(px - 3, hy, 2, 2); c.fillRect(px + 1, hy, 2, 2); c.fillRect(px - 3, hy + 1, 6, 2); c.fillRect(px - 2, hy + 3, 4, 1); c.fillRect(px - 1, hy + 4, 2, 1); }
}

// 22/11 (demande de l'utilisateur) : portrait des fiches d'habitants (page des liens) pris dans leur planche (vue de face,
// image d'arrêt), recadré sur la tête et le buste. Vaut pour toute planche ajoutée plus tard. null tant que l'image charge.
const PORTRAITS = {};
export function planchePortrait(L) {
  const name = L && L.planche, S = name && SHEETS[name]; if (!S) return null;
  if (PORTRAITS[name]) return PORTRAITS[name];
  const img = sheetImage(name); if (!img || typeof document === 'undefined') return null;
  const sw = S.sw || S.fw, sh = S.sh || S.fh, cv = document.createElement('canvas'), x = cv.getContext('2d');
  cv.width = sw; cv.height = sh; x.drawImage(img, 0, 0, sw, sh, 0, 0, sw, sh);
  const d = x.getImageData(0, 0, sw, sh).data; let top = sh;
  for (let y = 0; y < sh && top === sh; y++) for (let k = 0; k < sw; k++) if (d[(y * sw + k) * 4 + 3] > 40) { top = y; break; }
  const h = Math.min(sh - top, Math.round(sh * .62)), out = document.createElement('canvas');   // tête + buste
  out.width = sw; out.height = h; out.getContext('2d').drawImage(cv, 0, top, sw, h, 0, 0, sw, h);
  return (PORTRAITS[name] = { url: out.toDataURL(), w: sw, h });
}
