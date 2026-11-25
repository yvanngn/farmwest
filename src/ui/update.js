// 25/11 (v0.2.0) : mise à jour du jeu pendant qu'il est ouvert. Le jeu regarde de temps en temps (et à chaque retour
// au premier plan, sur téléphone) si une nouvelle version a été publiée sur le serveur ; si oui, un bandeau propose de
// mettre à jour : on sauvegarde, puis on recharge la page.
import { VERSION } from '../version.js';

export const parseVersion = text => { const m = /major:\s*(\d+),\s*minor:\s*(\d+),\s*patch:\s*(\d+)/.exec(text || ''); return m ? { major: +m[1], minor: +m[2], patch: +m[3] } : null; };
export const isNewer = (a, b) => !!a && !!b && (a.major - b.major || a.minor - b.minor || a.patch - b.patch) > 0;
export const label = v => `v${v.major}.${v.minor}.${v.patch}`;

export function watchUpdates({ save = async () => {}, every = 10 * 60 * 1000, url = 'src/version.js' } = {}) {
  if (typeof document === 'undefined' || !/^https?:$/.test(location.protocol)) return;
  let shown = false, last = 0;
  async function check() {
    if (shown || Date.now() - last < 60 * 1000) return; last = Date.now();
    try {
      const v = parseVersion(await (await fetch(url + '?t=' + Date.now(), { cache: 'no-store' })).text());
      if (isNewer(v, VERSION)) show(v);
    } catch { /* hors ligne : on réessaiera */ }
  }
  function show(v) {
    shown = true;
    const b = document.createElement('button');
    b.id = 'majDispo'; b.textContent = `🆕 Nouvelle version ${label(v)} — touche pour mettre à jour`;
    b.style.cssText = 'position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:9999;padding:10px 16px;border-radius:12px;border:2px solid #e8c26a;background:#3a2a1a;color:#ffe9b0;font:600 14px Nunito,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.4);cursor:pointer';
    b.onclick = async () => { b.textContent = '💾 Sauvegarde puis mise à jour…'; try { await save(); } catch { /* rien */ } location.reload(); };
    document.body.appendChild(b);
  }
  setInterval(check, every);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });   // retour sur l'appli (téléphone)
  setTimeout(check, 30 * 1000);
}
