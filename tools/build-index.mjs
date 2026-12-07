// Génère index.html (GitHub Pages) à partir de play.html (page claude.ai) : même contenu, avec doctype et <head>.
// À lancer après chaque modification de play.html : node tools/build-index.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const play = readFileSync(new URL('../play.html', import.meta.url), 'utf8');
const head = [], body = [];
for (const line of play.split('\n')) (/^<(meta|title|link|script src|style)/.test(line) && !body.length ? head : body).push(line);
const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
${head.filter(l => !/charset|name="viewport"/.test(l)).join('\n')}
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#2a1a10">
<link rel="icon" href="icons/icon-192.png">
<script>if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));</script>
</head>
<body>
${body.join('\n').trim()}
</body>
</html>
`;
writeFileSync(new URL('../index.html', import.meta.url), html);
// 24/11 : application installable (Android) — le « service worker » garde une copie du jeu pour le lancer sans réseau.
// Réseau d'abord (toujours la dernière version en ligne), copie en cache si pas de réseau ; le nom du cache suit la version.
const vm = readFileSync(new URL('../src/version.js', import.meta.url), 'utf8').match(/major: (\d+), minor: (\d+), patch: (\d+)/), ver = vm ? vm.slice(1).join('.') : 'dev';
writeFileSync(new URL('../sw.js', import.meta.url), `// Généré par tools/build-index.mjs — ne pas modifier à la main.
const CACHE = 'farmwest-${ver}', IMAGES = 'farmwest-images';
// 07/12 (soir, l'utilisateur : décor disparu après un retour avec un réseau instable) : les images (décors, planches) vont dans un
// cache gardé d'une version à l'autre ; une image versionnée (?r= ou ?h=) se prend d'abord dans ce cache, sans réseau.
const isImg = u => /\\/assets\\/|\\.(webp|png|jpg)$/.test(u.pathname);
const keepImg = (q, res) => caches.open(IMAGES).then(c => c.keys().then(ks => Promise.all(ks.filter(k => { const a = new URL(k.url), b = new URL(q.url); return a.pathname === b.pathname && a.search !== b.search; }).map(k => c.delete(k)))).then(() => c.put(q, res)));
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png']).catch(() => {}))); });
// Les images des anciennes versions passent dans le cache des images avant que l'ancien cache soit effacé.
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== IMAGES).map(k => caches.open(k).then(c => c.keys().then(rs => Promise.all(rs.filter(q => isImg(new URL(q.url))).map(q => c.match(q).then(res => res && keepImg(q, res)))))).catch(() => {}).then(() => caches.delete(k))))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;   // (Supabase et le reste : pas en cache)
  if (isImg(u)) {
    const net = () => fetch(r).then(res => res.ok ? (keepImg(r, res.clone()), res) : caches.match(r, { ignoreSearch: true }).then(c => c || res));
    const old = () => caches.match(r, { ignoreSearch: true }).then(c => c || Response.error());
    e.respondWith(u.search ? caches.match(r).then(c => c || net().catch(old)) : net().catch(old));
    return;
  }
  // 26/11 : réseau d'abord, mais pas plus de 4 s si une copie existe (réseau faible : l'appli restait sur un écran vide)
  const net = fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; });
  e.respondWith(new Promise(ok => {
    let done = false; const give = v => { if (!done && v) { done = true; ok(v); } };
    const t = setTimeout(() => caches.match(r, { ignoreSearch: true }).then(give), 4000);
    net.then(res => { clearTimeout(t); give(res); }).catch(() => { clearTimeout(t); caches.match(r, { ignoreSearch: true }).then(c => give(c || Response.error())); });
  }));
});
`);
console.log('index.html régénéré depuis play.html');
