// 17/12 : chariot bâché cassé, dessiné par le code (cx = milieu, by = bas, au sol). step : 0 entier, 1 sans roues, 2 sans bâche.
import { drawDecorRot } from './decors.js';
export function drawChariot(c, cx, by, step) {
  const X = Math.round(cx), Y = Math.round(by), R = (x, y, w, h, k) => { c.fillStyle = k; c.fillRect(X + x, Y + y, w, h); };
  c.fillStyle = 'rgba(30,15,5,.3)'; c.beginPath(); c.ellipse(X, Y - 1, 30, 5, 0, 0, 7); c.fill();
  const roues = step < 1, d = roues ? -9 : -2;   // sans roues, la caisse est posée par terre
  if (roues) R(-18, -9, 36, 3, '#3a2314');        // essieu
  // caisse : contour, planches, lumière en haut, ombre en bas
  R(-25, d - 15, 50, 16, '#2e1a0e'); R(-24, d - 14, 48, 14, '#8a5a30'); R(-24, d - 14, 48, 2, '#b98450'); R(-24, d - 9, 48, 1, '#5e3a1e'); R(-24, d - 5, 48, 1, '#5e3a1e'); R(-24, d - 2, 48, 2, '#6a4224');
  for (const x of [-22, -8, 7, 21]) { R(x, d - 14, 2, 14, '#6a4224'); R(x, d - 12, 1, 1, '#c8ccd2'); R(x, d - 4, 1, 1, '#c8ccd2'); }
  R(11, d - 12, 6, 4, '#2e1a0e'); R(12, d - 7, 4, 2, '#2e1a0e');          // planche cassée
  R(-38, d - 3, 14, 3, '#2e1a0e'); R(-37, d - 3, 13, 2, '#9a6a3a');       // timon tombé devant
  if (step < 2) {   // bâche bombée, plis, déchirure
    for (let y = 0; y < 22; y++) { const w = Math.round(24 * Math.sqrt(1 - Math.pow((21 - y) / 22, 2)) + 1); R(-w - 1, d - 36 + y, 2 * w + 2, 1, '#4a3a28'); }
    for (let y = 1; y < 22; y++) { const w = Math.round(24 * Math.sqrt(1 - Math.pow((21 - y) / 22, 2))); R(-w, d - 36 + y, 2 * w, 1, y < 6 ? '#fbf4e2' : y < 15 ? '#ece0c4' : '#d2c29e'); R(Math.round(w * .55), d - 36 + y, Math.max(1, Math.round(w * .45)), 1, y < 6 ? '#ece0c4' : '#c4b28c'); }
    for (const x of [-13, 0, 13]) R(x, d - 31 + Math.abs(x) / 4 | 0, 1, 17 - (Math.abs(x) / 4 | 0), '#b8a680');
    R(-9, d - 26, 5, 7, '#3a2a1c'); R(-8, d - 19, 3, 3, '#3a2a1c'); R(-10, d - 25, 1, 5, '#fbf4e2');
  } else {   // arceaux nus
    for (const x of [-18, 0, 18]) { R(x - 1, d - 28, 3, 14, '#4a3018'); R(x, d - 28, 1, 14, '#b98450'); }
    R(-18, d - 30, 37, 3, '#4a3018'); R(-17, d - 30, 35, 1, '#b98450');
  }
  if (roues) { drawDecorRot(c, 'roue', X - 15, Y - 8, 17, .3); drawDecorRot(c, 'roue', X + 19, Y - 5, 15, 1.1); R(14, -2, 12, 2, '#6a5638'); }   // la roue droite s'est affaissée
}
