// 27/11 (soir, demande de l'utilisateur) : deux émojis maison, un chat gris et un chat blanc (il n'existe pas d'émoji de chat
// gris ou blanc) : petite tête de chat en pixels, pour la roue des émojis et la bulle au-dessus de la tête.
export const EMO_CATS = { catG: { fur: '#8e9096', dark: '#5e6066', ear: '#d89aa0', eye: '#7ad04a' }, catW: { fur: '#f4f2ee', dark: '#b8b4ac', ear: '#e8a0a8', eye: '#4aa0e0' } };
const PIX = ['..X......X..', '.XEX....XEX.', '.XXXXXXXXXX.', 'XXXXXXXXXXXX', 'XXOXXXXXXOXX', 'XXOXXXXXXOXX', 'XXXXXNNXXXXX', 'WXXXXMMXXXXW', '.XXXXXXXXXX.', '..XXXXXXXX..'];
export function drawEmoCat(c, id, cx, cy, s = 1) {
  const C = EMO_CATS[id]; if (!C) return false;
  const col = { X: C.fur, E: C.ear, O: C.eye, N: '#e07a8a', M: C.dark, W: C.dark };
  PIX.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.') return; c.fillStyle = col[ch]; c.fillRect(Math.round(cx + (x - 6) * s), Math.round(cy + (y - 5) * s), Math.ceil(s), Math.ceil(s)); }));
  c.fillStyle = 'rgba(0,0,0,.35)'; PIX.forEach((row, y) => [...row].forEach((ch, x) => { const up = y && PIX[y - 1][x], lf = x && row[x - 1]; if (ch !== '.' && (!up || up === '.')) c.fillRect(Math.round(cx + (x - 6) * s), Math.round(cy + (y - 5) * s - s), Math.ceil(s), Math.ceil(s)); }));
  return true;
}
let URLS = null;
export function emoCatUrl(id) {
  if (typeof document === 'undefined') return '';
  URLS ||= {}; if (URLS[id]) return URLS[id];
  const cv = document.createElement('canvas'); cv.width = 36; cv.height = 36; const g = cv.getContext('2d'); drawEmoCat(g, id, 18, 19, 2.6);
  return (URLS[id] = cv.toDataURL());
}
