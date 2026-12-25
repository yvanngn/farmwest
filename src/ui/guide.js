// 25/12 : tutoriel guidé au doigt. Pendant les premières heures, une main 👆 animée se pose sur le bon bouton la première
// fois qu'il sert (marcher, agir, sac, quêtes, carte), avec une ligne d'aide ; chaque conseil ne revient plus une fois fait.
// État : S.guide = { fait: { id: 1 } }. Rien n'est montré pendant une bulle ou une fenêtre (règle « rien ne se superpose »).
import { GUIDE_TXT as T } from '../data/guide.js';
const ETAPES = [
  { id: 'bouger', sel: '#joyZone', geste: 'glisse', quand: S => (S.stats && S.stats.dist || 0) < 3, fait: S => (S.stats && S.stats.dist || 0) >= 3 },
  { id: 'action', sel: '#bAct', quand: (S, g) => !!g.previewTool, fait: S => !!(S.guide && S.guide.agi) },
  { id: 'sac', sel: '#bBag', quand: S => Object.keys(S.inv || {}).length >= 3, fait: S => !!(S.guide && S.guide.sac) },
  { id: 'quetes', sel: '#objectif', quand: S => S.day >= 2, fait: S => !!(S.guide && S.guide.quetes) },
  { id: 'carte', sel: '#bMap', quand: S => S.day >= 3, fait: S => !!(S.guide && S.guide.carte) }
];
export function createGuide(g) {
  if (typeof document === 'undefined') return;
  const main = document.createElement('div'); main.id = 'guideMain'; main.innerHTML = '<span class="doigt">👆</span><p></p>'; main.hidden = true; document.body.appendChild(main);
  const note = k => { const S = g.S; if (S) (S.guide ||= {})[k] = 1; };
  for (const [id, k] of [['bAct', 'agi'], ['bBag', 'sac'], ['objectif', 'quetes'], ['bMap', 'carte']]) document.getElementById(id)?.addEventListener('pointerdown', () => note(k));
  addEventListener('keydown', e => { if (e.code === 'Space') note('agi'); });
  const ouvert = () => document.querySelector('.overlay.on, #dlg.on, #ovNight.on, #ovTitle.on') || document.body.classList.contains('intro');
  setInterval(() => {
    const S = g.S; if (!S || !g.inGame || ouvert()) { main.hidden = true; return; }
    const E = ETAPES.find(e => !(S.guide && S.guide.fini && S.guide.fini[e.id]) && e.quand(S, g) && !e.fait(S));
    for (const e of ETAPES) if (e.fait(S)) ((S.guide ||= {}).fini ||= {})[e.id] = 1;
    const el = E && document.querySelector(E.sel), r = el && el.getBoundingClientRect();
    if (!E || !r || !r.width) { main.hidden = true; return; }
    main.hidden = false; main.className = E.geste || '';
    const x = E.id === 'bouger' ? r.left + r.width * .35 : r.left + r.width / 2, y = E.id === 'bouger' ? r.top + r.height * .6 : r.top + r.height / 2;
    main.style.left = Math.round(x) + 'px'; main.style.top = Math.round(y) + 'px'; main.querySelector('p').textContent = T[E.id];
    main.querySelector('p').style.cssText = (x > innerWidth / 2 ? 'right:30px;left:auto;' : 'left:30px;right:auto;') + (y < 160 ? 'top:48px' : '');
    { const a = main.getBoundingClientRect(), b = main.querySelector('p').getBoundingClientRect(), croise = (u, v) => Math.min(u.right, v.right) - Math.max(u.left, v.left) > 2 && Math.min(u.bottom, v.bottom) - Math.max(u.top, v.top) > 2;   // jamais par-dessus un message ou le haut de l'écran
      for (const s of ['#toast', '#hearts', '#xpFeed', '#hud', '#majDispo']) { const o = document.querySelector(s), q = o && o.getBoundingClientRect(); if (q && q.width && getComputedStyle(o).display !== 'none' && getComputedStyle(o).visibility !== 'hidden' && (croise(a, q) || croise(b, q))) { main.hidden = true; return; } } }
  }, 500);
}
