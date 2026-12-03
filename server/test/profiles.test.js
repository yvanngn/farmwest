// 28/11 : profils (« Qui joue ? ») : liste, création, PIN demandé seulement sur un nouvel appareil. Avec PostgreSQL (ignoré sans base).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDb } from '../db.js';
import { createServer } from '../server.js';
import { createApi } from '../../src/net/server.js';

const URL_DB = process.env.DATABASE_URL, PORT = 3998, WS = 'ws://127.0.0.1:' + PORT;
test('profils : liste, création, PIN sur nouvel appareil seulement', { skip: !URL_DB && 'DATABASE_URL absent' }, async () => {
  const db = createDb(URL_DB); await db.pool.query('drop table if exists ferme_devices, ferme_market_listings, ferme_saves, ferme_players, ferme_games, ferme_players_acc cascade'); await db.migrate();
  const srv = createServer({ db, port: PORT, log: () => {} });
  const opened = [], mk = () => { const a = createApi(WS); opened.push(a); return a; };   // toute connexion ouverte est refermée à la fin (sinon le serveur ne s'arrête pas)
  try {
    const A = mk();
    const created = await A.req('profile_create', { name: 'Manu', avatar: 'look', pin: '1234' });
    assert.ok(created.uid && created.token, 'création : identifiant + jeton d’appareil');
    assert.ok(await A.req('create_game', { mode: 'solo', name: 'Manu' }), 'identifié par la création : il peut jouer');
    await assert.rejects(A.req('profile_create', { name: ' manu ' }), /existe déjà/, 'même nom (casse, espaces) refusé');
    await assert.rejects(mk().req('profile_create', { name: 'Zoé', pin: '12' }), /4 chiffres/);
    await assert.rejects(mk().req('profile_create', { name: 'Zoé' }), /code PIN/, 'le PIN est obligatoire à la création');
    // un ami crée son profil
    const F = mk(); const ami = await F.req('profile_create', { name: 'Ami', avatar: 'cactus', pin: '4321' });
    assert.equal(ami.name, 'Ami');
    // la liste avec le bon code
    const B = mk();
    const list = await B.req('profiles_list');
    const manu = list.find(p => p.name === 'Manu'); assert.ok(manu); assert.equal(manu.pin, true); assert.equal(list.find(p => p.name === 'Ami').pin, true, 'tout le monde a un PIN');
    // nouvel appareil : PIN obligatoire ; mauvais PIN refusé ; bon PIN → jeton
    await assert.rejects(B.req('profile_open', { uid: manu.id }), /PIN incorrect/);
    await assert.rejects(B.req('profile_open', { uid: manu.id, pin: '0000' }), /PIN incorrect/);
    const ok = await B.req('profile_open', { uid: manu.id, pin: '1234' }); assert.equal(ok.uid, manu.id); assert.ok(ok.token);
    // appareil reconnu : le jeton suffit, sans PIN ; un jeton faux ne passe pas
    const C = mk();
    assert.equal((await C.req('profile_open', { uid: manu.id, token: created.token })).uid, manu.id);
    await assert.rejects(mk().req('profile_open', { uid: manu.id, token: 'faux' }), /PIN incorrect/);
    assert.equal((await mk().req('login', { uid: manu.id, token: ok.token })).uid, manu.id);
    await assert.rejects(mk().req('login', { uid: manu.id, token: 'faux' }), /non reconnu/);
    // l'ancien accès par le nom seul est refusé pour un profil à code PIN
    await assert.rejects(mk().req('hello', { name: 'Manu' }), /protégé/);
    // 5 mauvais codes : blocage
    for (let i = 0; i < 5; i++) await mk().req('profile_open', { uid: manu.id, pin: '9999' }).catch(() => {});
    await assert.rejects(mk().req('profile_open', { uid: manu.id, pin: '1234' }), /Trop d’essais/);
    // changer d'avatar / de code
    await A.req('profile_set', { avatar: 'cheval', pin: '5678' }); const l2 = await mk().req('profiles_list');
    assert.equal(l2.find(p => p.name === 'Manu').avatar, 'cheval'); assert.equal(l2.find(p => p.name === 'Manu').pin, true);
    await assert.rejects(A.req('profile_set', { pin: '' }), /4 chiffres/, 'le PIN ne se retire pas');
    // suppression : PIN obligatoire, puis le profil disparaît de la liste
    const Z = mk(); const zo = await Z.req('profile_create', { name: 'Zed', pin: '1111' });
    await assert.rejects(mk().req('profile_delete', { uid: zo.uid, pin: '0000' }), /PIN incorrect/);
    assert.equal(await mk().req('profile_delete', { uid: zo.uid, pin: '1111' }), true);
    assert.ok(!(await mk().req('profiles_list')).some(p => p.name === 'Zed'), 'profil supprimé');
    const Y = mk(); const yo = await Y.req('profile_create', { name: 'Yop', pin: '2222' });   // 03/12 : 00000 supprime n'importe quel profil
    assert.equal(await mk().req('profile_delete', { uid: yo.uid, pin: '00000' }), true);
    assert.ok(!(await mk().req('profiles_list')).some(p => p.name === 'Yop'));
    // mode god : retrouver les codes PIN (mot magique obligatoire)
    await assert.rejects(mk().req('profiles_pins', { magic: 'faux' }), /mode god/);
    const pins = await mk().req('profiles_pins', { magic: 'Yvan' });
    assert.equal(pins.find(p => p.name === 'Manu').pin, '5678'); assert.equal(pins.find(p => p.name === 'Ami').pin, '4321');
  } finally { for (const a of opened) a.close(); srv.close && await srv.close(); await db.pool.end(); }
});
