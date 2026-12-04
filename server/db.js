// Farmwest — accès à la base (PostgreSQL). Toutes les règles (qui peut lire / écrire quoi) sont ici, côté serveur.
import pg from 'pg';
import { createHash, randomInt, randomBytes, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';

export const SAVES_GARDEES = 5;   // 04/12 (I5, choix de l'utilisateur)
export const hashToken = t => createHash('sha256').update(String(t)).digest('hex');
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newCode = () => 'FERME-' + Array.from({ length: 4 }, () => ALPHA[randomInt(ALPHA.length)]).join('');
export const normCode = s => { const t = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^FERME/, ''); return t ? 'FERME-' + t : ''; };
const clean = (s, n = 14) => String(s || '').trim().slice(0, n) || 'Fermier';
export const nameKey = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 14);
export class GameError extends Error {}
// 27/11 (soir) : un texte envoyé par l'éditeur du mode god : mot magique, clé du registre, texte ou liste de textes bornés.
export function checkText(k, v, magic) {
  if (nameKey(magic) !== 'yvan') throw new GameError('Réservé au mode god');
  k = String(k || '').slice(0, 200); if (!/^[\w.\-’'À-ÿ ]+$/.test(k)) throw new GameError('Clé invalide');
  const meta = k.startsWith('meta.'), ok = v === null || (typeof v === 'string' ? v.length <= 600 : Array.isArray(v) && v.length <= (meta ? 20000 : 300) && v.every(x => typeof x === 'string' && x.length <= (meta ? 24 : 600)));   // 27/11 (soir) : meta.valides = empreintes des textes validés
  if (!ok) throw new GameError('Texte trop long');
  return k;
}
// 25/11 (demande de l'utilisateur) : tous les joueurs recommencent leur partie (solo et multi). Au démarrage, si ce
// repère n'a pas encore été appliqué, les parties, fermes, sauvegardes et annonces du marché sont effacées (les noms des
// joueurs restent). Changer ce repère = une nouvelle remise à zéro au prochain déploiement.
export const MASTER_DELETE_PIN = '00000';   // 03/12 (l'utilisateur) : code spécial pour supprimer les profils des autres pendant les tests
export const PROFILES_EPOCH = '2026-12-03-profils';   // 03/12 (l'utilisateur) : tous les profils et parties effacés ;   // 28/11 (demande de l'utilisateur) : tous les profils (et leurs parties) repartent de zéro, avec PIN obligatoire
export const RESET_EPOCH = '2026-12-03-zero';   // 03/12 (l'utilisateur) : tout repart de zéro ;   // 01/12 (demande de l'utilisateur) : étal vivant, moins d'arbres, collection → toutes les parties repartent de zéro

export function createDb(url) {
  const pool = new pg.Pool({ connectionString: url, max: 10 });
  const q = (text, args) => pool.query(text, args);
  const one = async (text, args) => (await q(text, args)).rows[0] || null;
  const pinFails = new Map();   // id → [heures des échecs] : 5 essais de PIN par 10 minutes et par profil
  const tooManyTries = id => (pinFails.get(id) || []).filter(t => Date.now() - t < 600000).length >= 5;
  const failPin = id => pinFails.set(id, [...(pinFails.get(id) || []).filter(t => Date.now() - t < 600000), Date.now()]);
  async function newDevice(accId) { const token = randomBytes(24).toString('hex'); await q('insert into ferme_devices (token_hash, acc_id) values ($1, $2)', [hashToken(token), accId]); return token; }
  async function tx(fn) { const c = await pool.connect(); try { await c.query('begin'); const r = await fn((t, a) => c.query(t, a)); await c.query('commit'); return r; } catch (e) { await c.query('rollback'); throw e; } finally { c.release(); } }
  const member = (gid, uid) => one('select farm_lot from ferme_players where game_id = $1 and player_id = $2', [gid, uid]);
  const row = r => ({ id: r.id, code: r.code, mode: r.mode, lot: r.farm_lot, players: r.players, at: r.saved_at ? Date.parse(r.saved_at) : 0 });

  return {
    pool, member,
    async migrate() {
      await q(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
      const r = await one("select v from ferme_meta where k = 'reset'");
      const pr = await one("select v from ferme_meta where k = 'profils'");
      if (!pr || pr.v !== PROFILES_EPOCH) await tx(async t => {
        await t('truncate ferme_devices, ferme_market_listings, ferme_saves, ferme_players, ferme_games, ferme_players_acc cascade');
        await t("insert into ferme_meta (k, v) values ('profils', $1) on conflict (k) do update set v = excluded.v", [PROFILES_EPOCH]);
        await t("insert into ferme_meta (k, v) values ('reset', $1) on conflict (k) do update set v = excluded.v", [RESET_EPOCH]);
      });
      if (!r || r.v !== RESET_EPOCH) await tx(async t => {
        await t('truncate ferme_market_listings, ferme_saves_hist, ferme_saves, ferme_players, ferme_games');
        await t("insert into ferme_meta (k, v) values ('reset', $1) on conflict (k) do update set v = excluded.v", [RESET_EPOCH]);
      });
    },
    // 25/11 (choix de l'utilisateur) : le joueur est reconnu par son NOM (sans mot de passe pour l'instant) :
    // « Yvan » sur un autre téléphone retrouve les parties d'Yvan. Majuscules, accents et espaces en trop ne comptent pas.
    // 04/12 (chantier 5) : rapports des joueurs (bugs, erreurs, statistiques anonymes) et tableau de bord de l'administrateur
    async bugReport(uid, { name, version, texte, info, capture }) {
      const cap = typeof capture === 'string' && capture.startsWith('data:image/') && capture.length < 600000 ? capture : null;
      await q('insert into ferme_bugs (player_id, name, version, texte, info, capture) values ($1, $2, $3, $4, $5, $6)', [uid || null, clean(name || ''), String(version || '').slice(0, 40), String(texte || '').slice(0, 2000), info && typeof info === 'object' ? info : {}, cap]);
      return true;
    },
    async errReport(uid, list) {
      for (const e of (Array.isArray(list) ? list : []).slice(0, 20)) {
        const msg = String(e.msg || '').slice(0, 400), ou = String(e.ou || '').slice(0, 40), v = String(e.v || '').slice(0, 40);
        const emp = createHash('sha1').update(msg.split('\n')[0] + '|' + ou).digest('hex').slice(0, 20);
        await q(`insert into ferme_erreurs (empreinte, msg, ou, version, nb) values ($1, $2, $3, $4, $5)
          on conflict (empreinte) do update set nb = ferme_erreurs.nb + $5, version = $4, dernier_at = now(), joueurs = ferme_erreurs.joueurs + (case when $6 then 1 else 0 end)`, [emp, msg, ou, v, Math.max(1, Math.min(1000, +e.nb || 1)), !!e.nouveau]);
      }
      return true;
    },
    async statsJour(uid, { version, jour, info }) {
      const anon = createHash('sha256').update(String(uid) + '|' + (process.env.STATS_SEL || 'farmwest')).digest('hex').slice(0, 16);
      await q('insert into ferme_stats_jour (anon, version, jour, info) values ($1, $2, $3, $4)', [anon, String(version || '').slice(0, 40), +jour || 0, info && typeof info === 'object' ? info : {}]);
      return true;
    },
    async adminStats() {
      const n = async t => +((await one(t)) || {}).n || 0;
      const bugs = (await q('select id, name, version, texte, info, capture, fait, created_at from ferme_bugs order by created_at desc limit 30')).rows;
      const erreurs = (await q('select msg, ou, version, nb, joueurs, premier_at, dernier_at from ferme_erreurs order by dernier_at desc limit 40')).rows;
      const derniers = (await q(`select distinct on (anon) anon, jour, info from ferme_stats_jour order by anon, jour desc`)).rows;   // dernière journée connue de chaque joueur
      const minutes = {}; for (const r of (await q("select info from ferme_stats_jour where created_at > now() - interval '30 days'")).rows) for (const [k, v] of Object.entries((r.info && r.info.min) || {})) minutes[k] = (minutes[k] || 0) + (+v || 0);
      return { joueurs: await n('select count(*) n from ferme_players_acc'), parties: await n('select count(*) n from ferme_games'), sauvegardes7j: await n("select count(*) n from ferme_saves where saved_at > now() - interval '7 days'"),
        bugs, erreurs, derniers, minutes };
    },
    async bugFait(id) { await q('update ferme_bugs set fait = true where id = $1', [+id]); return true; },
    async hello(name) {
      const key = nameKey(name); if (!key) throw new GameError('Nom requis');
      const prot = await one('select pin_hash from ferme_players_acc where token_hash = $1', [hashToken('nom:' + key)]);
      if (prot && prot.pin_hash) throw new GameError('Profil protégé : choisis ton profil dans la liste.');   // 28/11 : un profil avec code PIN ne s'ouvre plus par le nom seul
      const r = await one('insert into ferme_players_acc (token_hash, name) values ($1, $2) on conflict (token_hash) do update set seen_at = now() returning id', [hashToken('nom:' + key), clean(name)]);
      return r.id;
    },
    // ---- 28/11 : profils (« Qui joue ? »). La liste est visible par tous ; un profil à code PIN demande ce code sur un
    // nouvel appareil ; un appareil reconnu garde un jeton secret (ferme_devices) et n'a plus rien à taper.
    async profilesList() { return (await q("select id, name, avatar, look, (pin_hash is not null) pin from ferme_players_acc where name <> '' order by seen_at desc limit 60")).rows; },
    // 29/11 (choix de l'utilisateur : donnée peu sensible) : le code est gardé en clair (pin_clair) pour que le mode god le redonne ; la vérification passe toujours par l'empreinte.
    async profilesPins() { return (await q("select name, pin_clair pin from ferme_players_acc where name <> '' and pin_hash is not null order by name")).rows; },
    async profileCreate({ name, avatar, look, pin }) {
      const key = nameKey(name); if (!key) throw new GameError('Nom requis');
      if (await one('select 1 from ferme_players_acc where token_hash = $1', [hashToken('nom:' + key)])) throw new GameError('Ce nom existe déjà : choisis ton profil dans la liste.');
      if (!/^\d{4}$/.test(String(pin ?? ''))) throw new GameError('Choisis un code PIN à 4 chiffres');   // 28/11 : chaque joueur crée son code à la création du profil
      const id = randomUUID();
      await q('insert into ferme_players_acc (id, token_hash, name, look, avatar, pin_hash, pin_clair) values ($1, $2, $3, $4, $5, $6, $7)', [id, hashToken('nom:' + key), clean(name), look || {}, String(avatar || 'look').slice(0, 24), hashToken('pin:' + id + ':' + pin), String(pin)]);
      return { uid: id, name: clean(name), avatar: String(avatar || 'look').slice(0, 24), token: await newDevice(id) };
    },
    async profileOpen({ uid, pin, token }) {
      const acc = uid && /^[0-9a-f-]{36}$/.test(String(uid)) ? await one('select id, name, avatar, look, pin_hash from ferme_players_acc where id = $1', [uid]) : null;
      if (!acc) throw new GameError('Profil introuvable');
      const known = token && await one('select 1 from ferme_devices where acc_id = $1 and token_hash = $2', [acc.id, hashToken(token)]);
      if (!known && acc.pin_hash) {
        if (tooManyTries(acc.id)) throw new GameError('Trop d’essais : réessaie dans quelques minutes.');
        if (hashToken('pin:' + acc.id + ':' + String(pin || '')) !== acc.pin_hash) { failPin(acc.id); throw new GameError('Code PIN incorrect'); }
      }
      await q('update ferme_players_acc set seen_at = now() where id = $1', [acc.id]);
      return { uid: acc.id, name: acc.name, avatar: acc.avatar, look: acc.look, token: known ? token : await newDevice(acc.id) };
    },
    async login({ uid, token }) {   // appareil déjà reconnu : on se ré-identifie avec le jeton
      const r = token && uid && await one('select a.id from ferme_devices d join ferme_players_acc a on a.id = d.acc_id where a.id = $1 and d.token_hash = $2', [uid, hashToken(token)]);
      if (!r) throw new GameError('Appareil non reconnu');
      await q('update ferme_players_acc set seen_at = now() where id = $1', [r.id]); return r.id;
    },
    // 29/11 : supprimer un profil (avec ses parties, fermes et sauvegardes : tout part en cascade) en confirmant avec son code PIN
    async profileDelete({ uid, pin }) {
      const acc = uid && /^[0-9a-f-]{36}$/.test(String(uid)) ? await one('select id, pin_hash from ferme_players_acc where id = $1', [uid]) : null;
      if (!acc) throw new GameError('Profil introuvable');
      if (tooManyTries(acc.id)) throw new GameError('Trop d’essais : réessaie dans quelques minutes.');
      if (String(pin) !== MASTER_DELETE_PIN && (!acc.pin_hash || hashToken('pin:' + acc.id + ':' + String(pin || '')) !== acc.pin_hash)) { failPin(acc.id); throw new GameError('Code PIN incorrect'); }   // 03/12 : 00000 supprime n'importe quel profil (nettoyage des tests, l'utilisateur)
      await q('delete from ferme_players_acc where id = $1', [acc.id]); return true;
    },
    async profileSet(uid, { avatar, pin }) {   // avatar et nouveau code PIN
      if (avatar != null) await q('update ferme_players_acc set avatar = $2 where id = $1', [uid, String(avatar).slice(0, 24)]);
      if (pin != null) { if (!/^\d{4}$/.test(String(pin))) throw new GameError('Le code PIN a 4 chiffres'); await q('update ferme_players_acc set pin_hash = $2, pin_clair = $3 where id = $1', [uid, hashToken('pin:' + uid + ':' + pin), String(pin)]); }   // le code ne peut être que changé, pas retiré
      return true;
    },
    async profile(uid, { name, look }) { await q('update ferme_players_acc set name = $2, look = $3, seen_at = now() where id = $1', [uid, clean(name), look || {}]); return true; },
    async createGame(uid, { mode, name }) {
      if (!['solo', 'multi'].includes(mode)) throw new GameError('Mode inconnu');
      return tx(async t => {
        let g = null;
        for (let k = 0; k < 6 && !g; k++) {
          try { g = (await t('insert into ferme_games (code, mode, owner_id, max_players) values ($1, $2, $3, $4) returning *', [mode === 'multi' ? newCode() : null, mode, uid, mode === 'solo' ? 1 : 4])).rows[0]; }
          catch (e) { if (e.code !== '23505' || k === 5) throw e; }   // code déjà pris : on retire
        }
        const lot = mode === 'solo' ? 0 : null;   // 25/11 : en multijoueur, le créateur choisit aussi sa ferme (claimLot)
        await t('insert into ferme_players (game_id, player_id, farm_lot, name) values ($1, $2, $3, $4)', [g.id, uid, lot, clean(name)]);
        return row({ ...g, farm_lot: lot, players: 1 });
      });
    },
    // Rejoindre avec un code. 25/11 (demande de l'utilisateur) : plus de ferme tirée au hasard, le joueur la choisit
    // ensuite (claimLot) ; déjà membre → on garde sa ferme.
    async joinGame(uid, { code, name }) {
      return tx(async t => {
        const g = (await t("select * from ferme_games where code = $1 and mode = 'multi' for update", [normCode(code)])).rows[0];
        if (!g) throw new GameError('Partie introuvable : vérifie le code.');
        const me = (await t('select farm_lot from ferme_players where game_id = $1 and player_id = $2', [g.id, uid])).rows[0];
        if (!me) {
          const n0 = (await t('select count(*)::int n from ferme_players where game_id = $1', [g.id])).rows[0].n;
          if (n0 >= g.max_players) throw new GameError('Cette partie est complète (4 joueurs).');
          await t('insert into ferme_players (game_id, player_id, farm_lot, name) values ($1, $2, null, $3)', [g.id, uid, clean(name)]);
        }
        const n = (await t('select count(*)::int n from ferme_players where game_id = $1', [g.id])).rows[0].n;
        return row({ ...g, farm_lot: me ? me.farm_lot : null, players: n });
      });
    },
    // 26/11 (demande de l'utilisateur) : qui joue dans la partie — nom, ferme, argent, XP, dernière sauvegarde.
    async gamePlayers(uid, { game }) {
      if (!(await member(game, uid))) throw new GameError('Pas membre de cette partie');
      return (await q(`select p.name, p.farm_lot lot, (s.data->>'money')::numeric money, (s.data->>'pxp')::numeric pxp, s.saved_at
        from ferme_players p left join ferme_saves s on s.game_id = p.game_id and s.player_id = p.player_id
        where p.game_id = $1 order by p.joined_at`, [game])).rows.map(r => ({ name: r.name, lot: r.lot, money: r.money == null ? null : Math.round(+r.money), pxp: r.pxp == null ? null : Math.round(+r.pxp), seen: r.saved_at ? +new Date(r.saved_at) : null }));
    },
    // Les fermes déjà attribuées de la partie : [{ lot, name }].
    async gameLots(uid, { game }) {
      if (!(await member(game, uid))) throw new GameError('Pas membre de cette partie');
      return (await q('select farm_lot lot, name from ferme_players where game_id = $1 and farm_lot is not null order by farm_lot', [game])).rows;
    },
    // Se réserver une ferme. Une fois prise, elle est à ce joueur pour de bon : un autre ne peut plus la prendre, et l'on
    // ne change pas de ferme ensuite (on garde la première). La base (unique game_id, farm_lot) tranche si deux joueurs
    // choisissent la même ferme au même moment.
    async claimLot(uid, { game, lot }) {
      lot = Number(lot);
      return tx(async t => {
        const g = (await t('select max_players from ferme_games where id = $1 for update', [game])).rows[0];
        const me = g && (await t('select farm_lot from ferme_players where game_id = $1 and player_id = $2', [game, uid])).rows[0];
        if (!me) throw new GameError('Pas membre de cette partie');
        if (me.farm_lot != null) return { lot: me.farm_lot, mine: true };
        if (!Number.isInteger(lot) || lot < 0 || lot >= Math.min(4, g.max_players)) throw new GameError('Ferme inconnue');
        const other = (await t('select name from ferme_players where game_id = $1 and farm_lot = $2', [game, lot])).rows[0];
        if (other) throw new GameError(`Cette ferme est déjà prise par ${other.name}.`);
        try { await t('update ferme_players set farm_lot = $3 where game_id = $1 and player_id = $2', [game, uid, lot]); }
        catch (e) { if (e.code === '23505') throw new GameError('Cette ferme est déjà prise.'); throw e; }
        return { lot, mine: false };
      });
    },
    // 26/11 (demande de l'utilisateur) : la liste des parties à plusieurs qu'on peut rejoindre (pas pleines), pour choisir
    // sans code. Les plus récentes d'abord ; au plus 40. Chacune garde son code unique pour la retrouver.
    async openGames(uid) {
      const r = await q(`select g.id, g.code, g.max_players,
          (select count(*)::int from ferme_players x where x.game_id = g.id) players,
          a.name host, g.created_at,
          exists(select 1 from ferme_players me where me.game_id = g.id and me.player_id = $1) mine
        from ferme_games g join ferme_players_acc a on a.id = g.owner_id
        where g.mode = 'multi'
          and (select count(*)::int from ferme_players x where x.game_id = g.id) < g.max_players
        order by g.created_at desc limit 40`, [uid]);
      return r.rows.map(x => ({ id: x.id, code: x.code, players: x.players, max: x.max_players, host: x.host, mine: x.mine, at: x.created_at ? Date.parse(x.created_at) : 0 }));
    },
    async myGames(uid) {
      const r = await q(`select g.id, g.code, g.mode, p.farm_lot,
          (select count(*)::int from ferme_players x where x.game_id = g.id) players,
          (select s.saved_at from ferme_saves s where s.game_id = g.id and s.player_id = $1) saved_at
        from ferme_players p join ferme_games g on g.id = p.game_id where p.player_id = $1 order by saved_at desc nulls last`, [uid]);
      return r.rows.map(row);
    },
    // Supprimer : la partie de son créateur disparaît pour tous ; sinon on la quitte (ferme et sauvegarde effacées).
    async deleteGame(uid, { game }) {
      const g = await one('select owner_id from ferme_games where id = $1', [game]);
      if (!g) return true;
      if (g.owner_id === uid) await q('delete from ferme_games where id = $1', [game]);
      else { await q('delete from ferme_saves where game_id = $1 and player_id = $2', [game, uid]); await q('delete from ferme_players where game_id = $1 and player_id = $2', [game, uid]); }
      return true;
    },
    async saveRead(uid, { game }) { const r = await one('select data from ferme_saves where game_id = $1 and player_id = $2', [game, uid]); return r ? r.data : null; },
    async saveWrite(uid, { game, data, version }) {
      if (!(await member(game, uid))) throw new GameError('Pas membre de cette partie');
      await q(`insert into ferme_saves (game_id, player_id, data, version, saved_at) values ($1, $2, $3, $4, now())
        on conflict (game_id, player_id) do update set data = excluded.data, version = excluded.version, saved_at = now()`, [game, uid, data, String(version || '')]);
      // 04/12 (I5) : historique, une version par journée de jeu (la dernière de la journée), 5 journées gardées
      const jour = data && typeof data === 'object' ? ((+data.year || 1) - 1) * 120 + (+data.season || 0) * 30 + (+data.day || 1) : 0;
      await q(`insert into ferme_saves_hist (game_id, player_id, jour, data, version) values ($1, $2, $3, $4, $5)
        on conflict (game_id, player_id, jour) do update set data = excluded.data, version = excluded.version, saved_at = now()`, [game, uid, jour, data, String(version || '')]);
      await q(`delete from ferme_saves_hist where game_id = $1 and player_id = $2 and id not in (select id from ferme_saves_hist where game_id = $1 and player_id = $2 order by jour desc limit ${SAVES_GARDEES})`, [game, uid]);
      return true;
    },
    async saveHist(uid, { game }) { return (await q('select id, jour, version, saved_at from ferme_saves_hist where game_id = $1 and player_id = $2 order by jour desc', [game, uid])).rows; },
    async saveHistRead(uid, { game, id }) { const r = await one('select data from ferme_saves_hist where id = $1 and game_id = $2 and player_id = $3', [+id, game, uid]); if (!r) throw new GameError('Version introuvable'); return r.data; },
    // 27/11 (soir) : textes du jeu (éditeur du mode god). Lecture libre ; écriture avec le mot magique (choix de l'utilisateur).
    async textsAll() { const out = {}; for (const r of (await q('select k, v from ferme_texts')).rows) out[r.k] = r.v; return out; },
    async textsSet(uid, { k, v, magic }) {
      k = checkText(k, v, magic);
      if (v === null) { await q('delete from ferme_texts where k = $1', [k]); return { k, v: null }; }
      const who = (await one('select name from ferme_players_acc where id = $1', [uid]) || {}).name || null;
      await q('insert into ferme_texts (k, v, by_name, at) values ($1, $2, $3, now()) on conflict (k) do update set v = $2, by_name = $3, at = now()', [k, JSON.stringify(v), who]);
      return { k, v };
    },
    async marketList() { return (await q("select * from ferme_market_listings where status = 'open' order by created_at desc limit 60")).rows; },
    async marketMine(uid) { return (await q('select * from ferme_market_listings where seller_id = $1 order by created_at desc limit 30', [uid])).rows; },
    async marketSell(uid, { item, qty, price, name }) {
      qty = Math.floor(qty); price = Math.floor(price);
      if (!(qty > 0 && qty <= 999 && price > 0) || !/^[a-z0-9_]{1,40}$/.test(String(item))) throw new GameError('Annonce invalide');
      return one('insert into ferme_market_listings (seller_id, seller_name, item, qty, price) values ($1, $2, $3, $4, $5) returning *', [uid, clean(name), item, qty, price]);
    },
    async marketBuy(uid, { id }) {
      const r = await one("update ferme_market_listings set status = 'sold', buyer_id = $2, sold_at = now() where id = $1 and status = 'open' and seller_id <> $2 returning *", [id, uid]);
      if (!r) throw new GameError('Annonce déjà vendue'); return r;
    },
    async marketCancel(uid, { id }) {
      const r = await one("update ferme_market_listings set status = 'cancelled' where id = $1 and status = 'open' and seller_id = $2 returning *", [id, uid]);
      if (!r) throw new GameError('Annulation impossible'); return r;
    },
    async marketClaim(uid) {
      const r = await one("with s as (update ferme_market_listings set claimed = true where seller_id = $1 and status = 'sold' and not claimed returning qty * price v) select coalesce(sum(v), 0)::int n from s", [uid]);
      return r.n;
    },
    close: () => pool.end()
  };
}
