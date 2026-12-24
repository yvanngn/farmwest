import { histoirePrete } from '../systems/agenda.js';   // 25/12 : ❗ au-dessus d'un habitant qui a une histoire à raconter
import { saraIci } from '../systems/sara.js';   // 25/12
import { harryIci } from '../systems/harry.js';   // 25/12
import { jojoIci } from '../systems/jojo.js';   // 24/12
import { townDoorX, QUARRY_TORCHES, TOUR_MERLIN, PORTE_MINES } from '../world/scenes.js';   // 11/12
import { enclosManu } from './manu.js';
import { enclosOuvert, enclosBati } from '../systems/manu.js';
import { ENCLOS_MANU } from '../data/manu.js';
import { COLLECTIONS } from '../data/relics.js';
import { applyHome, homeKey } from '../systems/home.js';
// 03/12 : image des objets lâchés au sol (et leur contour sombre, préparé une fois)
const DROP_IM = {}, DROP_OL = {};
function dropImg(id) { let im = DROP_IM[id]; if (im === undefined) { const u = itemArt(id); im = DROP_IM[id] = u && u.startsWith('assets/') ? Object.assign(new Image(), { src: u }) : null; } return im && im.complete && im.naturalWidth ? im : null; }
function dropOutline(id, im) { let c = DROP_OL[id]; if (c) return c; const S = 32; c = document.createElement('canvas'); c.width = c.height = S + 4; const x = c.getContext('2d');
  for (const [a, b] of [[0, 2], [4, 2], [2, 0], [2, 4], [0, 0], [4, 4], [0, 4], [4, 0]]) x.drawImage(im, a, b, S, S);
  x.globalCompositeOperation = 'source-in'; x.fillStyle = '#2a2228'; x.fillRect(0, 0, S + 4, S + 4); return (DROP_OL[id] = c); }
import { isMarketDay } from '../systems/stand.js';
import { CHEST_COLORS } from '../systems/chests.js';
import { signBoard } from './pixfont.js';
import { STOPS } from '../systems/coach.js';
import { FOUR_POS } from '../systems/forge.js';
import { drawDecor, drawDecorPart, decor, decorH, VEIN_DECOR, drawCoachDecor, TRAIN_CHIMNEY, TOWN_BAT, batSprite, BAT_W, batWidth } from './decors.js';
import { SALOON_NAME, CANCAN, cancan } from '../systems/saloon.js';
import { folkSprite, CAST } from './folk.js';
import { coachBody, coachWheel, horse, locoSprite, wagonSprite, fountainSprite, houseSprite } from './props.js';
import { MAILBOX, METEOR_HITS } from '../systems/golgolas.js';
import { hasUnread } from '../systems/mail.js';
import { GOLGO_CENTER, METEOR, VISIT_FARM, VOY_RAIL, VOY_H } from '../world/scenes.js';
import { TRAIN_W, VOY_DOWN, TRAIN_CARS, TRAIN_CARS_SUD } from '../systems/intro.js';
import { isHouse as _isHouse, isGrange as _isGrange, buildingAt as _bAt, setFarmLot, HOUSE } from '../world/map.js';
const ROOF_TILES = 'MUJRAHBEXCGNKOVZLPY';
// 18/11 : tuile de bâtiment (le toit déborde au-dessus) : le héros derrière passe sous le toit, en transparence
function isBuildingTile(S, scene, x, y) { if (scene === 'farm') return _isHouse(x, y) || _isGrange(x, y) || !!_bAt(S.built, x, y); const r = LAYOUTS[scene]; return !!(r && r[y] && ROOF_TILES.includes(r[y][x] || '')); }
import { disc } from './pixel.js';
import { getZoom, zoomScale, getEco } from '../ui/settingsPanel.js';
import { QUARTIER, PARC_B } from '../world/scenes.js';
// Caverne : la lumière du jour entre par la sortie ; quelques cristaux luisent.
const CAVE_LIGHTS = [{ x: 8, y: 18 * 16, r: 60 }, { x: 43 * 16 + 8, y: 18 * 16, r: 60 }, { x: 22 * 16, y: 18 * 16, r: 26 }];   // 27/11 (lot 10) : les deux sorties et le centre de la salle
import { toolTier, lacks } from '../systems/skills.js';
import { MIN_PICK, NEED } from '../data/tools.js';
// Rendu : caméra, culling, tri en profondeur, eau animée, lumière dynamique,
// étalonnage météo, particules, vignettage. Responsive (devicePixelRatio, échelle entière).
import { CFG } from '../config.js';
import { TEST_SWORD, testSwordHere } from '../systems/wild.js';
import { rainbowVisible } from '../systems/nature.js';
import { roxPos } from '../systems/rouky.js';
import { isRepaired, fieldToolAt } from '../systems/repair.js';
import { FIELD_TOOLS, BIG_TREE } from '../data/repairs.js';
import { BUSHES } from '../data/recipes.js';
import { bushRipe, cookProgress, zoneBushes, BUSH_ZONES, MT_BUSHES } from '../systems/cooking.js';
import { ghostVisible } from '../systems/ghost.js';
import { SCATTER_MS } from '../systems/inventory.js';
import { isForestTree, forestCut, forestGone, forestChestFull } from '../systems/foret.js';
import { CUEILLE_HITS } from '../systems/nature.js';
import { GHOST } from '../data/npcs.js';
// Buisson à baies (baies bleues quand il y en a).
function drawBush(c, x, y, ripe, mure) {
  if (ripe && drawDecor(c, mure ? 'haie_mures' : 'haie_baies', x * T + 8, y * T + 16, 17)) return; /* 04/12 : image fournie (Gemini) */
  const px = x * T, py = y * T;
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(px + 1, py + 12, 14, 3);
  c.fillStyle = '#2f6a2a'; c.fillRect(px + 1, py + 5, 14, 9); c.fillRect(px + 3, py + 2, 10, 3);
  c.fillStyle = '#4a9a3a'; c.fillRect(px + 3, py + 4, 5, 4); c.fillRect(px + 9, py + 6, 4, 3); c.fillStyle = '#68b84c'; c.fillRect(px + 4, py + 4, 2, 1);
  if (ripe) for (const [a, b] of [[3, 7], [7, 5], [11, 8], [5, 11], [10, 11], [13, 6]]) { c.fillStyle = mure ? '#3a1a3a' : '#c8303c'; c.fillRect(px + a, py + b, 2, 2); c.fillStyle = mure ? '#8a4a8a' : '#f08080';   /* 03/12 : baies rouges comme l'objet ramassé */ c.fillRect(px + a, py + b, 1, 1); }
}
// Coffre en bois cerclé de fer, posé au sol.
function drawChest(c, x, y, ch = {}) {
  if ((!ch.color || ch.color === 'bois') && drawDecor(c, 'coffre', x * T + 8, y * T + 16, 16)) return; /* 04/12 : image fournie (Gemini) */
  const px = x * T, py = y * T, [d0, d1, d2] = CHEST_COLORS[ch.color] || CHEST_COLORS.bois;   // 25/11 : couleur choisie
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(px + 1, py + 13, 14, 3);
  c.fillStyle = d0; c.fillRect(px + 1, py + 5, 14, 9); c.fillStyle = d1; c.fillRect(px + 1, py + 3, 14, 4); c.fillStyle = d2; c.fillRect(px + 2, py + 3, 12, 1);
  c.fillStyle = '#3a3640'; c.fillRect(px + 1, py + 7, 14, 1); c.fillRect(px + 3, py + 3, 1, 11); c.fillRect(px + 12, py + 3, 1, 11);
  c.fillStyle = '#e8c26a'; c.fillRect(px + 7, py + 7, 2, 3); c.fillStyle = '#4a2a14'; c.fillRect(px + 1, py + 13, 14, 1);
}
// Feu de camp : pierres en cercle, bûches, flammes qui dansent.
// Esprit d'une vieille femme qui pleure : silhouette pâle et transparente qui flotte, chignon, châle, larmes.
function drawGhost(c, x, y, now) {
  { const S = SHEETS.esprit2, im = S && ghost2(); if (im) {   // 21/11 : planche générée par l'utilisateur, flottement en 4 temps (face)
    const col = Math.floor(now / 260) % 4, px = Math.round(x * T + 8 - S.fw / 2), py = Math.round(y * T + 15 - S.fh + Math.sin(now / 500) * 1.5 - 3);
    c.save(); c.globalAlpha = .72 + Math.sin(now / 700) * .12; c.fillStyle = 'rgba(120,190,255,.25)'; c.beginPath(); c.ellipse(x * T + 8, y * T + 15, 7, 2, 0, 0, 7); c.fill();
    c.drawImage(im, col * S.sw, 0, S.sw, S.sh, px, py, S.fw, S.fh); c.restore(); return; } }
  { const im = folkSprite(CAST.esprit, 0, 0); if (im) { const w = 24, h = 48, px = Math.round(x * T + 8 - w / 2), py = Math.round(y * T + 15 - h + Math.sin(now / 500) * 1.5 - 3);   // 18/11 : l'esprit en « pixel moderne »
    c.save(); c.globalAlpha = .7 + Math.sin(now / 700) * .12; c.fillStyle = 'rgba(120,190,255,.25)'; c.beginPath(); c.ellipse(x * T + 8, y * T + 15, 7, 2, 0, 0, 7); c.fill(); c.drawImage(im, px, py, w, h); c.restore(); return; } }
  { const im = SHEETS.esprit && ghostSheet(); if (im) { const S = SHEETS.esprit, px = x * T + 8 - S.fw / 2, py = y * T + 14 - S.fh + Math.round(Math.sin(now / 500) * 1.5) - 3;   // planche de référence
    c.save(); c.globalAlpha = .6 + Math.sin(now / 700) * .12; c.fillStyle = 'rgba(120,190,255,.25)'; c.beginPath(); c.ellipse(x * T + 8, y * T + 15, 7, 2, 0, 0, 7); c.fill(); c.drawImage(im, 0, 0, S.fw, S.fh, px, py, S.fw, S.fh); c.restore(); return; } }   // l'esprit de la vieille femme (planche de l'utilisateur) : robe d'époque bleutée, chignon, translucide, flotte
  const px = x * T, py = y * T + Math.round(Math.sin(now / 500) * 1.5) - 14, R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(px + a, py + b, w, h); };
  c.save(); c.globalAlpha = .55 + Math.sin(now / 700) * .12;
  c.fillStyle = 'rgba(120,190,255,.25)'; c.beginPath(); c.ellipse(px + 8, py + 30, 7, 2, 0, 0, 7); c.fill();   // halo au sol
  const L = '#d8ecff', M = '#a8d0f4', D = '#6a9ad0', O = '#4a7ab0';
  R(3, 1, 10, 3, M); R(3, 3, 2, 12, M); R(11, 3, 2, 12, M); R(4, 2, 8, 7, O); R(5, 3, 6, 6, L); R(5, 2, 6, 1, M);   // tête, longs cheveux qui tombent
  R(6, 5, 1, 1, '#3a5a8a'); R(9, 5, 1, 1, '#3a5a8a'); R(7, 7, 2, 1, D);   // yeux baissés, bouche
  R(6, 9, 4, 2, L); R(6, 9, 4, 1, M);                                    // col montant
  R(3, 10, 10, 7, O); R(4, 11, 8, 6, M); R(7, 11, 2, 6, L); for (const y of [12, 14]) R(7, y, 2, 1, D);   // corsage boutonné
  R(1, 11, 3, 4, M); R(12, 11, 3, 4, M); R(1, 15, 2, 3, L); R(13, 15, 2, 3, L);   // manches bouffantes, mains
  R(2, 17, 12, 8, O); R(3, 17, 10, 8, M); R(3, 17, 2, 8, L); R(5, 19, 1, 6, D); R(10, 19, 1, 6, D);   // jupe longue
  for (let i = 0; i < 5; i++) R(3 + i * 2, 25, 2, 1 + ((now / 160 + i) | 0) % 3, M);   // bas qui s'efface
  c.fillStyle = '#7ac8ff'; const k = (now / 250 | 0) % 3; c.fillRect(px + 6, py + 6 + k, 1, 1); c.fillRect(px + 9, py + 7 + (k + 1) % 3, 1, 1);   // larmes
  c.restore();
}
// Chaudron en fonte sur trois pieds, bûches dessous ; vapeur quand un plat cuit.
function drawPot(c, x, y, now, busy) {
  if (drawDecor(c, 'chaudron', x * T + 8, y * T + 16, 16)) { if (busy) { c.fillStyle = 'rgba(240,240,240,.55)'; const f = (now / 200 | 0) % 3; c.fillRect(x * T + 5 + f, y * T - 2 - f, 3, 3); c.fillRect(x * T + 9 - f, y * T - 5 + f, 2, 2); } return; } /* 04/12 : image fournie (Gemini) */
  const px = x * T, py = y * T;
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(px + 2, py + 13, 12, 2);
  c.fillStyle = '#6a4424'; c.fillRect(px + 3, py + 12, 10, 2);
  if (busy) { c.fillStyle = (now / 120 | 0) % 2 ? '#f2a03a' : '#e0602a'; c.fillRect(px + 5, py + 11, 6, 2); }
  c.fillStyle = '#2a2a30'; c.fillRect(px + 3, py + 6, 10, 6); c.fillRect(px + 2, py + 5, 12, 2); c.fillRect(px + 4, py + 12, 1, 2); c.fillRect(px + 11, py + 12, 1, 2);
  c.fillStyle = '#4a4a56'; c.fillRect(px + 4, py + 7, 2, 3);
  c.fillStyle = busy ? '#b0603a' : '#3a3a44'; c.fillRect(px + 3, py + 5, 10, 1);
  if (busy) { c.fillStyle = 'rgba(255,255,255,.5)'; const k = (now / 200 | 0) % 3; c.fillRect(px + 6 + k, py + 2 - k % 2, 1, 2); c.fillRect(px + 9 - k, py + 1 + k % 2, 1, 2); }
}
function drawFire(c, x, y, now) {
  if (drawDecor(c, 'feu_camp', x * T + 8, y * T + 16, 20)) { c.fillStyle = 'rgba(255,170,60,.16)'; c.fillRect(x * T - 4, y * T - 2, 24, 20); return; } /* 04/12 : image fournie (Gemini) */
  const px = x * T, py = y * T, f = (now / 120 | 0) % 3;
  c.fillStyle = 'rgba(255,170,60,.18)'; c.fillRect(px - 4, py - 2, 24, 20);
  for (const [a, b] of [[1, 11], [4, 13], [9, 13], [13, 11], [2, 8], [13, 8]]) { c.fillStyle = '#8f887f'; c.fillRect(px + a, py + b, 3, 2); }
  c.fillStyle = '#6a4426'; c.fillRect(px + 3, py + 11, 10, 2); c.fillRect(px + 5, py + 9, 6, 2);
  c.fillStyle = '#e8501f'; c.fillRect(px + 5, py + 4 + f, 6, 7 - f); c.fillStyle = '#f6a43a'; c.fillRect(px + 6, py + 2 + (2 - f), 4, 8 - (2 - f));
  c.fillStyle = '#ffe28a'; c.fillRect(px + 7, py + 6, 2, 4);
}
import { VEINS } from '../data/nature.js';
import { FLOWERS } from '../data/items.js';
const FLOWER_COL = Object.fromEntries(FLOWERS.flat().map(f => [f.id, f.c]));
// Petite fleur : tige, feuilles et corolle qui se balance un peu.
// 19/11 : souche (cernes, racines) ; un petit rejet vert apparaît quand elle va repousser.
// 06/12 : décor du musée (copie d'une vitrine) : socle de pierre et l'emblème de la collection (dessin de secours en attendant Gemini)
const DECO_I = { ...Object.fromEntries(COLLECTIONS.map(C => [C.id, C.i])), trex: '🦖' };   // 22/12 : le T-rex vient des fouilles
function drawDeco(c, x, y, o) {
  const px = x * T, py = y * T, R = (a, b, w, h, k) => { c.fillStyle = k; c.fillRect(px + a, py + b, w, h); };
  R(2, 13, 12, 2, 'rgba(20,12,8,.3)'); R(3, 10, 10, 4, '#8f8577'); R(3, 10, 10, 1, '#b8ad9c'); R(3, 13, 10, 1, '#5e564c');
  c.save(); c.font = '11px serif'; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.fillText(DECO_I[o.id] || '🏛️', px + 8, py + 11); c.restore();
}
function drawStump(c, x, y, o) {
  if (drawDecor(c, 'souche', x * T + 8 + (o.shake > 0 ? Math.round(Math.sin(o.shake * 40)) : 0), y * T + 16, 15)) return; /* 04/12 : image fournie (Gemini) */
  const px = x * T + (o.shake > 0 ? Math.round(Math.sin(o.shake * 40)) : 0), py = y * T, R = (a, b, w, h, k) => { c.fillStyle = k; c.fillRect(px + a, py + b, w, h); };
  R(2, 13, 12, 2, 'rgba(20,12,8,.3)'); R(4, 7, 8, 7, '#6e4426'); R(3, 12, 10, 2, '#5b3a22'); R(2, 13, 3, 1, '#5b3a22'); R(11, 13, 3, 1, '#5b3a22');
  R(4, 5, 8, 3, '#d9a870'); R(5, 6, 6, 1, '#b07a48'); R(7, 6, 2, 1, '#8a5a32'); R(4, 7, 1, 6, '#8a5a32'); R(10, 8, 1, 5, '#4a2c18');
  if ((o.d || 0) >= 2) { R(11, 2, 1, 4, '#4f9a3a'); R(12, 2, 2, 1, '#7ac04a'); if (o.d >= 3) { R(9, 1, 2, 1, '#7ac04a'); R(10, 1, 1, 4, '#4f9a3a'); } }
}
function drawFlower(c, x, y, col, now) {   // 19/11 : fleurs plus grosses (5 pétales de 2 × 2, cœur, deux feuilles) ; 25/11 : × 1,5
  c.save(); c.translate(x * T + 8, y * T + 15); c.scale(1.5, 1.5); c.translate(-(x * T + 8), -(y * T + 14));
  drawFlower0(c, x, y, col, now); c.restore();
}
function drawFlower0(c, x, y, col, now) {
  const px = x * T + 8, py = y * T + 14, s = Math.round(Math.sin(now / 700 + x * 3 + y) * .8), D = shade(col, .78);
  c.fillStyle = 'rgba(20,30,10,.25)'; c.fillRect(px - 3, py, 7, 2);
  c.fillStyle = '#3f7a28'; c.fillRect(px, py - 7, 1, 7); c.fillStyle = '#64ad3c'; c.fillRect(px - 3, py - 3, 3, 2); c.fillRect(px + 1, py - 4, 3, 2); c.fillStyle = '#3f7a28'; c.fillRect(px - 3, py - 2, 3, 1);
  const cx = px + s, cy = py - 10;
  for (const [dx, dy] of [[-1, -3], [-3, -1], [1, -1], [-2, 1], [0, 1]]) { c.fillStyle = col; c.fillRect(cx + dx, cy + dy, 2, 2); c.fillStyle = D; c.fillRect(cx + dx, cy + dy + 1, 2, 1); }
  c.fillStyle = col; c.fillRect(cx - 1, cy - 1, 3, 3);
  c.fillStyle = '#f6d24a'; c.fillRect(cx, cy, 1, 1); c.fillStyle = '#c89a20'; c.fillRect(cx, cy + 1, 1, 1);
}
// Filon : gros rocher sombre strié de la couleur du minerai.
// 19/11 : filons plus gros (rocher de 20 × 18), veines de couleur du minerai ; les filons rares (fer, or) montrent un
// morceau de métal qui scintille (éclat en étoile animé) pour qu'on les repère de loin.
const RARE_VEIN = { iron: ['#9aa4b0', '#e8eef4'], gold: ['#f2c832', '#fff4b0'] };
function drawVein(c, x, y, o, col, now = 0) {
  const px = x * T - 2 + (o.shake > 0 ? Math.round(Math.sin(o.shake * 40)) : 0), py = y * T - 4, P = (a, b, w, h, k) => { c.fillStyle = k; c.fillRect(px + a, py + b, w, h); };
  if (VEIN_DECOR[o.v]) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(px + 10, py + 18, 10, 3, 0, 0, 7); c.fill(); if (drawDecor(c, VEIN_DECOR[o.v], px + 10, py + 20, 22)) return; }   // lot 32 : filons de la planche fournie
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(px + 10, py + 18, 10, 3, 0, 0, 7); c.fill();
  P(3, 4, 14, 14, '#4a4650'); P(1, 7, 18, 10, '#4a4650'); P(5, 2, 10, 3, '#5a5662');
  P(4, 3, 9, 3, '#6a6674'); P(2, 7, 3, 6, '#5e5a68'); P(1, 15, 18, 2, '#302d36'); P(16, 7, 3, 9, '#38353e');
  P(0, 7, 1, 9, '#24222a'); P(19, 7, 1, 9, '#24222a'); P(3, 1, 12, 1, '#24222a'); P(1, 17, 18, 1, '#24222a');   // contour
  const D = shade(col, .7), Lc = shade(col, 1.25);
  for (const [a, b, w] of [[4, 8, 4], [6, 9, 3], [10, 6, 3], [11, 7, 4], [12, 11, 3], [5, 12, 4], [14, 9, 2]]) { P(a, b, w, 1, col); P(a, b + 1, w, 1, D); P(a, b, 1, 1, Lc); }
  const rare = RARE_VEIN[o.v];
  if (rare) {   // morceau de métal brut, brillant
    P(8, 8, 5, 4, rare[0]); P(9, 7, 3, 1, rare[0]); P(8, 8, 2, 1, rare[1]); P(12, 10, 1, 2, shade(rare[0], .7)); P(9, 12, 4, 1, shade(rare[0], .6));
    const ph = (now / 900 + x * .37 + y * .61) % 1, a = Math.max(0, Math.sin(ph * Math.PI * 2));
    c.save(); c.globalAlpha = .35 + .65 * a; c.fillStyle = '#ffffff';
    const sx = px + 10, sy = py + 8, l = 1 + Math.round(a * 3);
    c.fillRect(sx - l, sy, 2 * l + 1, 1); c.fillRect(sx, sy - l, 1, 2 * l + 1); c.fillStyle = rare[1]; c.fillRect(sx - 1, sy - 1, 3, 3); c.fillStyle = '#ffffff'; c.fillRect(sx, sy, 1, 1);
    if (a > .7) { c.fillRect(px + 4, py + 5, 1, 1); c.fillRect(px + 15, py + 12, 1, 1); }
    c.restore();
  } else P(9, 5, 1, 1, '#ffffff');
}
// Arc-en-ciel : grand arc dont un pied touche le trésor ; il apparaît puis s'efface en douceur.
function drawRainbow(c, fx, fy, minute, R) {
  const t = (minute - R.from) / (R.to - R.from), a = Math.min(1, t * 6, (1 - t) * 6) * .45;
  const r0 = 150, cx = fx - r0;
  c.save(); c.globalAlpha = a;
  ['#e04040', '#f0902a', '#f2d23a', '#5ac04a', '#3a8ae0', '#6a4ac8', '#a050c8'].forEach((col, i) => {
    c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(cx, fy, r0 - i * 3, Math.PI, 0); c.stroke();
  });
  c.restore();
}
import { buildGround, drawWaterShimmer, LIGHTS, drawSoil } from './ground.js';
import { heroToolSheet, drawHeroPick, drawChar, drawTree, blitTree, drawRock, drawCrop, drawAnimal, drawSlime, drawSwing, treeSprite, pineSprite, KIND_SPRITE } from './sprites.js';
import { buildInterior } from './interiors.js';
import { buildParc, buildBiome, buildQuartier, buildTown, TOWN_LIGHTS } from './town.js';
import { buildWest } from './west.js';
import { buildQuarry, paintDug, prechargerCarriere } from './quarry.js';
import { GROTTE_CLAIRIERE as PLACE_GROTTE, GROTTE_ROCHER, CAVEAU } from '../world/scenes.js';   // 05/12 ; 07/12 : la grotte est dans la clairière après la route de l'est
import { forestOpen } from '../systems/blockers.js';
import { eating, EAT_MS } from '../systems/player.js';
import { itemArt } from './itemart.js';
const ART_IM = {};
const artImage = id => { if (ART_IM[id] !== undefined) return ART_IM[id]; const u = itemArt(id); if (!u) return (ART_IM[id] = null); const im = new Image(); im.src = u; return (ART_IM[id] = im); };
import { BIG_ROCK } from '../world/scenes.js';
import { drawBeachLoot } from './plageloot.js';
import { ROCK_HITS } from '../systems/bigrock.js';
import { TOWN_B as TOWN_B2 } from '../world/scenes.js';
import { STAND_POS, DUMP_POS, SHOP_VENDOR, VENDOR_POS, PLACE_AVIS, agC } from '../world/scenes.js';
import { IGOR, HARRY, SUZIE, HAILEY } from '../data/npcs.js';
import { suzieAtStand, SUZIE_STAND, SUZIE_IDLE_DIR } from '../systems/etal.js';
import { raoulHere } from '../systems/raoul.js';
import { HORSES, horseAt } from '../systems/horses.js';
import { netDropsIn, dropVisible } from '../systems/netdrops.js';
import { ghostRect, canPlace } from '../systems/placement.js';
import { freeToBuild, FOREST_BLOCK, GFORET_BLOCK, isSolid } from '../world/map.js';
import { EMO_CATS, drawEmoCat } from './emocats.js';
import { drawFurni, drawGhostF, drawHouseLevel } from './furniture.js';
import { HOMES as HOMES_F, furniIn, ghostAt, canPlaceF, FURN } from '../systems/furniture.js';
import { gforetOpen } from '../systems/blockers.js';
import { facingTile } from '../systems/movement.js';
import { swingP } from '../net/multiplayer.js';
// 27/11 (lot 5, [1]) : en courant, le corps rebondit d'un pixel aux temps forts du pas (course plus marquée)
const runBob = (run, f) => run && f && (f % 4 === 2 || f % 4 === 3) ? 1 : 0;
import { drawHorse } from './west.js';
import { RAOUL_LOOK, RAOUL_AT } from '../data/raoul.js';
import { harryOnSite, coopSite } from '../systems/coopjob.js';
import { npcPose, shownDir } from '../systems/social.js';
import { decorsIci, costumeDe, jadeCachee } from '../systems/fetes.js';
import { decorsFantome, fantomeIci } from '../systems/fantome.js';
import { decorsAckbar } from '../systems/ackbar.js';   // 22/12
import { decorsPistage } from '../systems/pistage.js';   // 22/12
import { decorsFossiles } from '../systems/fossiles.js';   // 22/12
import { decorsTrain } from '../systems/train.js';   // 22/12
import { decorsEcole, lonyMaison } from '../systems/ecole.js';   // 06/12 (niveau 9)   // 04/12
import { nibbling } from '../systems/fishing.js';   // 04/12 : fausses touches
import { decorsRed } from '../systems/redrhum.js';
import { fleursClairiere } from '../systems/clairiere.js';   // 04/12 (patch 0.7)
import { bynouPos } from '../systems/bynou.js';
import { feteOn, BANNER, TABLES, STAGE, MUSICIANS, SPOTS } from '../systems/fete.js';
import { ITEMS as FETE_ITEMS } from '../data/items.js';
import { PICKUPS, isBroken } from '../systems/grange.js';
import { debut2 } from '../systems/rythme.js';
import { sparkOn } from '../systems/parfait.js';
import { wantsTalk } from '../systems/offres.js';
import { petiteMain, bynouCoup } from '../systems/coupsdemain.js';   // 17/12
import { HORS_LA_LOI } from '../data/horslaloi.js';
import { figurants } from '../systems/figurants.js';
import { pagesIci, tracesIci, lettreIci } from '../systems/fil.js';
import { remyIci } from '../systems/remy.js';
import { rdvIci, rdvSpot } from '../systems/lunafranck.js';
import { achilleeIci } from '../systems/hailey.js';
import { mtImg } from './town.js';
import { newDecorFrame } from './decors.js';
import { animauxIci, flashIci, enFlash, mystAnimaux } from '../systems/myst.js';
import { clientsIci } from '../systems/ed2.js';
import { apprentiBarque, TRANSAT, parasolOuvert } from '../systems/apprenti.js';   // 21/12
import { familleIci } from '../systems/famille.js';
import { MONSTRES } from '../systems/fetes.js';
const MONT_TREES = ['montagne', 'mont_sentier', 'mont_prairie', 'mont_grottes', 'mont_cache'];
import { LOTS } from '../data/lunafranck.js';
import { harnaisIci, chevalEd, aCheval } from '../systems/ed.js';   // 19/12 : histoire d'Ed (harnais, vieux cheval, monture)
import { LETTRE } from '../data/fil.js';
import { croix } from '../systems/gazette.js';
import { eclats } from '../systems/riviere.js';
import { prisonniers, PLACES } from '../systems/primes.js';
import { drawChariot } from './chariot.js';
import { applyCave, caveKey } from '../systems/cave.js';
import { buildWild, drawBigCave, drawMob, drawZRock, drawShroom, drawForestTree, drawCritter, drawTroll } from './wild.js';
import { MUSHROOMS } from '../data/items.js';
import { LAYOUTS, FOREST_CHEST, syncForest, forestKey, syncZones, zoneKeys } from '../world/scenes.js';
import { toolIcon, drawToolPix, heroSheetName } from './sprites.js';
import { zoneTrees } from '../world/zonetrees.js';
import { MOUND_ZONES } from '../systems/mounds.js';
import { dayNum as dayNumQ } from '../systems/quarry.js';
import { zoneTreeCut } from '../systems/zonetrees.js';
// Farmwest : le grand arbre de la ferme (incassable) : tronc large, racines, feuillage en trois étages qui ondule un peu.
const BIG_LEAF = [['#3f7a32', '#5a9a46', '#7ab85a'], ['#4a8a3a', '#6aaa4a', '#8ac862'], ['#c87a2a', '#e09a3a', '#f2c25a'], ['#8a8a7a', '#a8a898', '#d8dcd4']];
function drawBigTree(c, x, y, season, now) {
  const px = x * 16 + 8, py = y * 16 + 14, R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(px + a), Math.round(py + b), w, h); }, L = BIG_LEAF[season] || BIG_LEAF[0], sway = Math.round(Math.sin(now / 1400) * 1);
  R(-22, -2, 44, 6, 'rgba(20,30,10,.3)');
  R(-7, -30, 14, 30, '#5b3a22'); R(-5, -30, 4, 30, '#7a4f2e'); R(-10, -4, 6, 4, '#5b3a22'); R(4, -4, 7, 4, '#5b3a22'); R(-3, -18, 2, 6, '#3f2615');   // tronc et racines
  const blob = (bx, by, r, col) => disc(c, Math.round(px + bx + sway), Math.round(py + by), r, col);   // disques pixel (bords nets)
  for (const [bx, by, r] of [[-16, -36, 13], [16, -36, 13], [0, -44, 16], [-9, -54, 11], [10, -54, 11], [0, -62, 10]]) blob(bx, by, r, L[0]);
  for (const [bx, by, r] of [[-14, -40, 9], [14, -40, 9], [-2, -48, 11], [-7, -58, 7], [7, -58, 7]]) blob(bx, by, r, L[1]);
  for (const [bx, by, r] of [[-17, -44, 4], [9, -46, 5], [-5, -60, 4], [3, -52, 3]]) blob(bx, by, r, L[2]);
}
// 20/11 : motif de bordure (forêt dense ou roche) pour l'extérieur des zones
const EDGE_PAT = {};
function edgePattern(kind, season) {
  const k = kind + season; if (EDGE_PAT[k] !== undefined) return EDGE_PAT[k];
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  if (kind === 'roche') { g.fillStyle = '#5a5058'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 40; i++) { const x = (i * 53) % 128, y = (i * 37) % 128, r = 6 + (i * 7) % 10; g.fillStyle = ['#6a6068', '#7a7078', '#4a4248'][i % 3]; g.beginPath(); g.ellipse(x, y, r, r * .7, 0, 0, 7); g.fill(); } }
  else { g.fillStyle = '#2c5a2a'; g.fillRect(0, 0, 128, 128); for (let y = -24; y < 128; y += 14) for (let x = -16; x < 128; x += 16) { const im = (((x * 3 + y * 5) >> 4) % 5 === 0 ? treeSprite : pineSprite)(season, ((x * 7 + y * 13) & 0xffff) % 4); if (im) g.drawImage(im, x + ((y / 14) % 2 ? 8 : 0) - 8, y - 20); } }
  return (EDGE_PAT[k] = g.createPattern(c, 'repeat'));
}
// Farmwest : locomotive à vapeur qui entre en gare par le nord sur la voie (x1-2) et s'arrête le long du quai.
// 21/11 : fumée de la locomotive (forte quand elle roule, légère à l'arrêt), depuis la cheminée en (x, cy).
function trainSmoke(c, x, cy, moving, now) {
  const puff = moving ? 1 : .35;
  for (let k = 0; k < (moving ? 10 : 6); k++) { const ph = (now / (moving ? 420 : 600) + k / (moving ? 10 : 6)) % 1, py = cy - ph * (moving ? 60 : 44), sz = 4 + ph * (moving ? 15 : 11); c.fillStyle = `rgba(235,232,228,${(1 - ph) * .6 * puff})`; c.beginPath(); c.arc(x + 15 + Math.sin(k * 2 + now / 400) * 4 + (moving ? ph * 6 : 0), py, sz / 2, 0, 7); c.fill(); }
}
function drawLoco(c, t, now, hero, leave = 0) {   // 18/11 (soir) : locomotive et wagons « pixel moderne » (src/render/props.js)
  const x = 16, stopY = 6 * 16, y0 = stopY - (t < 3 ? (3 - t) * (3 - t) * 50 : 0) + leave * leave * 40;   // lot 8 : repart vers le sud en accélérant
  const im = trainImage(), top = Math.round(y0 + 70 - TRAIN_IMG.h);   // 20/11 : train fourni par l'utilisateur (vu de dessus, locomotive devant)
  const th = decorH('train_sud', 32);
  if (th && drawDecor(c, 'train_sud', x + 16, Math.round(y0 + 70), 32)) {   // 21/11 : nouveau train, plus « jeu », même taille et même angle
    trainSmoke(c, x, Math.round(y0 + 70 - th + TRAIN_CHIMNEY * th), t < 3 || leave > 0, now); return;
  }
  if (im) { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x + 3, top + 4, TRAIN_IMG.w, TRAIN_IMG.h); c.drawImage(im, x, top); }
  else { const L = locoSprite(), W0 = wagonSprite(hero), W1 = wagonSprite(null); if (W1) c.drawImage(W1, x, Math.round(y0 - 98)); if (W0) c.drawImage(W0, x, Math.round(y0 - 52)); if (L) c.drawImage(L, x, Math.round(y0)); }
  const moving = t < 3 || leave > 0, puff = moving ? 1 : .35, cy = im ? top + TRAIN_IMG.chimney : y0 + 16;   // fumée : forte quand il roule, légère à l'arrêt
  for (let k = 0; k < (moving ? 10 : 6); k++) { const ph = (now / (moving ? 420 : 600) + k / (moving ? 10 : 6)) % 1, py = cy - ph * (moving ? 60 : 44), sz = 4 + ph * (moving ? 15 : 11); c.fillStyle = `rgba(235,232,228,${(1 - ph) * .6 * puff})`; c.beginPath(); c.arc(x + 15 + Math.sin(k * 2 + now / 400) * 4 + (moving ? ph * 6 : 0), py, sz / 2, 0, 7); c.fill(); }
}
// 01/12 : plaque de bois avec le nom d'un bâtiment (posée au pied de sa façade)
function drawPlaque(ctx, cx, y, text) {
  ctx.save(); ctx.font = 'bold 6px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = Math.ceil(ctx.measureText(text).width) + 8, x = Math.round(cx - w / 2);
  ctx.fillStyle = '#2a170c'; ctx.fillRect(x - 1, y - 1, w + 2, 11); ctx.fillStyle = '#8a5a32'; ctx.fillRect(x, y, w, 9); ctx.fillStyle = '#a8743f'; ctx.fillRect(x, y, w, 1);
  ctx.fillStyle = '#2a170c'; ctx.fillText(text, cx + .5, y + 5); ctx.fillStyle = '#fbe9c0'; ctx.fillText(text, cx, y + 4.5); ctx.restore();
}
let TRAIN_EL; const trainImage = () => { if (TRAIN_EL === undefined && typeof Image !== 'undefined') { TRAIN_EL = null; const im = new Image(); im.onload = () => { TRAIN_EL = im; }; im.src = TRAIN_IMG.url; } return TRAIN_EL; };
// Farmwest : diligence tirée par deux chevaux, cocher en chapeau sur le siège ; roues qui tournent.
// 21/11 : l'eau de la fontaine au cheval cabré : deux jets en arc depuis la bouche du cheval, gouttes qui retombent,
// filets des têtes de cheval sur le bord et rides dans le bassin (fractions de l'image fournie).
function fountainWater(c, cx, by, fw, now) {
  const fh = decorH('fontaine', fw) || fw * 79 / 88,   // 25/11 : proportions de l'image (fontaine refaite)
    x0 = cx - fw / 2, y0 = by - fh, P = (fx, fy) => [x0 + fx * fw, y0 + fy * fh];
  const arcs = [[[.38, .32], [.32, .27], [.28, .55]], [[.61, .32], [.67, .27], [.73, .53]]];   // 25/11 : jets du haut du piédestal vers le bassin (nouvelle fontaine)
  c.save();
  for (const [a, m, b] of arcs) for (let k = 0; k < 14; k++) {
    const t = ((now / 900) + k / 14) % 1, u = 1 - t, [ax, ay] = P(...a), [mx, my] = P(...m), [bx, bz] = P(...b);
    const x = u * u * ax + 2 * u * t * mx + t * t * bx, y = u * u * ay + 2 * u * t * my + t * t * bz;
    c.fillStyle = `rgba(${200 + (k % 3) * 20},240,255,${.55 + .35 * Math.sin(t * 3.1)})`; c.fillRect(x - .6, y - .6, 1.3, 1.3);
  }
  for (const [fx, fy] of [[.12, .78], [.87, .77], [.28, .54], [.73, .52]]) for (let k = 0; k < 4; k++) {   // petits filets qui tombent dans le bassin
    const t = ((now / 500) + k / 4) % 1, [x, y] = P(fx, fy); c.fillStyle = `rgba(210,240,255,${.7 - t * .5})`; c.fillRect(x - .5, y + t * fh * .08, 1, 1.2);
  }
  for (let k = 0; k < 3; k++) {   // rides
    const t = ((now / 1600) + k / 3) % 1, [x, y] = P(.5, .66); c.strokeStyle = `rgba(220,245,255,${.45 * (1 - t)})`; c.lineWidth = .6;
    c.beginPath(); c.ellipse(x + (k - 1) * fw * .18, y, 2 + t * fw * .08, (2 + t * fw * .08) * .35, 0, 0, 7); c.stroke();
  }
  c.restore();
}
const COCHER_LOOK = { planche: 'cocher_v3', folk: 'cocher' };   // 01/12 : le cocher d'après sa planche (Gemini)
// 27/11 (nuit, demande de l'utilisateur) : le cocher est assis sur le banc de la diligence (on ne voit que le haut du corps)
function coachRider(c, x, y) { c.save(); c.beginPath(); c.rect(x - 20, y - 60, 40, 62); c.clip(); drawChar(c, x - 6, y + 4, COCHER_LOOK, 2, 0); c.restore(); }
function drawCoach(c, wx, wy, now, moving = true, dir = 'droite') {   // 18/11 (soir) : diligence « pixel moderne » (src/render/props.js) : caisse, cocher, chevaux au trot, roues qui tournent
  const X = Math.round(wx * 16), Y = Math.round(wy * 16), fr = (now / 110 | 0) % 4, st = (now / 70 | 0) % 8;
  if (drawCoachDecor(c, dir, X + (dir === 'droite' ? 18 : dir === 'gauche' ? -18 : 8), Y + 11, now, moving, coachRider)) return;   // 21/11 : 4 directions (les images de trot font déjà le cahot), trot en 4 images   // 21/11 : plus d'ombre ; chevaux animés
  c.fillStyle = 'rgba(30,15,5,.3)'; c.beginPath(); c.ellipse(X + 12, Y + 9, 52, 5, 0, 0, 7); c.fill();   // lot 32 : diligence de la planche fournie (petit cahot, roues qui tournent)
  const h1 = horse('#5a3a22', fr), h2 = horse('#8a5a32', (fr + 2) % 4), body = coachBody(), wb = coachWheel(10, st), wf = coachWheel(8, st);
  if (h1) c.drawImage(h1, X + 40, Y - 21);
  if (body) c.drawImage(body, X - 40, Y - 64);
  if (wb) c.drawImage(wb, X - 31, Y - 10); if (wf) c.drawImage(wf, X + 1, Y - 6);
  if (h2) c.drawImage(h2, X + 46, Y - 17);
  c.strokeStyle = '#3a2414'; c.lineWidth = 1; c.beginPath(); c.moveTo(X + 34, Y - 30); c.lineTo(X + 72, Y - 14); c.stroke();   // rênes
}
import { SCENES } from '../world/scenes.js';
import { ANIMALS } from '../data/animals.js';
import { ITEMS } from '../data/items.js';
import { darkness, timeTint, sunShadow } from '../systems/weather.js';
import { SHADOW, harmonize, shade, clearAllCaches } from './pixel.js';
import { SHEETS } from './sheets.gen.js';   // 04/12 : planches en fichiers WebP (sheets.js = source des outils)
import { TRAIN_IMG } from './trainimg.js';
let GHOST2; const ghost2 = () => { if (GHOST2 === undefined && typeof Image !== 'undefined') { GHOST2 = null; const im = new Image(); im.onload = () => { GHOST2 = im; }; im.src = SHEETS.esprit2.url; } return GHOST2; };
let GHOST_IMG; const ghostSheet = () => { if (GHOST_IMG === undefined && typeof Image !== 'undefined') { GHOST_IMG = null; const im = new Image(); im.onload = () => { GHOST_IMG = im; }; im.src = SHEETS.esprit.url; } return GHOST_IMG; };
import { SIGN_SINK } from './pixfont.js';
const T = CFG.T;
const MAX_FX = 160;
// Torches des tunnels (px).
const GRANGE_LIGHTS = [[2, 1], [7, 1], [12, 1], [17, 5], [12, 7]].map(([x, y]) => ({ x: (x < 1 ? x : 2 * x - 1) * 16 + 16, y: (y < 2 ? y : 2 * y - 2) * 16 + 10, r: 110 }));   // 14/12 : grange doublée

