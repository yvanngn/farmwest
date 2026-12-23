// 26/11 (demande de l'utilisateur : le jeu ne répondait plus au toucher) : un « robot » qui joue n'importe comment.
// Il ouvre le jeu dans Chrome sans écran, en téléphone tenu en paysage puis en portrait, lance une partie, se téléporte
// dans chaque zone (mode test) et y touche l'écran au hasard (tapes, joystick, boutons, bulles) pendant un moment.
// Échec si une erreur est notée par le jeu (ferme_erreurs), si une exception s'échappe, ou si la boucle du jeu s'arrête.
// Lancer : node tools/robot.mjs [tours=4] [graine=7]   (Chrome : variable CHROME, sinon google-chrome / chromium)
import { RELEVE, recouvrements } from './lib/superpositions.mjs';   // 23/12 : garde-fou des textes qui se recouvrent
import { launchChrome, serveGame, phone, newSoloGame, teleport, sleep } from './lib/chrome.mjs';   // 04/12 : lanceur commun (3 essais si Chrome ne démarre pas)

const ROUNDS = +(process.argv[2] || 4);
let seed = +(process.argv[3] || 7);
const TOUCHES = 8;   // 28/11 : touchers par zone (20 → 8) et 4 zones par orientation dans l'Action : ~30 s au lieu de ~5 min
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const srv = serveGame(), PORT = srv.port;
const chrome = await launchChrome();
if (!chrome) { console.log('robot : Chrome introuvable, test ignoré'); srv.close(); process.exit(0); }
const T = chrome.tab, escaped = [];
T.on('Runtime.exceptionThrown', p => escaped.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text));
const send = T.send, ev = T.ev;
const touch = (type, pts) => send('Input.dispatchTouchEvent', { type, touchPoints: pts });

let fails = 0;
for (const [W, H] of [[860, 400], [412, 860]]) {
  escaped.length = 0; const over = new Set();
  await phone(T, { w: W, h: H });
  const scenes = await newSoloGame(T, PORT);
  if (!scenes) { console.log(`✗ ${W}×${H} : la partie n'a pas démarré`); fails++; continue; }
  for (let round = 0; round < ROUNDS; round++) {
    const sc = scenes[Math.floor(rnd() * scenes.length)];
    await teleport(T, sc);
    for (let i = 0; i < TOUCHES; i++) {
      if (rnd() < .3) { const x = 90, y = H - 120; await touch('touchStart', [{ x, y }]); await touch('touchMove', [{ x: x + (rnd() - .5) * 120, y: y + (rnd() - .5) * 120 }]); await sleep(250); await touch('touchEnd', []); }
      else { const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H); await touch('touchStart', [{ x, y }]); await touch('touchEnd', []); }
      await sleep(50);
      for (const b of recouvrements(await ev(RELEVE) || [])) over.add(b);
    }
  }
  /* 23/12 (garde-fou) : une bulle de conseil pendant qu'une fenêtre est ouverte ne doit jamais passer par-dessus */
  await ev(`(()=>{ const g = window.__g; document.getElementById('bBag')?.click(); g.bus.emit('say',{name:'Conseil',tuto:true,lines:['essai du robot']}); g.bus.emit('toast','essai du robot'); })()`);
  for (let k = 0; k < 8; k++) { await sleep(150); for (const b of recouvrements(await ev(RELEVE) || [])) over.add(b); }
  await ev(`document.querySelectorAll('.overlay.on').forEach(o=>{ if(o.id!=='ovTitle') o.classList.remove('on') })`);
  const errs = JSON.parse(await ev(`localStorage.getItem('ferme_erreurs')`) || '[]');
  const f0 = await ev(`window.__g.frames`); await sleep(1500); const alive = (await ev(`window.__g.frames`)) > f0;   // la boucle du jeu tourne encore
  const frozen = await ev(`(()=>{const g=window.__g; const n0=g.S.minute; return n0})()`) == null;
  const ok = alive && !frozen && !errs.length && !escaped.length && !over.size;
  console.log(`${ok ? '✓' : '✗'} ${W}×${H} : ${ROUNDS} zones, ${ROUNDS * TOUCHES} touchers${alive ? '' : ' — LA BOUCLE DU JEU EST ARRÊTÉE'}`);
  for (const e of errs) console.log('  erreur :', e.where, e.msg.split('\n').slice(0, 3).join(' | '));
  for (const b of [...over].slice(0, 5)) console.log('  textes superposés :', b);
  for (const e of escaped.slice(0, 5)) console.log('  exception :', String(e).split('\n').slice(0, 3).join(' | '));
  if (!ok) fails++;
}
chrome.close(); srv.close();
process.exit(fails ? 1 : 0);
