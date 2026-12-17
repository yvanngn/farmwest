// 17/12 : tout le jeu dans UN fichier HTML à ouvrir dans un navigateur (essai sans serveur ni publication, en solo).
// Besoin d'esbuild (déjà sur la machine de Claude). Sortie : sorties/farmwest-test.html (hors dépôt).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, extname } from 'node:path';
mkdirSync('sorties', { recursive: true });
execFileSync(process.env.ESBUILD || 'esbuild', ['src/main.js', '--bundle', '--format=esm', '--minify-whitespace', '--charset=utf8', '--outfile=sorties/_main.js', '--log-level=error'], { stdio: 'inherit' });
const MIME = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const tous = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? tous(p) : [p]; });
const A = {}; for (const p of tous('assets')) { const m = MIME[extname(p).toLowerCase()]; if (m) A[p] = 'data:' + m + ';base64,' + readFileSync(p).toString('base64'); }
const sur = s => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
const loader = `(() => { const A = window.__FW_ASSETS, d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
const map = v => typeof v === 'string' ? A[v.replace(/^\\.?\\//, '').split(/[?#]/)[0]] || v : v;
Object.defineProperty(HTMLImageElement.prototype, 'src', { get() { return d.get.call(this); }, set(v) { d.set.call(this, map(v)); }, configurable: true });
const sa = Element.prototype.setAttribute; Element.prototype.setAttribute = function (n, v) { return sa.call(this, n, n === 'src' && this instanceof HTMLImageElement ? map(v) : v); }; })();`;
let h = readFileSync('play.html', 'utf8');
const rem = (a, b) => { if (!h.includes(a)) throw new Error('introuvable : ' + a); h = h.replace(a, () => b); };
rem('<link rel="stylesheet" href="css/style.css">', '<style>' + readFileSync('css/style.css', 'utf8') + '</style>');
rem('<script src="src/vendor/common.js"></script>', `<script>window.__FW_ASSETS=${JSON.stringify(A)};${loader}</script><script>${sur(readFileSync('src/vendor/common.js', 'utf8'))}</script>`);
rem('<script type="module" src="src/main.js"></script>', `<script type="module">${sur(readFileSync('sorties/_main.js', 'utf8'))}</script>`);
writeFileSync('sorties/farmwest-test.html', '<!doctype html><html lang="fr"><meta charset="utf-8">' + h);
console.log('sorties/farmwest-test.html', (statSync('sorties/farmwest-test.html').size / 1e6).toFixed(1) + ' Mo');
