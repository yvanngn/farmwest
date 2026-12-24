import { fill } from '../data/messages.js';
import { JOJO_TXT } from '../data/jojo.js';   // 24/12
// 04/12 (patch 0.7, fêtes de l'année) : les mini-jeux des fêtes, dans un panneau. Noël : chifoumi, morpion, puissance 4, pendu
// (⏳ pong, picross) ; plage : réflexe, plus gros mangeur (⏳ pêche, beauté, course, lancer de coquillage). Au doigt et à la souris.
// ouvrirMiniJeu({ jeu, titre, contre, onFin(gagne) }) ; fermer le panneau = abandonner (perdu).
import { RIV_TXT } from '../data/riviere.js';
import { FOUILLE_TXT } from '../data/fossiles.js';   // 22/12
import { coup } from './coupjeux.js';   // 17/12 : coups de main
const MOTS = ['DILIGENCE', 'SALOON', 'SHERIF', 'CACTUS', 'RANCH', 'LASSO', 'CHAPEAU', 'HARMONICA', 'DESERT', 'BISON', 'COWBOY', 'POULAILLER', 'CITROUILLE', 'SAPIN', 'TRAINEAU', 'BOTTES', 'MOULIN', 'FORGE', 'LANTERNE', 'COQUILLAGE'];
let ov = null;
function panneau() {
  if (ov) return ov;
  ov = document.createElement('div'); ov.id = 'ovMiniJeu'; ov.className = 'overlay';
  ov.innerHTML = '<div class="panel box" style="max-width:520px"><div class="row" style="justify-content:space-between;margin:0"><h2 id="mjTitre"></h2><button id="mjFermer" aria-label="Abandonner">✕</button></div><p class="info" id="mjInfo"></p><div id="mjZone" style="display:flex;flex-direction:column;align-items:center;gap:8px"></div></div>';
  document.body.appendChild(ov); return ov;
}
const H = (t, a = {}) => { const e = document.createElement(t); Object.assign(e, a); return e; };

export function ouvrirMiniJeu({ jeu, titre, contre = 'ton adversaire', onFin = () => {}, rnd = Math.random, gain = 0, ...plus }) {
  const o = panneau(), Z = o.querySelector('#mjZone'), info = o.querySelector('#mjInfo'); let fini = false, timers = [];
  o.querySelector('#mjTitre').textContent = titre || jeu; Z.innerHTML = ''; o.classList.add('on');
  const fin = gagne => { if (fini) return; fini = true; timers.forEach(clearInterval); timers = [];
    if (jeu !== 'grattage' && jeu !== 'batee' && jeu !== 'coup') info.textContent = gagne ? `🎉 Gagné contre ${contre} !` : `Perdu contre ${contre}…`; setTimeout(() => { o.classList.remove('on'); onFin(gagne); }, jeu === 'coup' ? 900 : 1300); };
  o.querySelector('#mjFermer').onclick = () => { if (!fini) { fini = true; timers.forEach(clearInterval); o.classList.remove('on'); onFin(false); } };
  const J = { digger, chifoumi, morpion, puissance4, pendu, reflexe, mangeur, pong, picross, peche, beaute, course, coquillage, flechettes, grattage, batee, coup, fouille, bouteilles }[jeu];
  if (!J) { info.textContent = 'Ce jeu arrive bientôt.'; setTimeout(() => fin(false), 900); return; }
  J({ ...plus, ov: o, abandon: () => o.querySelector('#mjFermer').onclick(), Z, info, fin, rnd, contre, gain, t: f => timers.push(f) });
}

