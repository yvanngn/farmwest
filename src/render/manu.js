// 19/12 : le nouvel enclos du Maire au ranch (histoire de Manu, 3 cœurs) : chantier (piquets, tas de planches), puis enclos bâti.
import { T } from './terrain.js';
import { ENCLOS_MANU as E } from '../data/manu.js';
const R = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
function piquet(ctx, x, y) { R(ctx, x - 2, y - 14, 4, 15, '#6a4426'); R(ctx, x - 2, y - 14, 1, 15, '#8a6040'); R(ctx, x - 3, y - 15, 6, 2, '#4a2e18'); }
function lisse(ctx, x0, y0, x1, y1) { if (y0 === y1) { R(ctx, x0, y0 - 11, x1 - x0, 2, '#9a6a3a'); R(ctx, x0, y0 - 6, x1 - x0, 2, '#9a6a3a'); R(ctx, x0, y0 - 9, x1 - x0, 1, '#5a3a1e'); R(ctx, x0, y0 - 4, x1 - x0, 1, '#5a3a1e'); }
  else { R(ctx, x0 - 1, y0 - 10, 2, y1 - y0, '#9a6a3a'); R(ctx, x0 + 1, y0 - 10, 1, y1 - y0, '#5a3a1e'); } }
// Renvoie des éléments { z, d } à trier avec le reste de la scène
export function enclosManu(ctx, ouvert, bati, coups, now) {
  const out = [], X0 = E.x0 * T + 8, X1 = E.x1 * T + 8, Y0 = E.y0 * T + 12, Y1 = E.y1 * T + 12, gate = (E.x0 + E.x1) / 2 * T + 8;
  if (bati) {
    out.push({ z: E.y0 - 1, d: () => { R(ctx, X0 + 2, Y0 + 2, X1 - X0 - 4, Y1 - Y0 - 4, 'rgba(110,150,60,.35)');   // herbe foulée
      for (let i = 0; i < 26; i++) { const x = X0 + 8 + (i * 47 % (X1 - X0 - 16)), y = Y0 + 8 + (i * 29 % (Y1 - Y0 - 16)); R(ctx, x, y, 2, 3, '#5f8a2e'); R(ctx, x + 2, y - 1, 1, 3, '#7aa83a'); } } });
    out.push({ z: E.y0, d: () => { lisse(ctx, X0, Y0, X1, Y0); for (let x = X0; x <= X1; x += 32) piquet(ctx, x, Y0); piquet(ctx, X1, Y0); } });
    out.push({ z: E.y1 + .2, d: () => { lisse(ctx, X0, Y1, gate - 16, Y1); lisse(ctx, gate + 16, Y1, X1, Y1); for (let x = X0; x <= X1; x += 32) if (Math.abs(x - gate) > 14) piquet(ctx, x, Y1); piquet(ctx, gate - 16, Y1); piquet(ctx, gate + 16, Y1); piquet(ctx, X1, Y1); } });
    for (let y = E.y0 + 1; y <= E.y1; y++) out.push({ z: y + .1, d: () => { const py = y * T + 12; lisse(ctx, X0, py - T, X0, py); lisse(ctx, X1, py - T, X1, py); piquet(ctx, X0, py); piquet(ctx, X1, py); } });
    out.push({ z: E.y0 + 1.5, d: () => { const x = X1 - 44, y = Y0 + 22; R(ctx, x, y, 30, 9, '#5a3a1e'); R(ctx, x + 2, y + 2, 26, 4, '#5a9ad0'); R(ctx, x + 4, y + 2, 8, 1, '#a8d4f0'); } });   // abreuvoir
    out.push({ z: E.y0 + 2, d: () => { const x = X0 + 16, y = Y0 + 20; R(ctx, x, y, 20, 12, '#d8b050'); R(ctx, x, y, 20, 2, '#f0d070'); R(ctx, x + 6, y + 3, 1, 9, '#a88030'); R(ctx, x + 13, y + 3, 1, 9, '#a88030'); } });   // botte de foin
    return out;
  }
  if (!ouvert) return out;
  const f = Math.min(1, (coups || 0) / E.coups);   // chantier : piquets aux coins, puis de plus en plus de lisses
  out.push({ z: E.y1 + .2, d: () => {
    for (const [x, y] of [[X0, Y0], [X1, Y0], [X0, Y1], [X1, Y1]]) piquet(ctx, x, y);
    if (f > 0) { lisse(ctx, X0, Y0, X0 + (X1 - X0) * f, Y0); lisse(ctx, X0, Y1, X0 + (X1 - X0) * f, Y1); }
    const px = gate - 14, py = Y1 + 6; for (let k = 0; k < 4; k++) R(ctx, px + (k % 2) * 2, py - k * 3, 28, 3, k % 2 ? '#a87848' : '#8a5a30');   // tas de planches
    R(ctx, px + 32, py - 6, 9, 7, '#9a9a9a'); R(ctx, px + 33, py - 6, 7, 2, '#c0c0c0');   // tas de pierres
    const bob = Math.sin(now / 300) * 1.5; R(ctx, gate - 2, Y1 - 30 + bob, 4, 6, '#ffe070'); } });   // repère du chantier
  return out;
}
