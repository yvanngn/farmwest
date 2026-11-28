import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSaveManager, localAdapter, choisirSauvegarde } from '../src/net/save.js';
import { defaultState, migrate } from '../src/core/state.js';

function memoryStorage() { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; }
const fake = (name, data, ok = true) => ({ name, data, async read() { return this.data; }, async write(S) { this.data = structuredClone(S); return ok; } });

test('sauvegarde puis rechargement local', async () => {
  const S = defaultState(); S.money = 777;
  const mgr = createSaveManager({ adapters: [localAdapter(memoryStorage())], getState: () => S, now: () => 42 });
  assert.deepEqual(await mgr.save(), { local: true });
  const back = await mgr.load();
  assert.equal(back.money, 777);
  assert.equal(back.savedAt, 42);
});

test('au chargement, la sauvegarde la plus récente gagne', async () => {
  const a = fake('local', { ...defaultState(), money: 1, savedAt: 10 });
  const b = fake('cloud', { ...defaultState(), money: 2, savedAt: 20 });
  const mgr = createSaveManager({ adapters: [a, b], getState: () => null });
  assert.equal((await mgr.load()).money, 2);
});

test('échec cloud signalé sans bloquer le local', async () => {
  const S = defaultState();
  const mgr = createSaveManager({ adapters: [fake('local', null), fake('cloud', null, false)], getState: () => S });
  assert.deepEqual(await mgr.save(), { local: true, cloud: false });
});

test('pas de sauvegarde avant le début de partie', async () => {
  const mgr = createSaveManager({ adapters: [fake('local', null)], getState: () => defaultState(), canSave: () => false });
  assert.equal(await mgr.save(), null);
});

test('migration : champs manquants complétés', () => {
  const s = migrate({ money: 5, look: { skin: '#000' } });
  assert.equal(s.money, 5);
  assert.equal(s.look.skin, '#000');
  assert.equal(s.look.hair, 'messy');
  assert.equal(s.maxHp, 100);
  assert.equal(migrate(null), null);
});

// ---- Parties solo / multijoueur : une sauvegarde par joueur et par partie ----
import { localKey } from '../src/net/save.js';
import { readIndex, upsertIndex, mergeGames, normCode, localGame, gameLabel, joinOnlineGame } from '../src/net/games.js';
import { CFG } from '../src/config.js';

test('chaque partie a sa propre sauvegarde locale', async () => {
  const mem = memoryStorage();
  assert.equal(localKey('local'), CFG.LSKEY, 'l’ancienne sauvegarde reste lisible');
  assert.notEqual(localKey('abc'), localKey('def'));
  await localAdapter(mem, localKey('abc')).write({ name: 'A' });
  await localAdapter(mem, localKey('def')).write({ name: 'B' });
  assert.equal((await localAdapter(mem, localKey('abc')).read()).name, 'A');
  assert.equal((await localAdapter(mem, localKey('def')).read()).name, 'B');
});

test('liste des parties : la dernière jouée en premier, en ligne et sur l’appareil fusionnées', () => {
  const mem = memoryStorage();
  upsertIndex(mem, { id: 'a', mode: 'solo' }, 10);
  upsertIndex(mem, { id: 'b', mode: 'multi', code: 'FERME-AB12' }, 20);
  upsertIndex(mem, { id: 'a', mode: 'solo' }, 30);
  assert.deepEqual(readIndex(mem).map(x => x.id), ['a', 'b']);
  const all = mergeGames(readIndex(mem), [{ id: 'b', mode: 'multi', code: 'FERME-AB12', players: 3, at: 50 }, { id: 'c', mode: 'solo', at: 5 }]);
  assert.deepEqual(all.map(x => x.id), ['b', 'a', 'c']);
  assert.match(gameLabel(all[0]), /FERME-AB12.*3 joueurs/);
  assert.equal(localGame(1).mode, 'solo');
});

test('code de partie : tapé n’importe comment, il est reconnu', () => {
  assert.equal(normCode('7k2q'), 'FERME-7K2Q');
  assert.equal(normCode(' ferme 7K2Q '), 'FERME-7K2Q');
  assert.equal(normCode('FERME-7K2Q'), 'FERME-7K2Q');
  assert.equal(normCode(''), '');
});

