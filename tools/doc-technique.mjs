// 04/12 (chantier 5, lot I11) : la carte du code de docs/TECHNIQUE.md, générée (dossier par dossier : chaque fichier, sa
// première ligne de commentaire, ses exports, les tests qui l'importent). Écrite entre <!-- carte:debut --> et <!-- carte:fin -->.
// Usage : node tools/doc-technique.mjs   (à relancer après l'ajout ou le déplacement de fichiers)
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT } from './lib/chrome.mjs';

const DOSSIERS = [['src/core', 'Cœur'], ['src/systems', 'Systèmes (logique pure, testable)'], ['src/data', 'Données'], ['src/world', 'Monde (cartes, zones)'], ['src/render', 'Rendu (dessin)'], ['src/ui', 'Interface'], ['src/net', 'Réseau'], ['src/audio', 'Son'], ['server', 'Serveur'], ['tools', 'Outils (hors du jeu)'], ['tools/lib', 'Outils : bibliothèques']];
const fichiers = d => readdirSync(join(ROOT, d)).filter(f => /\.(m?js|py)$/.test(f) && statSync(join(ROOT, d, f)).isFile()).sort();
const tests = readdirSync(join(ROOT, 'tests')).filter(f => f.endsWith('.js')).map(f => [f, readFileSync(join(ROOT, 'tests', f), 'utf8')]);
const premiere = txt => { const l = txt.split('\n').find(x => /^\s*(\/\/|#)/.test(x) && x.replace(/^\s*(\/\/|#)\s*/, '').length > 8) || ''; return l.replace(/^\s*(\/\/|#)\s*/, '').replace(/\|/g, '/').slice(0, 150); };
const L = ['<!-- carte:debut : généré par node tools/doc-technique.mjs, ne pas modifier à la main -->', ''];
for (const [d, n] of DOSSIERS) {
  let fs; try { fs = fichiers(d); } catch { continue; }
  fs = fs.filter(f => !/\.gen\.js$/.test(f) && f !== 'sheets.js');
  L.push(`### ${n} — \`${d}/\` (${fs.length} fichiers)`, '', '| Fichier | Rôle | Exports | Testé par |', '|---|---|---|---|');
  for (const f of fs) {
    const txt = readFileSync(join(ROOT, d, f), 'utf8'), ex = (txt.match(/^export (?:async )?(?:function|const|let|class) /gm) || []).length;
    const base = f.replace(/\.(m?js|py)$/, ''), par = tests.filter(([, t]) => t.includes('/' + base + '.js') || t.includes('/' + base + '.mjs')).map(([tf]) => tf.replace('.test.js', ''));
    L.push(`| ${f} | ${premiere(txt) || '—'} | ${ex || '—'} | ${par.slice(0, 4).join(', ') || '—'}${par.length > 4 ? ' …' : ''} |`);
  }
  L.push('');
}
L.push('<!-- carte:fin -->');
const f = join(ROOT, 'docs/TECHNIQUE.md'), md = readFileSync(f, 'utf8'), a = md.indexOf('<!-- carte:debut'), b = md.indexOf('<!-- carte:fin -->');
writeFileSync(f, md.slice(0, a) + L.join('\n') + md.slice(b + '<!-- carte:fin -->'.length));
console.log('écrit docs/TECHNIQUE.md (' + relative(ROOT, f) + ')');
