const { chromium } = require('playwright');
(async () => { const [code, out, wait] = process.argv.slice(2); const b = await chromium.launch(); const q = await (await b.newContext({ viewport: { width: 1000, height: 600 } })).newPage(); const errs = []; q.on('pageerror', e => errs.push(e.message));
  await q.goto('http://localhost:8080/play.html'); await q.waitForTimeout(1500); await q.mouse.click(450, 300); await q.waitForTimeout(800);
  await q.click('[data-id="new"]'); await q.waitForTimeout(600); await q.click('text=Partie solo'); await q.waitForTimeout(800); await q.click('text=Commencer ▶'); await q.waitForTimeout(1200);
  for (let i = 0; i < 300; i++) { const st = await q.evaluate(() => window.Engine.game.S.intro.step); if (st === 'done') break; await q.mouse.click(500, 300); await q.waitForTimeout(400); }
  await q.evaluate(() => document.querySelectorAll('.overlay.on').forEach(o => o.classList.remove('on')));
  const r = await q.evaluate(`(async () => { const g = window.Engine.game, S = g.S; ${code} })()`); if (r !== undefined) console.log('résultat', JSON.stringify(r));
  await q.waitForTimeout(+wait || 1200); await q.screenshot({ path: out, ...(process.env.CLIP ? { clip: JSON.parse(process.env.CLIP) } : {}) }); console.log('ERREURS', errs.length, errs.slice(0, 3)); await b.close(); })();