test('25/11 : rejoindre une partie passe par le serveur de jeu (code normalisé), erreurs transmises', async () => {
  const calls = [];
  const api = { req: async (fn, args) => { calls.push([fn, args]); if (args.code === 'FERME-FULL') throw new Error('Cette partie est complète (4 joueurs).'); return { id: 'g1', code: args.code, mode: 'multi', lot: 2 }; } };
  const gm = await joinOnlineGame(api, '7k2q', 'Yvan');
  assert.deepEqual(calls[0], ['join_game', { code: 'FERME-7K2Q', name: 'Yvan' }]);
  assert.equal(gm.lot, 2); assert.equal(gm.id, 'g1');
  await assert.rejects(joinOnlineGame(api, 'full', 'Y'), /complète/);
});

test('effacer une partie solo : retirée de la liste, l’autre reste', async () => {
  const { removeFromIndex, deleteOnlineGame } = await import('../src/net/games.js');
  const mem = memoryStorage();
  upsertIndex(mem, { id: 'a', mode: 'solo' }, 1); upsertIndex(mem, { id: 'b', mode: 'solo' }, 2);
  assert.deepEqual(removeFromIndex(mem, 'a').map(x => x.id), ['b']);
  assert.deepEqual(readIndex(mem).map(x => x.id), ['b']);
  const calls = []; await deleteOnlineGame({ req: async (fn, a) => { calls.push([fn, a]); return true; } }, 'g9');
  assert.deepEqual(calls[0], ['delete_game', { game: 'g9' }]);
});

test('version : semver horodaté lisible', async () => {
  const { VERSION, versionLabel } = await import('../src/version.js');
  assert.match(`${VERSION.major}.${VERSION.minor}.${VERSION.patch}`, /^\d+\.\d+\.\d+$/);
  assert.match(versionLabel(), /^v\d+\.\d+\.\d+ · \d\d\/\d\d\/\d{4} \d\d:\d\d$/);
});

test('Farmwest lot 1 : joueur « Cloud Jimny » par défaut', async () => {
  const { defaultState } = await import('../src/core/state.js');
  assert.equal(defaultState().name, 'Cloud Jimny');
});

test('lot 8 : toute suppression de partie (solo ou à plusieurs) passe par « Supprimer cette partie ? »', async () => {
  const { deleteQuestion, removeFromIndex } = await import('../src/net/games.js');
  for (const mode of ['solo', 'multi']) assert.equal(deleteQuestion({ mode }).q, 'Supprimer cette partie ?');
  assert.match(deleteQuestion({ mode: 'multi' }).note, /quittes/);
  const mem = { v: {}, getItem(k) { return this.v[k] ?? null; }, setItem(k, x) { this.v[k] = x; } };
  upsertIndex(mem, { id: 'm1', mode: 'multi', code: 'FERME-AB12' });
  assert.equal(removeFromIndex(mem, 'm1').length, 0, 'une partie à plusieurs s’efface aussi de l’index');
});

test('une partie effacée ne revient pas au rechargement, même si la base en ligne la renvoie encore', async () => {
  const { buryGame, unburyGame, readTomb, visibleGames, mergeGames } = await import('../src/net/games.js');
  const mem = { v: {}, getItem(k) { return this.v[k] ?? null; }, setItem(k, x) { this.v[k] = x; } };
  buryGame(mem, 'g1');
  const online = [{ id: 'g1', mode: 'multi', code: 'FERME-AAAA' }, { id: 'g2', mode: 'solo' }];
  assert.deepEqual(visibleGames(mergeGames([], online), readTomb(mem)).map(x => x.id), ['g2']);
  unburyGame(mem, 'g1'); assert.equal(visibleGames(online, readTomb(mem)).length, 2, 'rejointe à nouveau : elle revient');
});

test('25/11 : adresse du serveur de jeu, à côté du jeu ; dernier nom de joueur gardé', async () => {
  const { serverUrl, savedName, rememberName, NAME_KEY } = await import('../src/net/server.js');
  assert.equal(serverUrl({ protocol: 'https:', href: 'https://zedtk.com/farmwest/' }), 'wss://zedtk.com/farmwest/ws');
  assert.equal(serverUrl({ protocol: 'http:', href: 'http://203.0.113.10/farmwest/index.html?x=1' }), 'ws://203.0.113.10/farmwest/ws');
  assert.equal(serverUrl({ protocol: 'file:', href: 'file:///x/play.html' }), null, 'fichier local : hors ligne');
  const mem = memoryStorage(); assert.equal(savedName(mem), '', 'pas encore de nom');
  rememberName(mem, 'Yvan'); assert.equal(savedName(mem), 'Yvan'); assert.equal(mem.getItem(NAME_KEY), 'Yvan');
});

