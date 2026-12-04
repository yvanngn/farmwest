// 25/11 : écran de la borne d'arcade « Farm Ball » (saloon). Terrain vertical, on joue en bas (bleus).
// Tactile : glisser à gauche pour bouger ; boutons ⚽/🔫 (attaque ou frappe du ballon) et 💥 (grosse attaque, jauge pleine).
// Clavier : flèches / ZQSD, Espace = attaque, E = grosse attaque, Échap = quitter.
import { newMatch, step, attack, shoot, SHOT, KICK, FRICTION, MAPS, MAP_IDS, FW, FH, R, BALL_R, visibleTo, inBush, payArcade, arcadeEnd, GOALS_TO_WIN, ARCADE_PRICE, snapshot, applySnapshot, pickHost, WAIT_MS } from '../systems/brawl.js';
import { drawChar } from '../render/sprites.js';
import { CHARS, knownChars, charStats } from '../systems/brawlchars.js';
import { ARC_PICK } from '../data/arcadetexts.js';
import { MATCH_T, SUDDEN_T, DUEL_KOS, human2 } from '../systems/brawl.js';
const T = 16;
// 25/11 : petits sprites des habitants pour reconnaître les joueurs (bleus : toi, Luna, Franck ; rouges : Jojo, Igor, Hailey)
import { LUNA, FRANCK, JOJO, IGOR, HAILEY } from '../data/npcs.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)
const CREW = [[null, LUNA, FRANCK], [JOJO, IGOR, HAILEY]];
const dirOf = b => Math.abs(b.ax || 0) > Math.abs(b.ay || 0) ? ((b.ax || 0) < 0 ? 2 : 3) : ((b.ay || 0) < 0 ? 1 : 0);
export function createArcade(g) {
  if (typeof document === 'undefined') return { open() {} };
  const ov = document.createElement('div'); ov.id = 'ovArcade'; ov.className = 'overlay';
  ov.innerHTML = `<div class="arcade"><div class="arc-top"><b id="arcScore"></b><span id="arcMap"></span><button id="arcQuit">✕</button></div>
    <canvas id="arcCv" width="${FW * T}" height="${FH * T}"></canvas><div id="arcMsg"></div>
    <div class="arc-btns"><button id="arcSup" disabled>💥</button><button id="arcAtk">🔫</button></div>
    <div id="arcPick" hidden><b>🕹️ Farm Ball</b><div class="ap-modes"><button data-mode="match" class="on">⚽ Match 3 contre 3</button><button data-mode="duel">⚔️ Duel</button></div><small id="apHint"></small><div id="apList"></div><div id="apCard"></div></div></div>`;
  document.body.appendChild(ov);
  const st = document.createElement('style'); st.textContent = `#ovArcade{background:#111;z-index:60}.arcade{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;touch-action:none}
    .arc-top{display:flex;gap:12px;align-items:center;color:#fff;font:bold 18px sans-serif;padding:6px}.arc-top button{font-size:18px}
    #arcCv{height:calc(100% - 50px);image-rendering:pixelated;max-width:100%}#arcMsg{position:absolute;top:40%;width:100%;text-align:center;color:#ffd24a;font:bold 34px sans-serif;text-shadow:0 2px 0 #000;pointer-events:none}
    .arc-btns{position:absolute;right:14px;bottom:24px;display:flex;flex-direction:column;gap:12px}.arc-btns button{width:104px;height:104px;border-radius:50%;font-size:46px;border:3px solid #fff;background:#c0392b;color:#fff}
    .arc-btns #arcSup{background:#f0b030}.arc-btns #arcSup:disabled{opacity:.35}
    #arcPick{position:absolute;inset:8px;overflow:auto;background:rgba(20,16,12,.96);color:#fff6e0;border-radius:12px;padding:10px;font:14px sans-serif;z-index:3}#arcPick b{font-size:20px;color:#ffd24a}
    .ap-modes{display:flex;gap:8px;margin:8px 0}.ap-modes button{flex:1;padding:8px;font:bold 15px sans-serif;border-radius:8px;border:2px solid #777;background:#333;color:#fff}.ap-modes button.on{border-color:#ffd24a;background:#5a4420}
    #apList button.on{border-color:#ffd24a;background:#4a3a20}#apCard{margin-top:8px;padding:8px;border-radius:8px;background:#2a2420;color:#fff6e0;font:12px sans-serif}#apCard h3{margin:0 0 6px;font-size:16px;color:#ffd24a}#apCard h3 small{color:#d8c8a8;font-size:12px;margin-left:6px}.ap-st{display:flex;align-items:center;gap:6px;margin:3px 0}.ap-st span{width:62px}.ap-st i{flex:1;height:9px;background:#0006;border-radius:5px;overflow:hidden}.ap-st b{display:block;height:100%;background:linear-gradient(90deg,#7ac04a,#ffd24a)}#apCard button{margin-top:6px;padding:8px 16px;font-weight:bold}
    #apList{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:6px}#apList button{text-align:left;padding:8px;border-radius:8px;border:2px solid #555;background:#2a2420;color:#fff6e0;font:12px sans-serif}#apList button b{font-size:15px;color:#ffd24a;display:block}#apList button i{color:#9ad0ff;font-style:normal}
    #arcJoy{position:absolute;left:18px;bottom:24px;width:130px;height:130px;border-radius:50%;background:rgba(255,255,255,.14);border:3px solid rgba(255,255,255,.5);touch-action:none}#arcKnob{position:absolute;left:40px;top:40px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.75);pointer-events:none}`;   // 26/11 : joystick visible à gauche
  document.head.appendChild(st);
  const cv = ov.querySelector('#arcCv'), c = cv.getContext('2d'), $ = s => ov.querySelector(s);
  let G = null, raf = 0, last = 0, joy = null, keys = {};
  const inp = { mx: 0, my: 0 };
  // 26/11 (demande de l'utilisateur) : à deux. mode = 'solo' | 'host' (fait tourner le match) | 'guest' (reçoit l'état).
  // Le 2e joueur (rouge) voit le terrain retourné : lui aussi marque « en haut ». Rien n'est écrit en base.
  let mode = 'solo', peer = null, peerName = '', peerLook = null, waiting = null, netT = 0, heard = 0, gin = { mx: 0, my: 0, atk: 0, sup: 0 }, myAtk = 0, mySup = 0;
  const lobby = {}, me = () => G.bs.find(b => mode === 'guest' ? b.human2 : b.human) || G.bs[0], myTeam = () => mode === 'guest' ? 1 : 0, flip = () => mode === 'guest';
  const send = payload => g.bus.emit('net', { event: 'arcade', payload: { ...payload, id: g.uid || 'moi' } });
  if (typeof window !== 'undefined') window.__arcade = { st: () => ({ G, mode, peer, waiting: !!waiting }) };   // (pour les tests)
  const aim = () => { const b = me(); return [b.ax || 0, b.ay || (myTeam() ? 1 : -1)]; };
  // 26/11 (demande de l'utilisateur) : viser en glissant — on pose le doigt sur 🔫/⚽ (ou 💥), on glisse dans une direction
  // (une ligne montre la visée), on lâche : ça tire, ou ça frappe le ballon, dans cette direction. Un simple appui vise devant soi.
  // dir = direction dans le terrain (le 2e joueur voit le terrain retourné : on retourne sa visée).
  const doAtk = (big, dir) => { if (!G || G.over || G.pause) return; const [ax, ay] = dir || aim();
    if (mode === 'guest') { send({ act: 'fire', to: peer, big: !!big, ax, ay }); return; }
    big ? shoot(G, me(), ax, ay, true) : attack(G, me(), ax, ay); };
  let aiming = null;   // { big, x0, y0, dir (terrain) }
  const AIM_MIN = 14;
  for (const [sel, big] of [['#arcAtk', false], ['#arcSup', true]]) {
    const el = $(sel);
    el.addEventListener('pointerdown', e => { e.stopPropagation(); if (el.disabled) return; try { el.setPointerCapture(e.pointerId); } catch (_) {} aiming = { big, x0: e.clientX, y0: e.clientY, dir: null }; });
    el.addEventListener('pointermove', e => { if (!aiming || aiming.big !== big) return; const dx = e.clientX - aiming.x0, dy = e.clientY - aiming.y0, n = Math.hypot(dx, dy);
      aiming.dir = n < AIM_MIN ? null : (flip() ? [-dx / n, -dy / n] : [dx / n, dy / n]); });
    const release = e => { if (!aiming || aiming.big !== big) return; const a = aiming; aiming = null; if (e.type === 'pointerup') doAtk(big, a.dir); };
    el.addEventListener('pointerup', release); el.addEventListener('pointercancel', release);
  }
  $('#arcQuit').addEventListener('click', () => { $('#arcPick').hidden = true; close(); });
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
  addEventListener('keydown', e => { if (!G && !waiting) return; if (e.key === 'Escape') { close(); return; } if (!G) return; keys[e.key.toLowerCase()] = 1; if (e.key === ' ') { doAtk(false); e.preventDefault(); } if (e.key.toLowerCase() === 'e') doAtk(true); e.stopPropagation(); }, true);
  addEventListener('keyup', e => { keys[e.key.toLowerCase()] = 0; }, true);
  function close(quiet) {
    if (waiting) send({ act: 'cancel' }); if (peer && G && !G.over && !quiet) send({ act: 'bye', to: peer });
    cancelAnimationFrame(raf); G = null; waiting = null; peer = null; mode = 'solo'; ov.classList.remove('on'); g.arcade = false; $('#arcMsg').textContent = '';
  }
  // ---- messages réseau (événement « arcade », reçus de toute la partie)
  g.bus.on('arcadeNet', p => {
    if (!p || p.id === (g.uid || 'moi')) return;
    const now = performance.now();
    if (p.act === 'wait' && (p.mode || 'match') !== pickMode) return;   // 27/11 : on ne se retrouve qu'entre joueurs du même mode
    if (p.act === 'wait') { const w = lobby[p.id] || (lobby[p.id] = { since: now }); w.t = now; w.name = p.name; w.since = Math.min(w.since, now - (+p.age || 0)); /* chacun son horloge : on compare des durées d'attente */ if (waiting && !peer && pickHost(lobby, g.uid || 'moi', now) === p.id && (waiting.since > w.since || ((waiting.since === w.since) && (g.uid || 'moi') > p.id))) joinHost(p.id); return; }
    if (p.act === 'cancel') { delete lobby[p.id]; return; }
    if (p.act === 'invite' && p.to === (g.uid || 'moi') && !G && !waiting) {   // 27/11 (soir) : défi au Farm Ball lancé depuis les émojis
      g.bus.emit('say', { name: '🕹️ Farm Ball', color: '#ffd24a', lines: [`${String(p.name || 'Un joueur').slice(0, 14)} te défie en duel au Farm Ball ! (${ARCADE_PRICE} $)`], choices: ['⚔️ Accepter', 'Non merci'], onChoose: i => { if (i === 0) { pickMode = 'duel'; api.open('multi'); } else send({ act: 'decline', to: p.id }); } }); return; }
    if (p.act === 'decline' && p.to === (g.uid || 'moi')) { g.bus.emit('toast', MSG.arcade.defiRefuse); return; }
    if (p.to !== (g.uid || 'moi')) return;
    if (p.act === 'join' && waiting && !peer) { startHost(p.id, p.name, p.look, p.ch); return; }
    if (p.act === 'start' && mode === 'guest' && peer === p.id && !G) { startGuest(p.map, p.duel, p.chars); return; }
    if (p.act === 'in' && mode === 'host' && p.id === peer && G) { heard = now; gin.mx = +p.mx || 0; gin.my = +p.my || 0; return; }
    if (p.act === 'fire' && mode === 'host' && p.id === peer && G && !G.over && !G.pause) { heard = now; const b = human2(G); if (!b) return;   // tir ou frappe du 2e joueur, dans la direction visée
      const ax = Number.isFinite(+p.ax) ? +p.ax : (b.ax || 0), ay = Number.isFinite(+p.ay) ? +p.ay : (b.ay || 1); p.big ? shoot(G, b, ax, ay, true) : attack(G, b, ax, ay); return; }
    if (p.act === 'st' && mode === 'guest' && p.id === peer && G) { heard = now; applySnapshot(G, p.s); return; }
    if (p.act === 'bye' && p.id === peer) { if (mode === 'host' && G) { if (human2(G)) human2(G).human2 = false; g.bus.emit('toast', fill(MSG.arcade.estPartiBot, { peerName: peerName || 'L’autre joueur' })); peer = null; mode = 'solo'; }
      else if (mode === 'guest') { g.bus.emit('toast', MSG.arcade.partieEteInterrompue); close(true); } }
  });
  function joinHost(id) { if (g.S.money < ARCADE_PRICE) { close(); return; } send({ act: 'cancel' }); waiting = null; mode = 'guest'; peer = id; peerName = (lobby[id] || {}).name || ''; peerLook = g.others && g.others[id] && g.others[id].look; heard = performance.now(); send({ act: 'join', to: id, name: g.S.name, look: g.S.look, ch: myCh }); $('#arcMsg').textContent = '🤝 Connexion…'; }
  function startHost(id, name, look, ch) {
    if (!payArcade(g)) { close(); return; }
    waiting = null; send({ act: 'cancel' }); mode = 'host'; peer = id; peerName = name || ''; peerLook = look || (g.others && g.others[id] && g.others[id].look); heard = performance.now(); gin = { mx: 0, my: 0, atk: 0, sup: 0 };
    const map = MAP_IDS[Math.floor(Math.random() * MAP_IDS.length)], duel = pickMode === 'duel', chars = duel ? [myCh, CHARS[ch] ? ch : 'toi'] : [myCh, null, null, CHARS[ch] ? ch : 'toi'];
    G = newMatch(map, Math.random, { duo: true, duel, chars }); $('#arcMap').textContent = '🗺️ ' + MAPS[map].n;
    send({ act: 'start', to: id, map, duel, chars: G.bs.map(b => b.ch) }); g.bus.emit('toast', fill(MSG.arcade.farmBallContre, { peerName: peerName || 'un joueur', ARCADE_PRICE })); begin();
  }
  function startGuest(map, duel, chars) { if (!payArcade(g)) { send({ act: 'bye', to: peer }); close(true); return; } G = newMatch(map, () => .5, { duo: true, duel: !!duel, chars }); $('#arcMap').textContent = '🗺️ ' + MAPS[map].n; heard = performance.now(); g.bus.emit('toast', fill(MSG.arcade.farmBallContre2, { peerName: peerName || 'un joueur', ARCADE_PRICE })); begin(); }
  function begin() { ov.classList.add('on'); g.arcade = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  function draw() {
    const F = flip(), X = x => (F ? FW - x : x) * T, Y = y => (F ? FH - y : y) * T, CX = x => (F ? FW - 1 - x : x) * T, CY = y => (F ? FH - 1 - y : y) * T, mt = myTeam();
    c.fillStyle = '#5f9e46'; c.fillRect(0, 0, cv.width, cv.height);
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      const t = G.grid[y][x], px = CX(x), py = CY(y);
      if ((x + y) % 2) { c.fillStyle = '#67a84d'; c.fillRect(px, py, T, T); }
      if (t === '#') { c.fillStyle = '#5b3a22'; c.fillRect(px, py, T, T); c.fillStyle = '#7a5030'; c.fillRect(px + 1, py + 1, T - 2, 4); }
      if (t === 'X') { c.fillStyle = '#8a5a32'; c.fillRect(px + 1, py + 1, T - 2, T - 2); c.fillStyle = '#b07a48'; c.fillRect(px + 1, py + 1, T - 2, 3); c.strokeStyle = '#5b3a22'; c.strokeRect(px + 3.5, py + 5.5, T - 7, T - 8); }
      if (t === 'w') { c.fillStyle = '#3f7ec0'; c.fillRect(px, py, T, T); c.fillStyle = '#6aa8e0'; c.fillRect(px + ((x * 5 + (performance.now() / 200 | 0)) % 12), py + 5, 4, 1); }   // 27/11 : ruisseau
      if (G.wset && G.wset.has(x + ',' + y)) { c.fillStyle = '#7a6a5a'; c.fillRect(px + 1, py + 1, T - 2, T - 2); c.fillStyle = '#9a8a70'; c.fillRect(px + 1, py + 1, T - 2, 4); }   // mur d'Ed
      if (t === 'G') { c.fillStyle = y < 12 ? '#e8e8f0' : '#e8e8f0'; c.fillRect(px, py, T, T); c.strokeStyle = '#999'; for (let k = 2; k < T; k += 4) { c.beginPath(); c.moveTo(px + k, py); c.lineTo(px + k, py + T); c.stroke(); } }
    }
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, FH * T / 2); c.lineTo(cv.width, FH * T / 2); c.stroke(); c.beginPath(); c.arc(cv.width / 2, FH * T / 2, 2 * T, 0, 7); c.stroke(); c.lineWidth = 1;
    for (const z of G.zones || []) { const col = { heal: 'rgba(90,230,120,', slow: 'rgba(160,120,230,', trap: 'rgba(240,80,200,', rain: 'rgba(255,170,60,' }[z.k] || 'rgba(255,255,255,';   // 27/11 : zones des supers
      c.fillStyle = col + '.28)'; c.strokeStyle = col + '.8)'; c.beginPath(); c.arc(X(z.x), Y(z.y), z.r * T, 0, 7); c.fill(); c.stroke(); }
    for (const s of G.shots) { const col = s.team ? '#ff6a5a' : '#6ab0ff', sx = X(s.x), sy = Y(s.y), k = (F ? -1 : 1) * .35, r = s.big ? 7 : 5;   // 26/11 : tirs plus gros, avec traînée et contour
      c.strokeStyle = col; c.globalAlpha = .5; c.lineWidth = r; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - s.vx * k * T / 10 * 3, sy - s.vy * k * T / 10 * 3); c.stroke(); c.globalAlpha = 1; c.lineWidth = 1;
      c.fillStyle = col; c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); c.lineWidth = 1; }
    for (const b of G.bs) {
      if (b.ko > 0 || !visibleTo(G, b, mt)) continue;
      const bx = X(b.x), by = Y(b.y), mine = b === me(), human = b.human || b.human2;
      c.globalAlpha = inBush(G, b) ? .55 : 1;
      if (b.fl > 0) { c.fillStyle = 'rgba(255,230,90,' + Math.min(1, b.fl * 6) + ')'; c.beginPath(); c.arc(bx, by - 6, 13, 0, 7); c.fill(); }   // 26/11 : éclair au tir
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(bx, by + 5, 6, 3, 0, 0, 7); c.fill();
      c.strokeStyle = mine ? '#ffd24a' : human ? '#ffffff' : b.team ? '#ff5a4a' : '#4a9aff'; c.lineWidth = 2; c.beginPath(); c.ellipse(bx, by + 4, 7, 3.5, 0, 0, 7); c.stroke(); c.lineWidth = 1;
      { const ch = CHARS[b.ch], npc = ch && ch.npc && g.npcs && g.npcs[ch.npc], L = (b.ch === 'toi' || !npc) ? (mine ? g.S.look : human ? (peerLook || g.S.look) : g.S.look) : npc.look, dd = F ? { ax: -(b.ax || 0), ay: -(b.ay || 0) } : b;
        c.save(); c.translate(bx, by + 5); c.scale(.55, .55); drawChar(c, -6, -20, L, dirOf(dd), 0, performance.now()); c.restore(); }
      c.fillStyle = '#000'; c.fillRect(bx - 8, by - 16, 16, 3); c.fillStyle = b.team !== mt ? '#ff6a5a' : '#5fd05f'; c.fillRect(bx - 8, by - 16, 16 * Math.max(0, b.hp) / (b.max || (CHARS[b.ch] || CHARS.toi).hp), 3);
      if (b.sh > 0) { c.strokeStyle = 'rgba(140,200,255,.9)'; c.lineWidth = 2; c.beginPath(); c.arc(bx, by - 4, 10, 0, 7); c.stroke(); c.lineWidth = 1; }   // bouclier
      if (b.st > 0) { c.fillStyle = '#ffd24a'; c.fillText('✦', bx - 3, by - 20); }   // étourdi / immobilisé
      if (b.whirl > 0) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(bx, by - 2, 14, performance.now() / 60, performance.now() / 60 + 4); c.stroke(); }
      if (b.sup >= 1) { c.fillStyle = '#ffd24a'; c.fillRect(bx - 8, by - 13, 16, 1.5); }
      if (human && !mine && mode !== 'solo') { c.font = 'bold 7px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(peerName.slice(0, 10), bx, by - 19); c.textAlign = 'left'; }
      c.globalAlpha = 1;
    }
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) if (G.grid[y][x] === 'h') { const px = CX(x), py = CY(y); c.fillStyle = 'rgba(40,110,40,.82)'; c.fillRect(px, py, T, T); c.fillStyle = '#3e8a34'; for (let k = 0; k < 4; k++) c.fillRect(px + 1 + k * 4, py + 2 + (k % 2) * 3, 2, 9); }
    if (aiming && aiming.dir && me() && !me().ko) {   // la ligne de visée
      const b = me(), [ax, ay] = aiming.dir, kick = G.ball.holder === b.id && !aiming.big, len = kick ? KICK / FRICTION * .62 : SHOT.range;
      c.save(); c.strokeStyle = kick ? 'rgba(255,255,255,.85)' : aiming.big ? 'rgba(255,210,74,.9)' : 'rgba(255,255,255,.7)'; c.lineWidth = aiming.big ? 5 : 3; c.setLineDash([6, 5]);
      c.beginPath(); c.moveTo(X(b.x), Y(b.y)); c.lineTo(X(b.x + ax * len), Y(b.y + ay * len)); c.stroke(); c.restore(); }
    const B = G.ball, br = BALL_R * T, ballX = X(B.x), ballY = Y(B.y); if (!G.duel) { c.fillStyle = '#fff'; c.beginPath(); c.arc(ballX, ballY, br, 0, 7); c.fill(); c.strokeStyle = '#222'; c.stroke(); }
    if (!G.duel) c.fillStyle = '#222'; if (!G.duel) for (let k = 0; k < 2; k++) { const a = (B.spin || 0) + k * Math.PI, rr = br * .5; c.fillRect(ballX + Math.cos(a) * rr - 1, ballY + Math.sin(a) * rr - 1, 2, 2); }   // 26/11 : la marque tourne (le ballon roule)
    const other = mode === 'solo' ? 'Bots' : (peerName || 'Adversaire');
    const left = Math.max(0, (G.sudden ? MATCH_T + SUDDEN_T : MATCH_T) - G.t), clock = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;   // 27/11 : chrono
    $('#arcScore').textContent = `🟡 Toi ${G.score[mt]} – ${G.score[1 - mt]} ${other}  ${G.duel ? `(${DUEL_KOS} KO)` : `(${GOALS_TO_WIN} buts)`} · ⏱️ ${clock}${G.sudden ? ' 💀 mort subite' : ''}`;
    $('#arcSup').disabled = !(me().sup >= 1) || G.ball.holder === me().id;
    $('#arcAtk').textContent = G.ball.holder === me().id ? '⚽' : '🔫';
    const goalMsg = G.pause > 0 && G.lastGoal != null ? (G.lastGoal === mt ? '⚽ BUT !' : '😬 But adverse…') : '';
    $('#arcMsg').textContent = G.over === 'draw' ? '🤝 Match nul' : G.winner != null ? (G.winner === mt ? '🏆 Victoire !' : '😢 Défaite') : goalMsg || (me().ko > 0 ? `💫 Retour dans ${Math.ceil(me().ko)} s` : '');
  }
  function loop(t) {
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (G && !G.over) {
      const kx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.q || keys.a ? 1 : 0), ky = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.z || keys.w ? 1 : 0);
      const mine = kx || ky ? { mx: kx, my: ky } : inp;
      if (mode === 'guest') {   // le 2e joueur n'avance pas le match : il envoie ses gestes (retournés : son « haut » est le bas du terrain)
        if (t - netT > 100) { netT = t; send({ act: 'in', to: peer, mx: -(mine.mx || 0), my: -(mine.my || 0) }); }
        if (t - heard > 8000) { g.bus.emit('toast', MSG.arcade.plusNouvellesAutre); close(true); return; }
      } else {
        step(G, dt, mine, gin);
        if (mode === 'host') {
          if (t - netT > 100) { netT = t; send({ act: 'st', to: peer, s: snapshot(G) }); }
          if (t - heard > 8000 && human2(G)) { human2(G).human2 = false; g.bus.emit('toast', fill(MSG.arcade.repondPlusBot, { peerName: peerName || 'L’autre joueur' })); }
        }
      }
      if (G && G.over) { if (mode === 'host' && peer) send({ act: 'st', to: peer, s: snapshot(G) }); arcadeEnd(g, G); setTimeout(() => { if (G && G.over) close(true); }, 2500); }
    } else if (mode === 'guest' && !G) {   // on a demandé à rejoindre : sans réponse, on se remet à attendre
      if (t - heard > 6000) { delete lobby[peer]; peer = null; mode = 'solo'; waiting = { since: t }; netT = 0; }
    } else if (waiting) {
      if (t - netT > 2000) { netT = t; send({ act: 'wait', name: g.S.name, age: t - waiting.since, mode: pickMode }); }   // « j'attends » toutes les 2 s, pour ceux qui arrivent
      const h = pickHost(lobby, g.uid || 'moi', t); if (h && !peer && (lobby[h].since < waiting.since || (lobby[h].since === waiting.since && (g.uid || 'moi') > h))) joinHost(h);
      $('#arcMsg').textContent = '⏳ En attente d’un autre joueur…';
    }
    if (G) draw();
    if (G || waiting || (mode === 'guest' && peer)) raf = requestAnimationFrame(loop);
  }
  let pickMode = 'match', myCh = 'toi';
  const challenge = peerId => { if (G || waiting) return; send({ act: 'invite', to: peerId, name: g.S.name }); pickMode = 'duel'; api.open('multi'); g.bus.emit('toast', MSG.arcade.defiEnvoyeChoisis); };
  function launch(kind) {
      if (kind === 'multi') {
        mode = 'solo'; peer = null; G = null; waiting = { since: performance.now() }; netT = 0;
        const c0 = cv.getContext('2d'); c0.fillStyle = '#1a1a1a'; c0.fillRect(0, 0, cv.width, cv.height);
        $('#arcScore').textContent = '🕹️ Farm Ball à deux'; $('#arcMap').textContent = ''; ov.classList.add('on'); g.arcade = true; last = performance.now();
        send({ act: 'wait', name: g.S.name, age: 0, mode: pickMode }); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); return;
      }
      if (!payArcade(g)) { close(true); return; }
      mode = 'solo'; peer = null; waiting = null;
      const id = MAP_IDS[Math.floor(Math.random() * MAP_IDS.length)], duel = pickMode === 'duel';
      G = newMatch(id, Math.random, { duel, chars: [myCh] }); $('#arcMap').textContent = '🗺️ ' + MAPS[id].n;
      begin();
      g.bus.emit('toast', duel ? `🕹️ Duel : ${DUEL_KOS} KO pour gagner ! (−${ARCADE_PRICE} $)` : `🕹️ Farm Ball : marque ${GOALS_TO_WIN} buts en haut ! (−${ARCADE_PRICE} $)`);
  }
  const api = {
    challenge,
    // 26/11 : open('solo') joue tout de suite ; open('multi') attend n'importe quel autre joueur de la partie.
    // 27/11 (lot 11) : d'abord le choix du mode (match ou duel) et du personnage, puis la partie (ou l'attente d'un joueur).
    open(kind = 'solo') {
      if (g.S.money < ARCADE_PRICE) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', fill(MSG.arcade.unePartieCoute, { ARCADE_PRICE })); return; }
      const P = $('#arcPick'), list = $('#apList');
      // 27/11 (nuit, demande de l'utilisateur) : on choisit, on voit sa fiche (caractéristiques), puis « Jouer »
      const T = ARC_PICK, ids = knownChars(g.S); if (!ids.includes(myCh)) myCh = ids[0];
      $('#apHint').textContent = T.choisis;
      const card = () => { const C = CHARS[myCh], st = charStats(myCh), bar = (k, v) => `<div class="ap-st"><span>${T[k]}</span><i><b style="width:${Math.round(v * 100)}%"></b></i></div>`;
        $('#apCard').innerHTML = `<h3>${C.n} <small>${T.role} : ${C.role}</small></h3>${bar('vie', st.vie)}${bar('vitesse', st.vitesse)}${bar('degats', st.degats)}${bar('portee', st.portee)}<p>${C.d}</p><button class="primaire" data-go>${T.jouer}</button>`;
        list.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.ch === myCh)); };
      list.innerHTML = ids.map(id => { const C = CHARS[id]; return `<button data-ch="${id}"><b>${C.n}</b><i>${C.role}</i></button>`; }).join('');
      card();
      $('#apCard').onclick = e => { if (e.target.closest('[data-go]')) { P.hidden = true; launch(kind); } };
      P.querySelectorAll('.ap-modes button').forEach(b => { b.classList.toggle('on', b.dataset.mode === pickMode); b.onclick = () => { pickMode = b.dataset.mode; P.querySelectorAll('.ap-modes button').forEach(o => o.classList.toggle('on', o === b)); }; });
      list.onclick = e => { const b = e.target.closest('button[data-ch]'); if (!b) return; myCh = b.dataset.ch; card(); };
      $('#arcScore').textContent = '🕹️ Farm Ball'; $('#arcMap').textContent = ''; P.hidden = false; ov.classList.add('on'); g.arcade = true;
    },
    isOpen: () => ov.classList.contains('on')
  };
  return api;
}
