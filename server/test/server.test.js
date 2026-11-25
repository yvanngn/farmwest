// Test du serveur de jeu avec une vraie base PostgreSQL : DATABASE_URL=postgres://… npm test (ignoré sans base).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDb } from '../db.js';
import { createServer } from '../server.js';
import { createApi } from '../../src/net/server.js';

const URL_DB = process.env.DATABASE_URL;
const wait = ms => new Promise(r => setTimeout(r, ms));
test('serveur de jeu : parties, ferme au hasard, salon, sauvegarde, marché', { skip: !URL_DB && 'DATABASE_URL absent' }, async () => {
  const db = createDb(URL_DB); await db.pool.query('drop table if exists ferme_market_listings, ferme_saves, ferme_players, ferme_games, ferme_players_acc cascade'); await db.migrate();
  const srv = createServer({ db, port: 3999, log: () => {} });
  const A = createApi('ws://127.0.0.1:3999'), B = createApi('ws://127.0.0.1:3999');
  try {
    const ua = await A.hello('Cloud'), ub = await B.hello('Cloudy');
    assert.ok(ua && ub && ua !== ub); assert.equal(await A.hello('  clOUD '), ua, 'même nom (majuscules, espaces) → même joueur');
    await assert.rejects(A.req('hello', { name: '  ' }), /Nom requis/);
    const C = createApi('ws://127.0.0.1:3999'); assert.equal(await C.hello('Cloud'), ua, 'nouveau téléphone, même nom → mêmes parties'); C.close();
    const g = await A.req('create_game', { mode: 'multi', name: 'Cloud' });
    assert.match(g.code, /^FERME-[A-Z0-9]{4}$/); assert.equal(g.lot, 0);
    const j = await B.req('join_game', { code: g.code.slice(6).toLowerCase(), name: 'Cloudy' });
    assert.equal(j.id, g.id); assert.ok([1, 2, 3].includes(j.lot), 'ferme libre tirée au hasard'); assert.equal(j.players, 2);
    assert.equal((await B.req('join_game', { code: g.code, name: 'Cloudy' })).lot, j.lot, 'déjà membre : même ferme');
    await assert.rejects(B.req('join_game', { code: 'FERME-ZZZZ' }), /introuvable/);
    // sauvegarde
    await assert.rejects(B.req('save_write', { game: (await A.req('create_game', { mode: 'solo', name: 'x' })).id, data: {} }), /membre/);
    await A.req('save_write', { game: g.id, data: { money: 42 }, version: '0.1' });
    assert.deepEqual(await A.req('save_read', { game: g.id }), { money: 42 });
    assert.equal(await B.req('save_read', { game: g.id }), null, 'chacun sa sauvegarde');
    assert.equal((await A.req('my_games')).length, 2);
    // salon : présence et positions
    const got = [], pres = [];
    B.on('bc', m => got.push(m)); B.on('presence', m => pres.push(m.state));
    A.joinRoom(g.id, { name: 'Cloud', farmLot: 0 }); B.joinRoom(g.id, { name: 'Cloudy', farmLot: j.lot }); await wait(150);
    assert.ok(pres.at(-1)[ua] && pres.at(-1)[ub], 'les deux joueurs sont présents');
    A.bc('pos', { id: ua, x: 3, y: 4 }); A.bc('pirate', { x: 1 }); await wait(150);
    assert.deepEqual(got.map(m => m.ev), ['pos'], 'seuls les évènements connus sont relayés, pas à soi-même');
    // marché
    const l = await A.req('market_sell', { item: 'wood', qty: 5, price: 3, name: 'Cloud' });
    await assert.rejects(A.req('market_buy', { id: l.id }), /vendue/, 'on n’achète pas sa propre annonce');
    await B.req('market_buy', { id: l.id }); await assert.rejects(B.req('market_buy', { id: l.id }), /vendue/);
    assert.equal(await A.req('market_claim'), 15); assert.equal(await A.req('market_claim'), 0);
    // suppression : B quitte, A supprime pour tous
    await B.req('delete_game', { game: g.id }); assert.equal((await B.req('my_games')).length, 0);
    await A.req('delete_game', { game: g.id }); assert.equal((await A.req('my_games')).length, 1);
  } finally { A.close(); B.close(); await srv.close(); await db.close(); }
});
