export const $ = s => document.querySelector(s);

let toastT, attente = [], attenteT = null;
// 07/12 (l'utilisateur) : quand une fenêtre est ouverte (dialogue, panneau), le message se pose SOUS elle ; s'il n'y a pas
// la place, il attend que la fenêtre se ferme. Les messages en attente passent ensuite l'un après l'autre.
const fenetre = () => {
  const d = document.getElementById('dlg'); if (d && d.classList.contains('on')) return d;
  for (const o of document.querySelectorAll('.overlay.on')) if (o.id !== 'ovTitle' && o.id !== 'ovWheel') return o.querySelector('.panel, .box') || o;
  return null;
};
export function toast(t) {
  const el = $('#toast'), f = fenetre(), r = f ? f.getBoundingClientRect() : null;
  if (r && r.height && r.bottom + 44 > innerHeight) { attente.push(t); if (attente.length > 4) attente.shift(); attendre(); return; }   // pas de place sous la fenêtre
  el.textContent = t;
  el.style.top = r && r.height ? Math.round(r.bottom + 6) + 'px' : '';
  el.style.display = 'block'; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  clearTimeout(toastT); toastT = setTimeout(() => { el.style.display = 'none'; if (attente.length) attendre(); }, 2200);
}
function attendre() {
  if (attenteT) return;
  attenteT = setInterval(() => {
    const f = fenetre(), r = f ? f.getBoundingClientRect() : null;
    if (r && r.height && r.bottom + 44 > innerHeight) return;
    clearInterval(attenteT); attenteT = null; const t = attente.shift(); if (t) toast(t);
  }, 300);
}