let RIDE_C = null;   // 19/12 : petite toile du héros en selle
export function createRenderer(cv, g) {
  const ctx = cv.getContext('2d');
  let scale = 3, baseScale = 3, dpr = 1, cache = null, cacheSeason = -1, cacheScene = '', cacheForest = '', cacheZone = '';
  const interiors = {};
  let farm = null, farmSeason = -1;
  const gpuCopy = src => { const k = document.createElement('canvas'); k.width = src.width; k.height = src.height; k.getContext('2d').drawImage(src, 0, 0); return k; };
  // 21/11 : au-delà du bord, chaque case de sortie (porte sur le bord) est prolongée en répétant sa case jusqu'au bout de l'écran.
  function roadOut(scene, SC, camX, camY, vw, vh, MW, MH) {
    if (!SC.outdoor || (camX >= 0 && camY >= 0 && camX + vw <= MW && camY + vh <= MH)) return;   // 24/11 : pas dans les intérieurs (la porte de la clinique semblait descendre à l’infini)
    const B = cache.__blit || cache;
    for (const d of SC.doors || []) {
      const L = d.x === 0, R = d.x === SC.W - 1, U = d.y === 0, D = d.y === SC.H - 1; if (!(L || R || U || D)) continue;
      const sx = d.x * T, sy = d.y * T;
      if (U) for (let y = -T; y > camY - T; y -= T) ctx.drawImage(B, sx, sy, T, T, sx, y, T, T);
      if (D) for (let y = MH; y < camY + vh + T; y += T) ctx.drawImage(B, sx, sy, T, T, sx, y, T, T);
      if (L) for (let x = -T; x > camX - T; x -= T) ctx.drawImage(B, sx, sy, T, T, x, sy, T, T);
      if (R) for (let x = MW; x < camX + vw + T; x += T) ctx.drawImage(B, sx, sy, T, T, x, sy, T, T);
    }
  }
  function farmGround() { setFarmLot(g.S.farmLot); const b = g.S.built || {}, fx = { house: isRepaired(g.S, 'house'), grange: isRepaired(g.S, 'grange') }, key = g.S.season + JSON.stringify(b) + fx.house + fx.grange + ':' + (g.S.farmLot || 0); if (farmSeason !== key) { farm = buildGround(g.S.season, b, fx); farmSeason = key; } return farm; }
  let vignette = null, light = null, lastStep = 0;
  const cam = { x: 0, y: 0 }, screenFx = [], worldFx = [];
  const LQ = 4;
let trans = 0; const TRANS_MS = 650;
let swing = null;
  const SEASON_LEAF = ['#4a8f36', '#3b7f31', '#e08a2a', '#eef5f7'];
  // Animation de l'outil (coup) et effets d'impact : copeaux, éclats, chute d'arbre.
  g.bus.on('swing', tool => { swing = { tool, p: 0 }; });
  g.bus.on('decors', () => invalidate());   // lot 32 : les décors fournis sont chargés → on redessine les fonds
  g.bus.on('scene', () => { trans = performance.now(); });   // transition d'entrée dans une zone
  g.bus.on('objHit', ({ x, y, t, broken, k }) => {
    const cx = x * T + 8, cy = y * T + (t === 'tree' ? 6 : 9), stone = t !== 'tree';
    const n = broken ? 14 : 5, cols = stone ? ['#9a958c', '#c2bdb4', '#6a6670'] : ['#c9955a', '#8a5a32', SEASON_LEAF[g.S.season]];
    for (let i = 0; i < n && worldFx.length < MAX_FX; i++) {
      const a = Math.random() * Math.PI * 2, v = 20 + Math.random() * (broken ? 45 : 25);
      worldFx.push({ k: 'chip', x: cx, y: cy, vx: Math.cos(a) * v, vy: -Math.abs(Math.sin(a)) * v - 15, col: cols[i % cols.length], life: .5 + Math.random() * .3, floor: cy + 6 });
    }
    if (broken && t === 'tree') worldFx.push({ k: 'fall', kind: k || ['oak', 'pine', 'birch'][(x * 7 + y * 3) % 3], x, y, season: g.S.season, v: (x * 7 + y * 3) % 4, dir: g.S.x < x + .5 ? 1 : -1, life: 1, t: 0 });
    if (broken && stone) for (let i = 0; i < 6; i++) worldFx.push({ k: 'dust', x: cx + (Math.random() * 12 - 6), y: cy + Math.random() * 4, life: .7 });
  });

  function resize() {
    // 19/11 (performances) : résolution plafonnée (2×, 1,5× en économie d'énergie) et au plus ~2,3 millions de pixels :
    // un écran de téléphone à 3× faisait dessiner 3 fois plus de pixels pour un rendu pixel art identique.
    const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, getEco() ? 1.25 : 1.75);   // 03/12 (lot 4) : moins de pixels (téléphone qui chauffe)
    if (w * h * dpr * dpr > 1.6e6) dpr = Math.sqrt(1.6e6 / (w * h));   // lot 8 : la scène s'arrête au-dessus de la bande d'outils
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    // ~12 tuiles sur le plus petit côté (réglable : Proche 9 / Normal 12 / Loin 15)
    baseScale = scale = zoomScale(Math.min(cv.width, cv.height), getZoom(), T);   // 1 possible : « Très loin » sur petit écran
    ctx.imageSmoothingEnabled = false;
    vignette = document.createElement('canvas'); vignette.width = cv.width; vignette.height = cv.height;
    const v = vignette.getContext('2d'), gr = v.createRadialGradient(cv.width / 2, cv.height / 2, Math.min(cv.width, cv.height) * .35, cv.width / 2, cv.height / 2, Math.hypot(cv.width, cv.height) / 2);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(10,6,20,.38)');
    v.fillStyle = gr; v.fillRect(0, 0, cv.width, cv.height);
    light = document.createElement('canvas'); light.width = Math.ceil(cv.width / LQ); light.height = Math.ceil(cv.height / LQ);   // carte de lumière en basse résolution (dégradés doux : invisible à l'œil, 16× moins de pixels)
    initWeather();
  }

  function initWeather() {
    screenFx.length = 0;
    const w = g.S.weather, n = w === 'rain' ? 140 : w === 'storm' ? 220 : w === 'snow' ? 110 : 0;
    for (let i = 0; i < n; i++) screenFx.push(drop(w === 'snow', true));
    if (g.S.season === 2) for (let i = 0; i < 14; i++) screenFx.push(leaf(true));
    if (g.S.season === 0 && n === 0) for (let i = 0; i < 10; i++) screenFx.push({ ...leaf(true), col: ['#f8b8d0', '#ffffff', '#f4a0c0'][i % 3] });   // 7g : pétales au printemps
    if (n === 0 && g.S.season !== 3) for (let i = 0; i < 16; i++) screenFx.push(mote(true));   // 7g : poussière dorée qui flotte
  }
  const mote = anywhere => ({ k: 'mote', x: Math.random() * cv.width, y: anywhere ? Math.random() * cv.height : cv.height + 5, ph: Math.random() * 6, sp: 6 + Math.random() * 10 });
  const drop = (snow, anywhere) => ({ k: snow ? 'snow' : 'rain', x: Math.random() * (cv.width + 200), y: anywhere ? Math.random() * cv.height : -20, end: cv.height * (.2 + Math.random() * .8) });
  const leaf = anywhere => ({ k: 'leaf', x: Math.random() * cv.width, y: anywhere ? Math.random() * cv.height : -10, ph: Math.random() * 6, col: ['#e08a2a', '#c25e1d', '#eea13a'][Math.random() * 3 | 0] });

  function update(dt, now) {
    const u = dpr;
    for (let i = screenFx.length - 1; i >= 0; i--) {
      const p = screenFx[i];
      if (p.k === 'rain') { p.y += 620 * dt * u; p.x -= 140 * dt * u; if (p.y > p.end) { screenFx.push({ k: 'splash', x: p.x, y: p.y, life: .18 }); Object.assign(p, drop(false, false)); } }
      else if (p.k === 'snow') { p.y += 38 * dt * u; p.x += Math.sin(p.y / 40) * .6 * u; if (p.y > cv.height) Object.assign(p, drop(true, false)); }
      else if (p.k === 'mote') { p.ph += dt; p.y -= p.sp * dt * u; p.x += Math.sin(p.ph) * 8 * dt * u + 6 * dt * u; if (p.y < -5 || p.x > cv.width + 5) Object.assign(p, mote(false), { x: Math.random() * cv.width }); }
      else if (p.k === 'leaf') { p.ph += dt * 2; p.y += 30 * dt * u; p.x += (Math.sin(p.ph) * 40 + 20) * dt * u; if (p.y > cv.height || p.x > cv.width + 10) Object.assign(p, leaf(false)); }
      else if (p.k === 'splash') { p.life -= dt; if (p.life <= 0) screenFx.splice(i, 1); }
    }
    // poussière de pas
    const P = g.player;
    if (P.walkFrame && P.walkFrame !== lastStep && (P.walkFrame === 1 || P.walkFrame === 5) && worldFx.length < MAX_FX)
      worldFx.push({ k: 'dust', x: g.S.x * T + (Math.random() * 4 - 2), y: g.S.y * T + 1, life: .45 });
    lastStep = P.walkFrame;
    // lucioles la nuit (printemps / été, temps sec)
    const S = g.S, fireflies = !!(SCENES[S.scene || 'farm'] || {}).outdoor && darkness(S) > .3 && S.season < 2 && S.weather !== 'rain' && S.weather !== 'storm';
    if (fireflies && worldFx.filter(f => f.k === 'fly').length < 14)
      worldFx.push({ k: 'fly', x: (S.x + (Math.random() - .5) * 18) * T, y: (S.y + (Math.random() - .5) * 12) * T, ph: Math.random() * 6, life: 6 + Math.random() * 6 });
    if (swing) { swing.p += dt / (['axe', 'pick'].includes(swing.tool) ? CFG.HIT_MS / 1000 * .9 : .36);   /* hache et pioche : geste plus lent, calé sur le délai entre deux coups */ if (swing.p >= 1) swing = null; }
    for (let i = worldFx.length - 1; i >= 0; i--) {
      const f = worldFx[i]; f.life -= dt;
      if (f.k === 'chip') { f.vy += 160 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.y > f.floor) { f.y = f.floor; f.vx *= .5; f.vy *= -.3; } }
      if (f.k === 'fall') { f.t += dt; if (f.life <= 0) for (let j = 0; j < 16; j++) { const a = Math.random() * 6.28, v = 15 + Math.random() * 35; worldFx.push({ k: 'chip', x: (f.x + .5 + f.dir * 1.6) * T, y: f.y * T + 8, vx: Math.cos(a) * v, vy: -Math.abs(Math.sin(a)) * v, col: SEASON_LEAF[f.season], life: .6 + Math.random() * .4, floor: f.y * T + 14 }); } }
      if (f.k === 'dust') f.y -= dt * 6;
      if (f.k === 'fly') { f.ph += dt; f.x += Math.cos(f.ph * 1.3) * dt * 6; f.y += Math.sin(f.ph) * dt * 5; }
      if (f.life <= 0 || (f.k === 'fly' && !fireflies)) worldFx.splice(i, 1);
    }
  }

  const toolImgs = {};
  function toolImg(id) { if (!toolImgs[id]) { toolImgs[id] = new Image(); toolImgs[id].src = toolIcon(id); } return toolImgs[id]; }

  function label(t, x, y) {
    ctx.font = 'bold 6px Georgia'; const w = Math.ceil(ctx.measureText(t).width);
    ctx.fillStyle = 'rgba(20,14,36,.75)'; ctx.fillRect(Math.round(x - w / 2 - 3), y - 7, w + 6, 9);
    ctx.fillStyle = '#e8c26a'; ctx.fillRect(Math.round(x - w / 2 - 3), y + 2, w + 6, 1);
    ctx.fillStyle = '#f5ecd6'; ctx.fillText(t, Math.round(x - w / 2), y);
  }

  function brackets(tx, ty, now) {
    const p = Math.round(Math.sin(now / 160)), x = tx * T - p, y = ty * T - p, s = T + p * 2;
    ctx.fillStyle = '#f2cf73';
    for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + s, y, -1, 1], [x, y + s, 1, -1], [x + s, y + s, -1, -1]]) {
      ctx.fillRect(dx > 0 ? cx : cx - 4, dy > 0 ? cy : cy - 1, 4, 1);
      ctx.fillRect(dx > 0 ? cx : cx - 1, dy > 0 ? cy : cy - 4, 1, 4);
    }
  }

  // Lot 12 : petit tas de terre fraîchement retournée (on marche dessus, on le creuse à la pelle).
  function drawMound(c, x, y) {
    if (drawDecor(c, 'tas_terre', x * T + 8, y * T + 15, 14)) return; /* 04/12 : image fournie (Gemini) */
    const px = x * T, py = y * T, R = (u, v, w, h, col) => { c.fillStyle = col; c.fillRect(px + u, py + v, w, h); };
    R(3, 11, 11, 2, 'rgba(40,25,10,.22)'); R(4, 8, 9, 4, '#7a5232'); R(5, 6, 7, 3, '#8e6440'); R(6, 5, 4, 2, '#a07450');
    R(5, 7, 2, 1, '#b8885c'); R(10, 9, 2, 1, '#5e3e24'); R(8, 6, 1, 1, '#c8a070');
  }

  function render(now) {
    newDecorFrame();
    const S = g.S;
    if (S.scene && !SCENES[S.scene]) { S.scene = 'farm'; S.x = 16.5; S.y = 30; }   // 25/11 : scène inconnue (ancienne sauvegarde, essai) → retour à la ferme au lieu de figer le jeu
    const scene = S.scene || 'farm', outside = scene === 'farm', sky = outside || !!SCENES[scene].outdoor, SC = SCENES[scene];
    { const sh = sky ? sunShadow(S.minute) : { dx: 0, sx: 1 }; SHADOW.dx = sh.dx; SHADOW.sx = sh.sx; }   // 7g : ombres selon l'heure
    if (/^maison/.test(scene)) applyHome(S);   // 27/11 (lot 8) : plan de la maison (aussi au chargement d'une partie)
    if ((scene === 'house' || /^maison/.test(scene)) && cacheScene === scene && cache !== interiors[scene + !!S.workbench + (S.bed !== false) + homeKey(S) + (LAYOUTS[scene] ? LAYOUTS[scene][0].length : '')]) cacheScene = ''; // établi réparé
    if (scene === 'foret') syncForest(S);
    if (scene === 'carriere' || scene === 'dedale') syncZones(S);   // 04/12 (I8)
    if (scene === 'town' && cacheScene === 'town' && cache !== interiors['town' + S.season + !!(S.veto && S.veto.built)]) cacheScene = '';   // 25/11 : cabinet vétérinaire bâti
    if (scene === 'musee_int' && cacheScene === 'musee_int' && cache !== interiors['musee_int' + ((S.museum && S.museum.given.length) || 0)]) cacheScene = '';   // niveau 8 : nouvel objet en vitrine
    if (cacheSeason !== S.season || cacheScene !== scene || (scene === 'foret' && cacheForest !== forestKey) || ((scene === 'carriere' || scene === 'dedale') && cacheZone !== zoneKeys[scene])) {   // lot 11 : nouveau labyrinthe
      cacheForest = forestKey; cacheZone = zoneKeys[scene];
      SIGN_SINK.list = [];
      cache = outside ? farmGround() : scene === 'wild' ? (applyCave(S), interiors['wild' + caveKey(S)] ||= buildWild(S.season)) : scene === 'foret' ? (interiors['foret' + forestKey + ':' + S.season] ||= buildWild(S.season, 'foret')) : scene === 'gforet' ? (interiors['gforet' + S.season] ||= buildWild(S.season, 'gforet')) : scene === 'town' ? (interiors['town' + S.season + !!(S.veto && S.veto.built)] ||= buildTown(S.season, !!(S.veto && S.veto.built))) : scene === 'quartier' ? (interiors['quartier' + S.season + (lonyMaison(S) ? 'L' : '')] ||= buildQuartier(S.season, lonyMaison(S))) : (scene === 'montagne' || scene === 'plage') ? (interiors[scene] ||= buildBiome(scene, S.season)) : scene === 'parc' ? (interiors['parc' + S.season] ||= buildParc(S.season)) : (scene === 'carriere' || scene === 'dedale' || scene === 'carriere_haut') ? (interiors[scene + S.season + (zoneKeys[scene] || '')] ||= buildQuarry(scene, S.season)) : (scene === 'rondpoint' || scene === 'place' || scene === 'route' || scene === 'route_est' || scene === 'grotte_clairiere' || scene === 'route_ville' || scene === 'route_plage' || scene === 'ranch' || scene === 'musee' || scene === 'zoo' || scene === 'port' || scene === 'gare' || scene === 'golgolas' || scene === 'voyage' || scene === 'sentier' || scene === 'cimetiere' || scene === 'clairiere' || /^farm:\d$/.test(scene)) ? (interiors[scene + S.season] ||= buildWest(scene, S.season)) : (scene === 'resto' ? (interiors['resto' + !!(S.resto && S.resto.oven)] ||= buildInterior(scene, S)) : (scene === 'house' || /^maison/.test(scene)) ? (interiors[scene + !!S.workbench + (S.bed !== false) + homeKey(S) + (LAYOUTS[scene] ? LAYOUTS[scene][0].length : '')] ||= buildInterior(scene, S)) : (scene === 'musee_int' ? (interiors['musee_int' + ((S.museum && S.museum.given.length) || 0)] ||= buildInterior(scene, S)) : (interiors[scene] ||= buildInterior(scene, S))));
      if (!cache.__signs) cache.__signs = SIGN_SINK.list; SIGN_SINK.list = null;   // enseignes de ce décor
      if (cacheSeason !== S.season) initWeather();
      cacheSeason = S.season; cacheScene = scene;
    }
    if (outside) cache = farmGround(); // reconstruit si un bâtiment vient d'être construit
    if (scene === 'sentier' || scene === 'carriere_haut') prechargerCarriere();   // 05/12 : l'image de la carrière se charge à l'approche
    if (scene === 'carriere_haut' && S.stair) paintDug(cache, S.stair.hits);   // 29/11 : marches creusées
    scale = baseScale * (scene === 'carriere_haut' ? .78 : 1);   // 04/12 (l'utilisateur) : on recule un peu dans la carrière (image moins pixellisée)
    if (scene === 'carriere') scale = baseScale * 1.6;   // 13/12 (l'utilisateur : « plus zoomée »)
    if (!sky && !SC.rooms && SC.W * T * baseScale * 2 <= cv.width && SC.H * T * baseScale * 2 <= cv.height) scale = baseScale * 2;   // 12/12 (l'utilisateur : « on ne voit pas bien les meubles ») : un petit intérieur est vu deux fois plus gros (le héros aussi), tant qu'il tient entier à l'écran
    const vw = cv.width / scale, vh = cv.height / scale, MW = SC.W * T, MH = SC.H * T;
    // 21/11 : caméra façon Stardew Valley — centrée sur le héros, mais elle s'arrête aux bords de la zone (on ne voit jamais
    // le vide au-delà) ; une zone plus petite que l'écran est centrée. La caméra ne bouge pas quand un dialogue s'ouvre.
    const clampC = (p, M, v) => M <= v ? (M - v) / 2 : Math.max(0, Math.min(M - v, p - v / 2));
    cam.x = clampC(S.x * T, MW, vw);
    cam.y = clampC(S.y * T, MH, vh);
    if (SC.rooms) { // salles façon Game Boy : la caméra reste centrée sur la salle du joueur
      const rw = SC.rooms.w * T, rh = SC.rooms.h * T;
      cam.x = Math.floor(S.x * T / rw) * rw - (vw - rw) / 2; cam.y = Math.floor(S.y * T / rh) * rh - (vh - rh) / 2;
    }
    const camX = Math.round(cam.x * scale) / scale, camY = Math.round(cam.y * scale) / scale;
    { const k = scale / dpr; g.heroScreen = { x: (S.x * T - camX) * k, y: (S.y * T - camY) * k, top: (S.y * T - 34 - camY) * k, w: 12 * k }; }   // 21/11 : où est le héros à l'écran (cadres du haut translucides)
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#16121f'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(scale, 0, 0, scale, -camX * scale, -camY * scale);
    if (sky && (camX < 0 || camY < 0 || camX + vw > MW || camY + vh > MH)) {   // 20/11 : au-delà du bord, des arbres (ou des rochers) plutôt que du noir
      const pat = edgePattern(scene === 'carriere' || scene === 'carriere_haut' || scene === 'dedale' || scene === 'montagne' || scene.startsWith('mont_') ? 'roche' : 'bois', S.season);
      if (pat) { ctx.fillStyle = pat; const x0 = Math.floor(camX) - T, y0 = Math.floor(camY) - T, x1 = camX + vw + T, y1 = camY + vh + T;
        if (x0 < 0) ctx.fillRect(x0, y0, -x0, y1 - y0); if (x1 > MW) ctx.fillRect(MW, y0, x1 - MW, y1 - y0);
        if (y0 < 0) ctx.fillRect(0, y0, MW, -y0); if (y1 > MH) ctx.fillRect(0, MH, MW, y1 - MH); }
    }
    roadOut(scene, SC, camX, camY, vw, vh, MW, MH);   // 21/11 : une route qui sort de la zone continue au-delà du bord (pas d'arbres devant)
    ctx.imageSmoothingEnabled = false;
    if (!cache.__pal) { const col = scene !== 'wild' && scene !== 'grange'; harmonize(cache, col); for (const o of cache.__over || []) { const k = document.createElement('canvas'); k.width = o.w; k.height = o.h; k.getContext('2d').drawImage(o.im, 0, 0); o.im = gpuCopy(harmonize(k, col) || k); } cache.__blit = gpuCopy(cache); }   // 21/11 : copie jamais relue → reste sur la carte graphique (sinon renvoyée en entier à chaque image)   // 19/11 : bâtiments retenus, mêmes couleurs que le décor   // lot 11g : palette unique + contours colorés (une fois par décor)
    { const B = cache.__blit || cache, sx = Math.max(0, Math.floor(camX) - 1), sy = Math.max(0, Math.floor(camY) - 1), sw = Math.min(B.width - sx, Math.ceil(vw) + 2), sh = Math.min(B.height - sy, Math.ceil(vh) + 2);
      if (sw > 0 && sh > 0) { if (scene === 'carriere_haut') ctx.imageSmoothingEnabled = true; ctx.drawImage(B, sx, sy, sw, sh, sx, sy, sw, sh); ctx.imageSmoothingEnabled = false; } }   // 04/12 : la carrière (une image peinte) est lissée, pas en gros pixels   // 21/11 : seulement la partie visible du sol
    if (scene === 'gare') {   // 21/11 : la gare est moins haute que l'écran : on prolonge sa première et sa dernière rangée (la voie ferrée continue)
      for (let y = -T; y > camY - T; y -= T) ctx.drawImage(cache.__blit || cache, 0, 0, MW, T, 0, y, MW, T);
      for (let y = MH; y < camY + vh + T; y += T) ctx.drawImage(cache.__blit || cache, 0, MH - T, MW, T, 0, y, MW, T);
    }
    const drawSigns = (only) => { if (!(cache.__signs && cache.__signs.length)) return;   // enseignes nettes (19/11 : redessinées si un toit vient de recouvrir le héros)   // enseignes réécrites nettes, à la résolution de l'écran (lisibles à tout zoom)
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (const sg of cache.__signs) { if (only && !only.some(r => sg.x < r[2] && sg.x + sg.w > r[0] && sg.y < r[3] && sg.y + sg.h > r[1])) continue;
        const sx = Math.round((sg.x - camX) * scale), sy = Math.round((sg.y - camY) * scale), sw = Math.round(sg.w * scale), sh = Math.round(sg.h * scale);
        if (sx > cv.width || sy > cv.height || sx + sw < 0 || sy + sh < 0) continue;
        ctx.fillStyle = '#3f2615'; ctx.fillRect(sx, sy, sw, sh); ctx.fillStyle = '#e8c26a'; ctx.fillRect(sx + scale, sy + scale, sw - 2 * scale, sh - 2 * scale);
        ctx.fillStyle = '#f6dc94'; ctx.fillRect(sx + scale, sy + scale, sw - 2 * scale, scale);
        let fs = Math.floor(sh * .62); ctx.font = `700 ${fs}px "Pixelify Sans", "Trebuchet MS", sans-serif`;
        while (fs > 6 && ctx.measureText(sg.text).width > sw - 3 * scale) { fs--; ctx.font = `700 ${fs}px "Pixelify Sans", "Trebuchet MS", sans-serif`; }
        ctx.fillStyle = '#3b2414'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(sg.text, sx + sw / 2, sy + sh / 2 + scale * .3);
      }
      ctx.restore(); ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
    };
    drawSigns();
    const x0 = Math.max(0, (cam.x / T | 0) - 2), y0 = Math.max(0, (cam.y / T | 0) - 1);
    const x1 = Math.min(SC.W - 1, ((cam.x + vw) / T | 0) + 2), y1 = Math.min(SC.H - 1, ((cam.y + vh) / T | 0) + 3);
    if (outside) drawWaterShimmer(ctx, x0, y0, x1, y1, now);
    else if (LAYOUTS[scene] && SC.outdoor) drawWaterShimmer(ctx, x0, y0, x1, y1, now, (x, y) => (LAYOUTS[scene][y] || '')[x] === 'w');   // lot 11d : rivière et mer animées
    // 25/12 (ambiance) : flaques pendant la pluie et le matin qui suit, sur quelques cases libres (toujours les mêmes), qui ondulent
    if ((outside || SC.outdoor) && (S.weather === 'rain' || S.weather === 'storm' || (S.pluieHier && (S.minute || 0) < 720))) {
      const a = S.weather === 'rain' || S.weather === 'storm' ? .32 : .32 * Math.max(0, 1 - ((S.minute || 360) - 360) / 360);
      if (a > .02) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const h = ((x * 73856093) ^ (y * 19349663)) >>> 0; if (h % 41 !== 0 || isSolid(S, x, y)) continue;
        const px = x * T + 8, py = y * T + 10, w = 5 + h % 5; ctx.fillStyle = `rgba(120,150,190,${a.toFixed(2)})`; ctx.beginPath(); ctx.ellipse(px, py, w, w * .42, 0, 0, 7); ctx.fill();
        if (S.weather === 'rain' || S.weather === 'storm') { const r = ((now / 600) + (h % 7) / 7) % 1; ctx.strokeStyle = `rgba(210,230,255,${(.5 * (1 - r)).toFixed(2)})`; ctx.lineWidth = .6; ctx.beginPath(); ctx.ellipse(px, py, r * w, r * w * .42, 0, 0, 7); ctx.stroke(); } } }
    const wall = g.now();
    if (outside) for (const k in S.tilled || {}) { const [x, y] = k.split(',').map(Number); if (x >= x0 && x <= x1 && y >= y0 && y <= y1) drawSoil(ctx, x, y); }
    if (outside) for (const k in S.plots) { const [x, y] = k.split(',').map(Number); if (x >= x0 && x <= x1 && y >= y0 && y <= y1) drawCrop(ctx, x, y, S.plots[k], wall); }
    for (const f of worldFx) if (f.k === 'dust') { ctx.fillStyle = `rgba(214,196,160,${f.life})`; ctx.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); }

    const list = [], pickTier = lacks(S, NEED.boulder) ? 1 : 9;   // 20/11 : gros caillou « verrouillé » tant que le minage est trop bas
    if (outside) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const o = S.objs[x + ',' + y];
      if (o) list.push({ z: y + .9, d: () => o.t === 'deco' ? drawDeco(ctx, x, y, o) : o.t === 'bigtree' ? drawBigTree(ctx, x, y, S.season, now) : o.t === 'stump' ? drawStump(ctx, x, y, o) : o.t === 'tree' ? drawTree(ctx, x, y, o, S.season, now) : drawRock(ctx, x, y, o, (MIN_PICK[o.t] || 1) > pickTier) });
    }
    if (outside) for (const a of S.animals) list.push({ z: a.y, d: () => drawAnimal(ctx, a, now, ANIMALS[a.type]) });
    if (outside) for (const e of g.enemies) list.push({ z: e.y, d: () => drawSlime(ctx, e, now) });
    if (scene === 'foret') {
      for (let y = Math.max(1, y0); y <= Math.min(LAYOUTS.foret.length - 2, y1 + 2); y++) for (let x = Math.max(1, x0 - 1); x <= Math.min(LAYOUTS.foret[0].length - 2, x1 + 1); x++)
        if (isForestTree(x, y) && !forestGone(S, x, y)) { const cut = forestCut(S, x, y); list.push({ z: y + .9, d: () => drawForestTree(ctx, x, y, S.season, cut) }); }
      list.push({ z: FOREST_CHEST.y + .8, d: () => { drawChest(ctx, FOREST_CHEST.x, FOREST_CHEST.y); if (forestChestFull(S)) { ctx.fillStyle = 'rgba(255,240,170,' + (.2 + .15 * Math.sin(now / 300)) + ')'; ctx.fillRect(FOREST_CHEST.x * T, FOREST_CHEST.y * T + 2, 16, 12); } } });   // lot 8 : coffre au bout du labyrinthe
      const cols = {}; for (const ss of MUSHROOMS) for (const m of ss) cols[m.id] = m.c;
      if (scene === 'plage') for (const k in (S.plage && S.plage.loot) || {}) { const [x, y] = k.split(',').map(Number), m = S.plage.loot[k]; list.push({ z: y + .6, d: () => drawBeachLoot(ctx, x, y, m, now) }); }   // 29/11 : coquillages et crabes
      for (const k in (S.foret && S.foret.shrooms) || {}) { const [x, y] = k.split(',').map(Number), m = S.foret.shrooms[k]; list.push({ z: y + .6, d: () => drawShroom(ctx, x, y, m, cols[m.sp]) }); }
    }
    if (scene === 'farm' && S.home && S.home.lvl >= 2) list.push({ z: HOUSE.y1 + .95, d: () => { ctx.save(); ctx.transform((HOUSE.x1 - HOUSE.x0 + 1) / 5, 0, 0, (HOUSE.y1 - HOUSE.y0 + 1) / 4, HOUSE.x0 * T - 2 * T * (HOUSE.x1 - HOUSE.x0 + 1) / 5, HOUSE.y0 * T - T * (HOUSE.y1 - HOUSE.y0 + 1) / 4); drawHouseLevel(ctx, S.home.lvl, now); ctx.restore(); } });   // 05/12 : repères de l'ancienne cabane étirés   // 27/11 (soir) : la maison grandit aussi dehors
    if (HOMES_F.has(scene) || /^maison/.test(scene)) {   // 27/11 (soir) : meubles posés, et celui qu'on tient (cadre vert / rouge)
      const nb = /@(\d)$/.exec(scene), fl = nb ? (((g.farmViews || {})[+nb[1]] || {}).furni || {})[scene.split('@')[0]] || [] : furniIn(S, scene);   // chez un voisin : ses meubles
      for (const p of fl) { const f = FURN[p.id], hh = f ? ((p.r || 0) % 2 ? f.w : f.h) : 1; list.push({ z: f && f.walk ? -0.5 : p.y + hh - .05, d: () => drawFurni(ctx, p, now) }); }
      if (S.placingF && !g.inView) { const ft = facingTile(S), G = ghostAt(S, ft.tx, ft.ty, S.placingF.id, S.placingF.r), ok = canPlaceF(S, scene, G, S.placingF.id); list.push({ z: 999, d: () => drawGhostF(ctx, G, ok) }); }
    }
    if (scene === 'voyage') {   // 27/11 (soir) : le train traverse la campagne (vu du dessus) ; à la fin, il tourne vers le bas (il arrive en gare par le haut)
      const TN = g.voyTurn, tx = TN ? TN.tx : null;
      list.push({ z: -1, d: () => { const y = VOY_RAIL * T + 8, xa = Math.floor(cam.x / T) - 2, xb0 = xa + Math.ceil(cv.width / scale / T) + 6, xb = tx != null ? Math.min(xb0, tx) : xb0;
        const tie = (x, y2, w, h) => { ctx.fillStyle = '#5a3e26'; ctx.fillRect(x, y2, w, h); };
        ctx.fillStyle = '#8a7a66'; ctx.fillRect(xa * T, y - 7, (xb - xa) * T, 14);
        for (let x = xa; x < xb; x++) for (const k of [0, 8]) tie(x * T + k, y - 7, 4, 14);
        ctx.fillStyle = '#b8bcc4'; ctx.fillRect(xa * T, y - 5, (xb - xa) * T, 2); ctx.fillRect(xa * T, y + 3, (xb - xa) * T, 2);
        if (tx != null) {
          const cx = tx * T, cy = y + 16, bot = (VOY_RAIL + VOY_DOWN + 6) * T; ctx.lineWidth = 14; ctx.strokeStyle = '#8a7a66'; ctx.beginPath(); ctx.arc(cx, cy, 16, -Math.PI / 2, 0); ctx.stroke();
          ctx.lineWidth = 2; ctx.strokeStyle = '#b8bcc4'; for (const r of [12, 20]) { ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, 0); ctx.stroke(); }
          const vx = cx + 16; ctx.fillStyle = '#8a7a66'; ctx.fillRect(vx - 7, cy, 14, bot - cy);
          for (let yy = cy; yy < bot; yy += 8) tie(vx - 7, yy, 14, 4);
          ctx.fillStyle = '#b8bcc4'; ctx.fillRect(vx - 5, cy, 2, bot - cy); ctx.fillRect(vx + 3, cy, 2, bot - cy); }
      } });
      list.push({ z: VOY_RAIL + 2 + (TN && TN.down > 0 ? TN.down + 6 : 0), d: () => {
        // 27/11 (nuit, demande de l'utilisateur) : chaque wagon suit la voie (ligne droite, quart de cercle, descente) : plus de partie cachée au virage
        const w = TRAIN_W, hh = decorH('train_est', w) || 38, ry = VOY_RAIL * T + 8, cx = (g.voyX || S.x) * T, front = cx + w / 2 - 8;
        if (!decor('train_est')) { ctx.fillStyle = '#3a2a22'; ctx.fillRect(cx - 60, ry - 12, 120, 22); return; }
        const ax = tx != null ? tx * T : 1e9, R = 16, L = R * Math.PI / 2;
        const at = s => s < 0 ? [ax + s, ry, 0] : s <= L ? [ax + R * Math.sin(s / R), ry + R - R * Math.cos(s / R), s / R] : [ax + R, ry + R + (s - L), Math.PI / 2];
        const sF = front - ax, imgL = 650, cuts = TRAIN_CARS;   // le bout avant de l'image est 8 px au-delà de « front »
        let smoke = null;
        for (let k = 0; k < cuts.length - 1; k++) {
          const f0 = cuts[k] / imgL, f1 = cuts[k + 1] / imgL, mid = ((f0 + f1) / 2 - 1) * w + 8, [x, y, a] = at(sF + mid);   // centre du wagon le long de la voie
          // 28/11 : en descendant (plus de 45° de virage), le wagon est dessiné vu du dessus (train_sud), comme à la gare
          if (a >= Math.PI / 4 && decor('train_sud')) drawDecorPart(ctx, 'train_sud', TRAIN_CARS_SUD[k] / 713, TRAIN_CARS_SUD[k + 1] / 713, x, y, w, a - Math.PI / 2, { vert: true, dlen: (f1 - f0) * w });
          else drawDecorPart(ctx, 'train_est', f0, f1, x, y, w, a);
          if (k === cuts.length - 2) smoke = [x, y, a];
        }
        if (smoke) { const [x, y, a] = smoke, top = a >= Math.PI / 4, lx = top ? 20 : 9, ly = top ? -6 : hh / 2 - 34; trainSmoke(ctx, Math.round(x + lx * Math.cos(a) - ly * Math.sin(a)), Math.round(y + lx * Math.sin(a) + ly * Math.cos(a)), true, now); }   // cheminée de la locomotive
      } });
    }
    if (scene === 'gforet') {   // 27/11 (lot 9) : grande forêt — arbres, sangliers, boss, animaux, troll
      for (const k in (S.gforet && S.gforet.trees) || {}) { const [x, y] = k.split(',').map(Number), o = S.gforet.trees[k]; if (x >= x0 - 1 && x <= x1 + 1 && y >= y0 - 1 && y <= y1 + 2) list.push({ z: y + .9, d: () => drawTree(ctx, x, y, { k: o.k, g: 3, shake: o.shake }, S.season, now) }); }
      for (const e of g.enemies) list.push({ z: e.y, d: () => drawMob(ctx, e, now) });
      for (const a of g.critters || []) list.push({ z: a.y, d: () => drawCritter(ctx, a, now) });
      if (S.gforet && S.gforet.troll) { const t = S.gforet.troll; list.push({ z: t.y + .9, d: () => drawTroll(ctx, t.x, t.y, now) }); }
    }
    if (scene === 'foret' && !gforetOpen(S)) { const B = GFORET_BLOCK; list.push({ z: B.y1 + 1, d: () => {   // 27/11 (lot 9) : le gros arbre qui ferme la trouée du nord
      const x = B.x0 * T, y = B.y0 * T, R2 = (a, b, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(x + a, y + b, w, h); };
      R2(-2, 44, 36, 4, 'rgba(20,12,8,.35)'); R2(10, 14, 12, 32, '#5e3a20'); R2(10, 14, 4, 32, '#7a4e2a'); R2(19, 14, 3, 32, '#42281a');
      for (const [a, b, r] of [[8, -2, 18], [-4, 8, 12], [22, 8, 12], [8, 14, 10]]) { ctx.fillStyle = '#2a5a26'; ctx.beginPath(); ctx.arc(x + a + 8, y + b + 4, r, 0, 7); ctx.fill(); ctx.fillStyle = '#3f8a34'; ctx.beginPath(); ctx.arc(x + a + 5, y + b + 1, r * .6, 0, 7); ctx.fill(); }
    } }); }
    if (scene === 'dedale') {   // lot 30b : arbres (dont les chênes, plus gros) et marmottes
      for (const k in (S.dedale && S.dedale.trees) || {}) { const [x, y] = k.split(',').map(Number), o = S.dedale.trees[k]; if (x >= x0 - 1 && x <= x1 + 1 && y >= y0 - 1 && y <= y1 + 2) list.push({ z: y + .9, d: () => drawTree(ctx, x, y, { k: o.k, g: 3, shake: o.shake }, S.season, now) }); }
      for (const e of g.enemies) list.push({ z: e.y, d: () => drawMob(ctx, e, now) });
    }
    if (scene === 'wild') {
      for (const e of g.enemies) list.push({ z: e.y, d: () => drawMob(ctx, e, now) });
      for (const k in (S.wild && S.wild.trees) || {}) { const [x, y] = k.split(',').map(Number), o = S.wild.trees[k]; list.push({ z: y + .9, d: () => drawTree(ctx, x, y, { k: o.k, g: 3, shake: o.shake }, 3, now) }); }   // 27/11 (lot 10) : arbres pâles de la caverne
      if (S.wild && S.wild.chest) { const c = S.wild.chest; list.push({ z: c.y + .8, d: () => { drawChest(ctx, c.x, c.y); if (!c.open) { ctx.fillStyle = 'rgba(255,230,140,' + (.25 + .15 * Math.sin(now / 300)) + ')'; ctx.fillRect(c.x * T, c.y * T + 2, 16, 12); } } }); }
      if (S.wild && S.wild.big && S.wild.big.hp > 0) { const b = S.wild.big; list.push({ z: b.y + 1.9, d: () => drawBigCave(ctx, b, now) }); }
      for (const k in (S.wild && S.wild.rocks) || {}) { const [x, y] = k.split(',').map(Number), o = S.wild.rocks[k]; list.push({ z: y + .9, d: () => drawZRock(ctx, x, y, o) }); }
      for (const s2 of g.shots || []) list.push({ z: s2.y, d: () => { ctx.fillStyle = '#3a2020'; ctx.fillRect(Math.round(s2.x * T) - 2, Math.round(s2.y * T) - 2, 4, 4); ctx.fillStyle = '#e0a060'; ctx.fillRect(Math.round(s2.x * T) - 1, Math.round(s2.y * T) - 1, 2, 2); } });
    }
    if (scene === 'quartier' && decor('maison_franck')) { const r = S.social && S.social.franck, h = QUARTIER.franck;   // 02/12 : maison dessinée ; volets ouverts à 3 cœurs (l'image fermée est dans le sol)
      if (r && r.points >= 750 && decor('maison_franck_ouvert')) list.push({ z: h.y + 2.95, d: () => drawDecor(ctx, 'maison_franck_ouvert', (h.x + h.w / 2) * T, (h.y + 3) * T + 2, (h.w + 1) * T) }); }
    else if (scene === 'quartier') { // volets de Franck : fermés tant qu'il n'a pas 3 cœurs
      const r = S.social && S.social.franck, open = r && r.points >= 750, wx = (QUARTIER.franck.x - 25 + 25) * T + 6, wy = QUARTIER.franck.y * T + 12;
      list.push({ z: QUARTIER.franck.y + 2.95, d: () => {
        if (open) { ctx.fillStyle = '#ffd98a'; ctx.fillRect(wx + 2, wy + 2, 10, 8); ctx.fillStyle = '#3e5a7a'; ctx.fillRect(wx - 5, wy, 5, 12); ctx.fillRect(wx + 14, wy, 5, 12); }
        else { ctx.fillStyle = '#3e5a7a'; ctx.fillRect(wx, wy, 14, 12); ctx.fillStyle = '#2a4058'; for (let k = 2; k < 12; k += 3) ctx.fillRect(wx, wy + k, 14, 1); ctx.fillRect(wx + 7, wy, 1, 12); }
      } });
    }
    { // fleurs, cailloux et filons (ferme, forêt, Caverne sombre)
      const N = S.nature && S.nature[scene];
      if (N) {
        for (const k in N.flowers) { const [x, y] = k.split(',').map(Number); if (x >= x0 && x <= x1 && y >= y0 && y <= y1) list.push({ z: y + .5, d: () => { const im = dropImg(N.flowers[k]); if (im) ctx.drawImage(im, x * T + 1, y * T - 1, 14, 14); else drawFlower(ctx, x, y, FLOWER_COL[N.flowers[k]] || '#fff', now); } }); }   /* 03/12 : la fleur au sol = son image d'objet (Gemini) */
        for (const k in N.rocks) { const [x, y] = k.split(',').map(Number), o = N.rocks[k]; if (x >= x0 && x <= x1 && y >= y0 && y <= y1) list.push({ z: y + .9, d: () => o.t === 'vein' ? drawVein(ctx, x, y, o, VEINS[o.v].c, now) : drawRock(ctx, x, y, o) }); }
      }
      if (scene === 'farm' && rainbowVisible(S)) {
        const R = S.rainbow;
        list.push({ z: R.y + .5, d: () => { // coffre qui scintille
          const x = R.x * T, y = R.y * T, b = Math.round(Math.sin(now / 200) * 1);
          ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x + 2, y + 13, 12, 2);
          ctx.fillStyle = '#6a3e1e'; ctx.fillRect(x + 3, y + 6 + b, 10, 7); ctx.fillStyle = '#8a5428'; ctx.fillRect(x + 3, y + 5 + b, 10, 3);
          ctx.fillStyle = '#f2c832'; ctx.fillRect(x + 3, y + 8 + b, 10, 1); ctx.fillRect(x + 7, y + 8 + b, 2, 3);
          if ((now / 300 | 0) % 2) { ctx.fillStyle = '#fff'; ctx.fillRect(x + 12, y + 3 + b, 1, 3); ctx.fillRect(x + 11, y + 4 + b, 3, 1); }
        } });
        list.push({ z: 9999, d: () => drawRainbow(ctx, R.x * T + 8, R.y * T + 10, S.minute, R) });
      }
    }
    if (scene === 'farm') for (const t of FIELD_TOOLS) if (t.tool === 'axe' && fieldToolAt(S, t.x, t.y)) list.push({ z: BIG_TREE.y + .99, d: () => {   // lot 8 : la hache plantée dans le tronc du grand arbre
      const px = BIG_TREE.x * T + 8 + 6, py = BIG_TREE.y * T + 14 - 16, a = .25 + .2 * Math.sin(now / 300), R = (u, v, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(px + u, py + v, w, h); };
      ctx.fillStyle = 'rgba(255,240,170,' + a + ')'; ctx.fillRect(px - 3, py - 5, 18, 14);
      R(-2, -3, 3, 7, '#8c8f96'); R(-2, -3, 3, 1, '#c2c6cc'); R(1, -2, 2, 5, '#5a5a66');   // fer à moitié enfoncé, fente dans l'écorce
      R(-3, -4, 1, 9, '#3f2615');
      for (let k = 0; k < 11; k++) R(2 + k, Math.round(k * .55), 2, 2, k % 3 ? '#a8774a' : '#8a5a32');   // manche qui dépasse, un peu tombant
      R(12, 5, 2, 2, '#5b3a22');
    } });
    if (sparkOn(g) && g.spark.scene === scene) { const sp = g.spark; list.push({ z: 1e5, d: () => {   // 18/12 : coup parfait : l'étincelle avant le dernier coup (parfait.js)
      const ms = performance.now(), cx = sp.x * T + 8, cy = sp.y * T + 2, a = .6 + .4 * Math.sin(ms / 40), r = 3 + 3 * a;
      ctx.globalAlpha = a; ctx.fillStyle = '#fff6c0'; ctx.fillRect(cx - r, cy - .5, r * 2, 1); ctx.fillRect(cx - .5, cy - r, 1, r * 2);
      ctx.fillRect(cx - 2, cy - 2, 1, 1); ctx.fillRect(cx + 1, cy - 2, 1, 1); ctx.fillRect(cx - 2, cy + 1, 1, 1); ctx.fillRect(cx + 1, cy + 1, 1, 1);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - 1, cy - 1, 2, 2); ctx.globalAlpha = 1; } }); }
    if (scene === 'farm') for (const t of FIELD_TOOLS) if (fieldToolAt(S, t.x, t.y)) list.push({ z: 1e5, d: () => {   // 03/12 (l'utilisateur) : la pioche et la hache scintillent pour qu'on les trouve
      const ms = performance.now(), cx = t.x * T + 8, cy = t.y * T + (t.tool === 'axe' ? -2 : 4);
      for (let i = 0; i < 2; i++) { const p = ((ms / 900) + i * .5) % 1, a = Math.sin(p * Math.PI), r = 1 + a * 3.5, ox = i ? 5 : -4, oy = i ? -5 : 1;
        ctx.globalAlpha = a; ctx.fillStyle = '#fff6c0'; ctx.fillRect(cx + ox - r, cy + oy - .5, r * 2, 1); ctx.fillRect(cx + ox - .5, cy + oy - r, 1, r * 2);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(cx + ox - .5, cy + oy - .5, 1, 1); }
      ctx.globalAlpha = 1; } });
    if (scene === 'farm') for (const t of FIELD_TOOLS) if (t.tool !== 'axe' && fieldToolAt(S, t.x, t.y)) list.push({ z: t.y + .4, d: () => { // outil posé par terre
      const b = Math.round(Math.sin(now / 250 + t.x) * 1.5), x = t.x * T, y = t.y * T;
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x + 3, y + 12, 10, 2);
      ctx.fillStyle = 'rgba(255,240,170,' + (.25 + .2 * Math.sin(now / 300)) + ')'; ctx.fillRect(x + 1, y + 1 + b, 14, 12);
      ctx.save(); ctx.translate(x + 8, y + 11 + b); ctx.rotate(-.5); drawToolPix(ctx, t.tool); ctx.restore();
    } });
    if (BUSH_ZONES[scene]) for (const [x, y, k] of zoneBushes(scene)) if (x >= x0 && x <= x1 && y >= y0 && y <= y1) list.push({ z: y + .8, d: () => { const r = bushRipe(S, x, y); if (MT_BUSHES[k]) { if (!drawDecor(ctx, MT_BUSHES[k] + (r ? '' : '_vide'), x * T + 8, y * T + 16, 17)) drawBush(ctx, x, y, r, false); } else drawBush(ctx, x, y, r, k === 'mure'); } });   // 20/12 : buissons des chemins (et de la montagne)
    if (scene === 'farm') {
      for (const [x, y, k] of BUSHES) if (x >= x0 && x <= x1 && y >= y0 && y <= y1) list.push({ z: y + .8, d: () => drawBush(ctx, x, y, bushRipe(S, x, y), k === 'mure') });
      for (const ch of S.chests || []) list.push({ z: ch.y + .8, d: () => { drawChest(ctx, ch.x, ch.y, ch);
        if (ch.title) { ctx.save(); ctx.font = 'bold 6px sans-serif'; ctx.textAlign = 'center'; const tx = ch.x * T + 8, ty = ch.y * T + 1; ctx.lineWidth = 2; ctx.strokeStyle = '#2a1a10'; ctx.strokeText(ch.title, tx, ty); ctx.fillStyle = '#fff4d6'; ctx.fillText(ch.title, tx, ty); ctx.restore(); } } });   // 25/11 : titre du coffre
      for (const f of S.fires || []) list.push({ z: f.y + .7, d: () => drawFire(ctx, f.x, f.y, now) });
      if (ghostVisible(S)) list.push({ z: GHOST.y + .9, d: () => drawGhost(ctx, GHOST.x, GHOST.y, now) });
      for (const p of S.pots || []) list.push({ z: p.y + .7, d: () => { drawPot(ctx, p.x, p.y, now, !!p.cook);
        if (p.cook) { const cp = p.cook.t0 != null ? Math.min(1, (g.now() - p.cook.t0) / 4000) : (p.cook.p || 0); const x = p.x * T, y = p.y * T - 8; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x - 1, y - 1, 18, 5); ctx.fillStyle = cp >= 1 ? '#7ad04a' : '#f2a03a'; ctx.fillRect(x, y, Math.round(16 * cp), 3); } } });
      if (g.cooking) list.push({ z: 9997, d: () => { const p = cookProgress(g), x = g.cooking.x * T, y = g.cooking.y * T - 8;
        ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x - 1, y - 1, 18, 5); ctx.fillStyle = '#f2a03a'; ctx.fillRect(x, y, Math.round(16 * p), 3); } });
    }
    if (sky) { // sorties : flèches animées et nom de la destination, au bord de l'écran
      const NAMES = { farm: 'Ma ferme', musee: 'Le musée', zoo: 'Le zoo de Farmwest', musee_int: 'Musée de Farmwest', place: 'Place du panneau', carriere_haut: 'La carrière (haut)', carriere: 'Carrière', route: 'Longue route', route_ville: 'Route', route_plage: 'Route de la plage', town: 'Centre-ville', plage: 'Cabane du pêcheur', parc: 'Fête foraine', quartier: 'Zone résidentielle', gare: 'Gare', resto: 'Restaurant', rondpoint: 'Rond-point', ranch: 'Ranch du Maire', port: 'Zone portuaire', town: 'Centre-ville', foret: 'Forêt', wild: 'Caverne sombre', plage: 'Cabane du pêcheur', montagne: 'Montagne', rouky: 'Chez Rouky' }, seen = new Set();
      for (const d of SC.doors || []) {
        const W = SC.W, H = SC.H, edge = d.x === 0 ? 'g' : d.x === W - 1 ? 'd' : d.y === 0 ? 'h' : d.y === H - 1 ? 'b' : null;
        if (!edge || !NAMES[d.to] || seen.has(d.to + edge)) continue; seen.add(d.to + edge);
        const grp = SC.doors.filter(o => o.to === d.to), cx = grp.reduce((a, o) => a + o.x, 0) / grp.length, cy = grp.reduce((a, o) => a + o.y, 0) / grp.length;
        list.push({ z: 9990, d: () => {
          const px = cx * T + 8, py = cy * T + 8, b = Math.sin(now / 220) * 2, [ax, ay] = { g: [-1, 0], d: [1, 0], h: [0, -1], b: [0, 1] }[edge];
          ctx.fillStyle = 'rgba(255,240,170,.9)';
          for (let k = 0; k < 2; k++) { const ox = px - ax * (6 - k * 5 - b), oy = py - ay * (6 - k * 5 - b); ctx.globalAlpha = .55 + k * .35; ctx.beginPath();
            ctx.moveTo(ox + ax * 4, oy + ay * 4); ctx.lineTo(ox - ay * 4 - ax * 2, oy + ax * 4 - ay * 2); ctx.lineTo(ox + ay * 4 - ax * 2, oy - ax * 4 - ay * 2); ctx.fill(); }
          ctx.globalAlpha = 1;   // 18/11 : plus de nom sur les flèches de sortie
        } });
      }
    }
    if (scene === 'parc') { // grande roue qui tourne, carrousel qui scintille
      const Rb = PARC_B.R, cx = (Rb.x + Rb.w / 2) * T, cy = (Rb.y + Rb.h / 2 - .4) * T, rad = Rb.w * T * .44, a0 = now / 4000;
      list.push({ z: Rb.y + Rb.h - .2, d: () => {
        ctx.strokeStyle = '#d8d2c4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 7); ctx.stroke();
        ctx.strokeStyle = '#8a8490'; ctx.lineWidth = 1; for (let k = 0; k < 8; k++) { const a = a0 + k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); ctx.stroke(); }
        ctx.fillStyle = '#5a5560'; ctx.fillRect(cx - 2, cy - 2, 4, (Rb.y + Rb.h) * T - cy);
        for (let k = 0; k < 8; k++) { const a = a0 + k * Math.PI / 4, nx = cx + Math.cos(a) * rad, ny = cy + Math.sin(a) * rad;
          ctx.fillStyle = ['#e8402a', '#f2c832', '#3a8ae0', '#4ab04a'][k % 4]; ctx.fillRect(Math.round(nx - 5), Math.round(ny), 10, 8); ctx.fillStyle = '#bfe3f5'; ctx.fillRect(Math.round(nx - 3), Math.round(ny + 2), 6, 3); }
      } });
      const Ib = PARC_B.I, ix = Ib.x * T, iy = Ib.y * T, iw = Ib.w * T;
      list.push({ z: Ib.y + Ib.h - .2, d: () => {
        ctx.fillStyle = '#e8402a'; ctx.beginPath(); ctx.moveTo(ix - 4, iy + 18); ctx.lineTo(ix + iw / 2, iy - 6); ctx.lineTo(ix + iw + 4, iy + 18); ctx.fill();
        for (let k = 0; k < iw; k += 10) { ctx.fillStyle = ((k / 10 | 0) + (now / 250 | 0)) % 2 ? '#ffe28a' : '#fff6e0'; ctx.fillRect(ix + k, iy + 17, 3, 3); }
        for (let k = 0; k < 4; k++) { const ph = now / 600 + k * Math.PI / 2, hx = ix + iw / 2 + Math.cos(ph) * iw * .36, hy = iy + 34 + Math.sin(now / 200 + k) * 3;
          ctx.fillStyle = '#c9a330'; ctx.fillRect(Math.round(hx), iy + 18, 1, hy - iy - 18); ctx.fillStyle = Math.sin(ph) > 0 ? '#fff6e0' : '#d8c8b0'; ctx.fillRect(Math.round(hx - 5), Math.round(hy), 11, 6); ctx.fillRect(Math.round(hx + 4), Math.round(hy - 3), 3, 4); }
      } });
    }
    if (g.fishing) list.push({ z: 9996, d: () => { // ligne, bouchon, ombre du poisson qui tourne (façon Zelda) puis « ! »
      const F = g.fishing, bx = F.x * T + 8, by = F.y * T + 8, hx = S.x * T + (S.dir === 2 ? -6 : 6), hy = S.y * T - 18;
      const t = now / 1000, bob = F.phase === 'bite' ? 4 : nibbling(F, now) ? (Math.sin(now / 40) > 0 ? 2 : 0) : Math.round(Math.sin(t * 3) * 1);   // 04/12 : le bouchon plonge (touche) ou frémit (fausse touche)
      if (F.fish && F.phase === 'wait') { const left = Math.max(0, (F.bite - now) / 4000), ang = t * 1.6, rad = 6 + left * 22;   // l'ombre se rapproche en tournant
        ctx.fillStyle = 'rgba(10,20,40,.35)'; ctx.beginPath(); ctx.ellipse(bx + Math.cos(ang) * rad, by + Math.sin(ang) * rad * .6, 6, 3, ang + Math.PI / 2, 0, 7); ctx.fill(); }
      ctx.strokeStyle = 'rgba(240,240,250,.8)'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo((hx + bx) / 2, Math.min(hy, by) - 10, bx, by + bob); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(bx - 4, by + 3, 8, 1);
      ctx.fillStyle = '#e8402a'; ctx.fillRect(bx - 2, by - 2 + bob, 4, 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(bx - 2, by + 1 + bob, 4, 2);
      if (F.phase === 'bite') { ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1; for (const r of [5, 9]) { ctx.beginPath(); ctx.ellipse(bx, by + 4, r + (now - F.biteAt) / 120, (r + (now - F.biteAt) / 120) * .45, 0, 0, 7); ctx.stroke(); }   // éclaboussure
        const s = 1 + Math.sin(now / 60) * .15; ctx.save(); ctx.translate(S.x * T, S.y * T - 34); ctx.scale(s, s);
        ctx.fillStyle = '#ffdf3a'; ctx.strokeStyle = '#6a3a12'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#6a3a12'; ctx.fillRect(-1, -5, 2, 6); ctx.fillRect(-1, 3, 2, 2); ctx.restore(); }
    } });
    if (scene === 'manu_cache' && S.cachette && S.cachette.chest && !S.cachette.taken) { const ch = S.cachette.chest; list.push({ z: ch.y + .8, d: () => drawChest(ctx, ch.x, ch.y, ch) }); }   // 25/11 : le coffre en or de Manu
    if (scene === 'farm' && S.tent) list.push({ z: S.tent.y + .9, d: () => { // tente du début
      if (drawDecor(ctx, 'tente', S.tent.x * T + 8, S.tent.y * T + 16, 30)) return; /* 04/12 : image fournie (Gemini) */
      const x = S.tent.x * T, y = S.tent.y * T;
      ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(x - 3, y + 13, 22, 3);
      for (let i = 0; i < 12; i++) { ctx.fillStyle = i < 2 ? '#3f7a8a' : '#4f96a8'; ctx.fillRect(x + 8 - i - 1, y + 2 + i, (i + 1) * 2, 1); }
      ctx.fillStyle = '#2e6070'; for (let i = 0; i < 12; i++) ctx.fillRect(x + 8 + i, y + 2 + i, 1, 1);
      ctx.fillStyle = '#1c2a30'; for (let i = 0; i < 7; i++) ctx.fillRect(x + 8 - (i >> 1), y + 7 + i, (i >> 1) * 2 + 1, 1);
      ctx.fillStyle = '#e8c26a'; ctx.fillRect(x + 7, y, 2, 3); ctx.fillStyle = '#7a4f2e'; ctx.fillRect(x - 3, y + 13, 2, 2); ctx.fillRect(x + 17, y + 13, 2, 2);
    } });
    // (bijou d'Igor retiré le 17/11 : quête supprimée)
    if (scene === 'gare' && S.intro && S.intro.step !== 'done' && !(g.ride && g.ride.scene === 'gare' && g.ride.t > 6)) list.push({ z: 0.5, d: () => drawLoco(ctx, S.intro.step === 'train' ? (g.introT || 0) / 1000 : 99, now, g.introHidden ? S.look : null, g.ride && g.ride.scene === 'gare' ? g.ride.t : 0) });   // lot 8 : elle repart une fois le héros dans la diligence   // Farmwest : la locomotive à quai
    if (g.cueille && g.cueille.scene === scene) { const q = g.cueille; list.push({ z: 9990, d: () => { const x = q.x * T, y = q.y * T - 6; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x - 1, y - 1, 18, 5); ctx.fillStyle = '#7ad04a'; ctx.fillRect(x, y, Math.round(16 * q.n / CUEILLE_HITS), 3); } }); }   // jauge de cueillette
    if (!g.ride && g.parkedCoach && g.parkedCoach.scene === scene) { const P = g.parkedCoach; list.push({ z: P.y + .2, d: () => drawCoach(ctx, P.x, P.y, now, false) }); }   // 27/11 (nuit) : le cocher reste assis sur sa diligence
    if (g.ride && g.ride.scene === scene) { const R = g.ride, mv = R._px == null || Math.abs(R.x - R._px) + Math.abs(R.y - R._py) > 1e-4; if (R._px != null && mv) { const dx = R.x - R._px, dy = R.y - R._py; R._dir = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'gauche' : 'droite') : (dy < 0 ? 'dos' : 'face'); } R._px = R.x; R._py = R.y; if (mv) R._mt = now; list.push({ z: R.y + .2, d: () => drawCoach(ctx, R.x, R.y, now, now - (R._mt || 0) < 150, R._dir) }); }   // la diligence
    if (scene === 'farm' && testSwordHere(S)) list.push({ z: TEST_SWORD.y + .4, d: () => {
      const b = Math.round(Math.sin(now / 250) * 1.5), x = TEST_SWORD.x * T, y = TEST_SWORD.y * T;
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x + 3, y + 12, 10, 2);
      ctx.save(); ctx.translate(x + 8, y + 10 + b); ctx.rotate(-.6); ctx.fillStyle = '#5a3a22'; ctx.fillRect(-1, 2, 2, 4); ctx.fillStyle = '#e8c26a'; ctx.fillRect(-3, 1, 6, 1); ctx.fillStyle = '#d6dbe0'; ctx.fillRect(-1, -11, 2, 12); ctx.fillStyle = '#fff'; ctx.fillRect(-1, -11, 1, 11); ctx.restore();
    } });
    for (const d of [...(S.drops || []).filter(d => d.scene === scene && dropVisible(g, d)), ...netDropsIn(g, scene).filter(d => dropVisible(g, d))]) list.push({ z: d.y + .4, d: () => {   // 27/11 (lot 5) : avec les objets posés par les autres joueurs
      const it = ITEMS[d.id], age = d.born ? g.now() - d.born : 1e9;
      // vol en cloche depuis l'objet cassé, puis petit rebond au sol
      const k = Math.min(1, age / SCATTER_MS), fly = k < 1, ox = fly ? (d.fx + (d.x - d.fx) * k) : d.x, oy = fly ? (d.fy + (d.y - d.fy) * k) : d.y;
      const b = fly ? -Math.round(Math.sin(k * Math.PI) * 10) : age < SCATTER_MS + 250 ? -Math.round(Math.sin((age - SCATTER_MS) / 250 * Math.PI) * 2) : Math.round(Math.sin(now / 250 + d.x) * 1.5);
      // bien visible : ombre, pastille claire cerclée, objet plein (opaque) et un peu plus grand
      ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(ox * T + 3, oy * T + 13, 10, 2);
      const cx = ox * T + 8, cy = oy * T + 7 + b;
      const dim = dropImg(d.id);   // 03/12 (l'utilisateur) : l'objet dessiné, détouré, un peu plus grand, sans pastille blanche
      if (dim) { const S2 = 14, x0 = Math.round(cx - S2 / 2), y0 = Math.round(cy - S2 / 2) - 1; ctx.drawImage(dropOutline(d.id, dim), x0 - 1, y0 - 1, S2 + 2, S2 + 2); ctx.drawImage(dim, x0, y0, S2, S2); }
      else { ctx.fillStyle = '#2a2228'; ctx.beginPath(); ctx.arc(cx, cy, 6.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff6e0'; ctx.beginPath(); ctx.arc(cx, cy, 5.5, 0, 7); ctx.fill();
      ctx.font = '9px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(it ? it.i : '❔', cx, cy + .5); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'start'; }
      if (d.n > 1 && !fly) { ctx.font = 'bold 6px Georgia'; ctx.fillStyle = '#2a2228'; ctx.fillText(d.n, d.x * T + 12, d.y * T + 16); ctx.fillStyle = '#fff6e0'; ctx.fillText(d.n, d.x * T + 11, d.y * T + 15); }
    } });
    if (scene === 'grange') {
      // outils au sol (avec un éclat) et passages encore fermés
      for (const p of PICKUPS) if (!S.grange.found.includes(p.tool) && !(p.tool === 'sickle' && debut2(S))) list.push({ z: p.y + .5, d: () => {
        const im = toolImg(p.tool), b = Math.round(Math.sin(now / 300) * 1.5);
        ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(p.x * T + 3, p.y * T + 12, 10, 2);
        if (im.complete) ctx.drawImage(im, p.x * T, p.y * T - 2 + b);
        if (((now / 200) | 0) % 6 === 0) { ctx.fillStyle = '#fff6c0'; ctx.fillRect(p.x * T + 12, p.y * T - 1 + b, 2, 2); }
      } });
      LAYOUTS.grange.forEach((row, y) => [...row].forEach((t, x) => {
        if ((t === 'p' || t === 'r') && !isBroken(S, x, y)) list.push({ z: y + .9, d: () => {
          const px = x * T, py = y * T;
          if (t === 'p') { for (let k = 0; k < 3; k++) { ctx.fillStyle = ['#a8774a', '#8a5a32', '#b8875a'][k]; ctx.fillRect(px + 1, py + 2 + k * 5, 14, 4); ctx.fillStyle = '#3b2414'; ctx.fillRect(px + 3, py + 3 + k * 5, 1, 1); ctx.fillRect(px + 12, py + 3 + k * 5, 1, 1); } }
          else { for (const [a, b2, w] of [[1, 6, 8], [6, 2, 8], [3, 9, 10], [9, 8, 6]]) { ctx.fillStyle = '#6a605a'; ctx.fillRect(px + a, py + b2, w, 6); ctx.fillStyle = '#8a807a'; ctx.fillRect(px + a, py + b2, w, 2); } }
        } });
      }));
    }
    // 04/12 (patch 0.7) : décors de la fête en cours (tirés chaque année) et costumes d'Halloween (un monstre par-dessus l'habitant)
    if (scene === 'montagne') { const T0 = TOUR_MERLIN, P = PORTE_MINES; list.push({ z: T0.y + T0.h - .1, d: () => drawTourMerlin(ctx, T0.x * T, T0.y * T, now) }); list.push({ z: P.y + .9, d: () => drawPorteMines(ctx, P.x * T, P.y * T, !!(S.magie && S.magie.on), now) }); }   // 14/12
    if (scene === 'port') { list.push({ z: TRANSAT.y + .5, d: () => drawTransat(ctx, TRANSAT.x * T, TRANSAT.y * T, parasolOuvert(S)) }); const b = apprentiBarque(S); if (b) list.push({ z: b.y + .2, d: () => drawBarque(ctx, Math.round(b.x * T), Math.round(b.y * T), now) }); }   // 21/12 : le transat et la barque de l'apprenti
    if (scene === 'carriere') for (const p of QUARRY_TORCHES) list.push({ z: p.y + 1.05, d: () => drawTorche(ctx, p.x * T, p.y * T, now) });   // 13/12 : torches aux parois
    for (const P of familleIci(S)) list.push({ z: P.y + .5, d: () => { ctx.font = '12px serif'; ctx.textAlign = 'center'; ctx.fillText(P.e, P.x * T + 8, P.y * T + 14 - Math.abs(Math.sin(now / 280 + P.x)) * 2); } });   // 20/12 : Suzie et Jade
    for (const P of clientsIci(S)) list.push({ z: P.y + .5, d: () => { ctx.font = '12px serif'; ctx.textAlign = 'center'; ctx.fillText(P.e, P.x * T + 8, P.y * T + 14); ctx.fillText('🍺', P.x * T + 14, P.y * T + 2 - Math.abs(Math.sin(now / 250 + P.x)) * 2); } });   // 20/12 : clients du rush d'Ed
    for (const P of flashIci(S)) list.push({ z: P.y + .5, d: () => { ctx.font = '13px serif'; ctx.textAlign = 'center'; ctx.fillText(P.e, P.x * T + 8, P.y * T + 14 - Math.abs(Math.sin(now / 300 + P.x)) * 1.5); } });   // 20/12 : corvées et gens du souvenir de Myst
    if (mystAnimaux(S) && g.npcs && g.npcs.myst && g.npcs.myst.scene === scene) { const n = g.npcs.myst;   // 20/12 : l'écureuil et le lapin adoptés reviennent souvent auprès de Myst
      [['🐿️', -1.1], ['🐇', 1.1]].forEach(([e, dx], k) => { if (((now / 60000 | 0) + k) % 3 === 2) return; const hop = Math.abs(Math.sin(now / 300 + k * 2)) * 2;
        list.push({ z: n.y + .2, d: () => { ctx.font = '11px serif'; ctx.textAlign = 'center'; ctx.fillText(e, (n.x + dx) * T, n.y * T + 2 - hop); } }); }); }
    for (const A of animauxIci(S)) list.push({ z: A.y + .5, d: () => { const b = Math.abs(Math.sin(now / 250 + A.x)) * 2; ctx.font = '12px serif'; ctx.textAlign = 'center'; ctx.fillText(A.e, A.x * T + 8, A.y * T + 14 - b); } });   // 20/12 : les bêtes perdues de Myst
    if (scene === 'cimetiere') list.push({ z: CAVEAU.y + CAVEAU.h - .1, d: () => {   // 20/12 : le caveau, fermé (grille et cadenas)
      if (drawDecor(ctx, 'cim_caveau', (CAVEAU.x + CAVEAU.w / 2) * T, (CAVEAU.y + CAVEAU.h) * T + 2, 76)) return;   // dessin Gemini
      const x = CAVEAU.x * T, y = CAVEAU.y * T, w = CAVEAU.w * T, h = CAVEAU.h * T, R2 = (a, b, ww, hh, k) => { ctx.fillStyle = k; ctx.fillRect(x + a, y + b, ww, hh); };
      R2(2, h - 3, w - 4, 5, 'rgba(20,12,8,.3)');                                             // ombre au sol
      R2(4, 22, w - 8, h - 22, '#4a4654'); R2(6, 24, w - 12, h - 26, '#8a8698'); for (let k = 0; k < 6; k++) R2(8 + k * 12, 28 + (k % 2) * 10, 9, 1, '#6e6a7a');   // murs en pierre
      for (let k = 0; k < 9; k++) { const yy = 22 - k * 2.4; R2(w / 2 - 4 - k * 4.4, yy, 8 + k * 8.8, 3, k ? '#6e6a7a' : '#4a4654'); }   // fronton
      R2(w / 2 - 1, -2, 2, 6, '#4a4654'); R2(w / 2 - 3, 0, 6, 2, '#4a4654');                    // croix
      R2(8, 24, 6, h - 26, '#a8a4b4'); R2(w - 14, 24, 6, h - 26, '#a8a4b4');                     // colonnes
      R2(w / 2 - 12, 30, 24, h - 30, '#1a1620'); for (let k = 0; k < 6; k++) R2(w / 2 - 11 + k * 4, 31, 2, h - 31, '#5a4a3a');   // grille rouillée
      R2(w / 2 - 12, 38, 24, 2, '#5a4a3a'); R2(w / 2 - 2, 42, 5, 5, '#c8a040'); R2(w / 2 - 1, 39, 3, 3, '#8a7030');   // cadenas
      R2(4, h - 2, w - 8, 2, '#5a5664'); } });
    for (const D of [...decorsIci(S), ...decorsFantome(S, LAYOUTS[scene]), ...decorsEcole(S), ...decorsAckbar(S), ...decorsPistage(S), ...decorsFossiles(S), ...decorsTrain(S), ...decorsRed(S), ...fleursClairiere(S)]) list.push({ z: D.sol ? 0 : D.y + .9, d: () => { if (D.sprite && drawDecor(ctx, D.sprite, (D.x + (D.sx || 0)) * T, (D.y + 1) * T - (D.flotte ? 6 + Math.sin(now / 500 + D.x) * 3 : 0), D.w * T)) return; if (D.tombe) { drawTombe(ctx, D.x * T, D.y * T, D.tombe); return; } if (D.panneau) { drawPanneauBois(ctx, Math.round(D.x * T), Math.round(D.y * T)); return; } if (D.dessin) { DESSINS[D.dessin](ctx, Math.round(D.x * T), Math.round((D.y + 1) * T), now); return; } ctx.save(); ctx.font = (D.grand ? 64 : D.moyen ? 24 : D.petit ? 11 : 16) + 'px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(D.e, D.x * T + 8, (D.y + 1) * T + (D.flotte ? Math.sin(now / 500) * 3 : 0)); if (D.flotte) ctx.globalAlpha = 1; ctx.restore(); } });
    for (const id in g.npcs) { const n = g.npcs[id]; if ((n.scene || 'farm') !== scene) continue; if ((wantsTalk(S, id) || histoirePrete(S, id)) && !g.ride) list.push({ z: 1e5, d: () => drawAskIcon(ctx, Math.round(n.x * T), Math.round(n.y * T - 58), now) }); else if (petiteMain(g, id) && !g.ride) list.push({ z: 1e5, d: () => drawHandIcon(ctx, Math.round(n.x * T), Math.round(n.y * T - 58), now) });
      else if (!n.walking && !g.ride) { const e = activite(n, S, now); if (e) list.push({ z: 1e5 - 1, d: () => drawActivite(ctx, e, Math.round(n.x * T), Math.round(n.y * T - 50), now) }); }   // 25/12 : petite bulle d'activité   // 17/12 : il a une quête à proposer ; ou besoin d'un coup de main
      const cos = costumeDe(S, id); if (cos) { list.push({ z: n.y, d: () => drawCostume(ctx, Math.round(n.x * T), Math.round(n.y * T), cos, now) }); continue; }   // 14/12 : costume dessiné (l'émoji clignotait)
      if (jadeCachee(S, id)) { list.push({ z: n.y, d: () => { const bx = Math.round(n.x * T - 6), by = Math.round(n.y * T - 19);   // 04/12 : cache-cache, elle dépasse de quelques pixels
        ctx.save(); ctx.beginPath(); ctx.rect(bx - 12, by - 30, 40, 12); ctx.clip();   // (le haut de la tête seulement) drawChar(ctx, bx, by, n.look, 0, 0, now); ctx.restore();
        ctx.save(); ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText('🌳', n.x * T, n.y * T + 6); ctx.restore(); } }); continue; }
      list.push({ z: n.y, d: () => { drawChar(ctx, Math.round(n.x * T - 6), Math.round(n.y * T - 19), id === 'igor' && !(S.igor && S.igor.fait && S.igor.fait.cheville) ? (n._lookB ||= { ...n.look, boite: true }) : n.look, shownDir(g, id, n) || 0, npcPose(n, now, g.talking ? g.talkWith : null), now);   // lot 8 : plus de nom au-dessus des PNJ
        if (n.ukulele) { ctx.fillStyle = '#ffe08a'; ctx.font = 'bold 9px serif'; const k = (now / 400) % 1; ctx.globalAlpha = 1 - k; ctx.fillText(k < .5 ? '♪' : '♫', Math.round(n.x * T + 4 + k * 6), Math.round(n.y * T - 26 - k * 10)); ctx.globalAlpha = 1; }   // 27/11 : Michou joue du ukulélé devant sa boutique
      if (n.sleeping) { const t = now / 600; ctx.fillStyle = '#e8f0ff'; ctx.font = 'bold 7px Nunito, sans-serif'; ctx.fillText('z', n.x * T + 6 + (t % 1) * 3, n.y * T - 30 - (t % 1) * 6); ctx.font = 'bold 9px Nunito, sans-serif'; ctx.fillText('Z', n.x * T + 10 + ((t + .5) % 1) * 3, n.y * T - 34 - ((t + .5) % 1) * 7); } } }); }
    if (scene === 'golgolas') {   // lot 13 : le centre de Golgolas (en ruine puis réparé) et la météorite qui rétrécit
      const C = GOLGO_CENTER, st = S.golgo || {}, fixed = (st.lvl || 0) >= 1, F = houseSprite({ w: C.w * T, h: C.h * T - 24, wall: fixed ? '#b8a8c8' : '#7a7280', trim: fixed ? '#5a4a7a' : '#4a4450', roof: fixed ? '#4a6a8a' : '#3a3640', roofH: 30, windows: [[14, 14], [C.w * T - 26, 14]], lit: fixed, porch: true, door: { x: C.w * T / 2 - 9, w: 18, h: 26 }, gableWin: true });
      list.push({ z: C.y + C.h - .1, d: () => { if (!F) return; const x = C.x * T, y = C.y * T + 24; ctx.drawImage(F.im, x + F.ox, y + F.oy);
        if (!fixed) { ctx.fillStyle = 'rgba(20,14,24,.55)'; for (const [a, b, w, h] of [[30, -18, 26, 12], [62, 6, 4, 30], [100, 10, 18, 3], [20, 30, 3, 18]]) ctx.fillRect(x + a, y + b, w, h); } } });
      const left = 1 - Math.min(1, (st.hits || 0) / METEOR_HITS);
      if (left > 0) list.push({ z: METEOR.y + METEOR.h, d: () => { const cx = (METEOR.x + METEOR.w / 2) * T, cy = (METEOR.y + METEOR.h) * T - 6, k = .4 + .6 * left;
        ctx.fillStyle = 'rgba(30,20,10,.35)'; ctx.beginPath(); ctx.ellipse(cx, cy + 4, 34 * k + 6, 7, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#2a2430'; ctx.beginPath(); ctx.ellipse(cx, cy - 12 * k, 30 * k, 18 * k, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#4a4252'; ctx.beginPath(); ctx.ellipse(cx - 6 * k, cy - 18 * k, 18 * k, 9 * k, 0, 0, 7); ctx.fill();
        ctx.fillStyle = `rgba(255,${140 + 60 * Math.sin(now / 300)},60,.85)`; for (const [a, b, w] of [[-12, -10, 9], [4, -16, 7], [10, -6, 8], [-4, -4, 5]]) ctx.fillRect(Math.round(cx + a * k), Math.round(cy + b * k), Math.max(2, w * k | 0), 1);
        ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(cx - 20, cy + 10, 40, 4); ctx.fillStyle = '#f2a03a'; ctx.fillRect(cx - 20, cy + 10, Math.round(40 * left), 4); } });
    }
    if (scene === 'farm') list.push({ z: MAILBOX.y + .8, d: () => { const x = MAILBOX.x * T, y = MAILBOX.y * T, un = hasUnread(S);   // lot 13 : boîte aux lettres de la ferme
      if (drawDecor(ctx, 'boite_lettres', x + 8, y + 16, 18)) { if (un) drawMailIcon(ctx, x + 8, y - 22, now); return; } /* 04/12 : image fournie (Gemini) ; 05/12 : plus grande, grosse enveloppe au-dessus quand il y a du courrier */
      ctx.fillStyle = '#5a3a22'; ctx.fillRect(x + 7, y + 4, 2, 12); ctx.fillStyle = '#3a5a8a'; ctx.fillRect(x + 3, y - 2, 10, 7); ctx.fillStyle = '#5a7aaa'; ctx.fillRect(x + 3, y - 2, 10, 2); ctx.fillStyle = '#1e2a40'; ctx.fillRect(x + 3, y + 5, 10, 1);
      ctx.fillStyle = un ? '#e0402a' : '#8a2a1a'; ctx.fillRect(x + 12, un ? y - 6 : y, 2, un ? 6 : 4); if (un) { ctx.fillRect(x + 12, y - 6, 4, 2); drawMailIcon(ctx, x + 8, y - 20, now); } } });
    if (scene === 'shop_gare') { const c0 = agC('shop_gare', { x: 4.5, y: 2.8 }); list.push({ z: c0.y, d: () => drawChar(ctx, c0.x * T - 6, c0.y * T - 19, COCHER_LOOK, 0, 0) }); }   // 12/12 : plan doublé   // 01/12 : le cocher fait guichetier (planche cocher_v3)
    if (scene === 'gare' && decor('bat_gare')) list.push({ z: 4.95, d: () => drawDecor(ctx, 'bat_gare', 10 * T, 5 * T + 7, 150) });   // 01/12 : la gare, dessinée de face
    if (scene === 'gare' && !(S.golgo && S.golgo.read)) list.push({ z: 13, d: () => { const x = 10 * T, y = 12 * T + 8; ctx.fillStyle = '#6a4426'; ctx.fillRect(x - 2, y, 36, 4); ctx.fillRect(x - 2, y + 7, 36, 4); ctx.fillStyle = '#4a2e1a'; ctx.fillRect(x, y - 4, 3, 18); ctx.fillRect(x + 29, y - 4, 3, 18); } });   // planches qui barrent le chemin du sud
    if (!forestOpen(S) && (scene === 'farm' || scene === 'farm:0')) {   // 19/11 : énorme arbre tombé en travers du chemin de la forêt
      const lot = scene === 'farm' ? (S.farmLot || 0) : +scene.slice(5);
      if (lot === 0) { const B = FOREST_BLOCK, tx = scene === 'farm' ? B.x0 : VISIT_FARM.W - 4, ty = B.y0 - 1; list.push({ z: B.y1 + 1, d: () => {   // 27/11 (lot 9, [22]) : bien plus grand, en travers des 3 rangées de la sortie est
        const x = tx * T, y = ty * T, R2 = (a, b, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(x + a, y + b, w, h); };
        R2(-6, 68, 72, 6, 'rgba(20,12,8,.35)');
        R2(14, 4, 26, 66, '#6e4426'); R2(14, 4, 7, 66, '#8a5a32'); R2(35, 4, 5, 66, '#4e2e18'); for (let k = 8; k < 66; k += 8) R2(18, k, 16, 1, '#5a3820');   // tronc couché (énorme)
        R2(12, 64, 30, 10, '#d9a870'); R2(18, 66, 18, 5, '#b07a48'); R2(24, 68, 6, 2, '#8a5a32');   // bout coupé (cernes)
        for (const [a, b, r] of [[4, -14, 20], [30, -8, 18], [16, -24, 17], [-8, 4, 14], [46, 6, 14], [-6, 30, 12], [50, 34, 12]]) { ctx.fillStyle = '#2f6a2a'; ctx.beginPath(); ctx.arc(x + a + 8, y + b + 8, r, 0, 7); ctx.fill(); ctx.fillStyle = '#4a9a3a'; ctx.beginPath(); ctx.arc(x + a + 4, y + b + 4, r * .6, 0, 7); ctx.fill(); }   // ramure
        R2(-10, 26, 24, 5, '#5a3820'); R2(40, 44, 24, 5, '#5a3820');   // branches cassées
      } }); }
    }
    // 27/11 (lot 4, [4]) : plus de vendeur dessiné à part derrière le comptoir : Igor, Harry et Sara y sont placés aux heures d'ouverture (counters.js) et dessinés comme les autres habitants
    if (scene === 'farm' && S.toPlace && !g.inView) { const ft = facingTile(S), r = ghostRect(S.toPlace, ft.tx, ft.ty), ok = canPlace(r, (x, y) => freeToBuild(S, x, y));   // 27/11 (lot 7) : où le bâtiment va se poser
      list.push({ z: 999, d: () => { ctx.fillStyle = ok ? 'rgba(90,220,110,.35)' : 'rgba(230,70,60,.35)'; ctx.fillRect(r.x0 * T, r.y0 * T, (r.x1 - r.x0 + 1) * T, 2 * T); ctx.strokeStyle = ok ? '#7aff8a' : '#ff6a5a'; ctx.lineWidth = 1; ctx.strokeRect(r.x0 * T + .5, r.y0 * T + .5, (r.x1 - r.x0 + 1) * T - 1, 2 * T - 1);
        ctx.fillStyle = ok ? 'rgba(90,220,110,.18)' : 'rgba(230,70,60,.18)'; ctx.fillRect(r.x0 * T, (r.y1 + 1) * T, (r.x1 - r.x0 + 1) * T, T); } }); }
    if (scene === 'ranch' && decor('cheval')) HORSES.forEach((h, i) => { const p = horseAt(i, now / 1000), name = { '#3a2a20': 'cheval_noir', '#c8a070': 'cheval_clair' }[h.col] || 'cheval', im = decor(name) || decor('cheval');   // 02/12 : chevaux dessinés (Gemini), robes faites par recoloration
      const f = p.moving ? Math.floor(now / 140) % 4 : p.grazing ? 5 : 4, fw = im.naturalWidth / 6, fh = im.naturalHeight, w = 52, hh = w * fh / fw, x = p.x * T, y = p.y * T;
      list.push({ z: p.y, d: () => { ctx.fillStyle = 'rgba(30,15,5,.25)'; ctx.fillRect(Math.round(x - 18), Math.round(y - 1), 36, 3); ctx.save(); ctx.translate(Math.round(x), 0); if (p.left) ctx.scale(-1, 1); ctx.drawImage(im, f * fw, 0, fw, fh, -w / 2, Math.round(y - hh + 1), w, Math.round(hh)); ctx.restore(); } }); });
    else if (scene === 'ranch') HORSES.forEach((h, i) => { const p = horseAt(i, now / 1000); list.push({ z: p.y, d: () => drawHorse((x, y, w, hh, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, hh); }, Math.round(p.x * T - 12), Math.round(p.y * T - 16), h.col, { left: p.left, step: p.moving ? (now / 220 | 0) : 0, grazing: p.grazing }) }); });   // 27/11 (lot 4, [13]) : chevaux qui bougent
    if (scene === 'ranch' && S.manu) { list.push(...enclosManu(ctx, enclosOuvert(S), enclosBati(S), S.manu.coups, now));   // 19/12 : le nouvel enclos du Maire, et ses chevaux
      if (enclosBati(S)) ENCLOS_MANU.chevaux.forEach((col, k) => { const i = 10 + k, p = horseAt(i, now / 1000, { x0: ENCLOS_MANU.x0 + 2, x1: ENCLOS_MANU.x1 - 2, y0: ENCLOS_MANU.y0 + 1.6, y1: ENCLOS_MANU.y1 - .4 }), im = decor({ '#3a2a20': 'cheval_noir', '#e8e0d0': 'cheval_clair' }[col] || 'cheval');
        if (im) { const fr = p.moving ? Math.floor(now / 140) % 4 : p.grazing ? 5 : 4, fw = im.naturalWidth / 6, fh = im.naturalHeight, w = 52, hh = w * fh / fw, x = p.x * T, y = p.y * T;
          list.push({ z: p.y, d: () => { ctx.fillStyle = 'rgba(30,15,5,.25)'; ctx.fillRect(Math.round(x - 18), Math.round(y - 1), 36, 3); ctx.save(); ctx.translate(Math.round(x), 0); if (p.left) ctx.scale(-1, 1); ctx.drawImage(im, fr * fw, 0, fw, fh, -w / 2, Math.round(y - hh + 1), w, Math.round(hh)); ctx.restore(); } }); }
        else list.push({ z: p.y, d: () => drawHorse((x, y, w, hh, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, hh); }, Math.round(p.x * T - 12), Math.round(p.y * T - 16), col, { left: p.left, step: p.moving ? (now / 220 | 0) : 0, grazing: p.grazing }) }); }); }
    if (scene === 'ranch' && feteOn(S)) drawFete(ctx, list, S, now);   // 22/11 : la fête d'accueil chez le Maire
    if (scene === 'farm' && harryOnSite(S)) { const c = coopSite(), J = S.coopJob, hx = (c.x0 + 1.5) * T, hy = (c.y1 + 1.1) * T;   // 25/11 : chantier du poulailler, Harry au marteau
      list.push({ z: c.y1 + .2, d: () => { const p = Math.min(1, (J.wood / 300 + J.stone / 200) / 2); ctx.fillStyle = '#7a5030'; for (let k = 0; k < 6; k++) ctx.fillRect(c.x0 * T + 4 + k * 7, (c.y0 + 1) * T + 10 - (k % 2) * 3, 5, 14); ctx.fillStyle = '#b07a48'; ctx.fillRect(c.x0 * T + 2, (c.y0 + 1) * T + 2, Math.round((c.x1 - c.x0 + 1) * T * p) - 4, 6); ctx.fillStyle = '#9a9a9a'; ctx.fillRect(c.x1 * T + 4, (c.y0 + 1) * T + 14, 10, 8); } });
      // 27/11 (lot 2, [20]) : animation refaite : Harry de profil, tourné vers le chantier, frappe au marteau (même geste que le héros, drawSwing)
      list.push({ z: c.y1 + 1.1, d: () => { const H = { x: (c.x1 + 1.7), y: (c.y1 + .9), dir: 2, look: HARRY.look }, p = (now % 700) / 700;
        drawChar(ctx, Math.round(H.x * T - 6), Math.round(H.y * T - 19), HARRY.look, 2, 0, now); drawSwing(ctx, H, 'hammer', p); } }); }
    if (scene === 'shop_market' && raoulHere(S)) list.push({ z: RAOUL_AT.y, d: () => drawChar(ctx, Math.round(RAOUL_AT.x * T - 6), Math.round(RAOUL_AT.y * T - 19), RAOUL_LOOK, 0, 0, now) });   // 27/11 : Raoul derrière le comptoir de la halle, ses soirs
    if (scene === 'place' && (suzieAtStand(S) || g.etalScene)) { const E = g.etalScene; list.push({ z: SUZIE_STAND.y, d: () => { const hx = E ? E.hx : SUZIE_STAND.x, hy = E ? E.hy : SUZIE_STAND.y; drawChar(ctx, Math.round(hx * T - 6), Math.round(hy * T - 19), HAILEY.look, E ? E.suzieDir : SUZIE_IDLE_DIR, E && E.walking ? 1 + ((now / 85 | 0) % 8) : 0, now); if (E && E.ask) drawAskIcon(ctx, Math.round(hx * T), Math.round(hy * T - 40), now); } });   // 20/11 : Suzie à l'étal (22/11 : elle se tourne pendant la scène)
   // 25/11 : Hailey reste devant l'étal
      if (E && E.buyer) { const b = E.buyer; list.push({ z: b.y, d: () => drawChar(ctx, Math.round(b.x * T - 6), Math.round(b.y * T - 19), SUZIE.look, b.dir, b.walking ? 1 + ((now / 85 | 0) % 8) : 0, now) }); } }   // 22/11 : Hailey vient acheter un pot   // 20/11 : Suzie à l'étal
    if (scene === 'grotte_clairiere') list.push({ z: GROTTE_ROCHER.y + .9, d: () => {   // 07/12 : le gros rocher qui bouche l'entrée
      const x = GROTTE_ROCHER.x * T, y = GROTTE_ROCHER.y * T, w = GROTTE_ROCHER.w * T, R2 = (a, b, ww, hh, k) => { ctx.fillStyle = k; ctx.fillRect(x + a, y + b, ww, hh); };
      R2(-4, -14, w + 8, 30, '#3a3440'); R2(-2, -16, w + 4, 28, '#7a7484'); R2(0, -16, w, 6, '#9a94a4'); R2(4, -6, 8, 5, '#5a5464'); R2(w - 10, 2, 7, 5, '#5a5464'); R2(-4, 12, w + 8, 3, 'rgba(20,12,8,.3)');
    } });
    if (scene === 'grotte_clairiere' && decor('mt_grotte_ouverte')) list.push({ z: PLACE_GROTTE.y + PLACE_GROTTE.h - .5, d: () => mtImg(ctx, 'mt_grotte_ouverte', (PLACE_GROTTE.x + PLACE_GROTTE.w / 2) * T - 3, (PLACE_GROTTE.y + PLACE_GROTTE.h) * T) });   // 20/12 : la grotte dessinée (Gemini)
    else if (scene === 'grotte_clairiere') list.push({ z: PLACE_GROTTE.y + PLACE_GROTTE.h - .5, d: () => {   // 05/12 : petite grotte fermée sous la montagne (07/12 : dans la clairière)
      const x = PLACE_GROTTE.x * T, y = PLACE_GROTTE.y * T, w = PLACE_GROTTE.w * T, h = PLACE_GROTTE.h * T, R2 = (a, b, ww, hh, k) => { ctx.fillStyle = k; ctx.fillRect(x + a, y + b, ww, hh); };
      R2(-6, -10, w + 6, h + 10, '#5a5664'); for (let k = 0; k < 9; k++) R2((k * 13) % (w - 6), (k * 23) % (h - 6), 8, 6, ['#6e6a7a', '#4a4654', '#7e7a8a'][k % 3]);
      R2(-6, -10, w + 6, 6, '#f4f8fc');                                                          // neige sur la roche
      R2(2, h / 2 - 18, w - 12, 36, '#16121c'); R2(4, h / 2 - 14, w - 16, 28, '#0a080e');        // entrée sombre
      for (const [a, b, ww] of [[2, 10, 10], [12, 14, 12], [4, 22, 14], [18, 6, 9]]) { R2(a, h / 2 - 18 + b, ww, 7, '#8a8494'); R2(a, h / 2 - 18 + b, ww, 1, '#aaa4b4'); }   // éboulis qui bouchent
      R2(-2, h / 2 + 18, 4, 14, '#6a4426'); R2(-6, h / 2 + 18, 12, 2, '#6a4426'); R2(-8, h / 2 + 10, 16, 8, '#c8a070'); R2(-6, h / 2 + 12, 12, 1, '#6a4426');   // pancarte
    } });
    if (scene === 'place') list.push({ z: STAND_POS.y + .9, d: () => {   // 19/11 : l'étal de vente, sur la place du panneau
      if (drawDecor(ctx, 'etal_stand', (STAND_POS.x + STAND_POS.w / 2) * T, (STAND_POS.y + 1) * T, STAND_POS.w * T + 2)) return; /* 04/12 : image fournie (Gemini) */
      const x = STAND_POS.x * T, y = STAND_POS.y * T, R2 = (a, b, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(x + a, y + b, w, h); }, lots = (S.stand && S.stand.lots) || [];
      R2(0, 14, 32, 3, 'rgba(30,15,5,.3)');
      R2(1, -14, 2, 28, '#5a3a22'); R2(29, -14, 2, 28, '#5a3a22');   // poteaux
      for (let k = 0; k < 8; k++) R2(-2 + k * 4.5, -18, 5, 6, k % 2 ? '#f4ead2' : '#c8402e');   // auvent rayé
      for (let k = 0; k < 8; k++) R2(-2 + k * 4.5, -12, 5, 2, k % 2 ? '#d8cbb0' : '#a8302b');
      R2(0, 2, 32, 12, '#8a5a32'); R2(0, 2, 32, 2, '#b07a48'); for (let k = 3; k < 32; k += 7) R2(k, 5, 1, 9, '#6a4226');   // comptoir
      const cols = ['#e8c26a', '#c84a4a', '#8ac06a', '#c99560', '#9aa4b0'];
      for (let k = 0; k < Math.min(5, Math.max(lots.length, 2)); k++) { const cx = 3 + k * 6; R2(cx, -3, 5, 5, '#a8774a'); R2(cx + 1, -4, 3, 2, lots[k] ? cols[k % 5] : '#7a5a3a'); }   // cageots
      { const J = g.etalScene ? g.etalScene.jam : 0; for (let k = 0; k < J; k++) { R2(22 + k * 3, -6, 3, 4, '#7a2a5a'); R2(22 + k * 3, -7, 3, 1, '#e8d8b0'); R2(23 + k * 3, -5, 1, 1, '#c86aa0'); } }   // 22/11 : les pots de confiture de Suzie
      R2(10, 9, 12, 4, '#f4ead2'); R2(12, 10, 2, 2, '#3a2410'); R2(15, 10, 2, 2, '#3a2410'); R2(18, 10, 2, 2, '#3a2410');   // ardoise
    } });
    if (scene === 'carriere') { const hits = (S.bigRock && S.bigRock.hits) || 0, B = BIG_ROCK; list.push({ z: B.y + B.h - .1, d: () => {   // lot 29 : l'énorme rocher (très haut), fissuré au fil des coups
      const x = B.x * T, y = (B.y + B.h) * T, w = B.w * T, R2 = (a, b, ww, h, k) => { ctx.fillStyle = k; ctx.fillRect(x + a, y + b, ww, h); };
      if (hits >= ROCK_HITS) {   // un trou dans le sol
        R2(4, -T * 2.4, w - 8, T * 2, '#2a2018'); R2(8, -T * 2.2, w - 16, T * 1.6, '#120c08'); R2(2, -T * 2.6, w - 4, 4, '#8a7a62');
        for (let k = 0; k < 6; k++) R2(6 + k * 9, -T * .5, 5, 3, '#9a8a72');   // éboulis
        return; }
      const Hh = T * 6.5, cols = ['#6e6a62', '#8a857a', '#a49e90', '#bdb6a6'];
      R2(-4, -6, w + 8, 8, 'rgba(25,18,10,.35)');
      for (let k = 0; k < 12; k++) { const t = k / 12, ww = w * (1 - t * .55), hh = Hh / 12 + 1; R2((w - ww) / 2, -t * Hh - hh, ww, hh, cols[(k + 1) % 2]); }
      for (let k = 0; k < 12; k++) { const t = k / 12, ww = w * (1 - t * .55); R2((w - ww) / 2, -t * Hh - Hh / 12, ww * .28, Hh / 12, cols[0]); R2((w + ww) / 2 - ww * .2, -t * Hh - Hh / 12, ww * .2, Hh / 12, cols[3]); }   // ombre à gauche, lumière à droite… et strates
      for (let k = 0; k < 5; k++) R2(6 + k * 11, -(18 + k * 13) % (Hh - 10) - 8, 7, 2, '#5a564e');
      const n = Math.floor(10 * hits / ROCK_HITS);   // fissures qui s'étendent (une tous les 1 000 coups)
      for (let k = 0; k < n; k++) { const cx = 10 + (k * 23) % (w - 20), cy = -12 - (k * 37) % (Hh - 30); for (let s = 0; s < 6; s++) R2(cx + (s % 2) * 2, cy - s * 3, 1, 3, '#2a2620'); }
    } }); }
    if (scene === 'rondpoint' && decor('fontaine')) list.push({ z: 10.6, d: () => { const fw = 60, cx = 12.5 * T + 8, by = 8.5 * T + 8 + 34 * .62 + 8; drawDecor(ctx, 'fontaine', cx, by, fw); fountainWater(ctx, cx, by, fw, now); } });   // lot 32 : fontaine au cheval cabré ; 21/11 : l'eau coule
    if (scene === 'rondpoint') list.push({ z: 6.9, d: () => {   // 21/11 : pancarte « Place de la cavalerie »
      const R2 = (x, y, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(x, y, w, h); }, px = 16 * T + 8, py = 6 * T;
      R2(px - 1, py - 2, 3, 17, '#5b3a22'); R2(px - 3, py + 14, 7, 2, 'rgba(30,15,5,.3)');
      signBoard(R2, px, py - 6, 'PLACE DE LA CAVALERIE');
    } });
    if (STOPS[scene]) { const P = STOPS[scene]; list.push({ z: P.y + .8, d: () => {   // 25/11 : arrêt de la diligence (panneau)
      const x = P.x * T, y = P.y * T, R = (a, b, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(x + a, y + b, w, h); };
      R(7, -4, 2, 18, '#5b3a22'); R(1, -12, 14, 10, '#3a2414'); R(2, -11, 12, 8, '#c99560'); R(2, -11, 12, 1, '#e8c08a');
      ctx.font = '7px sans-serif'; ctx.fillText('🐴', x + 4, y - 4); R(4, 14, 8, 2, 'rgba(30,20,10,.25)'); } }); }
    if (scene === 'shop_forge') list.push({ z: FOUR_POS.y + .9, d: () => {   // 25/11 : le gros four d'Igor (en ruine, puis bâti et allumé)
      const x = FOUR_POS.x * T, y = FOUR_POS.y * T, R = (a, b, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(x + a, y + b, w, h); };
      if (!(S.forge && S.forge.four)) { for (const [a, b, k] of [[1, 10, '#8a4a32'], [6, 11, '#a85a3a'], [10, 9, '#7a3e2a'], [3, 6, '#9a5236'], [8, 5, '#b8683e']]) { R(a, b, 5, 3, k); R(a, b, 5, 1, '#c8805a'); } return; }
      R(-2, -14, 20, 28, '#3a1e14'); R(-1, -13, 18, 26, '#7a3e2a'); for (let r = 0; r < 6; r++) R(r % 2 ? 0 : -1, -12 + r * 4, 18, 1, '#5a2a1a');   // briques
      R(2, -2, 12, 10, '#1a0c08'); const fl = 0.6 + 0.4 * Math.sin(now / 160); ctx.fillStyle = `rgba(255,${140 + 60 * fl | 0},40,${0.85})`; ctx.fillRect(x + 4, y + 2, 8, 5); R(6, 3, 4, 2, '#ffe08a');   // gueule et braises
      R(4, -20, 8, 7, '#4a2a1e'); R(5, -21, 6, 2, '#2a1810');   // cheminée
    } });
    if (scene === 'town') for (const k of Object.keys(TOWN_BAT)) { const n = batSprite(k); if (n && (!TOWN_BAT[k].when || TOWN_BAT[k].when(S))) { const b = TOWN_B2[k]; list.push({ z: b.y + b.h - .05, d: () => { const cx = (b.x + b.w / 2) * T,   /* 11/12 : centré sur le bâtiment ; la porte suit le dessin (TOWN_PORTE) */ by = (b.y + b.h) * T + 7; drawDecor(ctx, n, cx, by, batWidth(k, b)); if (TOWN_BAT[k].sign) { const sy = TOWN_BAT[k].sy; drawPlaque(ctx, cx, sy ? by - Math.round((decorH(n, batWidth(k, b)) || 0) * sy) - 5 : by - 3, TOWN_BAT[k].sign); } } }); } }   // 30/11 : bâtiments de la planche ; 01/12 : leur nom sur une plaque devant la porte
    if (scene === 'place' && isMarketDay(g.S) && decor('fanions')) list.push({ z: PLACE_AVIS.y - 1.5, d: () => drawDecor(ctx, 'fanions', (PLACE_AVIS.x + STAND_POS.x + STAND_POS.w) / 2 * T, (STAND_POS.y - .6) * T, (STAND_POS.x + STAND_POS.w - PLACE_AVIS.x + 1) * T) });   // 02/12 : fanions du jour de marché (samedi), au-dessus du panneau, du calendrier et de l'étal
    if (scene === 'place' && decor('pigeonnier')) { const px = (STAND_POS.x + STAND_POS.w + 1) * T, py = (STAND_POS.y + 1) * T; list.push({ z: STAND_POS.y + .95, d: () => drawDecor(ctx, 'pigeonnier', px, py, 14) }); }   // 02/12 : pigeonnier de Suzie, à droite de l'étal
    if (scene === 'place' && g.pigeons && g.pigeons.length) { const im = decor('pigeon_vol'); g.pigeons = g.pigeons.filter(p => now - p.t < 4000);   // 02/12 : pigeon qui s'envole du pigeonnier avec le lot
      if (im) for (const p of g.pigeons) { const dt = (now - p.t) / 1000, fw = im.naturalWidth / 4, fh = im.naturalHeight, w = 12, h = w * fh / fw, x = (STAND_POS.x + STAND_POS.w + 1) * T + dt * 46, y = (STAND_POS.y + .2) * T - dt * 30 - Math.sin(dt * 9) * 2, f = Math.floor(now / 90) % 4;
        list.push({ z: 99, d: () => ctx.drawImage(im, f * fw, 0, fw, fh, Math.round(x - w / 2), Math.round(y - h / 2), w, Math.round(h)) }); } }
    if (scene === 'place' && decor('etal_panneau')) { const Q = PLACE_AVIS; list.push({ z: Q.y + Q.h - .05, d: () => drawDecor(ctx, 'etal_panneau', (Q.x + Q.w / 2) * T, (Q.y + Q.h) * T + 4, 64) }); }   // 01/12 : panneau d'affichage de face, sur la place, à gauche du calendrier
    if (scene === 'town' && decor('saloon') && !batSprite('R')) list.push({ z: TOWN_B2.R.y + TOWN_B2.R.h - .05, d: () => (drawDecor(ctx, 'saloon', (TOWN_B2.R.x + TOWN_B2.R.w / 2) * T, (TOWN_B2.R.y + TOWN_B2.R.h) * T + 7, 270), drawPlaque(ctx, (TOWN_B2.R.x + TOWN_B2.R.w / 2) * T, (TOWN_B2.R.y + TOWN_B2.R.h) * T + 7 - Math.round((decorH('saloon', 270) || 0) * .68) - 5, SALOON_NAME)) });   // lot 32 : le saloon ; 25/11 : refait (Gemini), le nom « BALOON » est dans l'image
    // 25/11 (demande de l'utilisateur) : plus de décharge (tout se vend à l'étal)
    // 25/11 : arbres coupables du centre-ville et du ranch, palmiers de la plage (souche quand ils sont coupés)
    for (const k of zoneTrees(scene)) { const [tx, ty] = k.split(',').map(Number), px = tx * T, py = ty * T;
      if (tx < x0 - 2 || tx > x1 + 2 || ty < y0 - 1 || ty > y1 + 3) continue;   // 20/12 (perfs) : seulement les arbres à l'écran
      if (zoneTreeCut(S, scene, tx, ty)) { list.push({ z: ty + .5, d: () => { ctx.fillStyle = '#5a3a22'; ctx.fillRect(px + 4, py + 9, 8, 6); ctx.fillStyle = '#c99560'; ctx.fillRect(px + 5, py + 9, 6, 2); } }); continue; }
      list.push({ z: ty + .9, d: () => {
        if (scene === 'plage') { const R3 = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(px + a, py + b, w, h); };
          R3(7, -14, 3, 28, '#8a5a32'); for (let j = 0; j < 28; j += 4) R3(7, -14 + j, 3, 1, '#6a4426');
          for (const [dx, dy, w] of [[-8, -18, 10], [7, -18, 10], [-6, -22, 9], [5, -22, 9], [0, -24, 4]]) R3(5 + dx, dy, w, 3, '#3f8a34');
          R3(6, -16, 2, 2, '#6a4426'); R3(9, -15, 2, 2, '#6a4426'); return; }
        if (scene === 'cimetiere' && drawDecor(ctx, 'cim_arbre_mort', px + 8, py + 15, 28)) return;   // 20/12 : arbres morts du cimetière
        { const n = ['mt_sapin', 'mt_sapin2', 'mt_sapin_petit'][((tx * 73856093 ^ ty * 19349663) >>> 0) % 3]; if (MONT_TREES.includes(scene) && drawDecor(ctx, n, px + 8, py + 15, n === 'mt_sapin_petit' ? 18 : 26)) return; }   // 20/12 : sapins de la montagne
        const im = treeSprite(S.season, (tx + ty) % 4); blitTree(ctx, im, px - 9, py - 28); } }); }
    { const p = roxPos(g.npcs.rouky); if (p && p.scene === scene) list.push({ z: p.y, d: () => drawAnimal(ctx, { type: 'dog', x: p.x, y: p.y, moving: false }, now, null) }); }   // lot 12 : Rox, le chien de Rouky
    { const p = bynouPos(S, g.now()); if (p && p.scene === scene) list.push({ z: p.y, d: () => drawAnimal(ctx, { type: 'cat', x: p.x, y: p.y, moving: p.moving, f: p.f }, now, null) }); if (p && p.scene === scene && bynouCoup(S) && g.coupAvec !== 'bynou') list.push({ z: 1e5, d: () => drawHandIcon(ctx, Math.round(p.x * T), Math.round(p.y * T - 26), now) }); }   // 23/11 : Bynou, le chat de la famille d'Ed
    for (const f of figurants(S, now)) list.push({ z: f.y, d: () => drawChar(ctx, Math.round(f.x * T - 6), Math.round(f.y * T - 19), f.look, f.dir, f.marche ? 1 + ((now / 105 | 0) % 8) : 0, now) });   // 17/12 : figurants
    if (cancan(S)) CANCAN.x.forEach((x, i) => list.push({ z: CANCAN.y, d: () => drawCancan(ctx, x * T, CANCAN.y * T, now, i) }));   // 17/12 : danseuses du saloon
    if (scene === 'quartier') for (const L of LOTS) list.push({ z: L.y + .5, d: () => { const x = L.x * T, y = L.y * T, luna = L.qui === 'luna' && S.luna && S.luna.fait && S.luna.fait.terrain;   // 19/12 : terrains vacants du quartier
      if (luna) { ctx.fillStyle = '#6a4a2a'; ctx.fillRect(x - T, y + 4, 3 * T, T + 6); ctx.fillStyle = '#4aa040'; for (let i = 0; i < 6; i++) ctx.fillRect(x - T + 3 + i * 8, y + 6 + (i % 2) * 6, 4, 4); }
      if (luna && S.luna.fait.maison) { const hx = x - 2 * T, hy = y - 3 * T; ctx.fillStyle = '#b08050'; ctx.fillRect(hx, hy + 14, 40, 26); ctx.fillStyle = '#8a3a2a'; ctx.beginPath(); ctx.moveTo(hx - 4, hy + 15); ctx.lineTo(hx + 20, hy); ctx.lineTo(hx + 44, hy + 15); ctx.fill();   // 19/12 : la maison de Luna, bâtie avec ton aide
        ctx.fillStyle = '#5a3a1e'; ctx.fillRect(hx + 16, hy + 26, 8, 14); ctx.fillStyle = '#f0e0a0'; ctx.fillRect(hx + 5, hy + 20, 7, 6); ctx.fillRect(hx + 28, hy + 20, 7, 6); return; }
      ctx.fillStyle = '#5a3a1e'; ctx.fillRect(x + 7, y - 4, 2, 12); ctx.fillStyle = luna ? '#c8e0a0' : '#d8b878'; ctx.fillRect(x + 1, y - 8, 14, 7); ctx.fillStyle = '#5a3a1e'; ctx.fillRect(x + 3, y - 6, 10, 1); ctx.fillRect(x + 3, y - 4, 7, 1); } });
    for (const p of pagesIci(S)) list.push({ z: p.y + .3, d: () => drawPage(ctx, p.x * T, p.y * T, now) });
    for (const p of [...tracesIci(S), ...(lettreIci(S) ? [LETTRE] : []), ...remyIci(S), ...jojoIci(S), ...harryIci(S), ...saraIci(S), ...harnaisIci(S), ...(rdvIci(S) ? [rdvSpot()] : []), ...(decor('mt_achillee') ? [] : achilleeIci(S))]) list.push({ z: p.y + .3, d: () => drawPage(ctx, p.x * T, p.y * T, now) });
    if (decor('mt_achillee')) for (const p of achilleeIci(S)) list.push({ z: p.y + .3, d: () => { const a = .35 + .25 * Math.sin(now / 300); ctx.fillStyle = 'rgba(255,240,160,' + a.toFixed(2) + ')'; ctx.fillRect(Math.round(p.x * T - 7), Math.round(p.y * T - 3), 14, 4); mtImg(ctx, 'mt_achillee', p.x * T, p.y * T + 3); } });   // 19/12 : l'achillée dessinée (Gemini), qui luit doucement   // 18/12 : traces de Dale, lettre du père, raiponce et dodo : ils luisent comme les pages   // 17/12 : journal de Mélody
    for (const c of croix(S)) list.push({ z: c.y + .1, d: () => { const x = c.x * T, y = c.y * T; ctx.fillStyle = '#7a1e14'; for (let k = 0; k < 12; k++) { ctx.fillRect(x + 2 + k, y + 2 + k, 3, 2); ctx.fillRect(x + 13 - k, y + 2 + k, 3, 2); } } });
    for (const o of eclats(S)) list.push({ z: 0, d: () => drawEclat(ctx, o.x * T, o.y * T, now) });
    for (const p of prisonniers(S)) list.push({ z: p.y, d: () => { const B = (HORS_LA_LOI[p.id].bande || [0]).length; for (let k = B; k >= 1; k--) drawMob(ctx, { type: 'hl_' + p.id + (k > 1 ? k : ''), x: p.x + (B > 1 ? (k - 2.5) * .55 : 0), y: p.y }, now); } });   // les Balton : quatre dans la même cellule
    if (S.scene === 'shop_prison') for (const p of PLACES) list.push({ z: p.y + .01, d: () => { const x = p.x * T - 22, y = (p.y - 2.6) * T; for (let k = 0; k < 6; k++) { ctx.fillStyle = '#2a2a30'; ctx.fillRect(x + k * 8, y, 2, 46); ctx.fillStyle = '#7a7e88'; ctx.fillRect(x + k * 8, y, 1, 46); } ctx.fillStyle = '#3a3a42'; ctx.fillRect(x, y, 44, 3); ctx.fillRect(x, y + 43, 44, 3); } });
    if (g.vire && g.vire.scene === S.scene) { const V = g.vire; list.push({ z: V.y, d: () => drawVire(ctx, V) }); }
    for (const C of S.chariots || []) if (C.scene === scene) { list.push({ z: C.y + .8, d: () => drawChariot(ctx, (C.x + 1.5) * T, (C.y + 1) * T, C.step) }); }   // 17/12 : chariot cassé
    { const M = MOUND_ZONES.includes(scene) && S.mounds && S.mounds[scene]; if (M && M.day === dayNumQ(S)) for (const k in M.at) { const [x, y] = k.split(',').map(Number); if (x >= x0 - 1 && x <= x1 + 1 && y >= y0 - 1 && y <= y1 + 1) list.push({ z: y + .2, d: () => drawMound(ctx, x, y) }); } }   // lot 12 : petits tas à creuser
    { const nowMs = Date.now(), bub = (b, x, y) => { if (!b || nowMs > b.until) return; list.push({ z: 1e6, d: () => {   // 25/11 : bulle d'émoji ou de chat au-dessus de la tête
        if (EMO_CATS[b.t]) { drawEmoCat(ctx, b.t, Math.round(x), Math.round(y - 10 + Math.sin(nowMs / 400) * 1.5), 1.5); return; }   // 27/11 (soir) : chat gris / chat blanc
        const emo = [...b.t].length <= 2;   // 26/11 (demande de l'utilisateur) : un smiley flotte sans fond blanc ; seul le chat garde sa bulle
        if (emo) {   // 03/12 (patch 0.6.0, lot 5, l'utilisateur) : l'émoji dans une bulle, au-dessus de la tête (il ne colle plus au personnage)
          const bw = 20, bh = 18, bx = Math.round(x - bw / 2), by = Math.round(y - bh - 2 + Math.sin(nowMs / 400) * 1.5);
          ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.roundRect(bx - 1, by - 1, bw + 2, bh + 2, 6); ctx.fill();
          ctx.fillStyle = 'rgba(255,250,236,.97)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 5); ctx.fill();
          ctx.beginPath(); ctx.moveTo(x - 3, by + bh - .5); ctx.lineTo(x + 3, by + bh - .5); ctx.lineTo(x, by + bh + 4); ctx.closePath(); ctx.fill();
          ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(b.t, Math.round(x), by + bh / 2 + 1);
          ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; return; }
        ctx.font = 'bold 6px Georgia'; const w = Math.min(120, Math.ceil(ctx.measureText(b.t).width)) + 8, h = 11, bx = Math.round(x - w / 2), by = Math.round(y - h);
        ctx.fillStyle = 'rgba(255,250,236,.95)'; ctx.fillRect(bx, by, w, h); ctx.fillStyle = '#3a2a1a'; ctx.fillRect(bx, by + h, w, 1); ctx.fillRect(Math.round(x) - 1, by + h, 3, 2);
        ctx.fillStyle = '#2a1a0a'; ctx.fillText(b.t, bx + 4, by + 8, 112); } }); };
      for (const id in g.others) { const o = g.others[id]; if ((o.scene || 'farm') === scene) bub(o.bubble, o.x * T, o.y * T - 46); }
      bub(g.selfBubble, S.x * T, S.y * T - 46); }
    // 21/12 : un joueur arrêté (arrivé, plus de message depuis 0,35 s) se tient debout, même si le message « arrêt » s'est perdu
    const otherFrame = (o, t) => o.f && o.tx != null && Math.hypot(o.x - o.tx, o.y - o.ty) < .03 && t - (o.ts || 0) > 350 ? 0 : (o.f || 0);
    // 27/11 (lot 5, [1]) : les autres joueurs comme soi : plus de nom au-dessus de la tête ; course (rebond) ; leurs gestes
    for (const id in g.others) { const o = g.others[id]; if (!o.look || (o.scene || 'farm') !== scene) continue; list.push({ z: o.y, d: () => {
      const P = { x: o.x, y: o.y, dir: o.dir || 0, look: o.look }, sp = swingP(o, Date.now()), ox = Math.round(o.x * T - 6), oy = Math.round(o.y * T - 19) - runBob(o.run, otherFrame(o, Date.now()));
      const art = sp != null && (o.swing.tool === 'pick' || o.swing.tool === 'axe') && heroToolSheet(o.look, o.swing.tool);
      if (art) { drawHeroPick(ctx, ox, oy, o.look, P.dir, sp, o.swing.tool); return; }
      if (sp != null && P.dir === 1) drawSwing(ctx, P, o.swing.tool, sp);
      drawChar(ctx, ox, oy, o.look, o.dir, otherFrame(o, Date.now()), now + 777, sp != null);   // 21/12 : debout à l'arrêt
      if (sp != null && P.dir !== 1) drawSwing(ctx, P, o.swing.tool, sp); } }); }
    { const c = chevalEd(S, g.now() / 1000); if (c && c.scene === scene) list.push({ z: c.y, d: () => drawAnimal(ctx, { type: 'horse', x: c.x, y: c.y, moving: c.moving, f: c.f }, now, null) }); }   // 19/12 : le vieux cheval d'Ed
    if (!g.ride && !g.introHidden) list.push({ z: S.y, d: () => {
      const monte = aCheval(S), chev = () => drawAnimal(ctx, { type: 'horse', x: S.x, y: S.y + .2, moving: g.player.walkFrame > 0, f: S.dir === 2, goal: { x: S.x + (S.dir === 3 ? 1 : S.dir === 2 ? -1 : 0), y: S.y + .2 + (S.dir === 0 ? 1 : S.dir === 1 ? -1 : 0) } }, now, null); if (monte && S.dir !== 0) chev();   /* 19/12 : de face et de dos aussi ; de face, la tête du cheval passe devant le cavalier */   // 19/12 : à cheval   // pendant la diligence (et l'arrivée en train), le héros est dedans
      const pickArt = swing && (swing.tool === 'pick' || swing.tool === 'axe') && heroToolSheet(S.look, swing.tool);   // 19/11 : coup de pioche dessiné (planche fournie)
      if (pickArt) { if (!(g.player.iframe > 0 && ((now / 80) | 0) % 2)) drawHeroPick(ctx, Math.round(S.x * T - 6), Math.round(S.y * T - 19), S.look, S.dir, swing.p, swing.tool); } else {
      if (swing && S.dir === 1) drawSwing(ctx, S, swing.tool, swing.p);
      if (monte) { const py = Math.round(S.y * T), X = Math.round(S.x * T - 6) + (S.dir === 2 ? 5 : S.dir === 3 ? -5 : 0), hy = py - 19 - (S.dir >= 2 ? 4 : 3), cl = py - 10 - hy + 40;
        // 19/12 (l'utilisateur : « on ne voit pas les jambes ») : le héros dessiné une fois dans une petite toile : le haut sur la selle,
        // les jambes un peu raccourcies par-dessus le flanc du cheval ; de face, la tête du cheval passe devant
        const o = (RIDE_C ||= Object.assign(document.createElement('canvas'), { width: 48, height: 90 })).getContext('2d'); o.imageSmoothingEnabled = false; o.clearRect(0, 0, 48, 90);
        if (!(g.player.iframe > 0 && ((now / 80) | 0) % 2)) drawChar(o, 18, 40, S.look, S.dir, 0, now, !!swing);
        ctx.drawImage(RIDE_C, 0, 0, 48, cl, X - 18, hy - 40, 48, cl); if (S.dir === 0) chev();
        ctx.drawImage(RIDE_C, 0, cl - 2, 48, 92 - cl, X - 18, py - 12, 48, Math.round((92 - cl) * .85)); }
      else if (enFlash(S) && g.npcs && g.npcs.myst) { const MYST_LOOK = g.npcs.myst.look; const fx = Math.round(S.x * T), fy = Math.round(S.y * T); ctx.save(); ctx.translate(fx, fy + 6); ctx.scale(.78, .78); drawChar(ctx, -6, -25, MYST_LOOK, S.dir, g.player.walkFrame, now, false); ctx.restore(); }   // 20/12 : on joue Myst enfant
      else if (!(g.player.iframe > 0 && ((now / 80) | 0) % 2)) drawChar(ctx, Math.round(S.x * T - 6), Math.round(S.y * T - 19) - runBob(g.player.running, g.player.walkFrame), S.look, S.dir, g.player.walkFrame, now, !!swing); }
      { // 20/11 : énergie et vie au-dessus du héros dès qu'elles passent à l'orange (≤ 50 %), à hauteur de la tête (selon la planche)
        const re = Math.max(0, S.energy / S.maxE), rh = Math.max(0, S.hp) / S.maxHp, showE = document.body.dataset.nrj === 'tete' || re <= .5, showH = rh <= .5;
        if (showE || showH) {
          const Hs = SHEETS[heroSheetName(S.look)], headTop = Math.round(S.y * T) + 1 - ((Hs && Hs.fh) || (S.look.tall ? 32 : 29)), bx = Math.round(S.x * T - 9);
          const bars = [showH && ['hp', rh], showE && ['en', re]].filter(Boolean);
          bars.forEach(([k, r], i) => { const by = headTop - 5 - (bars.length - 1 - i) * 4, shake = r <= .3 ? Math.round(Math.sin(now / 40)) : 0;
            ctx.fillStyle = 'rgba(20,14,30,.85)'; ctx.fillRect(bx - 1 + shake, by - 1, 20, 4);
            ctx.fillStyle = k === 'hp' ? (r <= .2 ? '#ff2a2a' : '#e8503a') : (r <= .2 ? '#ff2a2a' : r <= .5 ? '#f0a020' : '#6fd04a'); ctx.fillRect(bx + shake, by, Math.round(18 * r), 2); });
        }
      }
      if (swing && S.dir !== 1 && !pickArt) drawSwing(ctx, S, swing.tool, swing.p);
      const ea = eating(g); if (ea) {   // 19/11 : petite animation quand on mange (l'objet monte à la bouche, miettes)
        const p = (g.now() - ea.t0) / EAT_MS, im = artImage(ea.id), hx = Math.round(S.x * T - 6), hy = Math.round(S.y * T - 19);
        const lift = Math.min(1, p * 3), bite = p > .33 ? Math.round(Math.sin(p * 40)) : 0, sz = Math.round(12 * (p > .8 ? 1 - (p - .8) * 5 : 1));
        if (im && im.complete && sz > 1) ctx.drawImage(im, hx + 6 - sz / 2, hy + 14 - Math.round(lift * 8) + bite - sz / 2, sz, sz);
        if (p > .33) { ctx.fillStyle = '#e8c890'; for (let k = 0; k < 3; k++) { const q = (p * 3 + k * .3) % 1; ctx.fillRect(hx + 3 + k * 3, hy + 10 + Math.round(q * 10), 1, 1); } }
        if (p > .7) { ctx.fillStyle = '#fff6c0'; ctx.font = 'bold 7px Nunito, sans-serif'; ctx.fillText('miam', hx - 2, hy - 2 - Math.round((p - .7) * 20)); }
      }
    } });
    for (const f of worldFx) if (f.k === 'fall' && outside) list.push({ z: f.y + .95, d: () => {
      // l'arbre bascule autour du pied du tronc, de plus en plus vite, puis s'efface
      const ang = Math.min(1.45, f.t * f.t * 2.6) * f.dir, px = f.x * T + 8, py = f.y * T + 14;
      ctx.save(); ctx.globalAlpha = Math.min(1, f.life * 3); ctx.translate(px, py); ctx.rotate(Math.round(ang / (Math.PI / 16)) * (Math.PI / 16));
      ctx.drawImage((KIND_SPRITE[f.kind] || treeSprite)(f.season, f.v), -17, -42); ctx.restore();
      ctx.fillStyle = '#5b3a22'; ctx.fillRect(f.x * T + 5, f.y * T + 10, 6, 4); ctx.fillStyle = '#c9955a'; ctx.fillRect(f.x * T + 6, f.y * T + 10, 4, 1);
    } });
    for (const f of worldFx) if (f.k === 'chip') list.push({ z: f.floor / T, d: () => { ctx.globalAlpha = Math.min(1, f.life * 3); ctx.fillStyle = f.col; ctx.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); ctx.globalAlpha = 1; } });
    list.sort((a, b) => a.z - b.z).forEach(o => o.d());
    if (!g.ride && !g.introHidden && cache.__over) {   // 19/11 : derrière un bâtiment ou un lampadaire, seuls ses pixels (pas le sol) recouvrent le héros
      const hx = Math.round(S.x * T - 16), hy = Math.round(S.y * T - 40), hw = 32, hh = 44, feet = S.y * T; let covered = null;
      for (const o of cache.__over) {
        if (feet >= o.base - 2 || hx >= o.x + o.w || hx + hw <= o.x || hy >= o.y + o.h || hy + hh <= o.y) continue;
        const x0 = Math.max(hx, o.x), y0 = Math.max(hy, o.y), x1 = Math.min(hx + hw, o.x + o.w), y1 = Math.min(hy + hh, o.y + o.h);
        ctx.drawImage(o.im, x0 - o.x, y0 - o.y, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); (covered ||= []).push([x0, y0, x1, y1]);
      }
      if (covered) drawSigns(covered);
    }

    if (SC.rooms) { // tout ce qui n'est pas la salle courante est masqué
      const rw = SC.rooms.w * T, rh = SC.rooms.h * T, rx = Math.floor(S.x * T / rw) * rw, ry = Math.floor(S.y * T / rh) * rh;
      ctx.fillStyle = '#16121f';
      ctx.fillRect(cam.x - 2, cam.y - 2, rx - cam.x + 2, vh + 4); ctx.fillRect(rx + rw, cam.y - 2, vw, vh + 4);
      ctx.fillRect(rx, cam.y - 2, rw, ry - cam.y + 2); ctx.fillRect(rx, ry + rh, rw, vh);
    }
    const t = g.player.target;
    if (t) brackets(t.tx, t.ty, now);
    ctx.font = 'bold 8px Georgia'; ctx.lineWidth = 2; ctx.strokeStyle = '#1b1226';
    for (const f of g.fx) { ctx.globalAlpha = Math.min(1, f.life * 2); ctx.strokeText(f.t, f.x * T, f.y * T); ctx.fillStyle = f.c || '#fff6e0'; ctx.fillText(f.t, f.x * T, f.y * T); }
    ctx.globalAlpha = 1;

    // ---- lumière et étalonnage (espace écran) ----
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const toScreen = (wx, wy) => [(wx - camX) * scale, (wy - camY) * scale];
    const dark = scene === 'carriere' ? .82 : sky ? Math.min(.7, darkness(S) * 1.15) : SC.dark ? .62 : 0;   // 13/12 : la carrière de Simplet est sombre, éclairée par ses torches
    const LIGHTS_HERE = scene === 'grange' ? GRANGE_LIGHTS : outside ? LIGHTS.filter((l, i) => i !== 1 || (S.built && S.built.coop)) : scene === 'town' ? TOWN_LIGHTS : scene === 'wild' ? CAVE_LIGHTS : scene === 'carriere' ? QUARRY_TORCHES.map((p, i) => ({ x: (p.x + .5) * T, y: (p.y + .6) * T, r: 58 + 4 * Math.sin(now / 130 + i * 1.7) })) : [];
    if (!sky) { ctx.fillStyle = 'rgba(255,180,100,.07)'; ctx.fillRect(0, 0, cv.width, cv.height); }
    if (sky && dark < .25 && (S.weather === 'sun' || !S.weather)) {   // ambiance : lumière chaude venue d'en haut à gauche, ombres de nuages qui passent
      const lg = ctx.createLinearGradient(0, 0, cv.width * .8, cv.height); lg.addColorStop(0, 'rgba(255,236,180,.13)'); lg.addColorStop(.55, 'rgba(255,236,180,0)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, cv.width, cv.height);
      // 19/11 : plus d'ombres de nuages (demande de l'utilisateur)
    }
    if (sky) { const [tr, tg, tb, ta] = timeTint(S.minute, S.weather); if (ta > .005) { ctx.fillStyle = `rgba(${tr},${tg},${tb},${ta})`; ctx.fillRect(0, 0, cv.width, cv.height); } }   // 7g : matin doré, soir orangé
    if (sky && (S.weather === 'rain' || S.weather === 'storm')) { ctx.fillStyle = 'rgba(70,95,160,.14)'; ctx.fillRect(0, 0, cv.width, cv.height); }
    if (sky && S.weather === 'drought' && S.minute > 600 && S.minute < 1140) { ctx.fillStyle = `rgba(255,170,70,${.07 + .03 * Math.sin(now / 900)})`; ctx.fillRect(0, 0, cv.width, cv.height); }   // 04/12 : sécheresse, l'air qui tremble de chaleur
    if (sky && S.weather === 'snow') { ctx.fillStyle = 'rgba(200,220,255,.08)'; ctx.fillRect(0, 0, cv.width, cv.height); }
    if (dark > .02) {
      const lc = light.getContext('2d');
      lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, light.width, light.height);
      lc.fillStyle = scene === 'carriere' ? `rgba(10,7,5,${dark})` : `rgba(14,14,46,${dark})`;   // 13/12 : noir chaud dans la caverne (le bleu de la nuit verdissait la roche) lc.fillRect(0, 0, light.width, light.height);
      lc.globalCompositeOperation = 'destination-out';
      const holes = LIGHTS_HERE.map(l => [...toScreen(l.x, l.y), l.r * scale]);
      holes.push([...toScreen(S.x * T, S.y * T - 8), 44 * scale]); // le joueur reste lisible
      { const f = fantomeIci(S); if (f) holes.push([...toScreen(f.x * T + 8, f.y * T), 34 * scale]); }   // 04/12 : le fantôme luit dans la nuit
      for (const f of worldFx) if (f.k === 'fly') holes.push([...toScreen(f.x, f.y), 6 * scale]);
      for (let [x, y, rad] of holes) {
        x /= LQ; y /= LQ; rad /= LQ;
        if (x + rad < 0 || y + rad < 0 || x - rad > light.width || y - rad > light.height) continue;   // hors écran
        const gr = lc.createRadialGradient(x, y, 0, x, y, rad);
        gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        lc.fillStyle = gr; lc.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      ctx.imageSmoothingEnabled = true; ctx.drawImage(light, 0, 0, cv.width, cv.height); ctx.imageSmoothingEnabled = false;
      // halo additif (bloom) des fenêtres et lucioles
      ctx.globalCompositeOperation = 'lighter';
      for (const l of LIGHTS_HERE) {
        const [x, y] = toScreen(l.x, l.y), rad = l.r * .6 * scale;
        if (x + rad < 0 || y + rad < 0 || x - rad > cv.width || y - rad > cv.height) continue;
        const gr = ctx.createRadialGradient(x, y, 0, x, y, rad);
        gr.addColorStop(0, `rgba(255,190,90,${.35 * dark})`); gr.addColorStop(1, 'rgba(255,190,90,0)');
        ctx.fillStyle = gr; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      for (const f of worldFx) if (f.k === 'fly') {
        const [x, y] = toScreen(f.x, f.y), a = .5 + .5 * Math.sin(f.ph * 4);
        ctx.fillStyle = `rgba(220,255,120,${a})`; ctx.fillRect(x - scale / 2, y - scale / 2, scale, scale);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    if (sky && S.weather === 'storm' && Math.random() < .003) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(0, 0, cv.width, cv.height); }
    // particules écran
    const px = Math.max(1, Math.round(dpr));
    if (sky) for (const p of screenFx) {
      if (p.k === 'rain') { ctx.fillStyle = 'rgba(180,205,255,.55)'; for (let i = 0; i < 4; i++) ctx.fillRect(p.x - i * px, p.y + i * 3 * px, px, 3 * px); }
      else if (p.k === 'snow') { ctx.fillStyle = '#fff'; ctx.fillRect(p.x, p.y, 2 * px, 2 * px); }
      else if (p.k === 'splash') { ctx.fillStyle = `rgba(200,220,255,${p.life * 4})`; ctx.fillRect(p.x - 2 * px, p.y, px, px); ctx.fillRect(p.x + 2 * px, p.y, px, px); ctx.fillRect(p.x, p.y - px, px, px); }
      else if (p.k === 'leaf') { ctx.fillStyle = p.col; ctx.fillRect(p.x, p.y, 3 * px, 2 * px); }
      else if (p.k === 'mote' && dark < .3) { ctx.fillStyle = `rgba(255,226,150,${.25 + .25 * Math.sin(p.ph * 3)})`; ctx.fillRect(p.x, p.y, px, px); }
    }
    ctx.drawImage(vignette, 0, 0);
    // transition de changement de zone : un cercle s'ouvre sur le héros, avec un liseré doré
    if (trans) {
      const t = Math.max(0, Math.min(1, (now - trans) / TRANS_MS)), e = t * t * (3 - 2 * t) * t;
      if (t >= 1) trans = 0;
      else {
        const [hx, hy] = toScreen(S.x * T, S.y * T - 8), R = Math.hypot(cv.width, cv.height) * e + 2;
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, cv.width, cv.height); ctx.arc(hx, hy, R, 0, Math.PI * 2, true);
        ctx.fillStyle = '#120e1c'; ctx.fill('evenodd');
        ctx.lineWidth = Math.max(2, 3 * dpr); ctx.strokeStyle = `rgba(242,200,80,${.8 * (1 - t)})`; ctx.beginPath(); ctx.arc(hx, hy, R, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }
  }

  function screenToTile(e) {
    const r = cv.getBoundingClientRect();
    return {
      tx: Math.floor((((e.clientX - r.left) * dpr) / scale + cam.x) / T),
      ty: Math.floor((((e.clientY - r.top) * dpr) / scale + cam.y) / T)
    };
  }

  // 20/11 : tout redessiner (sols, intérieurs, sprites) — après un retour sur l'appli, ou depuis les réglages
  function invalidate() { for (const k in interiors) delete interiors[k]; farm = null; farmSeason = -1; cache = null; cacheScene = ''; cacheSeason = -1; for (const k in EDGE_PAT) delete EDGE_PAT[k]; clearAllCaches(); resize(); }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') invalidate(); });
  addEventListener('pageshow', e => { if (e.persisted) invalidate(); });
  cv.addEventListener('contextrestored', invalidate);
  addEventListener('resize', resize); addEventListener('ferme-zoom', resize);
  resize();
  return { render, resize, initWeather, updateParticles: update, screenToTile, farmGround, invalidate };
}

// 22/11 : décor de la fête d'accueil — banderole « Bienvenue <nom> », guirlande de lampions, tables du buffet, estrade
// du concert, instruments des musiciens et notes de musique qui s'envolent.
function drawFete(ctx, list, S, now) {
  const R = (x, y, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  // estrade (sous les musiciens)
  // 24/11 : grande scène (8 × 2 cases), planches, marche de devant, toile de fond rouge et lampions
  list.push({ z: STAGE.y - 2, d: () => { const x = STAGE.x * T, w = STAGE.w * T, h = (STAGE.h || 1) * T, y = (STAGE.y + .3) * T - h;
    R(x + 6, y - 30, w - 12, 30, '#8a2a24'); for (let k = 10; k < w - 12; k += 10) R(x + 6 + k, y - 30, 2, 30, '#6a1e1a'); R(x + 6, y - 32, w - 12, 4, '#c99560');   // rideau
    R(x + 2, y - 34, 4, 34, '#6a4426'); R(x + w - 6, y - 34, 4, 34, '#6a4426');   // poteaux
    R(x, y, w, h, '#8a5a32'); R(x, y, w, 2, '#c99560'); for (let k = 0; k < w; k += 8) R(x + k, y + 3, 1, h - 3, '#6a4426');
    R(x, y + h, w, 4, '#4a2e1a'); R(x + w / 2 - 12, y + h, 24, 5, '#6a4426');
    const cols = ['#ffdf8a', '#e8704a', '#9ae070', '#7ac8f0']; for (let k = 0; k < 10; k++) R(x + 8 + k * (w - 16) / 9 - 2, y - 30 + Math.sin(k / 9 * Math.PI) * 5, 4, 4, cols[k % 4]); } });
  // tables et plats
  for (const t of TABLES) list.push({ z: t.y + .9, d: () => {
    const x = t.x * T, y = t.y * T + 3, w = t.w * T;
    R(x + 2, y + 10, 3, 6, '#5a3a22'); R(x + w - 5, y + 10, 3, 6, '#5a3a22');
    R(x, y, w, 11, '#f4ead2'); R(x, y + 9, w, 3, '#c0392b'); for (let k = 0; k < w; k += 6) R(x + k, y + 9, 3, 3, '#f4ead2');   // nappe à carreaux
    ctx.font = '9px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    t.menu.forEach((id, k) => ctx.fillText(FETE_ITEMS[id].i, x + (k + .5) * (w / t.menu.length), y + 5));
  } });
  // banderole entre deux poteaux, guirlande de lampions
  list.push({ z: BANNER.y + .2, d: () => {
    const x0 = BANNER.x * T, x1 = (BANNER.x + BANNER.w) * T, yb = BANNER.y * T;
    R(x0 - 2, yb - 30, 3, 32, '#6a4426'); R(x1 - 1, yb - 30, 3, 32, '#6a4426');
    const by = yb - 27; R(x0 + 2, by, x1 - x0 - 3, 16, '#f4ead2'); R(x0 + 2, by, x1 - x0 - 3, 2, '#c0392b'); R(x0 + 2, by + 14, x1 - x0 - 3, 2, '#c0392b');   // 24/11 : plus grande
    ctx.font = 'bold 11px "Pixelify Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#7a2a1a';
    ctx.fillText(`Bienvenue ${S.name || ''} !`, (x0 + x1) / 2, by + 8.5, x1 - x0 - 6);
    const cols = ['#ffdf8a', '#e8704a', '#9ae070', '#7ac8f0'];
    for (let k = 0; k < 9; k++) { const lx = x0 + (k + .5) * (x1 - x0) / 9, ly = by + 20 + Math.sin(k / 8 * Math.PI) * 4; R(lx - 2, ly, 4, 4, cols[k % 4]); R(lx - 1, ly - 1, 2, 1, '#4a2e1a'); }
  } });
  // instruments et notes
  const beat = (now / 220 | 0) % 2;
  for (const id in MUSICIANS) { const p = SPOTS[id]; if (!p) continue; const kind = MUSICIANS[id];
    list.push({ z: p.y + .05, d: () => {
      const x = p.x * T, y = p.y * T - 10;
      if (kind === 'guitare') { R(x - 6, y, 9, 7, '#c07a3a'); R(x - 4, y + 2, 3, 3, '#4a2e1a'); R(x + 2, y - 6 - beat, 2, 8, '#8a5a32'); }
      else if (kind === 'banjo') { R(x - 6, y, 8, 8, '#e8d8b0'); R(x - 6, y, 8, 1, '#8a5a32'); R(x - 6, y + 7, 8, 1, '#8a5a32'); R(x + 1, y - 7 - beat, 2, 9, '#6a4426'); }
      else { R(x - 6, y + 4, 12, 9, '#a8774a'); R(x - 6, y + 4, 12, 2, '#6a4426'); R(x - 4 + beat * 6, y + 1, 2, 3, '#f4ead2'); }
      // 24/11 : des notes s'envolent au-dessus de la tête de chaque musicien (deux à la fois, bien visibles)
      ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const o of [0, .5]) { const t = (now / 1500 + p.x * .37 + o) % 1, nx = x + Math.sin(t * 6 + o * 3) * 5, ny = y - 34 - t * 20;
        ctx.globalAlpha = Math.min(1, (1 - t) * 1.6); ctx.fillStyle = '#4a2e1a'; ctx.fillText(o ? '♫' : '♪', nx + 1, ny + 1); ctx.fillStyle = ['#ffdf8a', '#9ae070', '#7ac8f0'][(p.x | 0) % 3]; ctx.fillText(o ? '♫' : '♪', nx, ny); }
      ctx.globalAlpha = 1;
    } }); }
}

// 07/12 (soir, l'utilisateur : les tombes en émoji clignotaient) : tombe en pierre (stèle arrondie) ou en bois (croix), sur sa case.
// 13/12 (l'utilisateur : « au nord de la ferme la pancarte clignote ») : le panneau du sentier en pixels (l'émoji 🪧 clignotait)
// 14/12 : décors du fantôme et costumes d'Halloween dessinés en pixels (les émojis clignotaient et juraient avec le jeu).
// (x, y) = milieu bas de la case du pied ; tout est posé au-dessus.
const px = (ctx, x, y) => (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); };
// 14/12 : la tour de Merlin (4 × 5 cases, toit pointu violet au-dessus) et la porte de pierre des mines (2 cases)
function drawTourMerlin(ctx, x, y, now) {
  const R = px(ctx, x, y);
  R(-4, 76, 72, 6, 'rgba(20,20,40,.3)');
  R(4, 0, 56, 80, '#8a8376'); for (let k = 0; k < 80; k += 8) { R(4, k, 56, 1, '#6e675c'); for (let j = (k / 8) % 2 ? 4 : 12; j < 60; j += 16) R(j, k, 1, 8, '#6e675c'); }   // pierres
  R(4, 0, 6, 80, '#9a9386'); R(54, 0, 6, 80, '#625c52');
  const lu = .7 + .3 * Math.sin(now / 400); ctx.globalAlpha = lu; R(16, 18, 8, 12, '#ffd86a'); R(40, 18, 8, 12, '#ffd86a'); R(28, 40, 8, 10, '#ffd86a'); ctx.globalAlpha = 1;   // fenêtres
  R(16, 18, 8, 1, '#3a3a40'); R(40, 18, 8, 1, '#3a3a40');
  R(22, 58, 20, 22, '#4a2e14'); R(22, 58, 20, 2, '#2a1a10'); R(30, 58, 1, 22, '#2a1a10'); R(37, 69, 2, 2, '#eea23a');   // porte
  for (let k = 0; k < 14; k++) { const w = 70 - k * 5; R(32 - w / 2, -2 - k * 4, w, 4, k % 2 ? '#5a3a9a' : '#6a4aaa'); }   // toit conique
  R(30, -62, 4, 6, '#f2c832'); R(31, -66, 2, 4, '#f2c832');   // étoile
}
// 21/12 : le transat de l'apprenti (toile rayée) et sa barque (qui tangue un peu)
/* 22/12 : dessins Gemini (jr_*), le code ne sert plus que de secours */
function jrImg(ctx, n, x, y, w) { const im = decor(n); if (!im) return false; const h = Math.round(im.height * w / im.width); ctx.drawImage(im, Math.round(x), Math.round(y - h), w, h); return true; }
function drawTransat(ctx, x, y, ouvert) {
  if (decor('jr_transat')) {
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x + 4, y + 13, 22, 3);
    if (!ouvert) jrImg(ctx, 'jr_parasol', x + 25, y + 15, 8);
    jrImg(ctx, 'jr_transat', x + 5, y + 16, 20);
    if (ouvert) { ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(x - 2, y + 10, 34, 4); jrImg(ctx, 'jr_parasol_ouvert', x - 3, y + 8, 36); }
    return;
  }
  const R = px(ctx, x, y);
  R(1, 15, 30, 3, 'rgba(0,0,0,.18)');   // ombre
  R(2, 6, 2, 10, '#6a4426'); R(28, 10, 2, 6, '#6a4426'); R(14, 11, 2, 5, '#5a3620');   // pieds
  for (let k = 0; k < 7; k++) R(3 + k * 4, 4 + Math.round(k * .9), 4, 6, k % 2 ? '#f4ecd8' : '#3a7ab0');   // toile rayée, dossier relevé à gauche
  R(2, 3, 2, 8, '#8a5a32'); R(30, 9, 1, 2, '#8a5a32');
  if (ouvert) {   // 21/12 : parasol ouvert sous la pluie (mât planté derrière le transat, toile rayée au-dessus de sa tête)
    R(15, -30, 2, 46, '#e8dcc4'); R(15, -30, 1, 46, '#b8a888');
    for (let r = 0; r < 8; r++) { const w = 12 + r * 4; for (let k = 0; k < w; k += 6) R(16 - w / 2 + k, -40 + r, Math.min(6, w - k), 1, (k / 6) % 2 ? '#f4ecd8' : '#c0392b'); }
    R(-2, -32, 36, 1, '#7a2a20'); R(15, -42, 2, 2, '#e8dcc4');
  }
}
function drawBarque(ctx, x, y, now) {
  if (decor('jr_barque')) { const b = Math.round(Math.sin(now / 700)); ctx.fillStyle = 'rgba(10,30,50,.35)'; ctx.fillRect(x + 4, y + 10, 26, 4); jrImg(ctx, 'jr_barque', x + 5, y + 12 + b, 22); return; }
  const R = px(ctx, x, y + Math.round(Math.sin(now / 700)));
  R(-1, 12, 34, 3, 'rgba(10,30,50,.35)');   // reflet sombre dans l'eau
  R(0, 3, 32, 2, '#2a1a10'); R(1, 5, 30, 6, '#8a5a32'); R(3, 11, 26, 2, '#6e4426'); R(2, 5, 28, 1, '#b8875a');   // coque
  R(4, 6, 24, 3, '#5a3620'); R(9, 6, 2, 4, '#b8875a'); R(21, 6, 2, 4, '#b8875a');   // intérieur et bancs
  R(26, 1, 1, 6, '#c8b48a'); R(27, 2, 6, 1, '#c8b48a');   // rame
}
function drawPorteMines(ctx, x, y, ouverte, now) {
  const R = px(ctx, x, y);
  R(-6, -18, 44, 34, '#5a544c'); R(-4, -16, 40, 2, '#7a7468'); R(-6, 14, 44, 2, 'rgba(0,0,0,.3)');   // encadrement
  R(0, -10, 32, 26, ouverte ? '#14101a' : '#6e675c');
  if (!ouverte) { R(15, -10, 2, 26, '#4a4440'); const a = .5 + .5 * Math.sin(now / 600); ctx.globalAlpha = .35 + .3 * a; for (const [u, v] of [[6, -4], [22, -4], [6, 6], [22, 6], [14, 0]]) R(u, v, 4, 4, '#8ad8f0'); ctx.globalAlpha = 1; }   // signes qui luisent
  else for (let k = 0; k < 4; k++) R(4 + k * 7, 12, 3, 2, '#3a3030');   // rails des mines
}
function drawPage(c, x, y, now) {   // page jaunie qui luit
  const b = Math.round(Math.sin(now / 350) * 1.5); c.globalAlpha = .3 + .15 * Math.sin(now / 300); c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(x + 8, y + 8 + b, 11, 0, 7); c.fill(); c.globalAlpha = 1;
  const R = (a, d, w, h, k) => { c.fillStyle = k; c.fillRect(x + a, y + d + b, w, h); }; R(2, 1, 12, 14, '#5a4020'); R(3, 2, 10, 12, '#f0e2b8'); R(10, 2, 3, 3, '#d0b880'); for (let k = 0; k < 4; k++) R(5, 5 + k * 2, 6 - (k % 2) * 2, 1, '#8a6a3a');
}
// 17/12 : danseuse de cancan : jupe à volants relevée, jambe levée en cadence (toutes ensemble, une jambe puis l'autre)
function drawCancan(c, x, y, now, i) {
  const R = (a, b, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x + a), Math.round(y + b), w, h); }, t4 = Math.floor(now / 230) % 4, s = t4 < 2 ? 1 : -1, leve = t4 % 2, o = '#1c0f12', b = leve ? -2 : 0;
  const [robe, clair, ch] = [['#b82a3a', '#e05a5a', '#5a2a18'], ['#2a6a9a', '#5aa0c8', '#d8a040'], ['#6a3a8a', '#9a68b8', '#2a1a18'], ['#1f7a5a', '#4ab088', '#a8482a']][i];
  c.fillStyle = 'rgba(20,8,2,.35)'; c.beginPath(); c.ellipse(x, y, 13, 3, 0, 0, 7); c.fill();
  const M = (a, d, w, h, k) => R(s > 0 ? a : -a - w, d, w, h, k);
  M(-4, -12, 5, 11, o); M(-3, -12, 3, 8, '#f0c8a0'); M(-4, -4, 5, 4, '#2a1a1e');   // jambe d'appui, bottine
  if (leve) { M(3, -17, 9, 5, o); M(3, -16, 8, 3, '#f0c8a0'); M(9, -24, 5, 10, o); M(10, -23, 3, 5, '#f0c8a0'); M(9, -28, 5, 5, '#2a1a1e'); } else { M(1, -12, 5, 11, o); M(2, -12, 3, 8, '#f0c8a0'); M(1, -4, 5, 4, '#2a1a1e'); }
  R(-13, -21 + b, 26, 11, o); R(-12, -20 + b, 24, 9, robe); for (let k = 0; k < 6; k++) { R(-12 + k * 4, -20 + b, 1, 7, clair); R(-12 + k * 4, -13 + b + (k + t4) % 2, 4, 3, '#fdf6ee'); R(-11 + k * 4, -11 + b + (k + t4) % 2, 2, 1, '#e8c8d0'); }   // jupe, volants
  R(-6, -30 + b, 12, 11, o); R(-5, -29 + b, 10, 10, robe); R(-1, -28 + b, 2, 8, clair); R(-5, -29 + b, 10, 2, '#fdf6ee');   // corsage
  for (const a of [-1, 1]) { R(a < 0 ? -12 : 6, -27 + b, 6, 4, o); R(a < 0 ? -11 : 6, -26 + b, 5, 2, '#f0c8a0'); R(a < 0 ? -14 : 10, -25 + b, 4, 6, o); R(a < 0 ? -13 : 11, -24 + b, 2, 4, '#f0c8a0'); }   // bras : elle tient sa jupe
  R(-7, -43 + b, 14, 14, o); R(-6, -42 + b, 12, 12, ch); R(-5, -38 + b, 10, 8, '#f0c8a0'); R(-5, -39 + b, 10, 2, ch); R(-3, -36 + b, 2, 3, '#2a1a18'); R(1, -36 + b, 2, 3, '#2a1a18'); R(-1, -32 + b, 3, 1, '#c03a3a'); R(-4, -33 + b, 2, 1, '#e89a88'); R(3, -33 + b, 2, 1, '#e89a88');
  R(-4, -46 + b, 8, 4, o); R(-3, -45 + b, 6, 3, ch); R(3, -51 + b, 4, 9, o); R(4, -50 + b, 2, 8, clair); R(1, -44 + b, 3, 3, '#e8c05a');   // chignon, plume
}
function drawEclat(c, x, y, now) { for (let k = 0; k < 4; k++) { const a = Math.max(0, Math.sin(now / 260 + k * 1.7)), X = x + [3, 10, 6, 12][k], Y = y + [4, 7, 12, 2][k]; c.globalAlpha = a; c.fillStyle = '#fff2a8'; c.fillRect(X - 2, Y, 5, 1); c.fillRect(X, Y - 2, 1, 5); c.fillStyle = '#ffffff'; c.fillRect(X, Y, 1, 1); } c.globalAlpha = 1; }
function drawVire(c, V) {   // boule d'herbe sèche : rebonds et branches qui tournent
  const h = Math.abs(Math.sin(V.t * 5)) * 7, x = Math.round(V.x * T), y = Math.round(V.y * T - 7 - h), a = V.t * Math.sign(V.vx) * 5; c.fillStyle = 'rgba(30,15,5,' + (.3 - h / 50) + ')'; c.beginPath(); c.ellipse(x, Math.round(V.y * T), 7, 2, 0, 0, 7); c.fill();
  const P = (r, t, w, k) => { c.fillStyle = k; c.fillRect(Math.round(x + Math.cos(a + t) * r), Math.round(y + Math.sin(a + t) * r), w, w); };
  for (let k = 0; k < 22; k++) P(8, k * .286, 2, '#5a3e1e'); for (let k = 0; k < 30; k++) P(2 + (k * 7 % 6), k * 1.1, 2, ['#c89a52', '#a87a3a', '#8a6230'][k % 3]); for (let k = 0; k < 6; k++) P(9, k * 1.05 + .3, 1, '#c89a52');
}
export const DESSINS = {
  esprit(ctx, x, y, now) { drawGhost(ctx, x / T, y / T - 1, now); },   // 17/12 : Mélody
  trappe(ctx, x, y) {   // tapis usé, trappe de bois ferrée
    const R = px(ctx, x, y - 16); R(-5, -3, 26, 22, '#6a3a34'); R(-4, -2, 24, 20, '#8a4a40'); for (let i = -4; i < 20; i += 4) { R(i, -5, 2, 2, '#b89a6a'); R(i, 19, 2, 2, '#b89a6a'); }
    R(0, 0, 16, 16, '#2e1a0e'); R(1, 1, 14, 14, '#7a5230'); R(5, 1, 1, 14, '#5a3a20'); R(10, 1, 1, 14, '#5a3a20'); R(1, 1, 14, 1, '#a07848'); R(1, 4, 14, 2, '#5a5a62'); R(1, 11, 14, 2, '#5a5a62'); R(7, 7, 3, 3, '#c8a24a'); R(8, 8, 1, 1, '#1a1208');
  },
  robe(ctx, x, y) {   // robe blanche pliée sur un coffret
    const R = px(ctx, x, y);
    R(-6, -2, 28, 4, 'rgba(0,0,0,.35)'); R(-4, -10, 24, 10, '#3a2416'); R(-3, -9, 22, 8, '#6a4628'); R(6, -7, 4, 4, '#c8a24a');
    R(-5, -16, 26, 7, '#c8c4d0'); R(-4, -17, 24, 6, '#f4f0f6'); R(-4, -13, 24, 1, '#d8d4e0'); R(2, -17, 12, 2, '#ffffff'); R(6, -18, 4, 2, '#e8b8c4');
  },
  coffretVide(ctx, x, y) { const R = px(ctx, x, y); R(-4, -10, 24, 10, '#3a2416'); R(-3, -9, 22, 8, '#6a4628'); R(-2, -8, 20, 3, '#1e120a'); },
  fantome(ctx, x, y, now) {   // drap blanc qui flotte, bas ondulé, yeux noirs
    const R = px(ctx, x, y - 6 + Math.round(Math.sin(now / 500) * 3)), o = Math.floor(now / 250) % 2;
    ctx.globalAlpha = .82; R(-8, -26, 16, 4, '#e8eef8'); R(-10, -22, 20, 14, '#f4f8ff'); R(-10, -8, 4, 4 + o, '#f4f8ff'); R(-4, -8, 4, 4 - o, '#f4f8ff'); R(2, -8, 4, 4 + o, '#f4f8ff'); R(6, -8, 4, 3, '#f4f8ff');
    R(-10, -22, 2, 14, '#c8d2e4'); R(-5, -19, 3, 4, '#1a1a2a'); R(3, -19, 3, 4, '#1a1a2a'); R(-1, -13, 3, 2, '#1a1a2a'); ctx.globalAlpha = 1;
    R(-8, 4, 16, 2, 'rgba(0,0,0,.18)');
  },
  abri(ctx, x, y) {   // petit abri de planches au toit de paille
    const R = px(ctx, x, y); R(-26, -2, 52, 4, 'rgba(30,20,10,.3)');
    R(-22, -30, 44, 30, '#8a5a32'); for (let i = -22; i < 22; i += 6) R(i, -30, 1, 30, '#6a4524'); R(-6, -18, 12, 18, '#2a1a10');
    for (let k = 0; k < 6; k++) R(-28 + k * 2, -44 + k * 3, 56 - k * 4, 3, k % 2 ? '#c8a050' : '#e0b860'); R(-28, -32, 56, 3, '#a07a3a');
  },
  chantier(ctx, x, y) {   // palissade, planches et pierres empilées
    const R = px(ctx, x, y); R(-30, -2, 60, 4, 'rgba(30,20,10,.3)');
    for (let i = -28; i < 28; i += 8) { R(i, -22, 6, 22, '#a8743e'); R(i, -22, 6, 2, '#c8955a'); } R(-28, -16, 56, 2, '#6a4524'); R(-28, -6, 56, 2, '#6a4524');
    R(-10, -30, 8, 6, '#9a9386'); R(-2, -32, 9, 8, '#7a7468'); R(6, -28, 7, 5, '#8a8376'); R(-24, -26, 20, 3, '#c8955a');
  },
  mausolee(ctx, x, y) {   // petit temple de pierre : fronton, 4 colonnes, porte
    const R = px(ctx, x, y); R(-34, -2, 68, 4, 'rgba(30,20,10,.3)');
    R(-32, -6, 64, 6, '#a9a1a1'); R(-28, -40, 56, 34, '#cdc5be'); for (const c of [-26, -14, 8, 20]) { R(c, -40, 6, 34, '#dfd5c6'); R(c + 5, -40, 1, 34, '#9c9286'); }
    R(-6, -30, 12, 24, '#40444c'); R(-32, -46, 64, 6, '#bcb7ab'); for (let k = 0; k < 5; k++) R(-28 + k * 6, -52 - k * 2, 56 - k * 12, 2, '#cdc5be'); R(-2, -60, 4, 4, '#eea23a');
  },
};
// Costume d'Halloween : grande cape à capuche, couleur propre au monstre, yeux qui luisent, petit détail du monstre
const COS_W = { loupgarou: 18, vampire: 22, momie: 18, meduse: 24, kraken: 21, zombie: 19, mortvivant: 21, squelette: 18, diable: 21, extraterrestre: 17, insecte: 21, gorille: 18 };   // 20/12 : costumes dessinés (Gemini), largeur en pixels du monde (≈ 36 de haut)
export function drawCostume(ctx, x, y, nom, now) {
  { const k = Object.keys(MONSTRES).find(m => MONSTRES[m] === nom); if (k && COS_W[k] && drawDecor(ctx, 'cos_' + k, x, y + 2, COS_W[k])) return; }
  let h = 0; for (const c of nom) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const COL = ['#3a5a2a', '#5a2a5a', '#2a3a6a', '#6a3a1a', '#4a4a4a', '#2a5a5a', '#6a1a2a', '#5a5a2a'], c = COL[h % COL.length];
  const R = px(ctx, x, y), b = Math.round(Math.sin(now / 300) * 1);
  R(-8, -1, 16, 3, 'rgba(0,0,0,.25)');
  R(-7, -18 + b, 14, 18, c); R(-8, -6, 16, 6, c); R(-7, -18 + b, 2, 18, 'rgba(255,255,255,.12)'); R(5, -18 + b, 2, 18, 'rgba(0,0,0,.25)');   // cape
  R(-6, -30 + b, 12, 13, shade(c, .8)); R(-4, -27 + b, 8, 8, '#14101a');   // capuche, visage dans l'ombre
  const o = Math.floor(now / 900 + h) % 6 === 0 ? 1 : 2; R(-3, -24 + b, 2, o, '#ffd23a'); R(1, -24 + b, 2, o, '#ffd23a');   // yeux (clignent parfois)
  if (/loup/i.test(nom)) { R(-6, -33 + b, 3, 4, shade(c, .7)); R(3, -33 + b, 3, 4, shade(c, .7)); }   // oreilles
  else if (/vampire/i.test(nom)) { R(-8, -19 + b, 16, 2, '#8a1020'); }   // col rouge
  else if (/momie/i.test(nom)) { for (let k = 0; k < 4; k++) R(-7, -16 + k * 4 + b, 14, 1, '#e8e0c8'); }   // bandelettes
  else if (/zombie/i.test(nom)) { R(-10, -14 + b, 3, 3, '#7a9a5a'); R(7, -14 + b, 3, 3, '#7a9a5a'); }   // mains vertes
}
function drawPanneauBois(ctx, x, y) {
  const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); };
  R(4, 14, 9, 2, 'rgba(30,20,10,.3)'); R(7, 6, 2, 9, '#5a3a1e'); R(7, 6, 1, 9, '#7a5230');
  R(1, 1, 14, 7, '#3e2814'); R(2, 2, 12, 5, '#a8743e'); R(2, 2, 12, 1, '#c8955a'); R(2, 4, 12, 1, '#8e5f30');
  R(4, 3, 3, 1, '#4a2e14'); R(8, 3, 4, 1, '#4a2e14'); R(4, 5, 6, 1, '#4a2e14');
}
function drawTorche(ctx, x, y, now) {   // 13/12 : torche fixée à la paroi, flamme qui vacille
  const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); }, f = Math.floor(now / 110) % 3;
  R(6, 11, 4, 2, '#3a3a40'); R(7, 7, 2, 7, '#5a3a1e'); R(7, 7, 1, 7, '#7a5230');
  R(6 - (f === 1), 3 + (f === 2), 4 + (f === 1), 4, '#ff8a1e'); R(7, 2 + f % 2, 2, 4, '#ffd23a'); R(7, 5, 2, 2, '#fff3b0');
}
function drawTombe(ctx, x, y, k) {
  const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); };
  R(2, 13, 12, 3, 'rgba(30,20,10,.3)'); R(3, 12, 10, 2, '#6a4a2a'); R(4, 11, 8, 1, '#8a6a3a');   // ombre et terre retournée
  if (k === 'bois') {
    R(7, -2, 3, 14, '#3a2414'); R(3, 1, 11, 3, '#3a2414');   // contour
    R(8, -1, 1, 12, '#a8774a'); R(4, 2, 9, 1, '#a8774a'); R(9, -1, 1, 1, '#7a5232');
    R(7, 6, 3, 1, '#7a5232'); return;
  }
  R(3, 1, 10, 11, '#3a3a40'); R(4, 0, 8, 1, '#3a3a40'); R(5, -1, 6, 1, '#3a3a40');   // contour
  R(4, 1, 8, 10, '#9a9aa2'); R(5, 0, 6, 1, '#9a9aa2'); R(4, 1, 2, 10, '#b8b8c0'); R(10, 2, 2, 9, '#7a7a84');   // stèle, lumière à gauche
  R(7, 3, 2, 6, '#5a5a64'); R(6, 4, 4, 1, '#5a5a64');   // croix gravée
  R(4, 10, 3, 1, '#5a8a3a'); R(10, 10, 2, 1, '#5a8a3a');   // touffes d'herbe au pied
}
// 07/12 (soir, l'utilisateur) : ❓ qui flotte au-dessus d'un habitant qui veut nous parler (Hailey à l'étal).
function drawAskIcon(ctx, cx, top, now) {   // 07/12 (l'utilisateur) : un grand point d'exclamation jaune (plus de ? rouge)
  const b = Math.round(Math.sin(now / 260) * 2), x = Math.round(cx - 5), y = Math.round(top - 8 + b), R = (a, c, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(x + a, y + c, w, h); };
  R(1, 0, 8, 16, 'rgba(20,12,8,.9)'); R(0, 1, 10, 14, 'rgba(20,12,8,.9)'); R(2, 18, 6, 6, 'rgba(20,12,8,.9)');   // contour
  R(2, 1, 6, 14, '#f2c230'); R(3, 1, 3, 13, '#ffe27a'); R(3, 19, 4, 4, '#f2c230'); R(4, 19, 2, 2, '#ffe27a');      // ! jaune
}
// 17/12 : petite main dans une bulle : quelqu'un a besoin d'un coup de main (bien différente du « ! » des quêtes).
export function drawHandIcon(ctx, cx, top, now) {
  const b = Math.round(Math.sin(now / 300) * 2), x = Math.round(cx - 10), y = Math.round(top - 4 + b), R = (a, c, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(x + a, y + c, w, h); }, N = 'rgba(20,12,8,.9)', P = '#ffe2bf', O = '#6a3a22';
  R(1, -1, 18, 22, N); R(-1, 1, 22, 18, N); R(1, 1, 18, 18, '#5fb87c'); R(1, 17, 18, 2, '#3f9a62'); R(8, 20, 4, 3, N); R(9, 19, 2, 3, '#3f9a62');   // bulle vert clair
  R(5, 5, 2, 7, O); R(8, 3, 2, 9, O); R(11, 4, 2, 8, O); R(14, 6, 2, 6, O); R(2, 9, 3, 2, O); R(4, 10, 12, 6, O); R(6, 16, 8, 1, O);   // contour
  R(5, 6, 1, 6, P); R(8, 4, 1, 8, P); R(11, 5, 1, 7, P); R(14, 7, 1, 5, P); R(3, 9, 2, 1, P); R(5, 11, 10, 4, P); R(7, 15, 6, 1, P);
}
// 05/12 (l'utilisateur) : grosse enveloppe qui flotte au-dessus de la boîte aux lettres quand du courrier attend.
function drawMailIcon(ctx, cx, top, now) {   // 07/12 (l'utilisateur) : deux fois plus grande
  ctx.save(); ctx.translate(cx, top + 15); ctx.scale(2, 2); ctx.translate(-cx, -(top + 15)); drawMailIcon1(ctx, cx, top, now); ctx.restore();   // grandit vers le haut (la pointe reste au-dessus de la boîte)
}
function drawMailIcon1(ctx, cx, top, now) {
  const b = Math.round(Math.sin(now / 260) * 2), x = Math.round(cx - 9), y = Math.round(top + b), R = (a, c, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(x + a, y + c, w, h); };
  R(-1, -1, 20, 15, 'rgba(20,12,8,.85)'); R(0, 0, 18, 13, '#fff7e2');   // bulle
  R(2, 2, 14, 9, '#3a2a1a'); R(3, 3, 12, 7, '#f4e2b4');                 // enveloppe
  for (let i = 0; i < 6; i++) { R(3 + i, 3 + i * .6 | 0, 1, 1, '#8a6a3a'); R(14 - i, 3 + i * .6 | 0, 1, 1, '#8a6a3a'); }   // rabat
  R(8, 6, 2, 2, '#d8402e');                                              // cachet rouge
  R(8, 13, 2, 2, 'rgba(20,12,8,.85)'); R(8, 13, 2, 1, '#fff7e2');        // pointe de la bulle
}

