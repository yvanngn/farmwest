// 27/11 (lot 5 du patch 0.3.0) : objets au sol partagés — le serveur donne l'objet au premier qui le réclame
// et prévient les autres. Base remplacée par un faux (pas besoin de PostgreSQL).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../server.js';
import { createApi } from '../../src/net/server.js';

const wait = ms => new Promise(r => setTimeout(r, ms));
test('serveur : le premier qui ramasse un objet au sol l’a, les autres le voient disparaître', async () => {
  const db = { hello: async n => 'u-' + n.trim().toLowerCase(), member: async () => true };
  const srv = createServer({ db, port: 3998, log: () => {} });
  const A = createApi('ws://127.0.0.1:3998'), B = createApi('ws://127.0.0.1:3998');
  try {
    await A.hello('A'); await B.hello('B');
    const got = { A: [], B: [] }, gone = [];
    A.on('claimed', m => got.A.push(m)); B.on('claimed', m => got.B.push(m)); A.on('bc', m => { if (m.ev === 'dropTaken') gone.push(m.p); });
    A.joinRoom('g1', {}); B.joinRoom('g1', {}); await wait(150);
    B.claim('ua:1'); await wait(50); A.claim('ua:1'); await wait(150);
    assert.deepEqual(got.B, [{ t: 'claimed', id: 'ua:1', ok: true }]);
    assert.deepEqual(got.A, [{ t: 'claimed', id: 'ua:1', ok: false }]);
    assert.deepEqual(gone, [{ id: 'ua:1', by: 'u-b' }], 'A apprend que B l’a pris');
  } finally { A.close(); B.close(); await srv.close(); }
});