// 20/12 (histoire de Simplet, idée de l'utilisateur : « façon Digger ») : la rêverie en classe. On creuse la terre, on ramasse
// les émeraudes, les monstres suivent les tunnels ; Espace / ● lance une boule de feu. Niveau 2 : un gros monstre (le boss, 5 coups).
// Touché : on recommence le niveau. Les deux niveaux finis : fin(true).
function digger({ Z, info, fin, t, txt = {} }) {
  const W = 15, H = 10, C = 20, c = H2('canvas', { width: W * C, height: H * C, style: 'width:min(360px,92vw);image-rendering:pixelated;display:block;margin:0 auto;background:#3a2414;touch-action:none' }), x = c.getContext('2d');
  let niv = 1, G, P, mons, gems, tir, fini = false, k = 0;
  const lance = () => { G = Array.from({ length: H }, () => Array(W).fill(1)); for (let i = 0; i < W; i++) G[0][i] = 0; P = { x: 7, y: 0, d: [0, 1] }; G[0][7] = 0; tir = null;
    gems = []; const r = (a, b) => a + ((k = (k * 9301 + 49297) % 233280) / 233280) * (b - a) | 0;
    while (gems.length < 7 + niv * 3) { const g = [r(0, W), r(2, H)]; if (!gems.some(h => h[0] === g[0] && h[1] === g[1])) gems.push(g); }
    mons = niv === 1 ? [{ x: 0, y: 0, v: 0, pv: 1 }, { x: 14, y: 0, v: 0, pv: 1 }] : [{ x: 0, y: 0, v: 0, pv: 1 }, { x: 14, y: 0, v: 0, pv: 1 }, { x: 7, y: 9, v: 0, pv: 5, boss: 1 }];
    for (const m of mons) G[m.y][m.x] = 0; info.textContent = niv === 1 ? (txt.n1 || '') : (txt.n2 || ''); };
  const bouge = (dx, dy) => { if (fini) return; P.d = [dx, dy]; const nx = P.x + dx, ny = P.y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) return; P.x = nx; P.y = ny; G[ny][nx] = 0;
    const i = gems.findIndex(g => g[0] === nx && g[1] === ny); if (i >= 0) gems.splice(i, 1); verifie(); dessine(); };
  const feu = () => { if (!tir && !fini) tir = { x: P.x, y: P.y, d: P.d.slice() }; };
  const verifie = () => { if (mons.some(m => m.x === P.x && m.y === P.y)) { info.textContent = txt.touche || '…'; lance(); return; }
    if (!gems.length && !mons.some(m => m.boss)) { if (niv === 1) { niv = 2; lance(); } else { fini = true; info.textContent = txt.gagne || ''; setTimeout(() => fin(true), 900); } } };
  const pas = () => { if (fini) return;
    if (tir) { tir.x += tir.d[0]; tir.y += tir.d[1]; if (tir.x < 0 || tir.y < 0 || tir.x >= W || tir.y >= H || G[tir.y][tir.x]) tir = null;
      else { const m = mons.find(m => m.x === tir.x && m.y === tir.y); if (m) { m.pv--; tir = null; if (m.pv <= 0) mons.splice(mons.indexOf(m), 1); } } }
    for (const m of mons) { if (++m.v % (m.boss ? 3 : 2)) continue;   // les monstres suivent les tunnels vers le héros (le boss creuse)
      const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [m.x + a, m.y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < W && b < H && (m.boss || !G[b][a]));
      if (opts.length) { opts.sort((p, q) => Math.abs(p[0] - P.x) + Math.abs(p[1] - P.y) - Math.abs(q[0] - P.x) - Math.abs(q[1] - P.y)); [m.x, m.y] = opts[0]; if (m.boss) G[m.y][m.x] = 0; } }
    verifie(); dessine(); };
  const dessine = () => { for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { x.fillStyle = G[y][i] ? ((i + y) % 2 ? '#8a5a30' : '#7a4e28') : '#1e120a'; x.fillRect(i * C, y * C, C, C); }
    x.font = (C - 4) + 'px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const [a, b] of gems) x.fillText('💎', a * C + C / 2, b * C + C / 2 + 1);
    for (const m of mons) { x.font = (m.boss ? C + 6 : C - 4) + 'px serif'; x.fillText(m.boss ? '👹' : '🐛', m.x * C + C / 2, m.y * C + C / 2 + 1); if (m.boss) { x.fillStyle = '#e33'; x.fillRect(m.x * C, m.y * C - 3, C * m.pv / 5, 2); } }
    x.font = (C - 4) + 'px serif'; if (tir) x.fillText('🔥', tir.x * C + C / 2, tir.y * C + C / 2); x.fillText('⛏️', P.x * C + C / 2, P.y * C + C / 2 + 1); };
  const pad = H2('div', { style: 'display:flex;gap:6px;justify-content:center;margin-top:6px;flex-wrap:wrap' });
  for (const [l, f] of [['◀', () => bouge(-1, 0)], ['▲', () => bouge(0, -1)], ['▼', () => bouge(0, 1)], ['▶', () => bouge(1, 0)], ['●', feu]]) pad.append(H2('button', { textContent: l, className: 'btn', onclick: f, style: 'min-width:48px;min-height:44px;font-size:20px' }));
  const clav = e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { e.preventDefault(); bouge(...m); } else if (e.key === ' ') { e.preventDefault(); feu(); } };
  document.addEventListener('keydown', clav); const fin0 = fin; fin = ok => { document.removeEventListener('keydown', clav); fin0(ok); };
  Z.append(c, pad); lance(); dessine(); t(setInterval(pas, 260));
}
const H2 = (t, a = {}) => { const e = document.createElement(t); Object.assign(e, a); return e; };
// 17/12 : la batée : on tourne doucement avec le doigt (ou le bouton, en rythme) ; trop vite, l'or s'en va.
// 22/12 (fossiles) : la fouille. On brosse la terre (bouton ou toucher la zone) ; brosser trop vite fend l'os (3 fentes = brisé).
// 14 coups de brosse posés (pas plus d'un toutes les 0,32 s) dégagent l'os.
function fouille({ Z, info, fin }) {
  const N = 240, c = H('canvas', { width: N, height: N / 2, style: 'width:min(260px,70vw);display:block;margin:0 auto;touch-action:none;cursor:pointer;image-rendering:pixelated' }), x = c.getContext('2d');
  const b = H('button', { textContent: FOUILLE_TXT.brosse, style: 'min-height:44px;display:block;margin:8px auto 0;padding:0 18px' });
  info.textContent = FOUILLE_TXT.aide; Z.append(c, b);
  let terre = 14, fentes = 0, der = 0;
  const dessin = () => {
    x.fillStyle = '#5a3e26'; x.fillRect(0, 0, N, N / 2);
    x.fillStyle = '#efe6d0'; x.fillRect(40, 52, 160, 16); x.beginPath(); x.arc(40, 52, 14, 0, 7); x.arc(40, 68, 14, 0, 7); x.arc(200, 52, 14, 0, 7); x.arc(200, 68, 14, 0, 7); x.fill();   // l'os
    x.strokeStyle = '#7a2a20'; x.lineWidth = 3; for (let k = 0; k < fentes; k++) { x.beginPath(); x.moveTo(80 + k * 40, 50); x.lineTo(90 + k * 40, 62); x.lineTo(82 + k * 40, 72); x.stroke(); }
    for (let k = 0; k < terre * 12; k++) { x.fillStyle = k % 3 ? '#8a6a44' : '#a8845a'; x.fillRect((k * 53) % N, ((k * 29) % (N / 2)), 14, 10); }   // terre qui reste
  };
  const brosse = () => {
    const t0 = performance.now(); if (t0 - der < 320) { fentes++; info.textContent = FOUILLE_TXT.vite; } else { terre--; info.textContent = FOUILLE_TXT.bien; }
    der = t0; dessin(); if (fentes >= 3) return fin(false); if (terre <= 0) return fin(true);
  };
  c.onpointerdown = brosse; b.onclick = brosse; dessin();
}
function batee({ Z, info, fin, t }) {
  const N = 240, c = H('canvas', { width: N, height: N, style: 'width:min(240px,58vh);height:min(240px,58vh);touch-action:none;display:block;margin:0 auto;cursor:grab' }), x = c.getContext('2d'), b = H('button', { textContent: RIV_TXT.tourner, style: 'min-height:48px;min-width:140px;margin:8px auto;display:block' });
  info.textContent = RIV_TXT.aide; Z.append(c, b);
  let ang = 0, v = 0, sable = 1, or = 6, prec = null, doigt = false;
  const a = e => { const r = c.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  c.onpointerdown = e => { doigt = true; prec = a(e); try { c.setPointerCapture(e.pointerId); } catch (_) { /* sans capture */ } };
  c.onpointermove = e => { if (!doigt) return; const n = a(e); let d = n - prec; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; prec = n; v += d * .55; };
  c.onpointerup = c.onpointercancel = () => { doigt = false; };
  b.onclick = () => { v += .16; };
  t(setInterval(() => {
    v *= .9; ang += v * .35; const w = Math.abs(v);   // vitesse : bien entre .12 et .9
    if (w > .9) { or = Math.max(0, or - .07); info.textContent = RIV_TXT.vite; } else if (w > .1) { sable = Math.max(0, sable - .011); info.textContent = RIV_TXT.bien; }
    x.clearRect(0, 0, N, N); x.save(); x.translate(N / 2, N / 2); x.rotate(ang);
    const D = (r, col) => { x.fillStyle = col; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); };
    D(112, '#3a3a42'); D(106, '#6a6e78'); D(92, '#4e525c'); D(84, '#5a8ab0'); if (sable > 0) D(20 + 62 * sable, '#b89a62'); for (let k = 0; k < 26 * sable; k++) { x.fillStyle = k % 2 ? '#8a7040' : '#d8c08a'; x.fillRect(Math.cos(k * 2.4) * (k * 2.6 * sable), Math.sin(k * 2.4) * (k * 2.6 * sable), 5, 5); }
    for (let k = 0; k < Math.ceil(or); k++) { x.fillStyle = k % 2 ? '#ffe27a' : '#f2c230'; const R = 12 + k * 5; x.globalAlpha = Math.min(1, 1.15 - sable); x.fillRect(Math.cos(k * 1.9) * R, Math.sin(k * 1.9) * R, 7, 7); } x.globalAlpha = 1; x.restore();
    if (or <= 0) fin(false); else if (sable <= 0) fin(true);
  }, 40));
}
function chifoumi({ Z, info, fin, rnd, contre }) {
  let moi = 0, lui = 0; const M = ['✊', '✋', '✌️'], bat = (a, b) => (a === 0 && b === 2) || (a === 1 && b === 0) || (a === 2 && b === 1);
  info.textContent = 'Le premier à 2 manches gagne.'; const res = H('p', { className: 'info' }), row = H('div', { className: 'row' });
  M.forEach((m, i) => { const b = H('button', { textContent: m, style: 'font-size:32px;min-width:64px;min-height:56px' }); b.onclick = () => { const j = (rnd() * 3) | 0;
    if (bat(i, j)) moi++; else if (bat(j, i)) lui++; res.textContent = `${m} contre ${M[j]} — toi ${moi} · ${contre} ${lui}`; if (moi === 2) fin(true); else if (lui === 2) fin(false); }; row.appendChild(b); });
  Z.append(row, res);
}
// Morpion et puissance 4 : l'adversaire gagne s'il peut, bloque s'il voit le danger, sinon joue un peu au hasard (battable)
function morpion({ Z, info, fin, rnd }) {
  const g = Array(9).fill(''), L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const gagnant = p => L.some(l => l.every(i => g[i] === p)), libres = () => g.map((v, i) => v ? -1 : i).filter(i => i >= 0);
  const grille = H('div', { style: 'display:grid;grid-template-columns:repeat(3,64px);gap:4px' }), cases = [];
  info.textContent = 'Tu joues ⭕. Aligne 3 symboles. (Match nul : on rejoue.)';
  const coupIA = () => { for (const p of ['❌', '⭕']) for (const i of libres()) { g[i] = p; const w = gagnant(p); g[i] = ''; if (w && rnd() < (p === '❌' ? .95 : .7)) return i; } const l = libres(); return g[4] === '' && rnd() < .5 ? 4 : l[(rnd() * l.length) | 0]; };
  const maj = () => g.forEach((v, i) => { cases[i].textContent = v; });
  for (let i = 0; i < 9; i++) { const b = H('button', { style: 'width:64px;height:64px;font-size:30px' }); b.onclick = () => { if (g[i]) return; g[i] = '⭕'; maj();
    if (gagnant('⭕')) return fin(true); if (!libres().length) { g.fill(''); maj(); info.textContent = 'Match nul : on rejoue !'; return; }
    g[coupIA()] = '❌'; maj(); if (gagnant('❌')) return fin(false); if (!libres().length) { g.fill(''); maj(); info.textContent = 'Match nul : on rejoue !'; } }; cases.push(b); grille.appendChild(b); }
  Z.appendChild(grille);
}
function puissance4({ Z, info, fin, rnd }) {
  const C = 7, R = 6, g = Array.from({ length: R }, () => Array(C).fill(0));
  const pose = (c, p) => { for (let r = R - 1; r >= 0; r--) if (!g[r][c]) { g[r][c] = p; return r; } return -1; };
  const aligne = p => { for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const [a, b] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { let k = 0; while (k < 4 && g[r + a * k] && g[r + a * k][c + b * k] === p) k++; if (k === 4) return true; } return false; };
  const ok = c => !g[0][c], cols = () => [...Array(C).keys()].filter(ok);
  const coupIA = () => { for (const p of [2, 1]) for (const c of cols()) { const r = pose(c, p), w = aligne(p); g[r][c] = 0; if (w && rnd() < (p === 2 ? .95 : .75)) return c; } const l = cols(); return rnd() < .4 && ok(3) ? 3 : l[(rnd() * l.length) | 0]; };
  info.textContent = 'Tu joues 🔴. Aligne 4 jetons (ligne, colonne ou diagonale).';
  const T = H('div', { style: 'display:grid;grid-template-columns:repeat(7,40px);gap:3px' }), cell = [];
  const maj = () => { for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) cell[r * C + c].textContent = ['⚪', '🔴', '🟡'][g[r][c]]; };
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const b = H('button', { style: 'width:40px;height:40px;font-size:20px;padding:0' }); b.onclick = () => { if (!ok(c)) return; pose(c, 1); maj();
      if (aligne(1)) return fin(true); if (!cols().length) return fin(false); pose(coupIA(), 2); maj(); if (aligne(2)) return fin(false); if (!cols().length) fin(false); }; cell.push(b); T.appendChild(b); }
  maj(); Z.appendChild(T);
}
function pendu({ Z, info, fin, rnd }) {
  const mot = MOTS[(rnd() * MOTS.length) | 0], vus = new Set(); let erreurs = 0; const MAX = 7;
  const aff = H('p', { style: 'font-size:26px;letter-spacing:6px;font-weight:700' }), vies = H('p', { className: 'info' }), cl = H('div', { className: 'row', style: 'flex-wrap:wrap;gap:4px;justify-content:center;max-width:460px' });
  const maj = () => { aff.textContent = [...mot].map(l => vus.has(l) ? l : '_').join(' '); vies.textContent = '❤️'.repeat(MAX - erreurs) + '🖤'.repeat(erreurs); };
  info.textContent = 'Devine le mot (thème : le Far West et les fêtes). 7 erreurs au plus.';
  for (const l of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') { const b = H('button', { textContent: l, style: 'min-width:36px;min-height:36px;padding:2px' }); b.onclick = () => { if (vus.has(l)) return; vus.add(l); b.disabled = true;
    if (!mot.includes(l)) erreurs++; maj(); if ([...mot].every(x => vus.has(x))) fin(true); else if (erreurs >= MAX) { aff.textContent = mot; fin(false); } }; cl.appendChild(b); }
  maj(); Z.append(aff, vies, cl);
}
// Réflexe : un curseur va et vient à une vitesse au hasard ; l'arrêter dans la zone verte (3 essais, 2 réussites pour gagner)
function reflexe({ Z, info, fin, rnd, t }) {
  const W = 300, barre = H('div', { style: `position:relative;width:${W}px;height:28px;background:#5a3a2a;border-radius:8px;overflow:hidden` }), zone = H('div'), cur = H('div', { style: 'position:absolute;top:0;width:6px;height:28px;background:#fff' });
  let x = 0, v = 0, essais = 0, bons = 0, z0 = 0, zw = 0;
  const tirer = () => { zw = 34 + rnd() * 20; z0 = 20 + rnd() * (W - 40 - zw); v = (3.5 + rnd() * 5) * (rnd() < .5 ? 1 : -1); zone.style.cssText = `position:absolute;top:0;left:${z0}px;width:${zw}px;height:28px;background:#6fbf4a`; };
  const res = H('p', { className: 'info' }), stop = H('button', { textContent: '✋ STOP', className: 'primaire', style: 'min-width:140px;min-height:52px;font-size:20px' });
  info.textContent = 'Arrête le curseur dans la zone verte. 3 essais : 2 réussites pour gagner.'; tirer();
  t(setInterval(() => { x += v; if (x < 0 || x > W - 6) { v = -v; x = Math.max(0, Math.min(W - 6, x)); } cur.style.left = x + 'px'; }, 16));
  stop.onclick = () => { essais++; const ok = x + 3 >= z0 && x + 3 <= z0 + zw; if (ok) bons++; res.textContent = `${ok ? '✅' : '❌'} ${bons} réussite(s) sur ${essais}`;
    if (bons >= 2) return fin(true); if (essais - bons >= 2) return fin(false); tirer(); };
  barre.append(zone, cur); Z.append(barre, stop, res);
}
// Plus gros mangeur : 10 burgers. Ta barre d'endurance monte à une vitesse au hasard : « Manger » quand elle est dans le vert ;
// dans le rouge, tu t'étouffes (1 seconde perdue). L'adversaire mange à son rythme. Le premier qui finit gagne.
function mangeur({ Z, info, fin, rnd, t, contre }) {
  const N = 10; let moi = N, lui = N, e = 0, ve = 1 + rnd() * 1.5, bloque = 0;
  const ligne = (n, qui) => `${qui} : ${'🍔'.repeat(n)}${'·'.repeat(N - n)}`, a = H('p'), b = H('p'), barre = H('div', { style: 'position:relative;width:260px;height:22px;background:linear-gradient(90deg,#6fbf4a 0 55%,#e8c46a 55% 75%,#c0392b 75%);border-radius:6px' }), cur = H('div', { style: 'position:absolute;top:-3px;width:5px;height:28px;background:#fff' });
  const go = H('button', { textContent: '😋 Manger', className: 'primaire', style: 'min-width:140px;min-height:52px;font-size:20px' }), maj = () => { a.textContent = ligne(moi, 'Toi'); b.textContent = ligne(lui, contre); };
  info.textContent = 'Mange quand la barre est dans le vert ; dans le rouge, tu t’étouffes !';
  t(setInterval(() => { if (bloque > 0) { bloque -= 50; return; } e = Math.min(100, e + ve); cur.style.left = (e * 2.55) + 'px'; if (e >= 100) { bloque = 900; e = 0; ve = 1 + rnd() * 1.5; } }, 50));
  t(setInterval(() => { if (rnd() < .42) { lui--; maj(); if (lui <= 0) fin(false); } }, 700));
  go.onclick = () => { if (bloque > 0) return; if (e <= 75) { moi--; e = Math.max(0, e - 30); ve = 1 + rnd() * 1.5; maj(); if (moi <= 0) fin(true); } else { bloque = 1000; e = 0; info.textContent = '😵 Étouffé ! Attends un peu…'; } };
  maj(); barre.appendChild(cur); Z.append(a, b, barre, go);
}

