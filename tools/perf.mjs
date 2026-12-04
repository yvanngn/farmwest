// 04/12 (chantier qualité, lot Q1) : mesure des performances « téléphone », zone par zone, de l'extérieur du jeu.
// Chrome sans écran en téléphone paysage, processeur ralenti (× 4 par défaut : téléphone de milieu de gamme).
// Rien n'est ajouté au jeu : tout passe par le protocole DevTools (CDP), sauf un petit compteur d'images posé
// par l'outil dans la page pendant la mesure. Écrit docs/PERF.md et docs/perf/<date>.json, compare à la mesure précédente.
// Lancer : node tools/perf.mjs [--cpu 4] [--zones farm,town,…|toutes] [--secondes 6]
import { writeFileSync, mkdirSync, readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { launchChrome, serveGame, phone, newSoloGame, teleport, sleep, ROOT } from './lib/chrome.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const CPU = +arg('cpu', 4), SECS = +arg('secondes', 6);
const KEY_ZONES = ['farm', 'place', 'town', 'rondpoint', 'quartier', 'carriere', 'dedale', 'foret', 'plage', 'port'];

const srv = serveGame();
const chrome = await launchChrome();
if (!chrome) { console.log('perf : Chrome introuvable'); srv.close(); process.exit(0); }
const T = chrome.tab, errors = [];
T.on('Runtime.exceptionThrown', p => errors.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text));
await phone(T, { w: 860, h: 400, dpr: 2.625, cpu: 1 });   // écran de téléphone courant (densité 2,6) ; ralenti seulement pendant les mesures
const t0 = Date.now();
const all = await newSoloGame(T, srv.port, { stats: srv.stats });
if (!all) { console.log('perf : la partie n\'a pas démarré'); chrome.close(); srv.close(); process.exit(1); }
const loadMs = Date.now() - t0, loadBytes = srv.stats.bytes, loadFiles = srv.stats.files;
const zonesArg = arg('zones', ''), ZONES = zonesArg === 'toutes' ? all : (zonesArg ? zonesArg.split(',') : KEY_ZONES).filter(z => all.includes(z));
await T.send('Performance.enable');
// compteur d'intervalles entre deux images d'écran (requestAnimationFrame), posé par l'outil (pas par le jeu)
await T.ev(`(()=>{ if (window.__perf) return; const P = window.__perf = { gaps: [], last: 0, lt: 0 };
  const tick = t => { if (P.last) P.gaps.push(t - P.last); P.last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  try { new PerformanceObserver(l => { P.lt += l.getEntries().length; }).observe({ entryTypes: ['longtask'] }); } catch {} })()`);
const metrics = async () => Object.fromEntries((await T.send('Performance.getMetrics')).result.metrics.map(m => [m.name, m.value]));
const pct = (a, q) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
const key = (code, type) => T.send('Input.dispatchKeyEvent', { type, key: code, code, windowsVirtualKeyCode: { ArrowLeft: 37, ArrowRight: 39, ArrowUp: 38, ArrowDown: 40 }[code] });

async function measure(label, during) {
  await T.ev(`(()=>{ const P = window.__perf; P.gaps.length = 0; P.last = 0; P.lt = 0; P.f0 = window.__g.frames; })()`);
  const m0 = await metrics(), w0 = Date.now();
  await during();
  const m1 = await metrics(), wall = (Date.now() - w0) / 1000;
  const p = await T.ev(`(()=>{ const P = window.__perf; return { gaps: P.gaps, lt: P.lt } })()`);
  const busy = (m1.TaskDuration - m0.TaskDuration) / wall;   // part du temps où le processeur principal travaille
  return {
    label, cpu: Math.round(busy * 100), script: Math.round((m1.ScriptDuration - m0.ScriptDuration) / wall * 100),
    layout: Math.round((m1.LayoutDuration + m1.RecalcStyleDuration - m0.LayoutDuration - m0.RecalcStyleDuration) / wall * 100),
    styleRecalc: Math.round((m1.RecalcStyleCount - m0.RecalcStyleCount) / wall), rafHz: Math.round(p.gaps.length / wall),
    p50: Math.round(pct(p.gaps, .5)), p95: Math.round(pct(p.gaps, .95)), worst: Math.round(Math.max(0, ...p.gaps)),
    jank: p.gaps.filter(g => g > 100).length, longTasks: p.lt, heapMB: Math.round(m1.JSHeapUsedSize / 1048576), nodes: m1.Nodes,
  };
}

const rows = [];
for (const z of ZONES) {
  await T.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await teleport(T, z); await sleep(1500);   // chargement de la zone (pré-rendu du sol) hors mesure
  await T.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  const idle = await measure('repos', () => sleep(SECS * 1000));
  const walk = await measure('marche', async () => {
    const half = SECS * 500; for (const k of ['ArrowRight', 'ArrowLeft']) { await key(k, 'rawKeyDown'); await sleep(half); await key(k, 'keyUp'); }
  });
  rows.push({ zone: z, idle, walk });
  console.log(`${z.padEnd(12)} repos script ${String(idle.script).padStart(3)} % (CPU ${idle.cpu} %), ${idle.p95} ms p95 | marche script ${String(walk.script).padStart(3)} % (CPU ${walk.cpu} %), ${walk.p95} ms p95, ${walk.jank} à-coups`);
}
await T.send('Emulation.setCPUThrottlingRate', { rate: 1 });
const memEnd = await metrics();
chrome.close(); srv.close();

