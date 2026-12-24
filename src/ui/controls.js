const MAIN_GRAVEE = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12V6a1.5 1.5 0 0 1 3 0v5M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v7c0 4-3 7-6.5 7S5 17 5 14v-2.5a1.5 1.5 0 0 1 3 0V13"/></svg>';   // 24/12
// Commandes tactiles : joystick analogique (gauche), bouton d'action + accès aux roues (droite).
import { $ } from './dom.js';
import { heldAct } from '../systems/movement.js';

export function createControls(g, input, { onAct, onRun, onRelease, frontTool, onTools, onItems }) {
  // 21/11 : joystick « flottant » façon Brawl Stars. On pose le doigt n'importe où sur la moitié gauche de l'écran : le
  // joystick apparaît sous le doigt ; si le doigt sort du cercle, le joystick le suit ; au-delà d'une petite zone morte,
  // on avance à pleine vitesse dans la direction du doigt. Au relâchement, il revient à sa place, en transparence.
  // Un simple toucher (sans glisser) est renvoyé au jeu, comme avant (parler, ramasser, agir à portée).
  const stick = $('#stick'), knob = $('#knob'), cv = document.getElementById('game');
  const zone = document.createElement('div'); zone.id = 'joyZone'; document.getElementById('controls').prepend(zone);
  const TOUCH = 'touch';   // 25/11 : doigt suivi par les événements tactiles (après un pointercancel)
  let id = null, cx = 0, cy = 0, R = 1, t0 = 0, sx = 0, sy = 0, moved = false;
  const DEAD = 0.22;
  const place = (x, y) => { stick.style.left = (x - R) + 'px'; stick.style.top = (y - R) + 'px'; stick.style.bottom = 'auto'; };
  const rest = () => { stick.style.left = stick.style.top = stick.style.bottom = ''; knob.style.transform = ''; stick.classList.remove('actif'); };
  let lastX = -1e9, lastY = -1e9;   // 02/12 : dernière position du doigt sur le joystick
  function move(e) {
    lastX = e.clientX; lastY = e.clientY;
    let dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy);
    if (d > R) { cx += dx / d * (d - R); cy += dy / d * (d - R); place(cx, cy); dx = e.clientX - cx; dy = e.clientY - cy; d = R; }   // le joystick suit le doigt
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    if (Math.hypot(e.clientX - sx, e.clientY - sy) > 10) moved = true;
    if (d < R * DEAD) { input.keys.ax = input.keys.ay = 0; return; }
    input.keys.ax = dx / d; input.keys.ay = dy / d; g.player.target = null;   // pleine vitesse, direction du doigt
  }
  const start = e => {
    // 02/12 (bug signalé : en changeant de plan, le joystick se recentrait sous le doigt et le héros s'arrêtait) : si le même doigt
    // « revient » (le navigateur a annulé puis relancé le toucher), on le reprend sans recentrer ni couper la direction.
    if (id !== null && stick.classList.contains('actif') && Math.hypot(e.clientX - lastX, e.clientY - lastY) < (R || 60) * 1.5) { e.preventDefault(); id = e.pointerId; try { e.target.setPointerCapture(id); } catch (_) {} move(e); return; }
    e.preventDefault(); id = e.pointerId;   /* 01/12 : un nouveau doigt reprend toujours le joystick */
    try { e.target.setPointerCapture(id); } catch (_) {}   /* 22/12 (bug signalé : joystick figé après un arbre) : cette ligne était avalée par un commentaire, le doigt n'était pas capturé */
    g.joyMode = true;
    R = stick.getBoundingClientRect().width / 2 || 60; cx = e.clientX; cy = e.clientY; sx = cx; sy = cy; t0 = performance.now(); moved = false;
    place(cx, cy); stick.classList.add('actif'); knob.style.transform = ''; input.keys.ax = input.keys.ay = 0;
  };
  for (const el of [zone, stick]) {
    el.addEventListener('pointerdown', start);
    el.addEventListener('pointermove', e => { if (e.pointerId === id) move(e); });
    const end = e => {
      if (e.pointerId !== id) return;
      // 25/11 (bug signalé : le joystick se remettait au centre tout seul pendant qu'on avançait) : sur Android, le navigateur
      // peut « annuler » le doigt (pointercancel) alors qu'il est toujours posé. On continue alors à suivre le doigt par les
      // événements tactiles, jusqu'à ce qu'il soit vraiment levé.
      if (e.type === 'pointercancel' && e.pointerType === 'touch') { id = TOUCH; return; }
      id = null; input.keys.ax = input.keys.ay = 0; rest();
      if (!moved && performance.now() - t0 < 300 && cv && e.type === 'pointerup') {   // simple toucher : on le transmet au jeu
        const o = { clientX: sx, clientY: sy, pointerType: e.pointerType || 'touch', pointerId: 9999, bubbles: true };
        cv.dispatchEvent(new PointerEvent('pointerdown', o)); window.dispatchEvent(new PointerEvent('pointerup', o));
      }
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }

  addEventListener('pointermove', e => { if (id !== null && id !== TOUCH && e.pointerId === id && e.target !== zone && e.target !== stick) move(e); });   /* 22/12 : un message ou un objet passé sous le pouce ne fige plus le joystick */
  addEventListener('pointerup', e => { if (id !== null && e.pointerId === id && e.target !== zone && e.target !== stick) { id = null; input.keys.ax = input.keys.ay = 0; rest(); } });
  // suivi par les événements tactiles après un pointercancel ; et on empêche le navigateur de prendre le geste pour un défilement
  // 01/12 : le doigt du joystick est suivi par son identifiant (avant : « un doigt dans la moitié gauche de l'écran » → le joystick revenait au centre dès que le pouce dérivait au-delà du milieu, ou qu'un autre doigt, ex. ✋, se levait)
  let joyTouch = null;
  for (const el of [zone, stick]) el.addEventListener('touchstart', e => { joyTouch = e.changedTouches[0].identifier; }, { passive: true });
  const nearest = list => { let b = null, d = 1e9; for (const t of list) { const k = Math.hypot(t.clientX - cx, t.clientY - cy); if (k < d) { d = k; b = t; } } return b; };
  for (const el of [zone, stick]) el.addEventListener('touchmove', e => { if (id !== null) e.preventDefault(); }, { passive: false });
  addEventListener('touchmove', e => { if (id !== TOUCH) return; const t = [...e.touches].find(t => t.identifier === joyTouch) || nearest(e.touches); if (t) move(t); }, { passive: true });
  const touchEnd = e => { if (id !== TOUCH) return; if (![...e.touches].some(t => t.identifier === joyTouch)) { id = null; input.keys.ax = input.keys.ay = 0; rest(); } };
  addEventListener('touchend', touchEnd); addEventListener('touchcancel', touchEnd);

  const press = (el, fn) => el.addEventListener('pointerdown', e => { e.preventDefault(); el.classList.add('presse'); fn(); setTimeout(() => el.classList.remove('presse'), 120); });
  // Bouton d'action : un appui = une action ; maintenu = l'action se répète (couper, miner…).
  const bAct = $('#bAct'); let rep = null;
  // 26/11 (demande de l'utilisateur) : on marche et on appuie sur le bouton → on court (tant qu'il reste appuyé)
  const stop = () => { clearInterval(rep); rep = null; bAct.classList.remove('presse'); g.running = false; if (onRelease) onRelease(); };   // 18/12 : relâcher = coup parfait possible (parfait.js)
  const walking = () => !!(input.keys.ax || input.keys.ay || input.keys.up || input.keys.down || input.keys.left || input.keys.right);
  bAct.addEventListener('pointerdown', e => { e.preventDefault(); bAct.setPointerCapture(e.pointerId); bAct.classList.add('presse'); g.actDown = g.now();
    clearInterval(rep);
    if (walking()) { onRun(); g.running = true; rep = setInterval(() => { if (heldAct(walking(), g.player.blocked, g.player.blocked ? frontTool() : null)) { g.running = false; onAct(false); } else g.running = true; }, 340); return; }   // 01/12 : appui en marchant = on court ; dès qu'on s'arrête devant un arbre, la hache frappe (avant : rien ne se passait tant que le bouton restait maintenu)
    onAct(true); rep = setInterval(() => onAct(false), 340); });
  // 02/12 : un changement de plan peut « annuler » le doigt posé sur le bouton (pointercancel, capture perdue) : on ne coupe
  // la course que quand ce doigt est vraiment levé (suivi par les événements tactiles).
  let actTouch = null;
  bAct.addEventListener('touchstart', e => { actTouch = e.changedTouches[0].identifier; }, { passive: true });
  addEventListener('touchend', e => { if (actTouch != null && ![...e.touches].some(t => t.identifier === actTouch)) { actTouch = null; stop(); } });
  addEventListener('touchcancel', e => { if (actTouch != null && ![...e.touches].some(t => t.identifier === actTouch)) { actTouch = null; stop(); } });
  const soft = e => { if (e.pointerType === 'touch' && actTouch != null) return; stop(); };
  bAct.addEventListener('pointerup', stop); bAct.addEventListener('pointercancel', soft); bAct.addEventListener('lostpointercapture', soft);
  $('#bItems').onclick = onItems;   // les outils sont dans la barre du bas (hotbar.js)

  return {
    setAction(html) { if (html === '❔' || html === '✋' || !html) html = MAIN_GRAVEE;   /* 24/12 (cuir et laiton) : la main gravée quand rien n'est en main */
      const el = $('#bActIcon'); if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; } },
    show() { $('#controls').style.display = ''; }
  };
}
