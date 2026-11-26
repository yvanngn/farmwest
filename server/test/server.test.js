// Test du serveur de jeu avec une vraie base PostgreSQL : DATABASE_URL=postgres://… npm test (ignoré sans base).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDb } from '../db.js';
import { createServer } from '../server.js';
import { createApi } from '../../src/net/server.js';

const URL_DB = process.env.DATABASE_URL;
const wait = ms => new Promise(r => setTimeout(r, ms));
test('serveur de jeu : parties, choix de la ferme, salon, sauvegarde, marché', { skip: !URL_DB && 'DATABASE_URL absent' }, async () => {
  const db = createDb(URL_DB); await db.pool.query('drop table if exists ferme_market_listings, ferme_saves, ferme_players, ferme_games, ferme_players_acc cascade'); await db.migrate();
  const srv = createServer({ db, port: 3999, log: () => {} });
  const A = createApi('ws://127.0.0.1:3999'), B = createApi('ws://127.0.0.1:3999');
  try {
    const ua = await A.hello('Cloud'), ub = await B.hello('Cloudy');
    assert.ok(ua && ub && ua !== ub); assert.equal(await A.hello('  clOUD '), ua, 'même nom (majuscules, espaces) → même joueur');
    await assert.rejects(A.req('hello', { name: '  ' }), /Nom requis/);
    const C = createApi('ws://127.0.0.1:3999'); assert.equal(await C.hello('Cloud'), ua, 'nouveau téléphone, même nom → mêmes parties'); C.close();
    const g = await A.req('create_game', { mode: 'multi', name: 'Cloud' });
    assert.match(g.code, /^FERME-[A-Z0-9]{4}$/); assert.equal(g.lot, null, 'multi : la ferme se choisit au début');
    const j0 = await B.req('join_game', { code: g.code.slice(6).toLowerCase(), name: 'Cloudy' });
    assert.equal(j0.id, g.id); assert.equal(j0.lot, null); assert.equal(j0.players, 2);
    // 25/11 : choisir sa ferme et se l'attribuer ; une ferme prise ne peut plus l'être par un autre
    assert.deepEqual(await A.req('claim_lot', { game: g.id, lot: 2 }), { lot: 2, mine: false });
    await assert.rejects(B.req('claim_lot', { game: g.id, lot: 2 }), /déjà prise par Cloud/, 'ferme de Cloud : refusée à Cloudy');
    await assert.rejects(B.req('claim_lot', { game: g.id, lot: 7 }), /inconnue/);
    const both = await Promise.allSettled([B.req('claim_lot', { game: g.id, lot: 1 }), A.req('claim_lot', { game: g.id, lot: 1 })]);
    assert.deepEqual(both.map(r => r.status), ['fulfilled', 'fulfilled']);
    assert.equal(both[1].value.lot, 2, 'on garde sa première ferme : on ne change pas de ferme');
    assert.deepEqual(await A.req('game_lots', { game: g.id }), [{ lot: 1, name: 'Cloudy' }, { lot: 2, name: 'Cloud' }]);
    // 26/11 : la liste des joueurs (argent, XP, dernière sauvegarde)
    await A.req('save_write', { game: g.id, data: { money: 777, pxp: 420 }, version: 'x' });
    const pl = await B.req('game_players', { game: g.id });
    assert.deepEqual(pl.map(p => [p.name, p.lot, p.money, p.pxp]), [['Cloud', 2, 777, 420], ['Cloudy', 1, null, null]]); assert.ok(pl[0].seen > 0);
    const j = await B.req('join_game', { code: g.code, name: 'Cloudy' });
    assert.equal(j.lot, 1, 'déjà membre : même ferme');
    // 26/11 : parcourir les parties ouvertes et rejoindre sans code
    const list = await A.req('list_games'); const mine = list.find(x => x.id === g.id);
    assert.ok(mine, 'la partie figure dans la liste'); assert.equal(mine.code, g.code); assert.equal(mine.players, 2); assert.equal(mine.max, 4); assert.equal(mine.host, 'Cloud'); assert.equal(mine.mine, true);
    const C3 = createApi('ws://127.0.0.1:3999'); await C3.hello('Zoé'); assert.equal((await C3.req('list_games')).find(x => x.id === g.id).mine, false, 'pas encore membre'); C3.close();
    const C2 = createApi('ws://127.0.0.1:3999'); await C2.hello('Intrus');
    await assert.rejects(C2.req('claim_lot', { game: g.id, lot: 0 }), /membre/, 'pas membre : pas de ferme'); C2.close();
    const C4 = createApi('ws://127.0.0.1:3999'), C5 = createApi('ws://127.0.0.1:3999'); await C4.hello('Jo'); await C5.hello('Mel');
    await C4.req('join_game', { code: g.code, name: 'Jo' });
    assert.ok((await A.req('list_games')).some(x => x.id === g.id), '3/4 : encore dans la liste');
    await C5.req('join_game', { code: g.code, name: 'Mel' });
    assert.equal((await A.req('list_games')).some(x => x.id === g.id), false, '4/4 : complète, retirée de la liste'); C4.close(); C5.close();
    const sz = await A.req('create_game', { mode: 'solo', name: 'Cloud' }); assert.equal(sz.lot, 0, 'solo : la ferme principale');
    assert.equal((await A.req('list_games')).some(x => x.id === sz.id), false, 'une partie solo n’est pas listée');
    await A.req('delete_game', { game: sz.id });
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
    A.bc('pos', { id: ua, x: 3, y: 4 }); A.bc('pirate', { x: 1 }); A.bc('farm', { id: ua, lot: 2, data: { objs: {} } }); await wait(150);
    assert.deepEqual(got.map(m => m.ev), ['pos', 'farm'], 'seuls les évènements connus sont relayés, pas à soi-même');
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
test('25/11 : remise à zéro des parties, une seule fois par repère', { skip: !URL_DB && 'DATABASE_URL absent' }, async () => {
  const { RESET_EPOCH } = await import('../db.js');
  const db = createDb(URL_DB); await db.migrate();
  try {
    const uid = await db.hello('Remise'), gm = await db.createGame(uid, { mode: 'solo', name: 'Remise' });
    await db.migrate(); assert.equal((await db.myGames(uid)).length, 1, 'repère déjà appliqué : rien n’est effacé');
    await db.pool.query("update ferme_meta set v = 'ancien' where k = 'reset'"); await db.migrate();
    assert.equal((await db.myGames(uid)).length, 0, 'nouveau repère : toutes les parties effacées');
    assert.equal(await db.hello('Remise'), uid, 'le joueur (son nom) reste');
    assert.equal((await db.pool.query("select v from ferme_meta where k = 'reset'")).rows[0].v, RESET_EPOCH); void gm;
  } finally { await db.close(); }
});