// 25/12 (habitants plus vivants, sans nouveaux dessins) : de temps en temps, une petite bulle dit ce que fait l'habitant arrêté
// (au saloon il boit, chez lui la nuit il dort, au travail il s'affaire, en ville il bavarde ou fredonne). Quelques secondes sur douze.
const ACT_TRAVAIL = { harry: '🔨', igor: '⚒️', cuistot: '🍳', jojo: '⭐', sara: '🐾', hailey: '🩺', mary: '📖', luna: '📜', ed: '🍺', suzie: '🥖', michou: '🎸', ivan: '🏛️', gerald: '🥩', mikou: '🐟' };
function activite(n, S, now) {
  let h = 0; for (const c of n.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const t = (now / 1000 + h % 12) % 12; if (t > 2.4) return null;
  const sc = String(n.scene || ''), m = S.minute || 600;
  if (n.sleeping || ((m >= 1320 || m < 360) && sc === n.home)) return '💤';
  if (sc === 'bar') return h % 2 ? '🍺' : '🎵';
  if (n.where === 'travail' || /^shop_/.test(sc)) return ACT_TRAVAIL[n.id] || '💼';
  if (n.where === 'balade') return '🌿';
  return ['💬', '🎵', '☁️', '😊'][(h + (now / 12000 | 0)) % 4];
}
function drawActivite(c, e, x, y, now) {
  const b = Math.round(Math.sin(now / 300) * 1.5); c.save(); c.globalAlpha = .92; c.fillStyle = '#fff6e0'; c.strokeStyle = '#5a3a1e'; c.lineWidth = 1;
  c.beginPath(); c.ellipse(x, y + b, 8, 7, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 2, y + 6 + b); c.lineTo(x + 1, y + 10 + b); c.lineTo(x + 3, y + 6 + b); c.fill();
  c.globalAlpha = 1; c.font = '9px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, x, y + b + .5); c.restore();
}