// ── Rapport ──
const date = new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Paris' }).replace(' ', 'T').slice(0, 16);
const V = readFileSync(join(ROOT, 'src/version.js'), 'utf8').match(/major: (\d+), minor: (\d+), patch: (\d+)/), version = V ? V.slice(1).join('.') : '?';
const dir = join(ROOT, 'docs/perf'); mkdirSync(dir, { recursive: true });
// mesure précédente faite dans les mêmes réglages (même ralentissement, même durée), sinon pas de comparaison
const prev = readdirSync(dir).filter(f => f.endsWith('.json')).sort().reverse().map(f => JSON.parse(readFileSync(join(dir, f), 'utf8'))).find(p => p.cpuThrottle === CPU && p.seconds === SECS) || null;
const result = { date, version, cpuThrottle: CPU, seconds: SECS, load: { ms: loadMs, bytes: loadBytes, files: loadFiles }, heapEndMB: Math.round(memEnd.JSHeapUsedSize / 1048576), errors: errors.slice(0, 10), rows };
writeFileSync(join(dir, date.replace(':', 'h') + '.json'), JSON.stringify(result, null, 1));
const avg = (k, f) => Math.round(rows.reduce((s, r) => s + r[k][f], 0) / Math.max(1, rows.length));
const delta = (k, f) => { if (!prev) return ''; const pr = prev.rows.filter(r => rows.some(x => x.zone === r.zone)); if (!pr.length) return ''; const pv = Math.round(pr.reduce((s, r) => s + r[k][f], 0) / pr.length), d = avg(k, f) - pv; return ` (${d > 0 ? '+' : ''}${d} depuis le ${prev.date}, v${prev.version})`; };
const L = [`# Performances téléphone — ${date} (v${version})`, '',
  `Mesure : \`node tools/perf.mjs\` — Chrome sans écran, téléphone paysage 860 × 400 (densité 2,6), **processeur ralenti × ${CPU}**, ${SECS} s au repos puis ${SECS} s de marche par zone.`,
  'Lecture : **Script %** = part du temps passée dans le code du jeu : c\'est le chiffre qui se transpose sur un vrai téléphone (plus bas = moins de chauffe et de batterie). **CPU %** = tout le travail du processeur principal ; ici, sans carte graphique, il compte aussi le dessin du canevas (fait par la carte graphique sur un téléphone) : il sert seulement à comparer deux mesures entre elles. **p95** = 95 % des images arrivent en moins de ce délai (ms). **À-coups** = images à plus de 100 ms. Le jeu vise 20 images/s au repos (50 ms) et 45 en mouvement au doigt.', '',
  `- Chargement : ${(loadMs / 1000).toFixed(1)} s jusqu'à la partie lancée, ${loadFiles} fichiers, ${(loadBytes / 1048576).toFixed(1)} Mo (sans cache).`,
  `- Au repos : **script ${avg('idle', 'script')} %**${delta('idle', 'script')}, CPU ${avg('idle', 'cpu')} %, p95 ${avg('idle', 'p95')} ms.`,
  `- En marche : **script ${avg('walk', 'script')} %**${delta('walk', 'script')}, CPU ${avg('walk', 'cpu')} %, p95 ${avg('walk', 'p95')} ms.`,
  `- Mémoire JavaScript en fin de mesure : ${result.heapEndMB} Mo. Erreurs JavaScript : ${errors.length}.`, '',
  '| Zone | Repos script % | Repos p95 | Marche script % | Marche CPU % | dont mise en page | Marche p95 | Pire image | À-coups | Tâches longues | Nœuds DOM |', '|---|---|---|---|---|---|---|---|---|---|---|'];
for (const r of [...rows].sort((a, b) => b.walk.script - a.walk.script)) L.push(`| ${r.zone} | ${r.idle.script} | ${r.idle.p95} | **${r.walk.script}** | ${r.walk.cpu} | ${r.walk.layout} | ${r.walk.p95} | ${r.walk.worst} | ${r.walk.jank} | ${r.walk.longTasks} | ${r.walk.nodes} |`);
if (errors.length) L.push('', '## Erreurs pendant la mesure', ...errors.slice(0, 10).map(e => '- ' + String(e).split('\n')[0]));
L.push('', `Historique des mesures : \`docs/perf/\` (une par lancement, pour comparer avant / après une optimisation).`);
writeFileSync(join(ROOT, 'docs/PERF.md'), L.join('\n') + '\n');
console.log(L.slice(4, 8).join('\n'));
