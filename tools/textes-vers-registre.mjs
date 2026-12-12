// 04/12 (demande de l'utilisateur) : déplace les textes écrits en dur dans le code (toasts, bulles, « pop ») vers le registre des
// textes (src/data/messages.js, groupe « Messages : <système> » de l'éditeur). Outil à usage unique, gardé pour s'en resservir.
// Texte fixe → MSG.<système>.<clé> (contenu identique : sa validation est gardée). Texte avec ${…} → modèle « {nom} » +
// fill(MSG.<système>.<clé>, { nom: … }) (même affichage).
// Lancer : node tools/textes-vers-registre.mjs [--ecrire]   (sans --ecrire : montre ce qui serait fait)
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative, basename } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname, WRITE = process.argv.includes('--ecrire');
const files = ['src/systems', 'src/ui', 'src/net'].flatMap(d => readdirSync(join(ROOT, d)).filter(f => f.endsWith('.js')).map(f => join(ROOT, d, f)));   // 13/12 : le réseau aussi
const OUT = join(ROOT, 'src/data/messages.js');
const existing = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
const FR = /[ ’'][a-zàâçéèêëîïôûùü]{2,}/i;

// Lit un littéral chaîne qui commence à s[i] (' " ou `). Renvoie { end, raw, parts } (parts : morceaux fixes et ${expr}).
function readLiteral(s, i) {
  const q = s[i]; let j = i + 1, parts = [], cur = '';
  while (j < s.length) {
    const c = s[j];
    if (c === '\\') { cur += s.slice(j, j + 2); j += 2; continue; }
    if (c === q) { parts.push({ t: 'txt', v: cur }); return { end: j + 1, raw: s.slice(i, j + 1), parts, q }; }
    if (q === '`' && c === '$' && s[j + 1] === '{') {
      parts.push({ t: 'txt', v: cur }); cur = '';
      let d = 1, k = j + 2;
      while (k < s.length && d) {   // expression : accolades, chaînes imbriquées
        const ch = s[k];
        if (ch === '\'' || ch === '"' || ch === '`') { k = readLiteral(s, k).end; continue; }
        if (ch === '{') d++; else if (ch === '}') d--;
        k++;
      }
      parts.push({ t: 'expr', v: s.slice(j + 2, k - 1).trim() }); j = k; continue;
    }
    if (q !== '`' && c === '\n') return null;
    cur += c; j++;
  }
  return null;
}
const slug = (t, used) => {
  const w = t.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\{[^}]*\}/g, ' ').replace(/[^A-Za-z0-9 ]+/g, ' ').trim().split(/\s+/).filter(x => x.length > 2).slice(0, 3);
  let k = (w.map((x, i) => i ? x[0].toUpperCase() + x.slice(1).toLowerCase() : x.toLowerCase()).join('') || 'texte').replace(/^\d/, 'n$&');
  let n = k, i = 2; while (used.has(n)) n = k + i++; used.add(n); return n;
};
const varName = (expr, used) => {
  // nom lisible pour l'éditeur : dernier « .champ » ou identifiant de l'expression (n ? n.name : '' → name ; fmt(x) → fmt ; S.money → money)
  const ids = [...expr.replace(/(['"`])(?:\\.|(?!\1).)*\1/g, '').matchAll(/\.?([A-Za-z_$][\w$]*)/g)].map(m => m[1]).filter(w => !/^(S|g|n|d|p|q|r|x|i|k|v|t|e|toFixed|toLowerCase|toUpperCase|length|Math|round|floor|ceil|max|min|join|map|slice|String|Number|true|false|null|undefined)$/.test(w));
  let b = (ids.pop() || 'valeur').replace(/[^\w]/g, ''); let n = b, i = 2; while (used.has(n)) n = b + i++; used.add(n); return n;
};
const MSG = {}, report = [];
// messages déjà rangés : on les garde (fusion), et leurs clés restent prises
const OLD = existsSync(OUT) ? (await import(OUT + '?t=' + Date.now())).MSG : {};
for (const f of files) {
  let s = readFileSync(f, 'utf8'); const sys = basename(f, '.js'), rel = relative(ROOT, f);
  const edits = [], usedKeys = new Set(Object.keys(OLD[sys] || {}));
  const re = /emit\(\s*'(?:toast|say|pop)'\s*,\s*/g; let m;
  while ((m = re.exec(s))) {
    // cible : le 1er argument s'il est une chaîne, sinon text: / lines: / t: dans l'objet qui suit (même ligne)
    let i = m.index + m[0].length;
    if (s[i] === '{') { const lineEnd = s.indexOf('\n', i); const seg = s.slice(i, lineEnd); const k = /(?:\btext|\blines|\bt)\s*:\s*(['`"])/.exec(seg); if (!k) continue; i = i + k.index + k[0].length - 1; }
    if (!['\'', '`', '"'].includes(s[i])) continue;
    const L = readLiteral(s, i); if (!L) continue;
    const fixed = L.parts.filter(p => p.t === 'txt').map(p => p.v).join(' ');
    if (!/[a-zàâçéèêëîïôûùüÿœ]{3,}/i.test(fixed) || !FR.test(fixed)) continue;   // pas une phrase (émoji, nombre…)
    const vars = new Set(), tpl = L.parts.map(p => p.t === 'txt' ? p.v : `{${p.n = varName(p.v, vars)}}`).join('');
    const key = slug(tpl, usedKeys), ref = `MSG.${sys}.${key}`;
    const exprs = L.parts.filter(p => p.t === 'expr');
    const repl = exprs.length ? `fill(${ref}, { ${exprs.map(p => (p.n === p.v ? p.n : `${p.n}: ${p.v}`)).join(', ')} })` : ref;
    // valeur dans le fichier de données : chaîne simple (guillemets simples), contenu identique pour un texte fixe
    let val = L.q === '\'' ? L.raw : L.q === '"' ? '\'' + L.parts[0].v.replace(/(?<!\\)'/g, '\\\'') + '\'' : '\'' + tpl.replace(/\\`/g, '`').replace(/'/g, '\\\'').replace(/\\\\'/g, '\\\'') + '\'';
    if (L.q === '`' && !exprs.length) val = '\'' + L.parts[0].v.replace(/\\`/g, '`').replace(/(?<!\\)'/g, '\\\'') + '\'';
    (MSG[sys] ||= []).push([key, val]);
    edits.push({ from: i, to: L.end, repl });
    report.push(`${rel} : ${ref}${exprs.length ? ' (modèle : ' + exprs.length + ' variable(s))' : ''}`);
  }
  if (!edits.length) continue;
  for (const e of edits.sort((a, b) => b.from - a.from)) s = s.slice(0, e.from) + e.repl + s.slice(e.to);
  // imports
  const dataPath = '../data/messages.js';
  const needFill = edits.some(e => e.repl.startsWith('fill(')) && !/\bfill\b\s*[,}]/.test(s.split('\n').filter(l => l.startsWith('import')).join('\n')) && !/(?:const|function)\s+fill\b/.test(s);
  const imp = `import { MSG${needFill ? ', fill' : ''} } from '${dataPath}';   // 04/12 : textes du registre (modifiables dans l'éditeur)\n`;
  const lines = s.split('\n'), had = lines.findIndex(l => /^import \{ MSG(, fill)? \} from '\.\.\/data\/messages\.js'/.test(l));
  if (had >= 0) { if (needFill && !/fill/.test(lines[had])) lines[had] = lines[had].replace('{ MSG }', '{ MSG, fill }'); }   // déjà importé : on complète
  else { let at = 0; for (let k = 0; k < lines.length; k++) if (/^import\b/.test(lines[k])) at = k + 1; lines.splice(at, 0, imp.trimEnd()); }
  s = lines.join('\n');
  if (WRITE) writeFileSync(f, s);
}
const q0 = v => '\'' + String(v).replace(/\\/g, '\\\\').replace(/'/g, '\\\'').replace(/\n/g, '\\n') + '\'';
const q1 = v => Array.isArray(v) ? '[' + v.map(q0).join(', ') + ']' : q0(v);   // 04/12 : une réplique en plusieurs lignes (tableau) reste un tableau (avant : aplatie en une seule chaîne)
const ALL = JSON.parse(JSON.stringify(OLD));
for (const [sys, kv] of Object.entries(MSG)) for (const [k, v] of kv) (ALL[sys] ||= {})[k] = Function('return ' + v)();
const body = Object.entries(ALL).map(([sys, o]) => `  ${sys}: {\n${Object.entries(o).map(([k, v]) => `    ${k}: ${q1(v)},`).join('\n')}\n  },`).join('\n');
const out = `// 04/12 (demande de l'utilisateur) : messages à l'écran (bulles d'info, bulles du héros) sortis du code, un groupe par système.
// Tous passent par le registre des textes (src/systems/texts.js, groupes « Messages : … ») : modifiables dans l'éditeur, en base.
// {nom} = valeur glissée par le jeu (fill). Généré au départ par tools/textes-vers-registre.mjs ; on peut ensuite le modifier à la main.
export { fill } from './etaltexts.js';
export const MSG = {
${body}
};
`;
if (WRITE) writeFileSync(OUT, out);
console.log(report.length + ' textes' + (WRITE ? ' déplacés' : ' à déplacer') + ', ' + Object.keys(MSG).length + ' systèmes');
if (!WRITE) console.log(report.slice(0, 15).join('\n'));
