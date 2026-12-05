const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = '/home/claude/farmwest';
const HTML = `<!doctype html><meta charset="utf-8"><body style="background:#3a6a3a;margin:0"><canvas id="c" width="1000" height="560"></canvas>
<script type="module">
import { preloadCalques, calqSheet, drawCalques } from './src/render/calques.js';
preloadCalques();
const looks=[{calq:{}},{calq:{coiffure:'longs',cheveux:'#e2b866',chemise:'#3a6ab0',manches:'#f4f1de',pantalon:'#5a3a22',gilet:'oui',giletC:'#8a4a26'}},{calq:{coiffure:'bataille',cheveux:'#1f1a17',chemise:'#2a9d8f',manches:'#2a9d8f',pantalon:'#2b2d42'}}];
const g=document.getElementById('c').getContext('2d'); g.imageSmoothingEnabled=false;
const tick=()=>{ let ok=true; looks.forEach((L,i)=>{ const S=calqSheet(L,'marche'), P=calqSheet(L,'pioche'); if(!S||!P){ok=false;return;}
  g.drawImage(S.img,0,i*180,160*2,168*2*0.5); g.drawImage(P.img,340,i*180,192*.8,192*.8);
  g.save(); g.scale(3,3); for(let d=0;d<4;d++) drawCalques(g, 175+d*16, i*60+20, L, d, 0, 0, 150); g.restore(); });
 if(!ok) setTimeout(tick,100); else document.title='ok'; }; tick();
</script>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 560 } });
  await p.route('http://jeu.local/**', async r => { const u = new URL(r.request().url()); if (u.pathname === '/t.html') return r.fulfill({ body: HTML, contentType: 'text/html' });
    const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!fs.existsSync(f)) return r.fulfill({ status: 404 });
    r.fulfill({ body: fs.readFileSync(f), contentType: f.endsWith('.js') ? 'text/javascript' : f.endsWith('.webp') ? 'image/webp' : 'application/octet-stream' }); });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://jeu.local/t.html'); await p.waitForFunction(() => document.title === 'ok', { timeout: 20000 });
  await p.screenshot({ path: '/tmp/claude-0/s/677431183373/scratchpad/shot.png' }); await b.close();
})();
