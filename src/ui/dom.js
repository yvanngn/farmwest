export const $ = s => document.querySelector(s);

let toastT, attente = [], attenteT = null;
// 07/12 (l'utilisateur) : quand une fenêtre est ouverte (dialogue, panneau), le message se pose SOUS elle ; s'il n'y a pas
// la place, il attend que la fenêtre se ferme. Les messages en attente passent ensuite l'un après l'autre.
const fenetre = () => {
  const d = document.getElementById('dlg'); if (d && d.classList.contains('on')) return d;
  for (const o of document.querySelectorAll('.overlay.on')) if (o.id !== 'ovTitle' && o.id !== 'ovWheel') return o.querySelector('.panel, .box') || o;
  return null;
};
// 13/12 (même demande) : un message ne remplace plus celui qui s'affiche : il attend son tour (2,2 s chacun ; le même message deux fois de suite n'en fait qu'un).
let affiche = '', afficheT = 0;
const dlgOuvert = () => { const d = document.getElementById('dlg'); return !!(d && d.classList.contains('on')); };
export function toast(t) {
  if (t === affiche && Date.now() - afficheT < 2200) return;
  if ($('#toast').style.display === 'block' && Date.now() - afficheT < 2200) { if (attente[attente.length - 1] !== t) attente.push(t); if (attente.length > 5) attente.shift(); attendre(); return; }
  affiche = t; afficheT = Date.now();
  const el = $('#toast'), f = fenetre(), r = f ? f.getBoundingClientRect() : null;
  if (dlgOuvert() || (r && r.height)   /* 24/12 : fenêtre ouverte → le message attend sa fermeture (plus de placement sous la fenêtre : elle s'agrandit en s'ouvrant) */) { attente.push(t); if (attente.length > 4) attente.shift(); attendre(); return; }   // 18/12 (l'utilisateur) : jamais par-dessus un dialogue : il attend qu'il soit fermé
  el.textContent = t;
  el.style.top = r && r.height ? Math.round(r.bottom + 6) + 'px' : '';
  el.style.display = 'block'; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  clearTimeout(toastT); toastT = setTimeout(() => { el.style.display = 'none'; if (attente.length) attendre(); }, 2200);
}
/* 23/12 (garde-fou demandé par l'utilisateur : rien ne se superpose) : si une bulle ou une fenêtre s'ouvre pendant qu'un message
   est affiché et le recouvre, le message se range et reprendra sa place dans la file. Même chose pour le fil d'XP (#xpFeed). */
const croise = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4;
const couvrants = () => { const L = [], d = document.getElementById('dlg'); if (d && d.classList.contains('on') && !d.classList.contains('attend')) L.push(d);
  for (const o of document.querySelectorAll('.overlay.on')) if (o.id !== 'ovTitle' && o.id !== 'ovWheel') L.push(o.firstElementChild || o);
  const n = document.getElementById('ovNight'); if (n && n.classList.contains('on')) L.push(n); return L.map(e => e.getBoundingClientRect()); };
let rangeP = false;   /* 24/12 (perf) : une seule vérification par image, même si beaucoup de classes changent d'un coup */
const rangeBientot = () => { if (rangeP) return; rangeP = true; requestAnimationFrame(() => { rangeP = false; range(); }); };
const range = () => {
  const el = document.getElementById('toast'), C = couvrants();
  if (!C.length && !document.querySelector('#hearts.attend, #xpFeed.attend')) return;   /* 24/12 (perf) : rien d'ouvert, rien de rangé : aucune mesure de l'écran */
  if (el && el.style.display === 'block' && C.some(r => croise(r, el.getBoundingClientRect()))) { el.style.display = 'none'; clearTimeout(toastT); if (affiche && attente[0] !== affiche) attente.unshift(affiche); affiche = ''; afficheT = 0; attendre(); }
  const h = document.getElementById('hearts'); if (h) { const c = !h.hidden && C.some(r => croise(r, h.getBoundingClientRect())); if (c || !C.length) h.classList.toggle('attend', c); }   /* 23/12 : les cœurs d'amitié non plus (robot de l'Action) */
  const x = document.getElementById('xpFeed'); if (x) { const cache = !!x.textContent.trim() && C.some(r => croise(r, x.getBoundingClientRect())); if (x.classList.contains('attend') !== cache && (cache || !C.length)) x.classList.toggle('attend', cache); }
};
if (typeof document !== 'undefined') { setInterval(range, 150); if (typeof MutationObserver !== 'undefined') new MutationObserver(rangeBientot).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] }); }   // tout de suite à l'ouverture d'une fenêtre
function attendre() {
  if (attenteT) return;
  attenteT = setInterval(() => {
    const f = fenetre(), r = f ? f.getBoundingClientRect() : null;
    if (dlgOuvert() || (r && r.height)   /* 24/12 : fenêtre ouverte → le message attend sa fermeture (plus de placement sous la fenêtre : elle s'agrandit en s'ouvrant) */) return;
    if ($('#toast').style.display === 'block' && Date.now() - afficheT < 2200) return;
    clearInterval(attenteT); attenteT = null; const t = attente.shift(); if (t) toast(t);
  }, 300);
}
