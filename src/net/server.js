// 25/11/2026 : connexion au serveur de jeu Farmwest (WebSocket, sur le VPS) — remplace Supabase.
// Une seule connexion par joueur : demandes (req → réponse), salon de la partie (présence + évènements diffusés).
// 25/11 : le joueur est reconnu par son NOM (pas de mot de passe pour l'instant) : le même nom sur un autre appareil
// retrouve ses parties. Le dernier nom utilisé est gardé dans le navigateur (ferme_nom).
import { CFG } from '../config.js';

export const NAME_KEY = 'ferme_nom';
export const savedName = storage => { try { return (storage && storage.getItem(NAME_KEY)) || ''; } catch { return ''; } };
export const rememberName = (storage, name) => { try { storage && storage.setItem(NAME_KEY, name); } catch { /* rien */ } };
// 28/11 : profils (« Qui joue ? », src/ui/profiles.js). Le profil de cet appareil (uid + jeton secret) et les jetons des profils déjà ouverts ici.
export const PROFIL_KEY = 'ferme_profil', TOKENS_KEY = 'ferme_profils', FAMILLE_KEY = 'ferme_famille';
export const rd = (st, k, d) => { try { return JSON.parse(st.getItem(k)) ?? d; } catch { return d; } };
export const wr = (st, k, v) => { try { st.setItem(k, JSON.stringify(v)); } catch { /* stockage plein ou bloqué */ } };
export const savedProfile = st => (st && rd(st, PROFIL_KEY, null)) || null;
export const rememberProfile = (st, p) => { if (!st) return; wr(st, PROFIL_KEY, { uid: p.uid, token: p.token, name: p.name }); const t = rd(st, TOKENS_KEY, {}); t[p.uid] = p.token; wr(st, TOKENS_KEY, t); };
export const forgetProfile = st => { try { st && st.removeItem(PROFIL_KEY); } catch { /* rien */ } };
export const tokenOf = (st, uid) => rd(st, TOKENS_KEY, {})[uid] || null;
// Adresse du serveur : à côté du jeu (https://zedtk.com/farmwest/ → wss://zedtk.com/farmwest/ws).
export function serverUrl(loc = globalThis.location) {
  if (CFG.SERVER_URL) return CFG.SERVER_URL;
  if (!loc || !/^https?:$/.test(loc.protocol)) return null;
  const u = new URL('ws', loc.href); u.protocol = loc.protocol === 'https:' ? 'wss:' : 'ws:'; u.search = ''; u.hash = '';
  return u.href;
}

// Client : api.req(fn, args) → Promise ; api.joinRoom(game, meta) ; api.meta(meta) ; api.bc(ev, p) ; api.on(type, cb).
export function createApi(url, { WS = globalThis.WebSocket, timeout = 8000 } = {}) {
  let ws = null, seq = 0, ready = null, room = null, lastMeta = null, clockFn = null;   // 03/12 (lot 2) : clockFn → ma date, envoyée en rejoignant la salle
  const wait = new Map(), handlers = {};
  const emit = (t, ...a) => (handlers[t] || []).forEach(f => f(...a));
  function open() {
    if (ready) return ready;
    ready = new Promise((res, rej) => {
      let s; try { s = new WS(url); } catch (e) { ready = null; return rej(e); }
      const to = setTimeout(() => { try { s.close(); } catch { /* rien */ } }, timeout);
      s.onopen = () => { clearTimeout(to); ws = s; res(s); };
      s.onerror = () => {};
      s.onclose = () => { clearTimeout(to); const was = ws === s; ws = null; ready = null; for (const [, w] of wait) w.rej(new Error('Connexion au serveur perdue')); wait.clear(); if (was) { emit('close'); setTimeout(reconnect, 2000); } else rej(new Error('Serveur injoignable')); };
      s.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; }
        if (m.t === 'res') { const w = wait.get(m.id); if (!w) return; wait.delete(m.id); m.ok ? w.res(m.data) : w.rej(new Error(m.error || 'Erreur')); }
        else emit(m.t, m); };
    });
    return ready;
  }
  async function reconnect() {   // le téléphone a coupé la connexion : on la rétablit, on se ré-identifie, on revient dans le salon
    try { if (api.profile) await api.req('login', api.profile); else if (api.name) await api.hello(api.name); if (room) send({ t: 'room', game: room, meta: lastMeta, ...(clockFn ? { clock: clockFn() } : {}) }); emit('reconnect'); } catch { setTimeout(reconnect, 5000); }
  }
  const send = m => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); };
  const api = {
    uid: null, name: null, profile: null,
    async req(fn, args = {}) {
      await open(); const id = ++seq;
      return new Promise((res, rej) => { wait.set(id, { res, rej }); send({ t: 'req', id, fn, args }); setTimeout(() => { if (wait.delete(id)) rej(new Error('Le serveur ne répond pas')); }, timeout); });
    },
    async hello(name) { const r = await api.req('hello', { name }); api.name = name; api.uid = r.uid; return r.uid; },   // s'identifier sous ce nom (on peut changer de nom : nouvelle identité)
    useProfile(p) { api.profile = { uid: p.uid, token: p.token }; api.uid = p.uid; api.name = null; return p.uid; },   // 28/11 : s'identifier par le profil de l'appareil
    joinRoom(game, meta, clock) { room = game; lastMeta = meta; clockFn = clock || null; send({ t: 'room', game, meta, ...(clockFn ? { clock: clockFn() } : {}) }); },
    sleep(on) { send({ t: 'sleep', on: !!on }); },   // 03/12 (lot 2) : au lit / levé (heure partagée)
    meta(meta) { lastMeta = meta; send({ t: 'meta', meta }); },
    bc(ev, p) { send({ t: 'bc', ev, p }); },
    claim(id) { send({ t: 'claim', id }); },   // 27/11 (lot 5) : ramasser un objet au sol partagé (réponse : « claimed »)
    on(t, f) { (handlers[t] ||= []).push(f); },
    close() { room = null; const s = ws; ws = null; ready = null; if (s) { s.onclose = null; s.close(); } },
    get connected() { return !!ws; }
  };
  return api;
}

// Démarrage : connexion, puis identification sous le dernier nom utilisé sur cet appareil (s'il y en a un).
// Renvoie { sb, uid, status } (sb : le client, nom gardé pour main.js ; uid null tant qu'aucun nom n'est donné).
export async function initServer({ storage = globalThis.localStorage, url = serverUrl() } = {}) {
  if (!url) return { sb: null, uid: null, status: 'Mode hors ligne (sauvegarde sur cet appareil).' };
  try {
    const api = createApi(url); await api.req('ping');
    const pf = savedProfile(storage); let uid = null, name = null;
    if (pf) { try { await api.req('login', { uid: pf.uid, token: pf.token }); uid = api.useProfile(pf); name = pf.name; } catch { forgetProfile(storage); } }   // appareil plus reconnu : retour à « Qui joue ? »
    // 29/11 : plus d'identification par le nom seul (elle recréait un profil sans code PIN) : on passe par « Qui joue ? »
    return { sb: api, uid, name, status: 'Connecté ✔' };
  }
  catch (err) { return { sb: null, uid: null, status: 'Serveur injoignable : sauvegarde sur cet appareil (' + err.message + ')' }; }
}
export async function upsertProfile(api, uid, S) { if (api) await api.req('profile', { name: S.name, look: S.look }).catch(() => {}); }
