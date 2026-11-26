// 25/11 : écran de la borne d'arcade « Farm Ball » (saloon). Terrain vertical, on joue en bas (bleus).
// Tactile : glisser à gauche pour bouger ; boutons ⚽/🔫 (attaque ou frappe du ballon) et 💥 (grosse attaque, jauge pleine).
// Clavier : flèches / ZQSD, Espace = attaque, E = grosse attaque, Échap = quitter.
import { newMatch, step, attack, shoot, MAPS, MAP_IDS, FW, FH, R, BALL_R, visibleTo, inBush, payArcade, arcadeEnd, GOALS_TO_WIN } from '../systems/brawl.js';
import { drawChar } from '../render/sprites.js';
const T = 16;
// 25/11 : petits sprites des habitants pour reconnaître les joueurs (bleus : toi, Luna, Franck ; rouges : Jojo, Igor, Hailey)
import { LUNA, FRANCK, JOJO, IGOR, HAILEY } from '../data/npcs.js';
const CREW = [[null, LUNA, FRANCK], [JOJO, IGOR, HAILEY]];
const dirOf = b => Math.abs(b.ax || 0) > Math.abs(b.ay || 0) ? ((b.ax || 0) < 0 ? 2 : 3) : ((b.ay || 0) < 0 ? 1 : 0);
export function createArcade(g) {
  if (typeof document === 'undefined') return { open() {} };
  const ov = document.createElement('div'); ov.id = 'ovArcade'; ov.className = 'overlay';
  ov.innerHTML = `<div class="arcade"><div class="arc-top"><b id="arcScore"></b><span id="arcMap"></span><button id="arcQuit">✕</button></div>
    <canvas id="arcCv" width="${FW * T}" height="${FH * T}"></canvas><div id="arcMsg"></div>
    <div class="arc-btns"><button id="arcSup" disabled>💥</button><button id="arcAtk">🔫</button></div></div>`;
  document.body.appendChild(ov);
  const st = document.createElement('style'); st.textContent = `#ovArcade{background:#111;z-index:60}.arcade{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;touch-action:none}
    .arc-top{display:flex;gap:12px;align-items:center;color:#fff;font:bold 18px sans-serif;padding:6px}.arc-top button{font-size:18px}
    #arcCv{height:calc(100% - 50px);image-rendering:pixelated;max-width:100%}#arcMsg{position:absolute;top:40%;width:100%;text-align:center;color:#ffd24a;font:bold 34px sans-serif;text-shadow:0 2px 0 #000;pointer-events:none}
    .arc-btns{position:absolute;right:14px;bottom:24px;display:flex;flex-direction:column;gap:12px}.arc-btns button{width:72px;height:72px;border-radius:50%;font-size:30px;border:3px solid #fff;background:#c0392b;color:#fff}
    .arc-btns #arcSup{background:#f0b030}.arc-btns #arcSup:disabled{opacity:.35}
    #arcJoy{position:absolute;left:18px;bottom:24px;width:130px;height:130px;border-radius:50%;background:rgba(255,255,255,.14);border:3px solid rgba(255,255,255,.5);touch-action:none}#arcKnob{position:absolute;left:40px;top:40px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.75);pointer-events:none}`;   // 26/11 : joystick visible à gauche
  document.head.appendChild(st);
  const cv = ov.querySelector('#arcCv'), c = cv.getContext('2d'), $ = s => ov.querySelector(s);
  let G = null, raf = 0, last = 0, joy = null, keys = {};
  const inp = { mx: 0, my: 0 };
  const me = () => G.bs[0];
  const aim = () => { const b = me(); return [b.ax || 0, b.ay || -1]; };
  $('#arcAtk').addEventListener('pointerdown', e => { e.stopPropagation(); if (G && !G.over && !G.pause) attack(G, me(), ...aim()); });
  $('#arcSup').addEventListener('pointerdown', e => { e.stopPropagation(); if (G && !G.over && !G.pause) shoot(G, me(), ...aim(), true); });
  $('#arcQuit').addEventListener('click', () => close());
  cv.addEventListener('pointerdown', e => { joy = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!joy) return; const dx = e.clientX - joy.x, dy = e.clientY - joy.y, n = Math.hypot(dx, dy); if (n > 8) { inp.mx = dx / Math.max(n, 40); inp.my = dy / Math.max(n, 40); } });
  const up = () => { joy = null; inp.mx = inp.my = 0; knob.style.transform = ''; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  // 26/11 (demande de l'utilisateur) : un vrai joystick en bas à gauche, comme dans le jeu
  const pad = document.createElement('div'); pad.id = 'arcJoy'; pad.innerHTML = '<div id="arcKnob"></div>'; ov.querySelector('.arcade').appendChild(pad);
  const knob = pad.firstChild, R = 45;
  const padMove = e => { const r = pad.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), n = Math.hypot(dx, dy), k = n > R ? R / n : 1;
    knob.style.transform = `translate(${dx * k}px,${dy * k}px)`; if (n > 6) { inp.mx = dx / Math.max(n, R); inp.my = dy / Math.max(n, R); } else inp.mx = inp.my = 0; };
  pad.addEventListener('pointerdown', e => { e.stopPropagation(); pad.setPointerCapture(e.pointerId); padMove(e); });
  pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId)) padMove(e); });
  pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
  addEventListener('keydown', e => { if (!G) return; keys[e.key.toLowerCase()] = 1; if (e.key === ' ') { attack(G, me(), ...aim()); e.preventDefault(); } if (e.key.toLowerCase() === 'e') shoot(G, me(), ...aim(), true); if (e.key === 'Escape') close(); e.stopPropagation(); }, true);
  addEventListener('keyup', e => { keys[e.key.toLowerCase()] = 0; }, true);
  function close() { cancelAnimationFrame(raf); G = null; ov.classList.remove('on'); g.arcade = false; }
  function draw() {
    c.fillStyle = '#5f9e46'; c.fillRect(0, 0, cv.width, cv.height);
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      const t = G.grid[y][x], px = x * T, py = y * T;
      if ((x + y) % 2) { c.fillStyle = '#67a84d'; c.fillRect(px, py, T, T); }
      if (t === '#') { c.fillStyle = '#5b3a22'; c.fillRect(px, py, T, T); c.fillStyle = '#7a5030'; c.fillRect(px + 1, py + 1, T - 2, 4); }
      if (t === 'X') { c.fillStyle = '#8a5a32'; c.fillRect(px + 1, py + 1, T - 2, T - 2); c.fillStyle = '#b07a48'; c.fillRect(px + 1, py + 1, T - 2, 3); c.strokeStyle = '#5b3a22'; c.strokeRect(px + 3.5, py + 5.5, T - 7, T - 8); }
      if (t === 'G') { c.fillStyle = y < 12 ? '#e8e8f0' : '#e8e8f0'; c.fillRect(px, py, T, T); c.strokeStyle = '#999'; for (let k = 2; k < T; k += 4) { c.beginPath(); c.moveTo(px + k, py); c.lineTo(px + k, py + T); c.stroke(); } }
    }
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, FH * T / 2); c.lineTo(cv.width, FH * T / 2); c.stroke(); c.beginPath(); c.arc(cv.width / 2, FH * T / 2, 2 * T, 0, 7); c.stroke(); c.lineWidth = 1;
    for (const s of G.shots) { c.fillStyle = s.team ? '#ff6a5a' : '#6ab0ff'; c.beginPath(); c.arc(s.x * T, s.y * T, s.big ? 4 : 3, 0, 7); c.fill(); }
    for (const b of G.bs) {
      if (b.ko > 0 || !visibleTo(G, b, 0)) continue;
      c.globalAlpha = inBush(G, b) ? .55 : 1;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(b.x * T, b.y * T + 5, 6, 3, 0, 0, 7); c.fill();
      c.strokeStyle = b.human ? '#ffd24a' : b.team ? '#ff5a4a' : '#4a9aff'; c.lineWidth = 2; c.beginPath(); c.ellipse(b.x * T, b.y * T + 4, 7, 3.5, 0, 0, 7); c.stroke(); c.lineWidth = 1;
      { const id = CREW[b.team][b.id % 3], L = id ? id.look : g.S.look;
        c.save(); c.translate(b.x * T, b.y * T + 5); c.scale(.55, .55); drawChar(c, -6, -20, L, dirOf(b), 0, performance.now()); c.restore(); }
      c.fillStyle = '#000'; c.fillRect(b.x * T - 8, b.y * T - 16, 16, 3); c.fillStyle = b.team ? '#ff6a5a' : '#5fd05f'; c.fillRect(b.x * T - 8, b.y * T - 16, 16 * b.hp / 100, 3);
      if (b.sup >= 1) { c.fillStyle = '#ffd24a'; c.fillRect(b.x * T - 8, b.y * T - 13, 16, 1.5); }
      c.globalAlpha = 1;
    }
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) if (G.grid[y][x] === 'h') { const px = x * T, py = y * T; c.fillStyle = 'rgba(40,110,40,.82)'; c.fillRect(px, py, T, T); c.fillStyle = '#3e8a34'; for (let k = 0; k < 4; k++) c.fillRect(px + 1 + k * 4, py + 2 + (k % 2) * 3, 2, 9); }
    const B = G.ball; const br = BALL_R * T; c.fillStyle = '#fff'; c.beginPath(); c.arc(B.x * T, B.y * T, br, 0, 7); c.fill(); c.strokeStyle = '#222'; c.stroke();
    c.fillStyle = '#222'; for (let k = 0; k < 2; k++) { const a = (B.spin || 0) + k * Math.PI, rr = br * .5; c.fillRect(B.x * T + Math.cos(a) * rr - 1, B.y * T + Math.sin(a) * rr - 1, 2, 2); }   // 26/11 : la marque tourne (le ballon roule)
    $('#arcScore').textContent = `🔵 ${G.score[0]} – ${G.score[1]} 🔴  (${GOALS_TO_WIN} buts)`;
    $('#arcSup').disabled = !(me().sup >= 1) || G.ball.holder === 0;
    $('#arcAtk').textContent = G.ball.holder === 0 ? '⚽' : '🔫';
    $('#arcMsg').textContent = G.over ? (G.over === 'win' ? '🏆 Victoire !' : '😢 Défaite') : G.msg || (me().ko > 0 ? `💫 Retour dans ${Math.ceil(me().ko)} s` : '');
  }
  function loop(t) {
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (G && !G.over) {
      const kx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.q || keys.a ? 1 : 0), ky = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.z || keys.w ? 1 : 0);
      step(G, dt, kx || ky ? { mx: kx, my: ky } : inp);
      if (G.over) { arcadeEnd(g, G); setTimeout(() => { if (G && G.over) close(); }, 2500); }
    }
    if (G) { draw(); raf = requestAnimationFrame(loop); }
  }
  return {
    open() {
      if (!payArcade(g)) return;
      const id = MAP_IDS[Math.floor(Math.random() * MAP_IDS.length)];
      G = newMatch(id, Math.random); g.arcade = true; $('#arcMap').textContent = '🗺️ ' + MAPS[id].n;
      ov.classList.add('on'); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
      g.bus.emit('toast', `🕹️ Farm Ball : marque ${GOALS_TO_WIN} buts en haut ! (−2 $)`);
    }
  };
}
