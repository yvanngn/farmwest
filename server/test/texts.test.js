// 27/11 (soir) : textes du jeu modifiés depuis l'éditeur du mode god : lecture libre, écriture avec le mot magique,
// et tous les joueurs connectés reçoivent le changement tout de suite. Base remplacée par un faux.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../server.js';
import { checkText, GameError } from '../db.js';
import { createApi } from '../../src/net/server.js';

const wait = ms => new Promise(r => setTimeout(r, ms));
test('serveur : textes — mot magique, bornes, diffusion à tous', async () => {
  assert.throws(() => checkText('npc.luna.chat', ['x'], 'lou'), GameError);
  assert.equal(checkText('npc.luna.chat', ['Bonjour !'], ' Yvan '), 'npc.luna.chat');
  assert.throws(() => checkText('a;drop', 'x', 'yvan'), /Clé invalide/);
  assert.throws(() => checkText('k', 'x'.repeat(601), 'yvan'), /trop long/);
  const store = {};
  const db = { hello: async n => 'u-' + n, member: async () => true, textsAll: async () => ({ ...store }), textsSet: async (uid, { k, v, magic }) => { k = checkText(k, v, magic); if (v === null) delete store[k]; else store[k] = v; return { k, v }; } };
  const srv = createServer({ db, port: 3997, log: () => {} });
  const A = createApi('ws://127.0.0.1:3997'), B = createApi('ws://127.0.0.1:3997'), C = createApi('ws://127.0.0.1:3997');
  try {
    assert.deepEqual(await C.req('texts_get'), {}, 'lecture sans s’identifier (écran titre)');
    await A.hello('a'); await B.hello('b'); await C.req('ping');
    const seen = []; B.on('texts', m => seen.push([m.k, m.v])); C.on('texts', m => seen.push([m.k, m.v]));
    await assert.rejects(A.req('texts_set', { k: 'npc.luna.chat', v: ['x'], magic: 'non' }), /mode god/);
    await A.req('texts_set', { k: 'npc.luna.chat', v: ['Salut !'], magic: 'yvan' }); await wait(100);
    assert.deepEqual(seen, [['npc.luna.chat', ['Salut !']], ['npc.luna.chat', ['Salut !']]]);
    assert.deepEqual(await B.req('texts_get'), { 'npc.luna.chat': ['Salut !'] });
  } finally { A.close(); B.close(); C.close(); await srv.close(); }
});
