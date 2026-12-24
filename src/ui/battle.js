import { SORTS, MAGIE_TEXTES } from '../data/magie.js';
import { aMagie, manaDe } from '../systems/magie.js';
// Lot 30a : écran de combat au tour par tour (fond de la zone, héros à gauche, monstres à droite, menu en bas).
import { heroAct, closeBattle, techReady, TECHS, foodIds, joinable, joinBattle } from '../systems/battle.js';
import { ITEMS } from '../data/items.js';
import { MOBS } from '../data/wild.js';
import { drawChar } from '../render/sprites.js';
import { drawMob } from '../render/wild.js';
import { iconHTML } from './icons.js';

const BG = { wild: ['#2a2430', '#3a3240', '#4a4050'], carriere: ['#8a8070', '#b8ac96', '#a09482'], dedale: ['#7a3a2a', '#c47a4e', '#a8603a'] };
export function createBattleUI(g, audio) {
  const ov = document.createElement('div'); ov.id = 'ovBattle'; ov.className = 'overlay';
  // 26/11 (demande de l'utilisateur) : sur téléphone, tout tient dans l'écran sans défiler ; le journal passe dans un onglet
  // (la dernière ligne reste visible dans l'onglet Combat). En paysage : la scène à gauche, le combat à droite.
  ov.innerHTML = `<div class="panel battle pisteur"><canvas id="btCv" width="400" height="188"></canvas>
    <div class="bt-side"><div class="bt-tabs"><button data-tab="fight" class="on">⚔️ Combat</button><button data-tab="log">📜 Journal</button></div>
    <div class="bt-pane" data-pane="fight"><div id="btFoes" class="bt-foes"></div><div id="btAllies" class="bt-allies"></div><div id="btLast" class="bt-last"></div>
    <div class="bt-hero"><b id="btName"></b><div class="bt-bar vie"><i id="btHp"></i><span id="btHpT"></span></div><div class="bt-bar nrj"><i id="btEn"></i><span id="btEnT"></span></div><div class="bt-bar atb"><i id="btAtb"></i></div></div>
    <div id="btMenu" class="bt-menu"></div></div>
    <div class="bt-pane" data-pane="log" hidden><div id="btLog" class="bt-log"></div></div></div></div>`;
  document.body.appendChild(ov);
  const cv = ov.querySelector('#btCv'), ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
  let sub = null, pend = null, raf = 0;   // sous-menu ouvert ; action qui attend sa cible
  const $ = s => ov.querySelector(s);
  const tab = t => { ov.querySelectorAll('.bt-tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); ov.querySelectorAll('.bt-pane').forEach(p => { p.hidden = p.dataset.pane !== t; }); };
  ov.querySelector('.bt-tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { audio && audio.play && audio.play('ui'); tab(b.dataset.tab); } });
  function menu() {
    const B = g.battle, M = $('#btMenu');
    if (!B) return;
    if (B.over) { M.innerHTML = `<button class="primaire" data-k="close">${B.over === 'win' ? '🏆 Continuer' : B.over === 'fled' || B.duel ? '💨 Continuer' : '🏥 Continuer'}</button>`; return; }
    if (!B.turn) { M.innerHTML = `<p class="info">${B.joining ? '🤝 On te fait une place dans le combat…' : '⏳ Ta jauge se remplit…'}</p>`; return; }
    const alive = B.foes.filter(f => f.hp > 0);
    if (pend) { M.innerHTML = '<p class="info">Quel ennemi ?</p>' + alive.map((f, i) => `<button data-k="target" data-v="${i}">${f.n} (${f.hp})</button>`).join('') + '<button data-k="back">◀</button>'; return; }
    if (sub === 'tech') { M.innerHTML = Object.entries(TECHS).map(([id, T]) => `<button data-k="tech" data-v="${id}" ${g.S.energy < T.e || !techReady(B, id) ? 'disabled' : ''} title="${T.txt}">${T.i} ${T.n} <small>${techReady(B, id) ? T.e + ' ⚡' : '⏳ ' + B.hero.cd[id] + ' tour' + (B.hero.cd[id] > 1 ? 's' : '')}</small></button>`).join('') + '<button data-k="back">◀</button>'; return; }
    if (sub === 'sort') { M.innerHTML = Object.entries(SORTS).map(([id, P]) => `<button data-k="sort" data-v="${id}" ${manaDe(g.S) < P.cout ? 'disabled' : ''}>${P.i} ${P.n} <small>${P.cout} 💧</small></button>`).join('') + '<button data-k="back">◀</button>'; return; }   // 14/12 : magie
    if (sub === 'item') { const ids = foodIds(g.S); M.innerHTML = (ids.length ? ids.map(id => `<button data-k="item" data-v="${id}">${iconHTML(id)} ${ITEMS[id].n} ×${g.S.inv[id]}</button>`).join('') : '<p class="info">Rien à manger dans le sac.</p>') + '<button data-k="back">◀</button>'; return; }
    M.innerHTML = '<button data-k="attack">⚔️ Attaquer</button><button data-k="sub" data-v="tech">💥 Techniques</button>' + (aMagie(g.S) && !B.duel ? `<button data-k="sub" data-v="sort">${MAGIE_TEXTES.magieBouton} <small>${manaDe(g.S)} 💧</small></button>` : '') + (B.duel ? '' : '<button data-k="sub" data-v="item">🍞 Objets</button>') + '<button data-k="defend">🛡️ Se défendre</button><button data-k="flee">💨 Fuir</button>';
  }
  const act = a => { const B = g.battle, n = B.foes.filter(f => f.hp > 0).length; if ((a.act === 'attack' || (a.act === 'tech' && !TECHS[a.tech].all) || (a.act === 'sort' && !SORTS[a.sort].all && SORTS[a.sort].mult)) && n > 1 && a.target == null) { pend = a; menu(); return; } pend = null; sub = null; heroAct(g, a); audio && audio.play && audio.play('ui'); menu(); };
  $('#btMenu').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const k = b.dataset.k, v = b.dataset.v;
    if (k === 'close') { closeBattle(g); ov.classList.remove('on'); cancelAnimationFrame(raf); sub = pend = null; return; }
    if (k === 'back') { sub = pend = null; menu(); return; }
    if (k === 'sub') { sub = v; menu(); return; }
    if (k === 'target') { const a = { ...pend, target: +v }; pend = null; act(a); return; }
    if (k === 'attack' || k === 'defend' || k === 'flee') return act({ act: k });
    if (k === 'tech') return act({ act: 'tech', tech: v });
    if (k === 'item') return act({ act: 'item', item: v });
    if (k === 'sort') return act({ act: 'sort', sort: v });
  });
  // 26/11 (demande de l'utilisateur) : animations de coups. Le héros s'élance, un éclair de coup sur la cible, les dégâts
  // s'envolent ; quand l'ennemi frappe, le héros recule en rouge et l'écran tremble.
  let fx = [];
  /* 24/12 (choix de l'utilisateur : « carnet du pisteur ») : décor peint, préparé une fois par zone — ciel du soir, soleil, deux plans de mesas, sol, poussière, coins assombris */
  const DECORS_B = {}, PAL = { wild: ['#1e1a2e', '#4a3a5a', '#6a5470', '#3a2e3e', '#2a222e', '#4a3c46'], carriere: ['#4a3a4a', '#c07a5a', '#f0b070', '#9a6248', '#7a4a34', '#b88a5a'], dedale: ['#3a1e2a', '#a8503a', '#e08a4a', '#7a3a2a', '#5a2a1e', '#a8603a'] };
  const DEF = ['#3a2a4a', '#b8604a', '#f0a85a', '#c9785a', '#8a4a36', '#b87a44'];
  function decorDe(sc) {
    if (DECORS_B[sc]) return DECORS_B[sc];
    const c = document.createElement('canvas'); c.width = 320; c.height = 150; const x = c.getContext('2d'), P = PAL[sc] || DEF;
    let gr = x.createLinearGradient(0, 0, 0, 100); gr.addColorStop(0, P[0]); gr.addColorStop(.45, P[1]); gr.addColorStop(1, P[2]); x.fillStyle = gr; x.fillRect(0, 0, 320, 100);
    gr = x.createRadialGradient(214, 72, 4, 214, 72, 60); gr.addColorStop(0, 'rgba(255,240,190,.95)'); gr.addColorStop(.25, 'rgba(255,210,122,.55)'); gr.addColorStop(1, 'rgba(255,176,96,0)'); x.fillStyle = gr; x.fillRect(150, 10, 130, 110);
    x.fillStyle = 'rgba(255,240,192,.95)'; x.beginPath(); x.arc(214, 72, 11, 0, 7); x.fill();
    const mesa = (pts, col, a) => { x.globalAlpha = a; x.fillStyle = col; x.beginPath(); x.moveTo(0, 150); for (const [px, py] of pts) x.lineTo(px, py); x.lineTo(320, 150); x.fill(); x.globalAlpha = 1; };
    mesa([[0, 78], [24, 71], [30, 62], [57, 62], [64, 71], [110, 73], [120, 65], [157, 65], [166, 74], [320, 71]], P[3], .6);
    mesa([[0, 88], [37, 82], [47, 71], [84, 71], [91, 81], [187, 84], [200, 75], [240, 75], [250, 83], [320, 82]], P[4], 1);
    gr = x.createLinearGradient(0, 96, 0, 150); gr.addColorStop(0, P[5]); gr.addColorStop(1, '#3a2414'); x.fillStyle = gr; x.beginPath(); x.moveTo(0, 100); x.bezierCurveTo(70, 94, 200, 98, 320, 95); x.lineTo(320, 150); x.lineTo(0, 150); x.fill();
    x.strokeStyle = 'rgba(60,36,20,.45)'; x.lineWidth = 1; for (const [a, b, l] of [[14, 117, 24], [100, 127, 36], [174, 110, 20], [234, 133, 40], [54, 140, 26]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(a + l, b); x.stroke(); }
    x.fillStyle = 'rgba(255,244,214,.5)'; for (const [a, b] of [[140, 83], [174, 77], [254, 87], [100, 70]]) x.fillRect(a, b, 1, 1);
    gr = x.createRadialGradient(160, 66, 60, 160, 66, 190); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = gr; x.fillRect(0, 0, 320, 150);
    return (DECORS_B[sc] = c);
  }
  const FX_MS = 650, foeXY = i => !window.__iso ? [(5.9 + i * 2.5) * 16 + 8, (3.05 + (i % 2) * .15) * 16 + 4] : window.__iso ? [[6.4, 7.9, 5.4][i % 3] * 16, [3.2, 2.5, 2.2][i % 3] * 16 - 6] : [(6.6 + (i % 2) * 1.6) * 16 + 8, (3.3 + i * 0.95) * 16 + 10];
  g.bus.on('battleFx', e => { fx.push({ ...e, t0: performance.now() }); if (fx.length > 8) fx.shift(); });
  function drawFx(now) {
    fx = fx.filter(e => now - e.t0 < FX_MS);
    for (const e of fx) {
      const k = (now - e.t0) / FX_MS, [fx0, fy0] = e.kind === 'heroHit' ? foeXY(Math.max(0, e.foe)) : window.__iso ? [36, 50] : [32, 40];
      if (k < .45) {   // éclair de coup : étoile blanche puis jaune
        const r = 3 + k * 22, a = 1 - k / .45; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = e.kind === 'heroHit' ? (e.crit ? '#ffd640' : '#fff') : (e.parry ? '#8ac8ff' : '#ff5a4a'); ctx.lineWidth = 2;
        ctx.beginPath(); for (let j = 0; j < 6; j++) { const an = j * Math.PI / 3 + .3; ctx.moveTo(fx0 + Math.cos(an) * r * .35, fy0 + Math.sin(an) * r * .35); ctx.lineTo(fx0 + Math.cos(an) * r, fy0 + Math.sin(an) * r); } ctx.stroke();
        if (e.kind === 'heroHit') { ctx.beginPath(); ctx.arc(fx0 - 4, fy0 - 2, 9 + k * 8, -1.2, .6); ctx.stroke(); }   // trait de la lame
        ctx.restore();
      }
      if (e.dmg) {   // le chiffre des dégâts s'envole
        ctx.save(); ctx.globalAlpha = Math.min(1, 2.2 - 2 * k); ctx.font = `bold ${e.crit || e.fort ? 12 : 9}px sans-serif`; ctx.textAlign = 'center';
        const tx = fx0 + 6, ty = fy0 - 10 - k * 14, txt = (e.parry ? '🛡️' : '') + '−' + e.dmg;
        ctx.lineWidth = 3; ctx.strokeStyle = '#2a1a10'; ctx.strokeText(txt, tx, ty); ctx.fillStyle = e.kind === 'heroHit' ? (e.crit ? '#ffd640' : '#fff') : '#ff6a5a'; ctx.fillText(txt, tx, ty); ctx.restore();
      }
    }
  }
  const fxOf = (kind, now) => fx.filter(e => e.kind === kind).map(e => (now - e.t0) / FX_MS).find(k => k < 1);
  function draw(now) {
    const B = g.battle; if (!B) return;
    const c = BG[B.scene] || ['#5a7a3a', '#7aa04a', '#6a9040'];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!window.__iso) { ctx.drawImage(decorDe(B.scene), 0, 0, 400, 188); } else
    if (window.__iso) {   // ESSAI 24/12 : sol en losanges (vue isométrique)
      ctx.fillStyle = c[0]; ctx.fillRect(0, 0, 320, 150);
      for (let r = 0; r < 14; r++) for (let q = -2; q < 12; q++) { const x = q * 32 + (r % 2) * 16, y = 34 + r * 8; ctx.fillStyle = (q + r) % 2 ? c[1] : c[2]; ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 16, y); ctx.lineTo(x, y + 8); ctx.lineTo(x - 16, y); ctx.closePath(); ctx.fill(); }
      const gr = ctx.createLinearGradient(0, 30, 0, 60); gr.addColorStop(0, c[0]); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 30, 320, 30);
    }
    const hk = fxOf('heroHit', now), fk = fxOf('foeHit', now), sk = fxOf('shake', now), shake = (fk != null && fk < .3 ? Math.sin(now / 18) * 2.5 * (1 - fk / .3) : 0) + (sk != null && sk < .4 ? Math.sin(now / 12) * 5 * (1 - sk / .4) : 0);   // 24/12 : gros coups et critiques secouent plus fort
    ctx.setTransform(2, 0, 0, 2, shake * 2 + 20, 22);   /* 24/12 : scène plus large (400 × 188) : les personnages un peu plus petits, recentrés */   // personnages ×2 (l'écran tremble quand on est touché)
    const hb = B.over === 'lose' ? 4 : 0, lunge = hk != null ? Math.sin(Math.min(1, hk / .5) * Math.PI) * 22 : 0, recoil = fk != null ? -Math.sin(Math.min(1, fk / .4) * Math.PI) * 5 : 0;
    ctx.fillStyle = 'rgba(42,22,12,.45)'; ctx.beginPath(); ctx.ellipse(window.__iso ? 34 + lunge : 34 + lunge, window.__iso ? 66 : 57, 9, 2.4, 0, 0, 7); ctx.fill();   // 24/12 : ombre au sol
    drawChar(ctx, (window.__iso ? 28 : 26) + lunge + recoil, (window.__iso ? 44 : 36) + hb, g.S.look, 3, B.turn ? 0 : ((now / 200) | 0) % 4, now);
    { const fr = B.allies && B.allies.franck; if (fr && !fr.down && g.npcs.franck) drawChar(ctx, 8, 46, g.npcs.franck.look, 3, ((now / 230) | 0) % 4, now); }   // 19/12 : Franck, l'allié, avec sa planche, juste derrière le héros
    if (fk != null && fk < .35) { ctx.save(); ctx.globalAlpha = .35 * (1 - fk / .35); ctx.fillStyle = '#ff3a28'; ctx.beginPath(); ctx.ellipse(32, 44, 10, 14, 0, 0, 7); ctx.fill(); ctx.restore(); }   // halo rouge sur le héros
    const alive = B.foes; alive.forEach((f, i) => {
      if (f.hp <= 0) return;
      const hitShake = f.hurt > .6 ? Math.sin(now / 25) * .12 : 0, serre = alive.length > 3, x = (!window.__iso && !serre ? 5.9 + i * 2.5 : window.__iso ? [6.4, 7.9, 5.4][i % 3] + (i > 2 ? i * .4 : 0) : serre ? 5 + i * 1.25 : 6.6 + (i % 2) * 1.6) + hitShake, y = !window.__iso && !serre ? 3.05 + (i % 2) * .15 : window.__iso ? [3.2, 2.5, 2.2][i % 3] + (i > 2 ? .6 : 0) : serre ? 4.2 + (i % 2) * .4 : 3.3 + i * 0.95, hit = f.hurt > 0;
      if (f.hurt > 0) f.hurt -= .05; if (f.anim > 0) f.anim -= .05;
      if (f.type === 'duel') { drawChar(ctx, (x - (f.anim > 0 ? Math.sin(f.anim * Math.PI) * 1.4 : 0)) * 16, y * 16 + 4, f.look || g.S.look, 2, ((now / 200) | 0) % 4, now); return; }   // 25/11 : duel
      drawMob(ctx, { type: f.type, x: x - (f.anim > 0 ? Math.sin(f.anim * Math.PI) * 1.4 : 0), y, hit, dir: 'left' }, now);   // 24/12 : face au héros
      if (f.prep || f.rage) { ctx.save(); ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.globalAlpha = f.prep ? .55 + .45 * Math.sin(now / 90) : .9; ctx.fillText(f.prep ? '⚠️' : '😡', x * 16 + 8, y * 16 - 14); ctx.restore(); }   // 24/12 : il prépare un coup spécial / il est enragé
    });
    drawFx(now);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // HUD
    const S = g.S, Et = B.hero.etats || {}; $('#btName').textContent = S.name + (Et.poison ? ' 🟢' + Et.poison : '') + (Et.saigne ? ' 🩸' + Et.saigne : '') + (Et.etourdi ? ' 💫' : '');   // 24/12 : effets en cours
    $('#btHp').style.width = (100 * S.hp / S.maxHp) + '%'; $('#btHp').parentElement.style.setProperty('--p', (100 * S.hp / S.maxHp).toFixed(1)); $('#btEn').parentElement.style.setProperty('--p', (100 * S.energy / S.maxE).toFixed(1));   /* 24/12 : anneaux */ $('#btHpT').textContent = `${Math.round(S.hp)}`;
    $('#btEn').style.width = (100 * S.energy / S.maxE) + '%'; $('#btEnT').textContent = `${Math.round(S.energy)}`;
    $('#btAtb').style.width = (100 * B.hero.atb) + '%'; $('#btAtb').parentElement.classList.toggle('pleine', B.turn);
    $('#btFoes').innerHTML = B.foes.map(f => `<div class="bt-foe${f.hp <= 0 ? ' ko' : ''}"><span>${f.n}${f.prep ? ' ⚠️' : ''}${f.rage ? ' 😡' : ''}</span><div class="bt-bar vie"><i style="width:${100 * f.hp / f.max}%"></i></div><div class="bt-bar atb"><i style="width:${100 * Math.min(1, f.atb)}%"></i></div></div>`).join('');
    $('#btLog').innerHTML = B.log.map(t => `<div>${t}</div>`).join(''); $('#btLast').textContent = B.log.length ? B.log[B.log.length - 1] : '';
    const al = [...(B.remote && B.hostInfo ? [B.hostInfo] : []), ...Object.values(B.allies || {})];   // 30c : les autres héros du combat
    $('#btAllies').innerHTML = al.map(a => `<div class="bt-foe${a.down ? ' ko' : ''}"><span>🤝 ${a.name}</span><div class="bt-bar vie"><i style="width:${100 * a.hp / a.maxHp}%"></i></div><div class="bt-bar atb"><i style="width:${100 * Math.min(1, a.atb)}%"></i></div></div>`).join('');
    raf = requestAnimationFrame(draw);
  }
  g.bus.on('battle', what => {
    if (what === 'start') { sub = pend = null; tab('fight'); ov.classList.add('on'); menu(); cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
    else if (what === 'turn' || what === 'win' || what === 'lose' || what === 'fled' || what === 'join') { if (what === 'turn' || what !== 'join') tab('fight'); menu(); }   // à ton tour (ou à la fin), retour à l'onglet Combat
  });
  // 30c : bouton « Rejoindre le combat » quand un autre joueur se bat tout près
  const jb = document.createElement('button'); jb.id = 'bJoinFight'; jb.className = 'primaire'; jb.hidden = true; document.body.appendChild(jb);
  jb.addEventListener('click', () => { const j = joinable(g)[0]; if (j) joinBattle(g, j.hostId); jb.hidden = true; });
  setInterval(() => { const j = !g.battle && joinable(g)[0]; jb.hidden = !j; if (j) jb.textContent = `⚔️ Rejoindre le combat de ${(j.host && j.host.name) || 'ton voisin'}`; }, 250);
  return { isOpen: () => ov.classList.contains('on') };
}