// ---------- 04/12 : les jeux qui manquaient ----------
// Pong : ta raquette en bas (doigt, souris ou ← →), celle de l'adversaire en haut (il suit la balle, pas parfaitement). 3 points.
function pong({ Z, info, fin, rnd, t }) {
  const W = 300, H = 200, cv = H_('canvas', { width: W, height: H }), c = cv.getContext('2d'); cv.style.cssText = 'background:#1e2a1a;border-radius:8px;touch-action:none;max-width:100%';
  let px = W / 2, ax = W / 2, bx = W / 2, by = H / 2, vx = 2.2 * (rnd() < .5 ? 1 : -1), vy = 2.6, moi = 0, lui = 0, gauche = false, droite = false;
  const res = H_('p', { className: 'info' }); info.textContent = 'Ta raquette est en bas. 3 points pour gagner.';
  const bouge = e => { const r = cv.getBoundingClientRect(); px = Math.max(25, Math.min(W - 25, (e.clientX - r.left) * W / r.width)); };
  cv.addEventListener('pointermove', bouge); cv.addEventListener('pointerdown', bouge);
  const kd = e => { if (e.key === 'ArrowLeft') gauche = true; if (e.key === 'ArrowRight') droite = true; }, ku = e => { if (e.key === 'ArrowLeft') gauche = false; if (e.key === 'ArrowRight') droite = false; };
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  const relance = dir => { bx = W / 2; by = H / 2; vx = (1.8 + rnd() * 1.4) * (rnd() < .5 ? 1 : -1); vy = 2.6 * dir; };
  t(setInterval(() => {
    if (gauche) px = Math.max(25, px - 5); if (droite) px = Math.min(W - 25, px + 5);
    ax += Math.max(-2.6, Math.min(2.6, (bx - ax) * .09 + (rnd() - .5) * 1.5)); bx += vx; by += vy;
    if (bx < 4 || bx > W - 4) vx = -vx;
    if (by > H - 16 && by < H - 8 && Math.abs(bx - px) < 28 && vy > 0) { vy = -Math.min(5.5, Math.abs(vy) * 1.06); vx += (bx - px) * .06; }
    if (by < 16 && by > 8 && Math.abs(bx - ax) < 28 && vy < 0) { vy = Math.min(5.5, Math.abs(vy) * 1.06); vx += (bx - ax) * .05; }
    if (by > H) { lui++; relance(-1); } if (by < 0) { moi++; relance(1); }
    res.textContent = `Toi ${moi} · ${lui}`; if (moi >= 3 || lui >= 3) { removeEventListener('keydown', kd); removeEventListener('keyup', ku); fin(moi >= 3); }
    c.fillStyle = '#1e2a1a'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4e0b4'; c.fillRect(px - 25, H - 12, 50, 6); c.fillStyle = '#e8c46a'; c.fillRect(ax - 25, 6, 50, 6); c.beginPath(); c.arc(bx, by, 5, 0, 7); c.fillStyle = '#fff'; c.fill();
  }, 16));
  Z.append(cv, res);
}
// Picross 5 × 5 : remplis les cases d'après les nombres (lignes et colonnes) ; 3 vérifications.
function picross({ Z, info, fin, rnd }) {
  const N = 5, sol = Array.from({ length: N * N }, () => rnd() < .55), g = Array(N * N).fill(false); let essais = 3;
  const indice = cases => { const out = []; let n = 0; for (const v of cases) { if (v) n++; else if (n) { out.push(n); n = 0; } } if (n) out.push(n); return out.length ? out.join(' ') : '0'; };
  const ligne = r => sol.slice(r * N, r * N + N), col = c => sol.filter((_, i) => i % N === c);
  info.textContent = 'Remplis les cases : les nombres disent combien de cases pleines se suivent, ligne par ligne et colonne par colonne.';
  const T = H_('div', { style: `display:grid;grid-template-columns:54px repeat(${N},36px);gap:2px;align-items:center` });
  T.appendChild(H_('span'));
  for (let c = 0; c < N; c++) T.appendChild(H_('span', { textContent: indice(col(c)).split(' ').join('\n'), style: 'white-space:pre;text-align:center;font-size:12px;font-weight:700' }));
  for (let r = 0; r < N; r++) { T.appendChild(H_('span', { textContent: indice(ligne(r)), style: 'text-align:right;font-size:12px;font-weight:700;padding-right:4px' }));
    for (let c = 0; c < N; c++) { const i = r * N + c, b = H_('button', { style: 'width:36px;height:36px;padding:0' }); b.onclick = () => { g[i] = !g[i]; b.style.background = g[i] ? '#5a3a2a' : ''; }; T.appendChild(b); } }
  const res = H_('p', { className: 'info' }), v = H_('button', { textContent: '✔ Vérifier', className: 'primaire' });
  v.onclick = () => { const bon = r => ligne(r).every((x, c) => x === g[r * N + c]); if ([...Array(N).keys()].every(bon) || [...Array(N).keys()].every(r => indice(ligne(r).map((_, c) => g[r * N + c])) === indice(ligne(r))) && [...Array(N).keys()].every(c => indice(g.filter((_, i) => i % N === c)) === indice(col(c)))) return fin(true);
    essais--; res.textContent = essais ? `Pas encore… ${essais} vérification(s) restante(s).` : 'Raté !'; if (!essais) fin(false); };
  Z.append(T, v, res);
}
// Concours de pêche : 5 touches ; tire quand le bouchon plonge (dans la demi-seconde). L'adversaire en prend 2 à 4.
function peche({ Z, info, fin, rnd, t, contre }) {
  let pris = 0, lances = 0, mord = false, attente = 0; const lui = 2 + ((rnd() * 3) | 0), b = H_('div', { textContent: '🎣', style: 'font-size:56px;transition:transform .1s' }), go = H_('button', { textContent: '🪝 Ferrer !', className: 'primaire', style: 'min-width:140px;min-height:52px;font-size:20px' }), res = H_('p', { className: 'info' });
  info.textContent = `5 lancers : ferre quand le bouchon plonge (🐟). ${contre} attrapera ${lui} poissons.`;
  const lancer = () => { if (lances >= 5) return fin(pris > lui); lances++; mord = false; attente = 700 + rnd() * 2200; b.textContent = '🎣'; };
  t(setInterval(() => { if (attente > 0) { attente -= 50; if (attente <= 0) { mord = true; b.textContent = '🐟'; setTimeout(() => { if (mord) { mord = false; res.textContent = `Trop tard ! ${pris} poisson(s)`; lancer(); } }, 520); } } }, 50));
  go.onclick = () => { if (mord) { mord = false; pris++; res.textContent = `🐟 Pris ! ${pris} poisson(s)`; lancer(); } else if (attente > 0) { attente = 0; res.textContent = `Trop tôt, il s’est sauvé… ${pris} poisson(s)`; lancer(); } };
  lancer(); Z.append(b, go, res);
}
// Concours de beauté : le jury annonce un thème ; choisis la tenue, l'accessoire et la pose qui y vont le mieux.
function beaute({ Z, info, fin, rnd }) {
  const themes = ['western', 'plage', 'soirée', 'fleurs'], th = themes[(rnd() * themes.length) | 0];
  const Q = [['Tenue', [['Chemise à carreaux', 'western'], ['Maillot rayé', 'plage'], ['Costume chic', 'soirée'], ['Robe fleurie', 'fleurs']]],
    ['Accessoire', [['Chapeau de cow-boy', 'western'], ['Lunettes de soleil', 'plage'], ['Nœud papillon', 'soirée'], ['Couronne de fleurs', 'fleurs']]],
    ['Pose', [['Pouces dans la ceinture', 'western'], ['Sourire au soleil', 'plage'], ['Révérence', 'soirée'], ['Tourbillon', 'fleurs']]]];
  let k = 0, pts = 0; info.textContent = `Thème du jury : « ${th} ». Fais les bons choix (2 bons sur 3 pour gagner).`;
  const box = H_('div', { className: 'row', style: 'flex-wrap:wrap;gap:6px;justify-content:center' }), q = H_('p', { style: 'font-weight:700' });
  const montre = () => { if (k >= Q.length) return fin(pts >= 2); q.textContent = Q[k][0]; box.innerHTML = ''; for (const [n, tag] of [...Q[k][1]].sort(() => rnd() - .5)) { const b = H_('button', { textContent: n }); b.onclick = () => { if (tag === th) pts++; k++; montre(); }; box.appendChild(b); } };
  montre(); Z.append(q, box);
}
// Course (façon Track & Field) : appuie vite et en alternance sur ◀ et ▶ (ou les flèches) pour courir 100 m avant l'adversaire.
function course({ Z, info, fin, rnd, t, contre }) {
  let moi = 0, lui = 0, der = null; const v = 0.75 + rnd() * .3, pis = H_('div', { style: 'width:280px;font-size:20px' }), row = H_('div', { className: 'row' });
  info.textContent = 'Alterne ◀ ▶ le plus vite possible (ou les flèches du clavier) !';
  const pas = c => { if (c !== der) { moi += 2.2; der = c; } if (moi >= 100) fin(true); };
  const bg = H_('button', { textContent: '◀', style: 'min-width:90px;min-height:60px;font-size:26px' }), bd = H_('button', { textContent: '▶', style: 'min-width:90px;min-height:60px;font-size:26px' });
  bg.onclick = () => pas('g'); bd.onclick = () => pas('d'); const kd = e => { if (e.key === 'ArrowLeft') pas('g'); if (e.key === 'ArrowRight') pas('d'); }; addEventListener('keydown', kd);
  t(setInterval(() => { lui += v * (0.8 + rnd() * .4); if (lui >= 100) { removeEventListener('keydown', kd); fin(false); }
    const piste = p => '·'.repeat(Math.min(20, p / 5 | 0)) + '🏃' + '·'.repeat(Math.max(0, 20 - (p / 5 | 0))) + '🏁'; pis.innerHTML = `Toi : ${piste(moi)}<br>${contre} : ${piste(lui)}`; if (moi >= 100) removeEventListener('keydown', kd); }, 100));
  row.append(bg, bd); Z.append(pis, row);
}
// Lancer de coquillage (Track & Field) : élan en alternant ◀ ▶ pendant 3 secondes, puis « Lancer » au bon angle (l'aiguille oscille).
function coquillage({ Z, info, fin, rnd, t, contre }) {
  let elan = 0, der = null, phase = 'elan', angle = 0, sens = 1, temps = 3000; const record = 18 + rnd() * 12;
  const aff = H_('p', { style: 'font-size:18px' }), row = H_('div', { className: 'row' }), go = H_('button', { textContent: '🐚 Lancer !', className: 'primaire', style: 'min-width:140px;min-height:52px;font-size:20px' });
  info.textContent = `Prends de l’élan (◀ ▶ en alternance, 3 s), puis lance quand l’aiguille est près de 45°. Record de ${contre} : ${record.toFixed(1)} m.`;
  const pas = c => { if (phase !== 'elan') return; if (c !== der) { elan = Math.min(100, elan + 4); der = c; } };
  const bg = H_('button', { textContent: '◀', style: 'min-width:80px;min-height:56px;font-size:24px' }), bd = H_('button', { textContent: '▶', style: 'min-width:80px;min-height:56px;font-size:24px' });
  bg.onclick = () => pas('g'); bd.onclick = () => pas('d');
  t(setInterval(() => { if (phase === 'elan') { temps -= 50; elan = Math.max(0, elan - .6); aff.textContent = `Élan : ${'▮'.repeat(elan / 10 | 0)}${'▯'.repeat(10 - (elan / 10 | 0))}  (${Math.ceil(temps / 1000)} s)`; if (temps <= 0) phase = 'angle'; }
    else if (phase === 'angle') { angle += 2.2 * sens; if (angle > 85 || angle < 5) sens = -sens; aff.textContent = `Angle : ${angle.toFixed(0)}°  ${'—'.repeat(angle / 9 | 0)}🐚`; } }, 50));
  go.onclick = () => { if (phase !== 'angle') return; phase = 'fini'; const d = (elan / 100) * 40 * Math.sin(2 * angle * Math.PI / 180); aff.textContent = `🐚 ${d.toFixed(1)} m !`; setTimeout(() => fin(d > record), 600); };
  row.append(bg, bd); Z.append(aff, row, go);
}
const H_ = H;

