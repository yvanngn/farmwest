// 17/12 : joue les 125 coups de main dans Chrome (un robot par geste) et en fait des captures. Rien ici n'est chargé par le jeu.
// node tools/coups-main.mjs [filtre] [--images]   → sorties/coups/*.png (hors dépôt) ; code 1 si l'un d'eux ne se termine pas.
import { mkdirSync, writeFileSync } from 'node:fs';
import { launchChrome, serveGame, phone, newSoloGame, sleep } from './lib/chrome.mjs';
import { COUPS } from '../src/data/coupsdemain.js';
const filtre = process.argv[2] && !process.argv[2].startsWith('--') ? new RegExp(process.argv[2]) : /./, images = process.argv.includes('--images');
const srv = serveGame(), br = await launchChrome(); if (!br) { console.log('Chrome introuvable'); process.exit(0); }
const { tab } = br, erreurs = []; tab.on('Runtime.exceptionThrown', p => erreurs.push(p.exceptionDetails.exception?.description?.slice(0, 300) || p.exceptionDetails.text));
await phone(tab, { w: 860, h: 400 }); await newSoloGame(tab, srv.port); mkdirSync('sorties/coups', { recursive: true });
await tab.ev(`(async()=>{ const M=await import('./src/ui/minijeux.js'); window.__coupJoue=(c,scene)=>{ window.__fini=null; M.ouvrirMiniJeu({ jeu:'coup', titre:'✋ Coup de main', coup:c, npcs:__g.npcs, scene, hero:__g.S.look, rnd:Math.random, onFin:ok=>{window.__fini=ok} }); };
window.__robot=g=>{ const Z=document.querySelector('#mjZone'), cv=Z.querySelector('canvas'), B=[...Z.querySelectorAll('button')], J=cv.__geste; if(!cv) return; const r=cv.getBoundingClientRect(); const ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:1,clientX:r.left+x*r.width/240,clientY:r.top+y*r.height/135}));
  const R=window.__rb=window.__rb&&window.__rb.cv===cv?window.__rb:{cv,k:0,ok:[],i:0,der:null};R.k++;
  if(g==='fouiller'||g==='attraper'){ for(let x=50;x<200;x+=12) for(let y=20;y<120;y+=14) if((x*7+y+R.k*3)%5<1){ev('pointerdown',x,y);ev('pointerup',x,y);} }
  else if(g==='moment') B[0].click(); else if(g==='rythme'){ if(J.pile()) B[0].click(); }
  else if(g==='choisir'||g==='compter') B[R.k%B.length]&&B[R.k%B.length].click();
  else if(g==='course') B[R.k%2].click();
  else if(g==='bacs'){ const x=Math.random()<.5?70:170; ev('pointerdown',x,90);ev('pointerup',x,90);}
  else if(g==='porter'){ if(R.k%4===1){R.y=[70,88,110][Math.random()*3|0];} ev('pointerdown',238,R.y||90);}
  else if(g==='frotter'){ if(R.k===1)ev('pointerdown',70,40); const y=44+(R.k*9)%70; for(let x=70;x<170;x+=100)ev('pointermove',R.k%2?76+(R.k*13)%80:160-(R.k*11)%80,y);}
  else if(g==='tenir'){ const a=J.etat(), t=a>.05?0:a<-.05?1:-1; B.forEach((b,i)=>b.dispatchEvent(new PointerEvent(i===t?'pointerdown':'pointerup',{bubbles:true})));}
  else if(g==='ordre'){ J.robot&&J.robot((x,y)=>{ev('pointerdown',x,y);ev('pointerup',x,y);}); } }; return true })()`);
await sleep(2500);
const shot = async n => { const r = await tab.send('Page.captureScreenshot', { format: 'png' }); writeFileSync('sorties/coups/' + n + '.png', Buffer.from(r.result.data, 'base64')); };
let rates = 0; const L = COUPS.filter(c => filtre.test(c.id) || filtre.test(c.g));
for (const c of L) {
  const t0 = Date.now(), avant = erreurs.length; await tab.ev(`__coupJoue(${JSON.stringify(c)}, ${JSON.stringify(c.ou[0])})`); await sleep(450); if (images) await shot(c.id);
  let ok = null; for (let i = 0; i < 400 && ok == null; i++) { await tab.ev(`__robot(${JSON.stringify(c.g)})`).catch(e => erreurs.push(c.id + ' ' + e.message)); await sleep(c.g === 'tenir' || c.g === 'rythme' ? 30 : 90); ok = await tab.ev('window.__fini'); if (images && i === 20 && ['porter', 'attraper', 'patience'].includes(c.g)) await shot(c.id + '-b'); }
  const s = ((Date.now() - t0) / 1000).toFixed(1); if (ok !== true || erreurs.length > avant) { rates++; console.log('❌', c.id, c.g, ok, s + ' s', erreurs.slice(avant).slice(0, 2).join(' | ')); await tab.ev(`document.querySelector('#mjFermer').click()`); } else console.log('✅', c.id, c.g, s + ' s');
  await sleep(150);
}
const manque = await tab.ev(`import('./src/render/decors.js').then(D=>${JSON.stringify([...new Set(JSON.stringify(COUPS).match(/"d:\w+"/g).map(s => s.slice(3, -1)))])}.filter(n=>!D.decor(n)))`);
console.log(`${L.length - rates}/${L.length} terminés ; décors manquants : ${manque.join(' ') || 'aucun'}`); br.close(); srv.close(); process.exit(rates || manque.length ? 1 : 0);
