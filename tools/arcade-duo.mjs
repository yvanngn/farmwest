// 26/11 (demande de l'utilisateur) : test de bout en bout de Farm Ball à deux. Deux navigateurs (un par joueur), leurs messages
// réseau relayés de l'un à l'autre comme le ferait le serveur. Vérifie : mise en relation, paiement, gestes du 2e joueur
// chez l'hôte, son tir, la fin vue du bon côté, le gain, et le départ du 2e joueur en cours de match (un bot le remplace).
// Lancer : node tools/arcade-duo.mjs
import { spawn } from 'node:child_process'; import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, extname } from 'node:path';
const ROOT = new URL('..', import.meta.url).pathname, sleep = ms => new Promise(r => setTimeout(r, ms));
const TY = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.webmanifest': 'application/json' };
const srv = createServer(async (q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); try { const b = await readFile(join(ROOT, p === '/' ? 'play.html' : p)); r.writeHead(200, { 'content-type': TY[extname(p)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0);
const PORT = srv.address().port;
import { execSync } from 'node:child_process';
const BIN = process.env.CHROME || ['google-chrome', 'chromium', 'chromium-browser'].find(b => { try { execSync('command -v ' + b, { stdio: 'ignore' }); return true; } catch { return false; } });
if (!BIN) { console.log('arcade à deux : Chrome introuvable, test ignoré'); process.exit(0); }
const fails = []; const check = (ok, what) => { console.log((ok ? '✓ ' : '✗ ') + what); if (!ok) fails.push(what); };
async function chrome() {
  const prof = mkdtempSync(join(tmpdir(), 'duo-'));
  const ch = spawn(BIN, ['--headless=new', '--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--remote-debugging-port=0', '--user-data-dir=' + prof, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise(ok => { let b = ''; ch.stderr.on('data', d => { b += d; const m = /DevTools listening on (ws:\/\/\S+)/.exec(b); if (m) ok(m[1]); }); });
  return { ch, port: new URL(wsUrl).port };
}
async function tab() {
  const C = await chrome(), t = (await (await fetch(`http://127.0.0.1:${C.port}/json`)).json()).find(x => x.type === 'page');
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; }); let id = 0; const pend = {}, errs = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async x => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); return r.result?.result?.value; };
  await send('Runtime.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 860, height: 400, deviceScaleFactor: 1, mobile: true });
  await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/play.html?debug` }); await sleep(3500);
  return { ev, send, errs, ch: C.ch };
}
const A = await tab(), B = await tab();
for (const [P, name, uid] of [[A, 'Yvan', 'uA'], [B, 'Lou', 'uB']]) {
  await P.ev(`localStorage.clear()`); await P.send('Page.reload'); await sleep(3500);
  await P.ev(`(()=>{const e=document.querySelector('#ovTitle');e.click();e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}))})()`); await sleep(800);
  await P.ev(`[...document.querySelectorAll('#titleMenu button')].find(b=>/nouvelle|commencer/i.test(b.textContent))?.click()`); await sleep(800);
  await P.ev(`[...document.querySelectorAll('button')].find(b=>/solo/i.test(b.textContent))?.click()`); await sleep(800);
  await P.ev(`document.querySelector('#iName').value='${name}'; document.querySelector('#bStart').click()`); await sleep(2500);
  await P.ev(`document.querySelector('#bIntroSkip')?.click()`); await sleep(2500);
  await P.ev(`(()=>{const g=window.__g; g.uid='${uid}'; g.S.name='${name}'; g.S.money=50; g.S.game={mode:'multi',id:'p',code:'FERME-TEST'}; window.__out=[]; g.bus.on('net', m=>{ if(m.event==='arcade') window.__out.push(m.payload) })})()`);
}
let relay = true; (async () => { while (relay) { for (const [F, T] of [[A, B], [B, A]]) { const msgs = await F.ev(`(()=>{const o=window.__out||[]; window.__out=[]; return JSON.stringify(o)})()`); for (const m of JSON.parse(msgs || '[]')) await T.ev(`window.__g.bus.emit('arcadeNet', ${JSON.stringify(m)})`); } await sleep(30); } })();
await A.ev(`(()=>{window.__g.bus.emit('arcade','multi'); (document.querySelector('#apList [data-ch=toi]').click(), document.querySelector('#apCard [data-go]')?.click())})()`); await sleep(2500);
{ const s = await A.ev(`(()=>{const s=window.__arcade.st(); return {waiting:s.waiting, G:!!s.G}})()`); check(s.waiting && !s.G, 'le 1er joueur attend à la borne'); }
await B.ev(`(()=>{window.__g.bus.emit('arcade','multi'); (document.querySelector('#apList [data-ch=toi]').click(), document.querySelector('#apCard [data-go]')?.click())})()`); await sleep(4000);
const sa = await A.ev(`(()=>{const s=window.__arcade.st(); return {mode:s.mode, peer:s.peer, G:!!s.G, money:window.__g.S.money}})()`), sb = await B.ev(`(()=>{const s=window.__arcade.st(); return {mode:s.mode, peer:s.peer, G:!!s.G, money:window.__g.S.money}})()`);
check(sa.mode === 'host' && sb.mode === 'guest' && sa.G && sb.G && sa.peer === 'uB' && sb.peer === 'uA', 'les deux joueurs sont mis en relation (hôte et 2e joueur)');
check(sa.money === 48 && sb.money === 48, 'chacun a payé 2 $');
// 28/11 : les bots peuvent marquer 2 buts en quelques secondes et finir le match avant les vérifications (vu dans l'Action) :
// chez l'hôte, le score reste à 0-0 tant que le test ne passe pas à la fin du match (window.__fin).
await A.ev(`(()=>{ window.__fin=0; clearInterval(window.__score0); window.__score0=setInterval(()=>{ const G=(window.__arcade.st()||{}).G; if (!window.__fin && G && !G.over) G.score=[0,0]; }, 10); })()`);
{ const t0 = await A.ev(`window.__arcade.st().G.t`); await sleep(1000); check(await A.ev(`window.__arcade.st().G.t`) > t0 + .5, 'le match avance chez l’hôte'); }
// B pousse « vers le haut » de son écran pendant 1,5 s → chez A, le rouge n°3 descend
const yA0 = await A.ev(`window.__arcade.st().G.bs[3].y`);
await B.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38 }); await sleep(1500); await B.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38 });
const yA1 = await A.ev(`window.__arcade.st().G.bs[3].y`), yB1 = await B.ev(`window.__arcade.st().G.bs[3].y`);
check(yA1 > yA0 + .5, 'les gestes du 2e joueur le font avancer chez l’hôte (vers le bas du terrain : son « haut »)');
check(Math.abs(yB1 - yA1) < .8, 'chez le 2e joueur, sa position suit celle de l’hôte');
// B tire : chez A, un tir rouge apparaît.
// 28/11 (test consolidé) : le tir était parfois refusé par le jeu, pas perdu par le réseau — après 1,5 s de course, le rouge n°3
// pouvait tenir le ballon (le bouton fait alors une passe), être sonné, KO, en recharge, ou un bot venait de marquer (pause après le but) ; et un tir qui touche vite
// disparaissait avant d'être lu (adversaire collé au tireur). Désormais : (1) chez l'hôte, le tireur est remis libre, au centre, adversaires écartés un instant, (2) les tirs sont
// relus dans la page toutes les 4 ms (un tir vit au moins plusieurs images), (3) le geste est refait jusqu'à 3 fois si rien n'est parti.
const SWIPE = `(()=>{const b=document.querySelector('#arcAtk'), r=b.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2, o=(t,dx)=>b.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:7,clientX:x+dx,clientY:y}));
  o('pointerdown',0); o('pointermove',30); o('pointermove',60); o('pointerup',60);})()`;
const FREE = id => `(()=>{const G=window.__arcade.st().G, b=G.bs[${id}]; if (G.pause>0) { G.pause=0; } for (const o of G.bs) if (o.team!==b.team) o.ko=1.5; b.x=7.5; b.y=12.5; b.ko=0; b.st=0; b.cd=0; if (G.ball.holder===${id}) G.ball.holder=null;
  window.__shot=null; clearInterval(window.__spy);   // G.shots est remplacé à chaque image : on le relit souvent, dans la page
  window.__spy=setInterval(()=>{const s=(window.__arcade.st().G||{shots:[]}).shots.find(s=>s.from===${id}); if (s && s.vx!==undefined) { window.__shot={vx:s.vx, vy:s.vy}; clearInterval(window.__spy); }}, 4);
  return true})()`;
async function tirVu(P, id, geste) {   // remet le tireur libre, fait le geste (jusqu'à 3 fois), renvoie la vitesse du tir vu chez l'hôte
  for (let essai = 0; essai < 3; essai++) {
    await A.ev(FREE(id)); await sleep(120); await P.ev(geste);
    for (let k = 0; k < 40; k++) { const s = await A.ev(`window.__shot`); if (s) return s; await sleep(50); }
    console.log('  (tir du n°' + id + ', essai ' + (essai + 1) + ' : rien n’est parti, on recommence)', await A.ev(`(()=>{const G=window.__arcade.st().G; if(!G) return 'pas de match'; const b=G.bs[${id}]; return JSON.stringify({over:G.over,pause:G.pause,t:G.t,score:G.score,human:b.human,holder:G.ball.holder,ch:b.ch,cd:b.cd,ko:b.ko})})()`));
  }
  return null;
}
const seen = await tirVu(B, 3, SWIPE);
check(!!seen, 'le tir du 2e joueur part chez l’hôte');
check(seen && seen.vx < -5 && Math.abs(seen.vy) < 2, 'il part dans la direction visée en glissant (vers la gauche du terrain, vu de l’hôte)');
await sleep(700);
const mine = await tirVu(A, 0, `(()=>{const b=document.querySelector('#arcAtk'), r=b.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2, o=(t,dx,dy)=>b.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:8,clientX:x+dx,clientY:y+dy}));
  o('pointerdown',0,0); o('pointermove',40,-40); o('pointerup',40,-40);})()`);
check(mine && mine.vx > 3 && mine.vy < -3, 'l’hôte vise lui aussi en glissant (en haut à droite)');
// fin : A marque deux fois
await A.ev(`(()=>{window.__fin=1; const G=window.__arcade.st().G; G.score=[1,0]; G.pause=0; G.ball.holder=null; G.ball.x=7.5; G.ball.y=.05; G.ball.vx=0; G.ball.vy=0;})()`); await sleep(1200);
{ const oa = await A.ev(`(()=>{const s=window.__arcade.st(); return s.G ? s.G.over : 'fermé'})()`), ob = await B.ev(`(()=>{const s=window.__arcade.st(); return s.G ? s.G.over : 'fermé'})()`); check(oa === 'win' && ob === 'lose', 'la fin est vue du bon côté (hôte gagne, 2e joueur perd)'); }
await sleep(3500);
check(await A.ev(`window.__g.S.money`) === 52 && await B.ev(`window.__g.S.money`) === 48, 'le gagnant reçoit 4 $');
await A.ev(`(()=>{window.__g.bus.emit('arcade','multi'); (document.querySelector('#apList [data-ch=toi]').click(), document.querySelector('#apCard [data-go]')?.click())})()`); await sleep(1500); await B.ev(`(()=>{window.__g.bus.emit('arcade','multi'); (document.querySelector('#apList [data-ch=toi]').click(), document.querySelector('#apCard [data-go]')?.click())})()`); await sleep(3000);
check(await A.ev(`window.__arcade.st().mode`) === 'host', 'un 2e match se lance');
await A.ev(`window.__fin=0`);   // 2e match : score gelé à 0-0 lui aussi
await B.ev(`document.querySelector('#arcQuit').click()`); await sleep(1500);
{ const s = await A.ev(`(()=>{const s=window.__arcade.st(); return {G:!!s.G, bot:s.G && !s.G.bs[3].human2, t:s.G && s.G.t}})()`); await sleep(800); const t2 = await A.ev(`window.__arcade.st().G && window.__arcade.st().G.t`); check(s.G && s.bot && t2 > s.t, 'le 2e joueur quitte : un bot le remplace, le match continue'); }
// 27/11 (soir) : défi au Farm Ball depuis les émojis : A défie B, B accepte, duel à deux
await A.ev(`document.querySelector('#arcQuit').click()`); await sleep(1500);
await A.ev(`(()=>{window.__g.bus.emit('ballDuel','uB'); (document.querySelector('#apList [data-ch=igor]')?.click(), document.querySelector('#apCard [data-go]')?.click()) || (document.querySelector('#apList [data-ch=toi]').click(), document.querySelector('#apCard [data-go]')?.click())})()`); await sleep(1500);
await B.ev(`(()=>{const b=[...document.querySelectorAll('#dlgChoices [data-c]')].find(b=>/Accepter/.test(b.textContent)); b && b.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}))})()`); await sleep(800);
await B.ev(`(document.querySelector('#apList [data-ch=toi]').click(), document.querySelector('#apCard [data-go]')?.click())`); await sleep(3500);
{ const a = await A.ev(`(()=>{const s=window.__arcade.st(); return {mode:s.mode, duel:!!(s.G&&s.G.duel), n:s.G&&s.G.bs.length}})()`), b = await B.ev(`(()=>{const s=window.__arcade.st(); return {mode:s.mode, duel:!!(s.G&&s.G.duel)}})()`);
  check(a.duel && b.duel && a.n === 2 && ((a.mode === 'host' && b.mode === 'guest') || (a.mode === 'guest' && b.mode === 'host')), 'défi depuis les émojis : duel à deux lancé'); }
check(!(await A.ev(`localStorage.getItem('ferme_erreurs')`)) && !(await B.ev(`localStorage.getItem('ferme_erreurs')`)) && !A.errs.length && !B.errs.length, 'aucune erreur chez les deux joueurs');
relay = false; A.ch.kill(); B.ch.kill(); srv.close(); process.exit(fails.length ? 1 : 0);
