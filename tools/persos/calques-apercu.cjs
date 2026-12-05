// 05/12 : aperçu des calques v3 avec le code du jeu (navigateur sans écran, fichiers lus sur le disque, sans serveur).
// node tools/persos/calques-apercu.cjs [sortie.png] → toutes les coiffures × gilet, 4 directions, arrêt + 4 pas + 3 coups de pioche.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || path.join(ROOT, 'sorties/calques-apercu.png');
const HTML = `<!doctype html><meta charset="utf-8"><body style="background:#4a7a3a;margin:0"><canvas id="c" width="2000" height="1700"></canvas>
<script type="module">
import { preloadCalques, calqSheet, drawCalques, drawCalquesTool } from './src/render/calques.js';
preloadCalques();
const looks = [];
for (const coiffure of ['', 'bataille', 'longs']) for (const gilet of ['', 'oui']) looks.push({ calq: { coiffure, gilet, cheveux: coiffure === 'longs' ? '#e2b866' : '#4a2f1d', chemise: '#3a6ab0', manches: '#f4f1de', pantalon: '#5a3a22', giletC: '#8a4a26' } });
const g = document.getElementById('c').getContext('2d'); g.imageSmoothingEnabled = false; g.font = '14px sans-serif'; g.fillStyle = '#fff';
const tick = () => {
  if (looks.some(L => !calqSheet(L, 'marche') || !calqSheet(L, 'pioche'))) return setTimeout(tick, 100);
  looks.forEach((L, i) => { g.fillText((L.calq.coiffure || 'chauve') + (L.calq.gilet ? ' + gilet' : ''), 4, i * 280 + 14);
    g.save(); g.translate(0, i * 280 + 10); g.scale(4, 4);
    for (let d = 0; d < 4; d++) { for (let k = 0; k < 5; k++) drawCalques(g, 12 + (d * 8 + k) * 17, 30, L, d, k ? 1 : 0, (k - 1) * 150, 150);
      if (d < 3) for (let p = 0; p < 3; p++) drawCalquesTool(g, 12 + (d * 8 + 5 + p) * 17 - (d === 3 ? 0 : 0), 62, L, d, [.1, .4, .8][p]); }
    g.restore(); });
  document.title = 'ok';
}; tick();
</script>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2000, height: 1700 } });
  await p.route('http://jeu.local/**', async r => { const u = new URL(r.request().url()); if (u.pathname === '/t.html') return r.fulfill({ body: HTML, contentType: 'text/html' });
    const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!fs.existsSync(f)) return r.fulfill({ status: 404 });
    r.fulfill({ body: fs.readFileSync(f), contentType: f.endsWith('.js') ? 'text/javascript' : f.endsWith('.webp') ? 'image/webp' : 'application/octet-stream' }); });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://jeu.local/t.html'); await p.waitForFunction(() => document.title === 'ok', { timeout: 30000 });
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); await p.screenshot({ path: OUT }); await b.close(); console.log(OUT);
})();
