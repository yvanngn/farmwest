export const $ = s => document.querySelector(s);

let toastT;
export function toast(t) {
  const el = $('#toast');
  el.textContent = t;
  // 04/12 (l'utilisateur) : sur téléphone, la bulle de dialogue est en haut et le message passait dessus : on le pose juste dessous.
  const d = document.getElementById('dlg'), r = d && d.classList.contains('on') ? d.getBoundingClientRect() : null;
  el.style.top = r && r.height && r.top < innerHeight / 2 ? Math.round(r.bottom + 6) + 'px' : '';
  el.style.display = 'block'; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  clearTimeout(toastT); toastT = setTimeout(() => { el.style.display = 'none'; }, 2200);
}
