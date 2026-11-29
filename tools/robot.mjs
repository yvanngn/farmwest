// 26/11 (demande de l'utilisateur : le jeu ne répondait plus au toucher) : un « robot » qui joue n'importe comment.
// Il ouvre le jeu dans Chrome sans écran, en téléphone tenu en paysage puis en portrait, lance une partie, se téléporte
// dans chaque zone (mode test) et y touche l'écran au hasard (tapes, joystick, boutons, bulles) pendant un moment.
// Échec si une erreur est notée par le jeu (ferme_erreurs), si une exception s'échappe, ou si la boucle du jeu s'arrête.
// Lancer : node tools/robot.mjs [tours=4] [graine=7]   (Chrome : variable CHROME, sinon google-chrome / chromium)
import { spawn, execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, normalize } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname, ROUNDS = +(process.argv[2] || 4);
let seed = +(process.argv[3] || 7);
const TOUCHES = 8;   // 28/11 : touchers par zone (20 → 8) et 4 zones par orientation dans l'Action : ~30 s au lieu de ~5 min
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

const srv = createServer(async (q, r) => {
  const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  try { const b = await readFile(join(ROOT, p === '/' ? 'play.html' : p)); r.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); r.end(b); }
  catch { r.writeHead(404); r.end(); }
}).listen(0);
const PORT = srv.address().port;
const chromeBin = process.env.CHROME || ['google-chrome', 'chromium', 'chromium-browser'].find(b => { try { execSync('command -v ' + b, { stdio: 'ignore' }); return true; } catch { return false; } });
if (!chromeBin) { console.log('robot : Chrome introuvable, test ignoré'); process.exit(0); }
const prof = mkdtempSync(join(tmpdir(), 'farmwest-robot-'));
const ch = spawn(chromeBin, ['--headless=new', '--no-sandbox', '--remote-debugging-port=0', '--user-data-dir=' + prof, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((ok, ko) => { let buf = ''; ch.stderr.on('data', d => { buf += d; const m = /DevTools listening on (ws:\/\/\S+)/.exec(buf); if (m) ok(m[1]); }); setTimeout(() => ko(new Error('Chrome ne démarre pas')), 20000); });
const port = new URL(wsUrl).port;
const tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
let id = 0; const pend = {}, escaped = [];
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } if (m.method === 'Runtime.exceptionThrown') escaped.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => (await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result?.result?.value;
const touch = (type, pts) => send('Input.dispatchTouchEvent', { type, touchPoints: pts });

let fails = 0;
for (const [W, H] of [[860, 400], [412, 860]]) {
  escaped.length = 0;
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await send('Runtime.enable');
  await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/play.html?debug` }); await sleep(3500);
  await ev(`localStorage.clear()`); await send('Page.reload'); await sleep(2500);
  await ev(`(()=>{const e=document.querySelector('#ovTitle');e.click();e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}))})()`); await sleep(800);
  await sleep(600); await ev(`[...document.querySelectorAll('#titleMenu button')].find(b=>/nouvelle|commencer/i.test(b.textContent))?.click()`); await sleep(800);
  await ev(`[...document.querySelectorAll('button')].find(b=>/solo/i.test(b.textContent))?.click()`); await sleep(800);
  await ev(`document.querySelector('#iName').value='Yvan'; document.querySelector('#bStart').click()`); await sleep(1800);
  await ev(`document.querySelector('#bIntroSkip')?.click()`); await sleep(1800);
  const scenes = await ev(`(async()=>{const g=window.__g; if(!g) return null; g.S.name='Yvan'; const A=await import('./src/systems/admin.js'); A.setAdmin(g,true); const s=await import('./src/world/scenes.js'); return Object.keys(s.SCENES).filter(k=>!k.includes('@')&&!k.startsWith('farm:'))})()`);
  if (!scenes) { console.log(`✗ ${W}×${H} : la partie n'a pas démarré`); fails++; continue; }
  for (let round = 0; round < ROUNDS; round++) {
    const sc = scenes[Math.floor(rnd() * scenes.length)];
    await ev(`(async()=>{const g=window.__g,A=await import('./src/systems/admin.js'),C=await import('./src/systems/actions.js'); document.querySelectorAll('.overlay.on').forEach(o=>{ if(o.id!=='ovTitle') o.classList.remove('on')}); A.teleport(g,'${sc}',C.enterScene)})()`);
    for (let i = 0; i < TOUCHES; i++) {
      if (rnd() < .3) { const x = 90, y = H - 120; await touch('touchStart', [{ x, y }]); await touch('touchMove', [{ x: x + (rnd() - .5) * 120, y: y + (rnd() - .5) * 120 }]); await sleep(250); await touch('touchEnd', []); }
      else { const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H); await touch('touchStart', [{ x, y }]); await touch('touchEnd', []); }
      await sleep(50);
    }
  }
  const errs = JSON.parse(await ev(`localStorage.getItem('ferme_erreurs')`) || '[]');
  const f0 = await ev(`window.__g.frames`); await sleep(1500); const alive = (await ev(`window.__g.frames`)) > f0;   // la boucle du jeu tourne encore
  const frozen = await ev(`(()=>{const g=window.__g; const n0=g.S.minute; return n0})()`) == null;
  const ok = alive && !frozen && !errs.length && !escaped.length;
  console.log(`${ok ? '✓' : '✗'} ${W}×${H} : ${ROUNDS} zones, ${ROUNDS * TOUCHES} touchers${alive ? '' : ' — LA BOUCLE DU JEU EST ARRÊTÉE'}`);
  for (const e of errs) console.log('  erreur :', e.where, e.msg.split('\n').slice(0, 3).join(' | '));
  for (const e of escaped.slice(0, 5)) console.log('  exception :', String(e).split('\n').slice(0, 3).join(' | '));
  if (!ok) fails++;
}
ws.close(); ch.kill(); srv.close(); try { rmSync(prof, { recursive: true, force: true }); } catch { /* rien */ }
process.exit(fails ? 1 : 0);