// 04/12 : fléchettes. Le viseur se promène tout seul sur la cible ; on lance (3 fléchettes par tour) pour descendre de 101 à 0
// tout juste : passer sous 0 annule le tour. L'adversaire joue ensuite. Le premier à 0 gagne (au bout de 8 tours : le plus bas).
function flechettes({ Z, info, fin, rnd, t, contre }) {
  const R = 90, cv = H('canvas', { width: 2 * R + 20, height: 2 * R + 20, style: 'touch-action:none;max-width:100%' }), c = cv.getContext('2d');
  const ANN = [[9, 50], [23, 25], [41, 20], [60, 15], [78, 10], [R, 5]], pts = d => (ANN.find(([r]) => d <= r) || [0, 0])[1];
  let moi = 101, lui = 101, debut = 101, lances = 0, tour = 1, x = 0, y = 0, vx = 0, vy = 0, trous = [], bloque = false;
  const aff = H('p', { style: 'font-size:18px' }), go = H('button', { textContent: '🎯 Lancer', className: 'primaire', style: 'min-width:140px;min-height:52px;font-size:20px' });
  info.textContent = 'Descends de 101 à 0 tout juste (3 fléchettes par tour). Le viseur bouge tout seul : lance au bon moment !';
  const maj = () => { aff.textContent = `Toi : ${moi} · ${contre} : ${lui} · tour ${tour}/8 · fléchette ${lances + 1}/3`; };
  const dessin = () => { c.clearRect(0, 0, cv.width, cv.height); const o = R + 10;
    [...ANN].reverse().forEach(([r], i) => { c.fillStyle = i % 2 ? '#e8d8b0' : '#3a2a20'; c.beginPath(); c.arc(o, o, r, 0, 7); c.fill(); });
    c.fillStyle = '#c0392b'; c.beginPath(); c.arc(o, o, 12, 0, 7); c.fill();
    trous.forEach(([a, b]) => { c.fillStyle = '#4ab0e0'; c.beginPath(); c.arc(o + a, o + b, 4, 0, 7); c.fill(); });
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(o + x, o + y, 9, 0, 7); c.moveTo(o + x - 14, o + y); c.lineTo(o + x + 14, o + y); c.moveTo(o + x, o + y - 14); c.lineTo(o + x, o + y + 14); c.stroke(); };
  t(setInterval(() => { vx += (rnd() - .5) * 1.6; vy += (rnd() - .5) * 1.6; vx *= .96; vy *= .96; x += vx; y += vy;
    if (Math.hypot(x, y) > R) { x *= .97; y *= .97; vx = -vx * .6; vy = -vy * .6; } dessin(); }, 30));
  const finTour = () => { lances = 0; trous = []; bloque = true;
    let s = lui, d = 3;   // l'adversaire : vise ce qu'il lui faut, rate souvent un peu
    while (d--) { const vise = Math.min(50, s), got = rnd() < .45 ? vise : [5, 10, 15, 20, 25, 0][(rnd() * 6) | 0]; if (s - got < 0) { s = lui; break; } s -= got; if (s === 0) break; }
    lui = s; maj();
    setTimeout(() => { bloque = false; if (lui === 0) return fin(false); if (++tour > 8) return fin(moi < lui); debut = moi; maj(); }, 700); };
  go.onclick = () => { if (bloque) return; const p = pts(Math.hypot(x, y)); trous.push([x, y]); lances++;
    if (moi - p < 0) { moi = debut; aff.textContent = `💥 ${p} : trop ! Le tour est annulé (${moi}).`; return setTimeout(finTour, 600); }
    moi -= p; if (moi === 0) { maj(); return fin(true); }
    if (lances >= 3) { maj(); return setTimeout(finTour, 400); } maj(); };
  maj(); Z.append(cv, aff, go);
}