test('v0.2.0 : détection d’une nouvelle version publiée', async () => {
  const { parseVersion, isNewer } = await import('../src/ui/update.js');
  const v = parseVersion("export const VERSION = { major: 0, minor: 2, patch: 0, date: '2026-11-25T19:00' };");
  assert.deepEqual(v, { major: 0, minor: 2, patch: 0 });
  assert.ok(isNewer(v, { major: 0, minor: 1, patch: 156 })); assert.ok(!isNewer(v, v)); assert.ok(!isNewer({ major: 0, minor: 1, patch: 200 }, v));
  assert.equal(parseVersion('<html>404</html>'), null); assert.ok(!isNewer(null, v));
});

test('25/11 : émojis et chat — bouton près d’un autre joueur (multi), messages nettoyés, bulle', async () => {
  const { nearPlayer, cleanChat, setBubble, CHAT_MAX, BUBBLE_MS } = await import('../src/ui/emotes.js');
  const g = { S: { game: { mode: 'multi' }, scene: 'town', x: 10, y: 10 }, others: { a: { scene: 'town', x: 14, y: 10 } } };
  assert.ok(nearPlayer(g)); g.others.a.x = 30; assert.ok(!nearPlayer(g), 'trop loin'); g.others.a.x = 12; g.S.game.mode = 'solo'; assert.ok(!nearPlayer(g), 'solo : jamais');
  assert.equal(cleanChat('  salut   toi  '), 'salut toi'); assert.equal(cleanChat('x'.repeat(200)).length, CHAT_MAX);
  const o = {}; setBubble(o, '👋', 1000); assert.deepEqual(o.bubble, { t: '👋', until: 1000 + BUBBLE_MS });
});

// ---- 28/11 : mode hors ligne, synchronisation sans perte ni aller-retour ----
const st = (money, rev, base, savedAt) => ({ ...defaultState(), money, rev, base, savedAt });
test('hors ligne : la copie locale qui a avancé gagne si le serveur n’a pas bougé (même avec une horloge fausse)', () => {
  const r = choisirSauvegarde(st(5, 9, 4, 100), st(1, 4, 4, 999));
  assert.equal(r.winner.money, 5); assert.equal(r.conflit, false);
});
test('un autre appareil a avancé, la locale n’a rien de plus : le serveur gagne', () => {
  const r = choisirSauvegarde(st(1, 4, 4, 999), st(7, 6, 4, 100));
  assert.equal(r.winner.money, 7); assert.equal(r.conflit, false);
});
test('les deux ont avancé : conflit, la plus récente reste, l’autre est mise de côté (jamais perdue)', async () => {
  const L = st(5, 9, 4, 200), C = st(7, 6, 4, 100), mis = [];
  const mgr = createSaveManager({ adapters: [fake('local', L), fake('cloud', C)], getState: () => null, backup: (S, meta) => mis.push([S.money, meta.from]) });
  const S = await mgr.load();
  assert.equal(S.money, 5); assert.deepEqual(mgr.conflict, { kept: 'local' }); assert.deepEqual(mis, [[7, 'cloud']]);
  const r = choisirSauvegarde(st(5, 9, 4, 100), st(7, 6, 4, 200));
  assert.equal(r.winner.money, 7); assert.equal(r.conflit, true);
});
test('anciennes sauvegardes sans numéro : la plus récente gagne, sans conflit', () => {
  const r = choisirSauvegarde({ money: 1, savedAt: 10 }, { money: 2, savedAt: 20 });
  assert.equal(r.winner.money, 2); assert.equal(r.conflit, false);
});
test('synchro : après une sauvegarde réussie au serveur, base = rev ; échec serveur : base inchangée', async () => {
  const S = defaultState(); const loc = fake('local', null), cl = fake('cloud', null);
  const mgr = createSaveManager({ adapters: [loc, cl], getState: () => S, now: () => 1 });
  await mgr.save(); assert.equal(S.rev, 1); assert.equal(S.base, 1); assert.equal(loc.data.base, 1);
  const off = fake('cloud', null, false), mgr2 = createSaveManager({ adapters: [loc, off], getState: () => S, now: () => 2 });
  await mgr2.save(); assert.equal(S.rev, 2); assert.equal(S.base, 1, 'hors ligne : la copie locale a avancé');
  const back = await createSaveManager({ adapters: [loc, cl], getState: () => null }).load();
  assert.equal(back.rev, 2);   // la locale (rev 2 > base 1) l’emporte sur le serveur resté à la rev 1
  await createSaveManager({ adapters: [loc, cl], getState: () => back, now: () => 3 }).save();
  assert.equal(cl.data.rev, 3); assert.equal(back.base, 3);   // envoyée au serveur : plus d’écart, pas d’aller-retour
});
