// 27/11 (soir) : dessin des meubles posés dans la maison (pixel art du code). r = rotation (0-3) ; vu du dessus, légère face.
import { FURN } from '../data/furniture_data.js';
import { itemArt } from './itemart.js';
import { decor } from './decors.js';
const T = 16;
const sh = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };
// 02/12 : les meubles dessinés (Gemini, objets-meubles.jpg) remplacent le dessin par le code quand l'image est chargée.
const FIMG = {};
const furnImg = id => { if (typeof Image === 'undefined') return null; let im = FIMG[id]; if (!im) { const u = itemArt(id); if (!u || !u.startsWith('assets/')) return null; im = FIMG[id] = new Image(); im.src = u; } return im.complete && im.naturalWidth ? im : null; };
export function drawFurni(c, p, now = 0) {
  const f = FURN[p.id]; if (!f) return;
  { const im = furnImg(p.id); if (im) { const [w, h] = (p.r || 0) % 2 ? [f.h, f.w] : [f.w, f.h], W = w * T, H = h * T, x = p.x * T, y = p.y * T;
    if (f.walk) { c.drawImage(im, x, y, W, H); return; }   // tapis : posé à plat sur toute sa surface
    const dw = W, dh = dw * im.naturalHeight / im.naturalWidth; c.fillStyle = 'rgba(30,15,5,.25)'; c.fillRect(x + 2, y + H - 2, W - 4, 3); c.drawImage(im, Math.round(x), Math.round(y + H - dh), Math.round(dw), Math.round(dh)); return; } }
  const [w, h] = (p.r || 0) % 2 ? [f.h, f.w] : [f.w, f.h], x = p.x * T, y = p.y * T, W = w * T, H = h * T, R = (a, b, ww, hh, col) => { c.fillStyle = col; c.fillRect(x + a, y + b, ww, hh); };
  const col = f.col, dk = sh(col, .7), lt = sh(col, 1.25);
  if (!f.walk) R(2, H - 2, W - 4, 3, 'rgba(30,15,5,.25)');   // ombre
  switch (p.id) {
    case 'tapis': R(1, 1, W - 2, H - 2, col); R(3, 3, W - 6, H - 6, lt); for (let k = 5; k < W - 5; k += 4) R(k, 3, 1, H - 6, dk); R(1, 1, W - 2, 1, dk); R(1, H - 2, W - 2, 1, dk); break;
    case 'tabouret': R(4, 6, 8, 4, col); R(4, 6, 8, 1, lt); R(5, 10, 2, 5, dk); R(9, 10, 2, 5, dk); break;
    case 'chaise': R(4, 1, 8, 6, dk); R(5, 2, 6, 1, lt); R(4, 7, 8, 4, col); R(4, 7, 8, 1, lt); R(5, 11, 2, 4, dk); R(9, 11, 2, 4, dk); break;
    case 'caisse': R(2, 3, 12, 12, col); R(2, 3, 12, 2, lt); R(2, 8, 12, 1, dk); R(7, 3, 1, 12, dk); R(2, 14, 12, 1, dk); break;
    case 'plante': R(4, 9, 8, 6, '#b0603a'); R(4, 9, 8, 2, '#c97a4f'); c.fillStyle = '#3e8a34'; c.beginPath(); c.arc(x + 8, y + 6, 5, 0, 7); c.fill(); c.fillStyle = '#6ab84a'; c.beginPath(); c.arc(x + 6, y + 4, 2.5, 0, 7); c.fill(); break;
    case 'table': R(1, 3, W - 2, H - 7, col); R(1, 3, W - 2, 2, lt); R(1, H - 5, W - 2, 1, dk); R(2, H - 4, 2, 4, dk); R(W - 4, H - 4, 2, 4, dk); R(W / 2 - 3, 5, 6, 4, '#f4ead2'); break;
    case 'armoire': R(1, -6, W - 2, H + 5, col); R(1, -6, W - 2, 2, lt); R(W / 2, -4, 1, H + 2, dk); R(W / 2 - 3, 2, 1, 3, '#e8c26a'); R(W / 2 + 2, 2, 1, 3, '#e8c26a'); break;
    case 'etagere': R(1, -6, W - 2, H + 5, dk); for (let k = 0; k < 3; k++) { R(2, -5 + k * 7, W - 4, 1, col); for (let b = 3; b < W - 4; b += 3) R(b, -4 + k * 7, 2, 5, ['#c84a4a', '#3e6aa8', '#e8c26a', '#6aa84a'][(b + k) % 4]); } break;
    case 'lanterne': { const gl = .5 + .3 * Math.sin(now / 300); c.fillStyle = `rgba(255,200,90,${gl * .35})`; c.beginPath(); c.arc(x + 8, y + 7, 9, 0, 7); c.fill(); R(5, 3, 6, 9, '#3a3430'); R(6, 4, 4, 7, '#ffd070'); R(7, 1, 2, 2, '#3a3430'); break; }
    case 'cheminee': R(1, -8, W - 2, H + 7, col); R(1, -8, W - 2, 2, lt); R(W / 2 - 7, 2, 14, H - 3, '#2a2220'); { const fl = (now / 120 | 0) % 3; R(W / 2 - 5, H - 6 - fl, 4, 5 + fl, '#f08a2a'); R(W / 2, H - 7 + fl, 4, 6 - fl, '#ffcf4a'); } break;
    default: R(1, 1, W - 2, H - 2, col);
  }
}
export function drawGhostF(c, G, ok) {
  c.fillStyle = ok ? 'rgba(90,220,110,.35)' : 'rgba(230,70,60,.35)'; c.fillRect(G.x * T, G.y * T, G.w * T, G.h * T);
  c.strokeStyle = ok ? '#7aff8a' : '#ff6a5a'; c.lineWidth = 1; c.strokeRect(G.x * T + .5, G.y * T + .5, G.w * T - 1, G.h * T - 1);
}

