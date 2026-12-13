// 13/12 (l'utilisateur : « je ne peux plus utiliser mes Actions jusqu'au mois prochain ») : prépare une copie du jeu pour une page claude.ai.
// Le code (src/, css/) est publié tel quel ; les images (assets/, plus de 500 fichiers) sont réunies en quelques paquets JS,
// et un petit chargeur donne leur contenu aux <img> qui demandent « assets/… ». Sortie : sorties/artefact/ (hors dépôt).
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
const OUT = 'sorties/artefact', MAX = 11e6;
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT + '/packs', { recursive: true });
cpSync('src', OUT + '/src', { recursive: true }); cpSync('css', OUT + '/css', { recursive: true });
const MIME = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml' };
const tous = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? tous(p) : [p]; });
const packs = [[]]; let taille = 0;
for (const p of tous('assets')) { const m = MIME[extname(p).toLowerCase()]; if (!m) continue;
  const u = 'data:' + m + ';base64,' + readFileSync(p).toString('base64');
  if (taille + u.length > MAX && packs.at(-1).length) { packs.push([]); taille = 0; }
  packs.at(-1).push([p, u]); taille += u.length; }
packs.forEach((P, i) => writeFileSync(`${OUT}/packs/p${i}.js`, 'Object.assign(window.__FW_ASSETS ||= {}, ' + JSON.stringify(Object.fromEntries(P)) + ');\n'));
writeFileSync(OUT + '/packs/loader.js', `// les images viennent des paquets (pas de fichiers séparés sur la page claude.ai)
(() => { const A = window.__FW_ASSETS || {}, d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  const map = v => { if (typeof v !== 'string') return v; const k = v.replace(/^\\.?\\//, '').split(/[?#]/)[0]; return A[k] || v; };
  Object.defineProperty(HTMLImageElement.prototype, 'src', { get() { return d.get.call(this); }, set(v) { d.set.call(this, map(v)); }, configurable: true });
  const sa = Element.prototype.setAttribute; Element.prototype.setAttribute = function (n, v) { return sa.call(this, n, n === 'src' && this instanceof HTMLImageElement ? map(v) : v); };
  if (navigator.serviceWorker) navigator.serviceWorker.register = () => Promise.reject(new Error('pas de service worker ici'));
})();\n`);
let h = readFileSync('play.html', 'utf8');
h = h.replace('<script src="src/vendor/common.js"></script>', packs.map((_, i) => `<script src="packs/p${i}.js"></script>`).join('') + '<script src="packs/loader.js"></script><script src="src/vendor/common.js"></script>');
writeFileSync(OUT + '/index.html', h);
console.log(packs.length, 'paquets,', tous(OUT).length, 'fichiers');