// 24/12 : les leçons de tir de Jojo : 5 bouteilles sur la barrière, un viseur qui glisse ; 7 balles pour les toucher toutes
function bouteilles({ Z, info, fin, t, sfx = () => {} }) {
  const W = 300, Hh = 120, cv = H('canvas', { width: W, height: Hh, style: 'touch-action:none;max-width:100%;image-rendering:pixelated' }), c = cv.getContext('2d');
  const B = [0, 1, 2, 3, 4].map(i => ({ x: 34 + i * 58, ok: true, chute: 0 })); let vx = 0, dir = 1, balles = 7, touches = 0, fini = false;
  const aff = H('p', { style: 'font-size:18px' }), go = H('button', { textContent: JOJO_TXT.jeuTirer, className: 'primaire', style: 'min-width:140px;min-height:52px;font-size:20px' });
  const maj = m => { aff.textContent = (m ? m + ' · ' : '') + fill(JOJO_TXT.jeuEtat, { b: touches, m: balles }); };
  info.textContent = JOJO_TXT.jeuInfo;
  const dessin = () => { c.fillStyle = '#e8b86a'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#b07a3e'; c.fillRect(0, 84, W, 36);
    c.fillStyle = '#6a4024'; c.fillRect(0, 76, W, 8); for (let x = 10; x < W; x += 58) c.fillRect(x, 70, 6, 50);
    for (const b of B) { if (!b.ok && b.chute > 6) continue; const y = 46 + b.chute * 4; c.save(); c.translate(b.x, y); c.rotate(b.chute * .25); c.fillStyle = b.ok ? '#3a8a5a' : '#6ac08a'; c.fillRect(-6, 0, 12, 28); c.fillRect(-3, -10, 6, 10); c.fillStyle = '#e8e0c8'; c.fillRect(-5, 10, 10, 8); c.restore(); }
    c.strokeStyle = '#7a1a14'; c.lineWidth = 2; c.beginPath(); c.arc(vx, 58, 11, 0, 7); c.moveTo(vx - 16, 58); c.lineTo(vx + 16, 58); c.moveTo(vx, 42); c.lineTo(vx, 74); c.stroke(); };
  t(setInterval(() => { if (fini) return; vx += dir * 3.2; if (vx > W - 10 || vx < 10) dir = -dir; for (const b of B) if (!b.ok && b.chute <= 6) b.chute += .5; dessin(); }, 30));
  go.onclick = () => { if (fini || balles <= 0) return; balles--; sfx('tir'); const b = B.find(b => b.ok && Math.abs(b.x - vx) < 9); if (b) setTimeout(() => sfx('verre'), 60);
    if (b) { b.ok = false; touches++; maj(JOJO_TXT.jeuTouche); } else maj(JOJO_TXT.jeuRate);
    if (touches >= 5) { fini = true; setTimeout(() => fin(true), 500); } else if (balles <= 0) { fini = true; setTimeout(() => fin(false), 500); } };
  maj(); Z.append(cv, aff, go); dessin();
}

