import { lire_haut } from './confort.js';   // 25/12
// Bulle de dialogue en bas de l'écran (charte Witch'rok) : nom coloré en police de titre,
// texte lisible, ▸ qui clignote s'il y a une suite. Clic / Espace / Entrée = suite ; Échap = fermer.
// Une question affiche ses réponses en boutons (touches 1, 2, 3) : il faut répondre.
import { $ } from './dom.js';
import { ADMIN } from '../systems/admin.js';
import { introActive } from '../systems/intro.js';
import { genre } from '../core/genre.js';

const TUTO = ['Conseil', 'Menu principal', 'Sac plein 🎒'];   // bulles de tuto (conseils) : toujours en haut
export function createDialog(g, audio) {
  const box = $('#dlg'), nameEl = $('#dlgName'), textEl = $('#dlgText'), choicesEl = $('#dlgChoices');
  let queue = [], cur = null, ends = [], swallowUntil = 0, shownAt = 0;
  /* 23/12 (garde-fou demandé par l'utilisateur) : une bulle (habitant, conseil, quête) ne passe jamais par-dessus une fenêtre ouverte
     (sac, carte, réglages, nuit…) : elle se cache et attend qu'on ferme la fenêtre, puis revient telle quelle. */
  const fenetreOuverte = () => !!document.querySelector('.overlay.on:not(#ovTitle), #ovNight.on, #homePanel:not([hidden]), #repairPanel:not([hidden])');
  const verifie = () => { const f = !!cur && fenetreOuverte(); if (box.classList.contains('attend') !== f) box.classList.toggle('attend', f); };
  setInterval(verifie, 150);
  if (typeof MutationObserver !== 'undefined') new MutationObserver(verifie).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });   // tout de suite à l'ouverture d'une fenêtre
  function show() {
    if (!queue.length) { box.classList.remove('on'); cur = null; g.talking = false; g.talkWith = null; const e = ends; ends = []; e.forEach(f => f()); return; }
    g.talking = true;
    cur = queue.shift(); shownAt = performance.now();
    nameEl.textContent = cur.name + (cur.title ? ` · ${cur.title}` : ''); nameEl.style.color = cur.color || 'var(--or-vif)';
    textEl.textContent = genre(cur.line, g.S); lire_haut(textEl.textContent);   // 25/12 : lecture à voix haute (réglage)   // 23/11 : accord au genre du héros (src/core/genre.js)
    choicesEl.innerHTML = cur.choices ? cur.choices.map((c, i) => `<button data-c="${i}">${genre(c, g.S)}</button>`).join('') : '';
    $('#dlgNext').style.display = cur.choices || !queue.length ? 'none' : '';   // ▸ seulement s'il y a une suite (comme Witch'rok)
    box.classList.toggle('haut', introActive(g.S) || (typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches));   // 20/11 : sur téléphone, les bulles (tuto…) restent en haut, loin des commandes   // au début (gare, diligence) : la bulle s'affiche en haut, la scène reste visible
    box.classList.toggle('tuto', !!cur.tuto || TUTO.includes(cur.name));   // 22/11 : les bulles du tuto s'affichent en haut, aussi sur grand écran
    box.classList.remove('on'); void box.offsetWidth; box.classList.add('on');
    if (cur.voice) audio.play(cur.voice);
  }
  g.bus.on('say', ({ name, title, color, voice, lines, choices, onChoose, onEnd, tuto }) => {
    const wasOpen = !!cur;
    if (onEnd) ends.push(onEnd); // appelé quand la discussion se ferme (fin, « Passer » ou Échap)
    lines.forEach((line, k) => queue.push({ name, title, color, voice, line, tuto, ...(k === lines.length - 1 && choices ? { choices, onChoose } : {}) }));
    if (!wasOpen) show();
  });
  const next = () => { audio.play('ui'); show(); };
  const close = () => { queue = []; show(); };
  g.bus.on('sayClose', () => { if (cur || queue.length) { cur = null; close(); } });   // 26/11 : on passe l'intro → ses bulles se ferment (sans relancer leur suite)
  function pick(i) { const c = cur; audio.play('ui'); show(); c.onChoose(i); }
  box.addEventListener('pointerup', e => {
    const b = e.target.closest('[data-c]');
    if (b) return pick(+b.dataset.c);
    if (cur && cur.choices) return; // il faut répondre
    swallowUntil = performance.now() + 450;   // le clic qui ferme la bulle ne doit rien déclencher derrière (inventaire…)
    if (ADMIN.on) close(); else next();
  });
  // un clic / toucher n'importe où fait avancer le texte (sauf sur un bouton ou une fenêtre ouverte) ; une question attend sa réponse
  addEventListener('pointerup', e => {
    const t = e.target instanceof Element ? e.target : null;   // 26/11 : un toucher venu du joystick arrive sur « window » (pas un élément) : avant, ça plantait et la bulle restait bloquée
    if (!cur || cur.choices || (t && (box.contains(t) || t.closest('button, input, .overlay.on, #controls, #hotbar, #topbtns')))) return;
    if (performance.now() - shownAt < 250) return;   // le clic qui a ouvert la bulle ne la fait pas avancer
    swallowUntil = performance.now() + 450; ADMIN.on ? close() : next();
  });
  addEventListener('click', e => { if (performance.now() < swallowUntil && !box.contains(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  addEventListener('keydown', e => {
    if (!cur || box.classList.contains('attend')) return;   // 23/12 : bulle en attente derrière une fenêtre : les touches vont à la fenêtre
    if (cur.choices) { const i = +e.key - 1; if (i >= 0 && i < cur.choices.length) { e.preventDefault(); e.stopImmediatePropagation(); pick(i); } else if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); } return; }
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); }
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); ADMIN.on ? close() : next(); }
  }, true);
  return {
    get isOpen() { return !!cur; },
    // 24/11 : le bouton d'action fait avancer la bulle (comme un toucher) ; une question attend toujours sa réponse
    advance() { if (!cur || box.classList.contains('attend') || cur.choices || performance.now() - shownAt < 250) return false; swallowUntil = performance.now() + 450; ADMIN.on ? close() : next(); return true; },
    // accélérer (intro) : une réplique sans choix passe toute seule après un court instant
    fastTick() { if (cur && !cur.choices && performance.now() - shownAt > 220) show(); },
    // passer l'intro : on vide la bulle sans déclencher les suites prévues
    reset() { queue = []; ends = []; cur = null; box.classList.remove('on'); g.talking = false; }
  };
}
