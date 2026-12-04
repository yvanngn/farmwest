// 03/12 (demande de l'utilisateur) : sur téléphone, le clavier cachait le champ où l'on écrit (nom, chat, titre du coffre…).
// Quand un champ texte prend le focus, une barre s'affiche en haut de la partie visible de l'écran : une copie du champ
// (on y écrit ; le vrai champ suit), « ✔ Valider » (Entrée sur le vrai champ, puis clavier fermé) et « ✕ » (clavier fermé).
import { CLAVIER_TXT } from '../data/clavier.js';
const TOUCH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const isText = el => el instanceof HTMLElement && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && /^(text|search|email|number|password|tel|url|)$/i.test(el.type || '')));
export function initKbBar() {
  if (!TOUCH || typeof document === 'undefined') return;
  const bar = document.createElement('div'); bar.id = 'kbBar'; bar.hidden = true;
  bar.innerHTML = `<div id="kbLab"></div><div class="kbRow"><input id="kbIn" autocomplete="off"><button id="kbOk"></button><button id="kbX"></button></div>`;   // 03/12 : une consigne au-dessus (ce qu'on doit écrire)
  document.body.appendChild(bar);
  const inp = bar.querySelector('#kbIn'), ok = bar.querySelector('#kbOk'), x = bar.querySelector('#kbX');
  ok.textContent = CLAVIER_TXT.valider; x.textContent = CLAVIER_TXT.fermer;
  let src = null;
  const place = () => { const v = window.visualViewport; bar.style.top = (v ? v.offsetTop : 0) + 'px'; };
  const close = () => { bar.hidden = true; src = null; inp.blur(); };
  const sync = () => { if (!src) return; src.value = inp.value; src.dispatchEvent(new Event('input', { bubbles: true })); };
  document.addEventListener('focusin', e => {
    const el = e.target; if (!isText(el) || el === inp) return;
    src = el; inp.value = el.value;
    { const lab = bar.querySelector('#kbLab'), L = (el.dataset && el.dataset.kb) || (el.id && document.querySelector(`label[for="${el.id}"]`)?.textContent) || el.placeholder || ''; lab.textContent = L; lab.hidden = !L; } inp.maxLength = el.maxLength > 0 ? el.maxLength : 524288; inp.placeholder = el.placeholder || '';
    inp.type = el.type === 'number' ? 'number' : 'text'; inp.classList.toggle('masque', el.type === 'password' || el.classList.contains('masque'));   // 05/12 : masqué sans champ « mot de passe » (alerte de Chrome)   // 03/12 : même clavier que le vrai champ (code PIN : chiffres)
    inp.inputMode = el.inputMode || ''; if (el.pattern) inp.pattern = el.pattern; else inp.removeAttribute('pattern');
    bar.hidden = false; place(); setTimeout(() => { inp.focus(); inp.setSelectionRange && inp.type === 'text' && !inp.inputMode && inp.setSelectionRange(inp.value.length, inp.value.length); }, 0);
  });
  inp.addEventListener('input', sync);
  const validate = () => { const el = src; sync(); close(); if (el) { el.dispatchEvent(new Event('change', { bubbles: true })); el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true })); } };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); validate(); } });
  ok.addEventListener('pointerdown', e => { e.preventDefault(); validate(); });
  x.addEventListener('pointerdown', e => { e.preventDefault(); sync(); close(); });
  inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== inp) bar.hidden = true; }, 150));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', place), window.visualViewport.addEventListener('scroll', place);
}
