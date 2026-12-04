// 04/12 (chantier qualité, lot Q1) : audit statique du code, sans navigateur, en quelques secondes.
// Ne lance pas le jeu et ne change rien : lit les fichiers et écrit docs/AUDIT-AUTO.md (+ docs/audit-auto.json).
// Lancer : node tools/audit-code.mjs
// Contrôles : fichiers jamais importés, exports jamais utilisés, images jamais citées, fichiers trop gros,
// champs de sauvegarde hors defaultState(), règles d'architecture (src/systems), commentaires « plus tard »,
// carte système → tests.
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, dirname, resolve, extname, basename } from 'node:path';

const ROOT = resolve(new URL('..', import.meta.url).pathname);
const rel = p => relative(ROOT, p).split('\\').join('/');
const walk = (d, out = []) => { if (!existsSync(d)) return out; for (const f of readdirSync(d)) { const p = join(d, f); const st = statSync(p); if (st.isDirectory()) walk(p, out); else out.push(p); } return out; };
const read = p => readFileSync(p, 'utf8');

const SRC = walk(join(ROOT, 'src')).filter(p => p.endsWith('.js'));
const TESTS = walk(join(ROOT, 'tests')).filter(p => p.endsWith('.js'));
const TOOLS = walk(join(ROOT, 'tools')).filter(p => /\.(mjs|cjs|js)$/.test(p));
const SERVER = walk(join(ROOT, 'server')).filter(p => p.endsWith('.js') && !p.includes('node_modules'));
const text = Object.fromEntries([...SRC, ...TESTS, ...TOOLS, ...SERVER].map(p => [p, read(p)]));
const page = ['play.html', 'index.html', 'sw.js', 'manifest.webmanifest'].map(f => join(ROOT, f)).filter(existsSync).map(read).join('\n');
const css = walk(join(ROOT, 'css')).map(read).join('\n');

