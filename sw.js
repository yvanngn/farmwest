// Généré par tools/build-index.mjs — ne pas modifier à la main.
const CACHE = 'farmwest-0.3.114';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png']).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;   // (Supabase et le reste : pas en cache)
  // 26/11 : réseau d'abord, mais pas plus de 4 s si une copie existe (réseau faible : l'appli restait sur un écran vide)
  const net = fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; });
  e.respondWith(new Promise(ok => {
    let done = false; const give = v => { if (!done && v) { done = true; ok(v); } };
    const t = setTimeout(() => caches.match(r, { ignoreSearch: true }).then(give), 4000);
    net.then(res => { clearTimeout(t); give(res); }).catch(() => { clearTimeout(t); caches.match(r, { ignoreSearch: true }).then(c => give(c || Response.error())); });
  }));
});