// 04/12 : ticket à gratter. Le gain est déjà tiré (systems/grattage.js) : on gratte au doigt pour le découvrir.
function grattage({ Z, info, fin, gain }) {
  const W = 260, Hh = 110, cv = H('canvas', { width: W, height: Hh, style: 'touch-action:none;border-radius:10px;background:#f4e4b0' }), c = cv.getContext('2d');
  const dessous = H('div', { style: `position:relative;width:${W}px;height:${Hh}px` }), txt = H('div', { textContent: gain ? `${gain} $` : 'Perdu', style: `position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:44px;font-weight:bold;color:${gain >= 100 ? '#c0392b' : '#3a2a20'};background:#f4e4b0;border-radius:10px` });
  cv.style.position = 'absolute'; cv.style.inset = '0'; cv.style.background = 'transparent';
  c.fillStyle = '#9a9aa0'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#7a7a80'; c.font = 'bold 18px sans-serif'; c.textAlign = 'center'; c.fillText('🪙 GRATTE ICI 🪙', W / 2, Hh / 2 + 6);
  info.textContent = 'Gratte la zone grise du doigt. Gains possibles : 5, 10, 30, 50, 100… et même 500 $ !';
  let fini = false, appuye = false;
  const vu = () => { const d = c.getImageData(0, 0, W, Hh).data; let n = 0; for (let i = 3; i < d.length; i += 16) if (d[i] < 50) n++; return n / (d.length / 16); };
  const gr = e => { if (fini) return; const r = cv.getBoundingClientRect(), p = e.touches ? e.touches[0] : e; c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc((p.clientX - r.left) * W / r.width, (p.clientY - r.top) * Hh / r.height, 16, 0, 7); c.fill();
    if (vu() > .55) { fini = true; c.clearRect(0, 0, W, Hh); setTimeout(() => fin(gain > 0), 700); } };
  cv.onpointerdown = e => { appuye = true; gr(e); }; cv.onpointermove = e => { if (appuye) gr(e); }; cv.onpointerup = cv.onpointerleave = () => { appuye = false; };
  const tout = H('button', { textContent: 'Tout gratter' }); tout.onclick = () => { if (fini) return; fini = true; c.clearRect(0, 0, W, Hh); setTimeout(() => fin(gain > 0), 700); };
  dessous.append(txt, cv); Z.append(dessous, tout);
}
