// 24/12 : profil du processeur (fonctions les plus coûteuses) dans une zone, joueur qui marche. Hors jeu.
// Lancer : node tools/profil.mjs [zone] [secondes]
import { launchChrome, serveGame, phone, newSoloGame, teleport, sleep } from './lib/chrome.mjs';
const zone = process.argv[2] || 'rondpoint', secs = +(process.argv[3] || 6);
const srv = serveGame(), chrome = await launchChrome(); if (!chrome) process.exit(0);
const T = chrome.tab; await phone(T, { w: 860, h: 400, dpr: 2.625, cpu: 1 });
await newSoloGame(T, srv.port, { stats: srv.stats }); await teleport(T, zone); await sleep(1500);
await T.send('Profiler.enable'); await T.send('Profiler.setSamplingInterval', { interval: 200 }); await T.send('Profiler.start');
const key = (code, type) => T.send('Input.dispatchKeyEvent', { type, key: code, code, windowsVirtualKeyCode: { ArrowLeft: 37, ArrowRight: 39 }[code] });
const t0 = Date.now(); let k = 0; while (Date.now() - t0 < secs * 1000) { const c = k++ % 2 ? 'ArrowLeft' : 'ArrowRight'; await key(c, 'keyDown'); await sleep(1200); await key(c, 'keyUp'); }
const { profile } = (await T.send('Profiler.stop')).result;
const self = new Map(), byId = new Map(profile.nodes.map(n => [n.id, n])), dt = profile.timeDeltas; const cnt = new Map();
profile.samples.forEach((id, i) => cnt.set(id, (cnt.get(id) || 0) + (dt[i] || 0)));
let tot = 0; for (const [id, t] of cnt) { const n = byId.get(id), f = n.callFrame, kk = (f.functionName || '(anon)') + ' ' + f.url.split('/').slice(-2).join('/') + ':' + (f.lineNumber + 1); self.set(kk, (self.get(kk) || 0) + t); tot += t; }
console.log(zone, 'total ms', Math.round(tot / 1000));
for (const [k2, t] of [...self].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log((100 * t / tot).toFixed(1).padStart(5) + '%', k2);
chrome.close(); srv.close(); process.exit(0);