// 27/11 (soir) : l'extérieur de la maison change avec ses niveaux (pixels du monde, mêmes repères que drawHouse de ground.js :
// murs x 36-108, toit de y 8 à 42, bas des murs y 80). 2 : paillasson et jardinières · 3 : lanterne · 5 : lucarne de l'étage
// · 7 : deuxième cheminée · 10 : trappe de la cave.
export function drawHouseLevel(c, lvl, now = 0) {
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  if (lvl >= 2) { R(76, 80, 18, 3, '#8a4a3a'); R(77, 81, 16, 1, '#b06a50'); R(96, 66, 10, 4, '#8a5a32'); for (let k = 0; k < 3; k++) R(97 + k * 3, 64, 2, 2, ['#f07ab0', '#f6d24a', '#ffffff'][k]); }
  if (lvl >= 3) { const gl = .5 + .25 * Math.sin(now / 400); c.fillStyle = `rgba(255,200,90,${gl * .3})`; c.beginPath(); c.arc(70, 58, 7, 0, 7); c.fill(); R(68, 54, 4, 7, '#3a3430'); R(69, 55, 2, 5, '#ffd070'); }
  const fresh = !!decor('bat_ferme_maison');   // 01/12 : avec la maison redessinée de face, pas de lucarne ; la fumée sort de sa cheminée
  if (lvl >= 5 && !fresh) { R(62, 16, 22, 16, '#c08552'); R(60, 14, 26, 3, '#8a2f22'); for (let k = 0; k < 11; k++) R(61 + k, 14 - k, 24 - 2 * k, 1, k % 2 ? '#b8432f' : '#a33a28'); R(67, 19, 12, 10, '#f0e6d0'); R(68, 20, 10, 8, '#7fb6d9'); R(72, 20, 1, 8, '#f0e6d0'); R(68, 23, 10, 1, '#f0e6d0'); }
  if (lvl >= 7) { const cx = fresh ? 92 : 48, cy = fresh ? 8 : 0; if (!fresh) { R(44, 0, 8, 14, '#7d7680'); R(44, 0, 8, 2, '#a29ca6'); } for (let k = 0; k < 4; k++) { const t = ((now / 900) + k / 4) % 1; c.fillStyle = `rgba(230,228,224,${(1 - t) * .5})`; c.beginPath(); c.arc(cx + Math.sin(k + now / 500) * 2, cy - 2 - t * 22, 2 + t * 5, 0, 7); c.fill(); } }
  if (lvl >= 10) { R(98, 74, 14, 8, '#5a3a22'); R(98, 74, 14, 1, '#8a5a32'); R(105, 74, 1, 8, '#3a2414'); R(101, 77, 2, 1, '#c8a060'); R(108, 77, 2, 1, '#c8a060'); }
}
