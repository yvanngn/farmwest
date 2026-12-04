// 04/12 (chantier qualité, lot Q1) : lanceur Chrome commun aux outils (robot, perf, joueur, test à deux).
// Pilote Chrome sans écran par le protocole DevTools (CDP), sans dépendance. Rien ici n'est chargé par le jeu.
// Fiabilité : jusqu'à 3 essais si Chrome ne démarre pas (cause des échecs « Chrome ne démarre pas » dans l'Action),
// options qui évitent les plantages en conteneur (/dev/shm trop petit, GPU absent), profil temporaire effacé à la fin.
import { spawn, execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, normalize } from 'node:path';

export const ROOT = new URL('../..', import.meta.url).pathname;
export const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg' };

/** Petit serveur de fichiers du jeu (play.html par défaut). Compte les octets servis (mesure réseau). */
export function serveGame(root = ROOT) {
  const stats = { bytes: 0, files: 0, reset() { this.bytes = 0; this.files = 0; } };
  const srv = createServer(async (q, r) => {
    const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    try { const b = await readFile(join(root, p === '/' ? 'play.html' : p)); stats.bytes += b.length; stats.files++; r.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); r.end(b); }
    catch { r.writeHead(404); r.end(); }
  }).listen(0);
  return { port: srv.address().port, stats, close: () => srv.close() };
}

export function findChrome() {
  return process.env.CHROME || ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'].find(b => { try { execSync('command -v ' + b, { stdio: 'ignore' }); return true; } catch { return false; } });
}

async function launchOnce(bin, timeoutMs) {
  const prof = mkdtempSync(join(tmpdir(), 'farmwest-chrome-'));
  const ch = spawn(bin, ['--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--mute-audio', '--autoplay-policy=no-user-gesture-required',
    '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows',   // (le jeu tourne à pleine vitesse même hors de vue)
    '--remote-debugging-port=0', '--user-data-dir=' + prof, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const cleanup = () => { try { ch.kill('SIGKILL'); } catch { /* déjà fermé */ } try { rmSync(prof, { recursive: true, force: true }); } catch { /* rien */ } };
  try {
    const wsUrl = await new Promise((ok, ko) => {
      let buf = ''; const t = setTimeout(() => ko(new Error('Chrome ne démarre pas (délai dépassé)')), timeoutMs);
      ch.stderr.on('data', d => { buf += d; const m = /DevTools listening on (ws:\/\/\S+)/.exec(buf); if (m) { clearTimeout(t); ok(m[1]); } });
      ch.on('exit', c => { clearTimeout(t); ko(new Error('Chrome s\'est arrêté au démarrage (code ' + c + ')')); });
    });
    const port = new URL(wsUrl).port;
    let tabs = [];
    for (let i = 0; i < 20 && !tabs.some(t => t.type === 'page'); i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { /* pas encore prêt */ } if (!tabs.some(t => t.type === 'page')) await sleep(250); }
    const page = tabs.find(t => t.type === 'page'); if (!page) throw new Error('Chrome : aucun onglet');
    return { ch, port, page, cleanup };
  } catch (e) { cleanup(); throw e; }
}

/** Ouvre une connexion CDP à un onglet. Renvoie send / ev / on / newTab / close. */
async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl); await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = () => ko(new Error('CDP : connexion refusée')); });
  let id = 0; const pend = {}, handlers = {};
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } if (m.method) for (const h of handlers[m.method] || []) h(m.params); };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async x => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error('page : ' + (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text)); return r.result?.result?.value; };
  const on = (method, h) => (handlers[method] = handlers[method] || []).push(h);
  return { send, ev, on, ws };
}

/**
 * Lance Chrome (3 essais). Renvoie { tab, newTab(), close() } ; tab = { send, ev, on }.
 * Si Chrome est introuvable : renvoie null (l'appelant décide d'ignorer le test).
 */
export async function launchChrome({ tries = 3, timeoutMs = 30000 } = {}) {
  const bin = findChrome(); if (!bin) return null;
  let last;
  for (let k = 1; k <= tries; k++) {
    try {
      const c = await launchOnce(bin, timeoutMs);
      const tab = await connect(c.page.webSocketDebuggerUrl);
      const tabsOpen = [tab];
      const newTab = async () => { const t = await (await fetch(`http://127.0.0.1:${c.port}/json/new?about:blank`, { method: 'PUT' })).json(); const x = await connect(t.webSocketDebuggerUrl); tabsOpen.push(x); return x; };
      return { tab, newTab, close: () => { for (const t of tabsOpen) try { t.ws.close(); } catch { /* rien */ } c.cleanup(); } };
    } catch (e) { last = e; console.log(`Chrome : essai ${k}/${tries} raté (${e.message})`); await sleep(1500 * k); }
  }
  throw last;
}

/** Téléphone émulé (paysage par défaut), toucher activé. cpu = facteur de ralentissement du processeur. */
export async function phone(tab, { w = 860, h = 400, dpr = 1, cpu = 1 } = {}) {
  await tab.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile: true });
  await tab.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  if (cpu > 1) await tab.send('Emulation.setCPUThrottlingRate', { rate: cpu });
}

/** Nouvelle partie solo en mode test (joueur « Yvan »), intro passée. Renvoie la liste des zones, ou null. */
export async function newSoloGame(tab, port, { name = 'Yvan', stats = null } = {}) {
  await tab.send('Runtime.enable');
  await tab.send('Page.enable');
  await tab.send('Page.navigate', { url: `http://127.0.0.1:${port}/play.html?debug` }); await sleep(3500);
  await tab.ev(`localStorage.clear()`); await tab.send('Network.enable').catch(() => {}); await tab.send('Network.setCacheDisabled', { cacheDisabled: true }).catch(() => {});
  if (stats) stats.reset();   // on ne compte que le vrai chargement (après la remise à zéro), sans cache : un premier lancement sur un téléphone
  await tab.send('Page.reload'); await sleep(2500);
  await tab.send('Network.setCacheDisabled', { cacheDisabled: false }).catch(() => {});
  await tab.ev(`(()=>{const e=document.querySelector('#ovTitle');if(!e)return;e.click();e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}))})()`); await sleep(1400);
  await tab.ev(`[...document.querySelectorAll('#titleMenu button')].find(b=>/nouvelle|commencer/i.test(b.textContent))?.click()`); await sleep(800);
  await tab.ev(`[...document.querySelectorAll('button')].find(b=>/solo/i.test(b.textContent))?.click()`); await sleep(800);
  await tab.ev(`(()=>{const i=document.querySelector('#iName'); if(i) i.value=${JSON.stringify(name)}; document.querySelector('#bStart')?.click()})()`); await sleep(1800);
  await tab.ev(`document.querySelector('#bIntroSkip')?.click()`); await sleep(1800);
  return tab.ev(`(async()=>{const g=window.__g; if(!g) return null; g.S.name=${JSON.stringify(name)}; const A=await import('./src/systems/admin.js'); A.setAdmin(g,true); const s=await import('./src/world/scenes.js'); return Object.keys(s.SCENES).filter(k=>!k.includes('@')&&!k.startsWith('farm:'))})()`);
}

/** Téléporte le joueur dans une zone (mode test) et ferme les fenêtres ouvertes. */
export const teleport = (tab, sc) => tab.ev(`(async()=>{const g=window.__g,A=await import('./src/systems/admin.js'),C=await import('./src/systems/actions.js'); document.querySelectorAll('.overlay.on').forEach(o=>{ if(o.id!=='ovTitle') o.classList.remove('on')}); A.teleport(g,${JSON.stringify(sc)},C.enterScene)})()`);
