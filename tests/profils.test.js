// 28/11 : profils (« Qui joue ? ») : jetons gardés par l'appareil, entrée « Profil » du menu, avatars.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { savedProfile, rememberProfile, forgetProfile, tokenOf, createApi, initServer } from '../src/net/server.js';
import { titleMenu } from '../src/ui/title.js';
import { AVATARS, avatarEmoji } from '../src/data/avatars.js';

const mem = () => { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; };

test('le profil de l’appareil et les jetons des profils ouverts ici sont gardés ; on peut l’oublier', () => {
  const st = mem(); assert.equal(savedProfile(st), null);
  rememberProfile(st, { uid: 'u1', token: 't1', name: 'Manu' }); rememberProfile(st, { uid: 'u2', token: 't2', name: 'Zoé' });
  assert.deepEqual(savedProfile(st), { uid: 'u2', token: 't2', name: 'Zoé' }, 'dernier profil ouvert');
  assert.equal(tokenOf(st, 'u1'), 't1', 'le jeton d’un profil déjà ouvert ici reste connu : pas de PIN à retaper');
  assert.equal(tokenOf(st, 'inconnu'), null);
  forgetProfile(st); assert.equal(savedProfile(st), null); assert.equal(tokenOf(st, 'u1'), 't1');
});
test('menu du titre : « Profil : nom » seulement quand l’appareil a un profil, les anciennes entrées ne bougent pas', () => {
  assert.deepEqual(titleMenu(true).map(i => i.id), ['continue', 'new', 'howto', 'settings']);
  const m = titleMenu(true, false, 'Manu'); assert.deepEqual(m.map(i => i.id), ['continue', 'new', 'howto', 'profile', 'settings']);
  assert.match(m.find(i => i.id === 'profile').label, /Manu/);
});
test('avatars : identifiants uniques ; « look » (le personnage) n’a pas d’emoji', () => {
  assert.equal(new Set(AVATARS.map(a => a.id)).size, AVATARS.length); assert.ok(!AVATARS.some(a => a.id === 'look'));
  assert.equal(avatarEmoji('cactus'), '🌵'); assert.equal(avatarEmoji('look'), null); assert.equal(avatarEmoji('?'), null);
});
test('serveur : appareil sans profil ni nom → pas d’identité ; profil sauvegardé refusé par le serveur → oublié', async () => {
  class WS { constructor() { setTimeout(() => this.onopen && this.onopen(), 0); this.readyState = 1; }
    send(raw) { const m = JSON.parse(raw); setTimeout(() => this.onmessage({ data: JSON.stringify(m.fn === 'login' ? { t: 'res', id: m.id, ok: false, error: 'Appareil non reconnu' } : { t: 'res', id: m.id, ok: true, data: true }) }), 0); } close() {} }
  const old = globalThis.WebSocket; globalThis.WebSocket = WS;
  try {
    const st = mem(); const r = await initServer({ storage: st, url: 'ws://x' }); assert.equal(r.sb !== null && r.uid, null);
    rememberProfile(st, { uid: 'u1', token: 'mauvais', name: 'Manu' });
    const r2 = await initServer({ storage: st, url: 'ws://x' }); assert.equal(r2.uid, null); assert.equal(savedProfile(st), null, 'jeton refusé : retour à « Qui joue ? »');
  } finally { globalThis.WebSocket = old; }
});
