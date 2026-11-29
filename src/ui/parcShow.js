// Attractions du parc avec leur propre écran : grande roue (un tour complet en nacelle), maison hantée
// (4 à 6 créatures tirées au hasard à chaque visite) et labyrinthe de miroirs (un nouveau tracé à chaque fois, flèches ou boutons).
import { CREATURES, MAZE_PRIZE, mazeWon } from '../systems/parc.js';

export function createParcShow(g) {
  const el = document.createElement('div');
  el.id = 'parcShow';
  el.style.cssText = 'position:fixed;inset:0;z-index:60;display:none;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:rgba(14,10,22,.88);color:#fff6e0;font-family:Nunito,sans-serif;padding:16px;text-align:center';
  el.innerHTML = '<b id="psTitle" style="font-size:20px"></b><small id="psTxt" style="max-width:480px"></small><canvas id="psCanvas" style="max-width:100%;border-radius:12px;background:#1c1628"></canvas><div id="psPad" style="display:none;flex-direction:column;align-items:center;gap:4px"></div><button id="psClose" class="primaire">Terminer</button>';
  document.body.appendChild(el);
  const $ = s => el.querySelector(s), cv = $('#psCanvas'), c = cv.getContext('2d'), pad = $('#psPad');
  let raf = 0, timer = 0, t0 = 0, draw = null, onKey = null;

  function stop() { cancelAnimationFrame(raf); clearTimeout(timer); el.style.display = 'none'; draw = null; onKey = null; }
  function loop(now) { if (!draw) return; draw(now - t0); raf = requestAnimationFrame(loop); }
  function show(title, txt, w, h) {
    cancelAnimationFrame(raf); clearTimeout(timer);
    $('#psTitle').textContent = title; $('#psTxt').textContent = txt;
    cv.width = w; cv.height = h; t0 = performance.now(); pad.style.display = 'none'; el.style.display = 'flex';
  }
  function start(fn) { draw = fn; raf = requestAnimationFrame(loop); }
  $('#psClose').addEventListener('pointerdown', e => { e.preventDefault(); stop(); });

  // Clavier : flèches ou WASD pour le labyrinthe ; Échap ferme l'écran
  const DIRS = { ArrowUp: 'N', w: 'N', W: 'N', ArrowDown: 'S', s: 'S', S: 'S', ArrowLeft: 'W', a: 'W', A: 'W', ArrowRight: 'E', d: 'E', D: 'E' };
  addEventListener('keydown', e => {
    if (el.style.display === 'none') return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); stop(); return; }
    if (onKey && DIRS[e.key]) { e.preventDefault(); e.stopPropagation(); onKey(DIRS[e.key]); }
  }, true);

  // Créature dessinée au trait de pinceau (formes simples mais lisibles), centrée sur (x, y)
  function creature(k, x, y, s, t) {
    c.save(); c.translate(x, y + Math.sin(t / 450 + x) * 4); c.scale(s, s);
    if (k === 'fantome' || k === 'fantome_citrouille') {
      c.fillStyle = k === 'fantome' ? '#f4f8ff' : '#fffbe8'; c.beginPath(); c.arc(0, -8, 22, Math.PI, 0); c.lineTo(22, 22);
      for (let i = 0; i < 4; i++) c.quadraticCurveTo(22 - (i + .5) * 11, i % 2 ? 12 : 32, 22 - (i + 1) * 11, 22);
      c.closePath(); c.fill();
      c.fillStyle = '#1a1420'; c.beginPath(); c.ellipse(-8, -8, 3, 4.5, 0, 0, 7); c.ellipse(8, -8, 3, 4.5, 0, 0, 7); c.ellipse(0, 4, 3, 4, 0, 0, 7); c.fill();
      if (k === 'fantome_citrouille') { c.fillStyle = '#ff8a1f'; c.beginPath(); c.ellipse(0, -28, 14, 8, 0, 0, 7); c.fill(); c.fillStyle = '#4a8a2a'; c.fillRect(-2, -38, 4, 6); }
    } else if (k === 'monstre_vert') {
      c.fillStyle = '#5fc46a'; c.beginPath(); c.ellipse(0, 4, 24, 20, 0, 0, 7); c.fill();
      c.fillStyle = '#e8dcae'; for (const hx of [-14, 14]) { c.beginPath(); c.moveTo(hx - 5, -12); c.lineTo(hx * 1.3, -30); c.lineTo(hx + 5, -12); c.fill(); }
      for (const [ex, ey] of [[-10, -2], [0, -6], [10, -2]]) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex, ey, 4.5, 0, 7); c.fill(); c.fillStyle = '#1a1420'; c.beginPath(); c.arc(ex + 1, ey, 2, 0, 7); c.fill(); }
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-10, 12); c.lineTo(-6, 20); c.lineTo(-2, 12); c.moveTo(4, 12); c.lineTo(8, 20); c.lineTo(12, 12); c.fill();
    } else if (k === 'chauve_souris') {
      const f = Math.sin(t / 120) * 10; c.fillStyle = '#3a2a4a';
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-30, -18 - f, -40, 4 + f); c.quadraticCurveTo(-22, 2, -12, 8); c.quadraticCurveTo(-6, 4, 0, 8);
      c.quadraticCurveTo(6, 4, 12, 8); c.quadraticCurveTo(22, 2, 40, 4 + f); c.quadraticCurveTo(30, -18 - f, 0, 0); c.fill();
      c.beginPath(); c.ellipse(0, 4, 8, 10, 0, 0, 7); c.fill();
      c.fillStyle = '#ff4a4a'; c.beginPath(); c.arc(-3, 0, 2, 0, 7); c.arc(3, 0, 2, 0, 7); c.fill();
    } else if (k === 'squelette') {
      c.fillStyle = '#f4ead2'; c.beginPath(); c.arc(0, -6, 17, 0, 7); c.fill(); c.fillRect(-9, 6, 18, 12);
      c.fillStyle = '#1a1420'; c.beginPath(); c.arc(-7, -5, 5, 0, 7); c.arc(7, -5, 5, 0, 7); c.fill(); c.beginPath(); c.moveTo(0, 0); c.lineTo(-3, 6); c.lineTo(3, 6); c.fill();
      c.strokeStyle = '#f4ead2'; c.lineWidth = 2; for (const i of [-6, 0, 6]) { c.beginPath(); c.moveTo(i, 10); c.lineTo(i, 22); c.stroke(); }
    } else if (k === 'momie') {
      c.fillStyle = '#e8dcc0'; c.fillRect(-16, -26, 32, 52); c.strokeStyle = '#b8a880'; c.lineWidth = 2;
      for (let y = -22; y < 26; y += 7) { c.beginPath(); c.moveTo(-16, y); c.lineTo(16, y + 3); c.stroke(); }
      c.fillStyle = '#1a1420'; c.beginPath(); c.arc(-6, -10, 2.5, 0, 7); c.arc(6, -10, 2.5, 0, 7); c.fill();
    }
    c.restore();
  }

  // Grande roue : un tour complet en nacelle, puis on redescend
  function openWheel(d) {
    show('Grande roue', d.txt + ' Un tour complet, on se laisse porter…', 360, 360);
    const cx = 180, cy = 165, R = 125;
    start(t => {
      c.fillStyle = '#2a3a5a'; c.fillRect(0, 0, 360, 360); c.fillStyle = '#e8c890'; c.fillRect(0, 300, 360, 60);
      c.fillStyle = '#5a5560'; c.beginPath(); c.moveTo(cx - 60, 300); c.lineTo(cx, cy + 30); c.lineTo(cx + 60, 300); c.fill();
      c.strokeStyle = '#d8d2c4'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
      const a0 = t / 2200;
      for (let k = 0; k < 8; k++) {
        const a = a0 + k * Math.PI / 4, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        c.strokeStyle = '#8a8490'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx, cy); c.lineTo(x, y); c.stroke();
        c.fillStyle = ['#e8402a', '#f2c832', '#3a8ae0', '#4ab04a'][k % 4]; c.fillRect(x - 10, y, 20, 16);
        c.fillStyle = '#bfe3f5'; c.fillRect(x - 7, y + 3, 14, 6);
      }
    });
    timer = setTimeout(stop, 9000);
  }

  // Maison hantée : créatures tirées au hasard, qui bougent doucement
  function openHaunt(d) {
    const W = 480, H = 300, names = d.list.map(k => CREATURES[k]);
    show('Maison hantée', d.txt + ' Ce soir tu croises : ' + names.join(', ') + '.', W, H);
    const spots = d.list.map((k, i) => ({ k, x: 70 + (i % 3) * 150 + (Math.random() * 20 - 10), y: 95 + ((i / 3) | 0) * 120 + (Math.random() * 10 - 5), s: .9 + Math.random() * .4 }));
    start(t => {
      const grad = c.createLinearGradient(0, 0, 0, H); grad.addColorStop(0, '#120c1e'); grad.addColorStop(1, '#2a1f3a');
      c.fillStyle = grad; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(200,200,255,.07)'; for (let i = 0; i < 4; i++) c.fillRect((i * 130 + t / 40) % W - 60, 180, 120, 40);
      c.fillStyle = '#ffe28a'; for (let i = 0; i < 6; i++) c.fillRect(20 + i * 80, 30 + (i % 2) * 20, 2, 2);
      for (const s of spots) creature(s.k, s.x, s.y, s.s, t + s.x * 37);
    });
    timer = setTimeout(stop, 10000);
  }

  // Labyrinthe de miroirs : tracé aléatoire ; la sortie (en bas à droite) rapporte de l'argent
  function openMaze(d) {
    const M = d.maze, CELL = 26, W = M.cols * CELL + 20, H = M.rows * CELL + 20, ox = 10, oy = 10;
    let px = 0, py = 0;
    show('Labyrinthe de miroirs', d.txt + ' Atteins la sortie verte : +' + MAZE_PRIZE + ' $.', W, H);
    pad.style.display = 'flex';
    onKey = dir => {
      if (!M.pass[py][px][dir]) { g.bus.emit('sfx', 'denied'); return; }
      if (dir === 'N') py--; else if (dir === 'S') py++; else if (dir === 'W') px--; else px++;
      if (px === M.cols - 1 && py === M.rows - 1) { mazeWon(g); stop(); }
    };
    pad.innerHTML = '';
    const grid = document.createElement('div'); grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,44px);gap:4px';
    for (const [dir, label, col] of [['N', '▲', 2], ['W', '◀', 1], ['S', '▼', 2], ['E', '▶', 3]]) {
      const b = document.createElement('button'); b.textContent = label; b.style.cssText = 'height:40px;font-size:18px';
      b.style.gridColumn = col; b.style.gridRow = dir === 'N' ? 1 : dir === 'S' ? 3 : 2;
      b.addEventListener('pointerdown', e => { e.preventDefault(); if (onKey) onKey(dir); });
      grid.appendChild(b);
    }
    pad.appendChild(grid);
    start(t => {
      c.fillStyle = '#1c2a3e'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 5; i++) { const sx = (i * 97 + t / 30) % W; c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(sx, 0, 6, H); }
      c.fillStyle = 'rgba(80,220,120,.5)'; c.fillRect(ox + (M.cols - 1) * CELL + 2, oy + (M.rows - 1) * CELL + 2, CELL - 4, CELL - 4);
      c.strokeStyle = '#cfe6ff'; c.lineWidth = 3; c.lineCap = 'round'; c.shadowColor = '#8ab8ff'; c.shadowBlur = 6;
      for (let y = 0; y < M.rows; y++) for (let x = 0; x < M.cols; x++) {
        const cell = M.pass[y][x], X = ox + x * CELL, Y = oy + y * CELL;
        c.beginPath();
        if (!cell.N) { c.moveTo(X, Y); c.lineTo(X + CELL, Y); }
        if (!cell.W) { c.moveTo(X, Y); c.lineTo(X, Y + CELL); }
        if (x === M.cols - 1 && !cell.E) { c.moveTo(X + CELL, Y); c.lineTo(X + CELL, Y + CELL); }
        if (y === M.rows - 1 && !cell.S) { c.moveTo(X, Y + CELL); c.lineTo(X + CELL, Y + CELL); }
        c.stroke();
      }
      c.shadowBlur = 0;
      c.fillStyle = '#ffe28a'; c.beginPath(); c.arc(ox + px * CELL + CELL / 2, oy + py * CELL + CELL / 2, 7 + Math.sin(t / 200) * .6, 0, 7); c.fill();
    });
  }

  g.bus.on('parcShow', d => {
    if (d.kind === 'wheel') openWheel(d);
    else if (d.kind === 'haunt') openHaunt(d);
    else if (d.kind === 'maze') openMaze(d);
  });
  return { el };
}