// ── 1. Graphe des imports (statiques et dynamiques) ───────────────────────────────────────────────
const IMP = /(?:import\s[^'"]*?from\s*|import\s*\(\s*|export\s[^'"]*?from\s*|import\s+)['"](\.{1,2}\/[^'"]+)['"]/g;
function importsOf(p) {
  const out = new Set(); let m; const s = text[p] ?? read(p);
  IMP.lastIndex = 0; while ((m = IMP.exec(s))) { let t = resolve(dirname(p), m[1]); if (!extname(t)) t += '.js'; out.add(t); }
  return [...out];
}
const reach = (starts) => { const seen = new Set(); const st = [...starts]; while (st.length) { const p = st.pop(); if (seen.has(p) || !existsSync(p)) continue; seen.add(p); for (const q of importsOf(p)) st.push(q); } return seen; };
// points d'entrée du jeu : main.js + les scripts de play.html
const entries = [join(ROOT, 'src/main.js')];
for (const m of page.matchAll(/src=["']\.?\/?(src\/[^"']+\.js)["']/g)) entries.push(join(ROOT, m[1]));
// chemins cités en chaîne (import(`./src/...`) dans les outils, préchargements) : comptent comme utilisés
const game = reach(entries);
const byTests = reach(TESTS), byTools = reach(TOOLS);
const deadFiles = SRC.filter(p => !game.has(p)).map(p => ({ file: rel(p), tests: byTests.has(p), tools: byTools.has(p) }));

// ── 2. Exports jamais utilisés ailleurs ───────────────────────────────────────────────────────────
const srcAll = SRC.map(p => text[p]).join('\n');
const unusedExports = [];
for (const p of SRC) {
  const s = text[p];
  for (const m of s.matchAll(/export\s+(?:async\s+)?(?:function\*?|const|let|class)\s+([A-Za-z_$][\w$]*)/g)) {
    const name = m[1], re = new RegExp('(?<![\\w$])' + name.replace(/\$/g, '\\$') + '(?![\\w$])', 'g');   // (bornes valables aussi pour un nom avec $)
    const inOwn = (s.match(re) || []).length, inAll = (srcAll.match(re) || []).length;
    if (inAll - inOwn === 0 && inOwn <= 1) {
      const inTests = TESTS.some(t => re.test(text[t]));
      unusedExports.push({ file: rel(p), name, tests: inTests });
    }
  }
}

// ── 3. Images et sons jamais cités ────────────────────────────────────────────────────────────────
const haystack = srcAll + '\n' + page + '\n' + css;
const ASSETS = walk(join(ROOT, 'assets')).concat(walk(join(ROOT, 'icons')));
const words = new Set(haystack.match(/[\w.-]+/g));   // tous les mots cités dans le code, la page et le CSS
const unusedAssets = [];
for (const p of ASSETS) {
  const b = basename(p), stem = b.replace(/\.[^.]+$/, '');
  if (words.has(b) || haystack.includes(rel(p))) continue;
  if (words.has(stem)) continue;   // nom cité sans extension : chargé par un nom construit (`${id}.png`)
  // nom en morceaux (« arbre-ete-2 » ← `arbre-${saison}-${n}`) : le préfixe cité compte comme « peut-être »
  const pre = stem.split(/[-_]/)[0];
  unusedAssets.push({ file: rel(p), kb: Math.round(statSync(p).size / 1024), sure: !(pre.length > 2 && haystack.includes(pre)) });
}

// ── 4. Fichiers trop gros ─────────────────────────────────────────────────────────────────────────
const bigAssets = ASSETS.map(p => ({ file: rel(p), kb: Math.round(statSync(p).size / 1024) })).filter(a => a.kb > 300).sort((a, b) => b.kb - a.kb);
const bigSrc = SRC.map(p => ({ file: rel(p), lines: text[p].split('\n').length, kb: Math.round(text[p].length / 1024) })).filter(f => f.lines > 600 || f.kb > 60).sort((a, b) => b.kb - a.kb);
const docsBig = walk(join(ROOT, 'docs')).map(p => ({ file: rel(p), kb: Math.round(statSync(p).size / 1024) })).filter(a => a.kb > 1500).sort((a, b) => b.kb - a.kb);

// ── 5. Champs de sauvegarde hors defaultState() ───────────────────────────────────────────────────
let stateKeys = null, stateErr = '';
try { const m = await import(join(ROOT, 'src/core/state.js')); stateKeys = new Set(Object.keys(m.defaultState())); }
catch (e) { stateErr = e.message; }
const stateWrites = {};
if (stateKeys) for (const p of SRC) {
  for (const m of text[p].matchAll(/\bS\.([A-Za-z_$][\w$]*)\s*(?:=(?!=)|\|\|=|\?\?=|\+\+|--|\+=|-=)/g)) {
    const k = m[1]; if (stateKeys.has(k) || k.startsWith('_')) continue;
    (stateWrites[k] = stateWrites[k] || new Set()).add(rel(p));
  }
}
const lostFields = Object.entries(stateWrites).map(([k, f]) => ({ field: k, files: [...f] })).sort((a, b) => a.field.localeCompare(b.field));

// ── 6. Règles d'architecture dans src/systems ─────────────────────────────────────────────────────
const RULES = [['Math.random', /\bMath\.random\s*\(/], ['Date.now', /\bDate\.now\s*\(/], ['new Date()', /\bnew Date\s*\(\s*\)/], ['DOM (document.)', /\bdocument\./], ['window.', /\bwindow\./], ['localStorage', /\blocalStorage\b/]];
const ruleHits = [];
for (const p of SRC.filter(p => rel(p).startsWith('src/systems/'))) {
  text[p].split('\n').forEach((line, i) => {
    const code = line.replace(/\/\/.*$/, ''); if (/typeof\s+(document|window|localStorage)/.test(code)) return;
    for (const [n, re] of RULES) if (re.test(code)) ruleHits.push({ file: rel(p), line: i + 1, rule: n });
  });
}

// ── 6 bis. Textes écrits en dur (règle : tout texte passe par le registre src/systems/texts.js) ───
const hardTexts = [];
for (const p of SRC.filter(p => /src\/(systems|ui)\//.test(rel(p)))) {
  text[p].split('\n').forEach((line, i) => {
    for (const m of line.matchAll(/emit\(\s*'(?:toast|say|pop)'\s*,\s*(?:\{[^}]*?(?:text|lines|t)\s*:\s*)?(['`])((?:(?!\1).)*[a-zàâçéèêëîïôûùüÿœ]{3,}(?:(?!\1).)*)\1/gi))
      if (/[ ’'][a-zàâçéèêëîïôûùü]{2,}/i.test(m[2])) hardTexts.push({ file: rel(p), line: i + 1, text: m[2].slice(0, 70) });
  });
}

// ── 7. Commentaires « plus tard », provisoires, TODO ──────────────────────────────────────────────
const later = {};
for (const p of SRC) { const n = (text[p].match(/\/\/[^\n]*(TODO|FIXME|XXX|provisoire|plus tard|⏳|à revoir|temporaire)/gi) || []).length; if (n) later[rel(p)] = n; }

// ── 8. Carte système → tests ──────────────────────────────────────────────────────────────────────
const reachT = new Map(TESTS.map(t => [t, reach([t])])), impT = new Map(TESTS.map(t => [t, importsOf(t)]));
const testMap = [];
for (const p of SRC.filter(p => /src\/(systems|net|core)\//.test(rel(p)))) {
  const users = TESTS.filter(t => impT.get(t).includes(p)).map(t => basename(t));
  const indirect = TESTS.filter(t => !users.includes(basename(t)) && reachT.get(t).has(p)).length;
  testMap.push({ file: rel(p), lines: text[p].split('\n').length, direct: users, indirect });
}
const untested = testMap.filter(t => !t.direct.length).sort((a, b) => b.lines - a.lines);

// ── 9. Écarts solo / multi : systèmes qui parlent au réseau ───────────────────────────────────────
const netHooks = SRC.filter(p => /src\/systems\//.test(rel(p)) && /\bg\.(others|netClock|netOn|netDrops|net|mp)\b|\bbroadcast\b|\bisMulti\b/.test(text[p])).map(rel);

// ── Rapport ───────────────────────────────────────────────────────────────────────────────────────
const now = new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' });
const V = read(join(ROOT, 'src/version.js')).match(/major: (\d+), minor: (\d+), patch: (\d+)/), version = V ? V.slice(1).join('.') : '?';
const L = [];
const sec = (t, rows, fmt, max = 60) => { L.push(`\n## ${t} (${rows.length})`); if (!rows.length) { L.push('Rien à signaler.'); return; } for (const r of rows.slice(0, max)) L.push('- ' + fmt(r)); if (rows.length > max) L.push(`- … et ${rows.length - max} de plus (voir docs/audit-auto.json)`); };
L.push(`# Audit automatique du code — ${now} (v${version})`);
L.push('', 'Généré par `node tools/audit-code.mjs` (analyse statique, rien n\'est lancé). Ce sont des **pistes** : chaque ligne se vérifie avant de supprimer ou corriger (noms construits à la volée, chargements dynamiques).');
L.push('', '| Contrôle | Nombre |', '|---|---|',
  `| Fichiers de src/ jamais chargés par le jeu | ${deadFiles.length} |`, `| Exports jamais utilisés | ${unusedExports.length} |`,
  `| Images / sons jamais cités (sûr / probable) | ${unusedAssets.filter(a => a.sure).length} / ${unusedAssets.filter(a => !a.sure).length} (${Math.round(unusedAssets.reduce((s, a) => s + a.kb, 0) / 1024 * 10) / 10} Mo) |`,
  `| Images > 300 Ko | ${bigAssets.length} |`, `| Fichiers de code > 600 lignes ou 60 Ko | ${bigSrc.length} |`,
  `| Champs de S créés à la volée (hors defaultState()) | ${stateKeys ? lostFields.length : 'non lu : ' + stateErr} |`,
  `| Entorses aux règles dans src/systems | ${ruleHits.length} |`, `| Textes écrits en dur (toast / bulle) | ${hardTexts.length} |`, `| Commentaires « plus tard / provisoire / TODO » | ${Object.values(later).reduce((a, b) => a + b, 0)} |`,
  `| Fichiers systems/net/core sans test direct | ${untested.length} / ${testMap.length} |`);
sec('Fichiers de src/ jamais chargés par le jeu', deadFiles, d => `\`${d.file}\`${d.tests ? ' (utilisé par des tests)' : ''}${d.tools ? ' (utilisé par des outils)' : ''}`);
sec('Exports jamais utilisés ailleurs', unusedExports, u => `\`${u.file}\` → \`${u.name}\`${u.tests ? ' (seulement dans les tests)' : ''}`, 80);
sec('Champs de sauvegarde créés à la volée (absents de defaultState() : à vérifier à la migration et au chargement d\'une vieille partie)', lostFields, f => `\`S.${f.field}\` (${f.files.join(', ')})`);
sec('Entorses aux règles d\'architecture (src/systems : pas de hasard, d\'heure ni de DOM directs)', ruleHits, h => `\`${h.file}:${h.line}\` ${h.rule}`);
sec('Textes écrits en dur dans le code (à passer dans le registre des textes)', hardTexts, h => `\`${h.file}:${h.line}\` « ${h.text} »`, 40);
sec('Images et sons jamais cités — sûrs', unusedAssets.filter(a => a.sure).sort((a, b) => b.kb - a.kb), a => `\`${a.file}\` (${a.kb} Ko)`);
sec('Images et sons peut-être inutilisés (nom cité seul, chargement construit ?)', unusedAssets.filter(a => !a.sure).sort((a, b) => b.kb - a.kb), a => `\`${a.file}\` (${a.kb} Ko)`, 30);
sec('Images de plus de 300 Ko (téléchargées par les téléphones)', bigAssets, a => `\`${a.file}\` (${a.kb} Ko)`);
sec('Fichiers de code longs', bigSrc, f => `\`${f.file}\` (${f.lines} lignes, ${f.kb} Ko)`);
sec('Fichiers de docs de plus de 1,5 Mo (dépôt alourdi)', docsBig, a => `\`${a.file}\` (${Math.round(a.kb / 102.4) / 10} Mo)`);
sec('Systèmes sans test direct (du plus long au plus court)', untested, t => `\`${t.file}\` (${t.lines} lignes${t.indirect ? ', touché indirectement par ' + t.indirect + ' tests' : ', jamais chargé par un test'})`);
sec('Systèmes qui parlent au réseau (à vérifier en solo ET en multi)', netHooks, f => `\`${f}\``);
sec('Commentaires « plus tard / provisoire / TODO » par fichier', Object.entries(later).sort((a, b) => b[1] - a[1]), ([f, n]) => `\`${f}\` : ${n}`, 30);
writeFileSync(join(ROOT, 'docs/AUDIT-AUTO.md'), L.join('\n') + '\n');
writeFileSync(join(ROOT, 'docs/audit-auto.json'), JSON.stringify({ date: now, version, deadFiles, unusedExports, unusedAssets, bigAssets, bigSrc, lostFields, ruleHits, hardTexts, later, testMap, netHooks }, null, 1));
console.log(L.slice(0, 16).join('\n'));
