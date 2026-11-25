// Farmwest — accès à la base (PostgreSQL). Toutes les règles (qui peut lire / écrire quoi) sont ici, côté serveur.
import pg from 'pg';
import { createHash, randomInt } from 'node:crypto';
import { readFileSync } from 'node:fs';

export const hashToken = t => createHash('sha256').update(String(t)).digest('hex');
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newCode = () => 'FERME-' + Array.from({ length: 4 }, () => ALPHA[randomInt(ALPHA.length)]).join('');
export const normCode = s => { const t = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^FERME/, ''); return t ? 'FERME-' + t : ''; };
const clean = (s, n = 14) => String(s || '').trim().slice(0, n) || 'Fermier';
export const nameKey = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 14);
export class GameError extends Error {}

export function createDb(url) {
  const pool = new pg.Pool({ connectionString: url, max: 10 });
  const q = (text, args) => pool.query(text, args);
  const one = async (text, args) => (await q(text, args)).rows[0] || null;
  async function tx(fn) { const c = await pool.connect(); try { await c.query('begin'); const r = await fn((t, a) => c.query(t, a)); await c.query('commit'); return r; } catch (e) { await c.query('rollback'); throw e; } finally { c.release(); } }
  const member = (gid, uid) => one('select farm_lot from ferme_players where game_id = $1 and player_id = $2', [gid, uid]);
  const row = r => ({ id: r.id, code: r.code, mode: r.mode, lot: r.farm_lot, players: r.players, at: r.saved_at ? Date.parse(r.saved_at) : 0 });

  return {
    pool, member,
    async migrate() { await q(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8')); },
    // 25/11 (choix de l'utilisateur) : le joueur est reconnu par son NOM (sans mot de passe pour l'instant) :
    // « Yvan » sur un autre téléphone retrouve les parties d'Yvan. Majuscules, accents et espaces en trop ne comptent pas.
    async hello(name) {
      const key = nameKey(name); if (!key) throw new GameError('Nom requis');
      const r = await one('insert into ferme_players_acc (token_hash, name) values ($1, $2) on conflict (token_hash) do update set seen_at = now() returning id', [hashToken('nom:' + key), clean(name)]);
      return r.id;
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
        await t('insert into ferme_players (game_id, player_id, farm_lot, name) values ($1, $2, 0, $3)', [g.id, uid, clean(name)]);
        return row({ ...g, farm_lot: 0, players: 1 });
      });
    },
    // Rejoindre avec un code : ferme libre TIRÉE AU HASARD (décision du 25/11) ; déjà membre → on garde sa ferme.
    async joinGame(uid, { code, name }, rnd = Math.random) {
      return tx(async t => {
        const g = (await t("select * from ferme_games where code = $1 and mode = 'multi' for update", [normCode(code)])).rows[0];
        if (!g) throw new GameError('Partie introuvable : vérifie le code.');
        const me = (await t('select farm_lot from ferme_players where game_id = $1 and player_id = $2', [g.id, uid])).rows[0];
        let lot = me && me.farm_lot;
        if (lot == null) {
          const taken = new Set((await t('select farm_lot from ferme_players where game_id = $1', [g.id])).rows.map(r => r.farm_lot));
          const free = [0, 1, 2, 3].slice(0, g.max_players).filter(l => !taken.has(l));
          if (!free.length) throw new GameError('Cette partie est complète (4 joueurs).');
          lot = free[Math.floor(rnd() * free.length)];
          await t('insert into ferme_players (game_id, player_id, farm_lot, name) values ($1, $2, $3, $4)', [g.id, uid, lot, clean(name)]);
        }
        const n = (await t('select count(*)::int n from ferme_players where game_id = $1', [g.id])).rows[0].n;
        return row({ ...g, farm_lot: lot, players: n });
      });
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
      return true;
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
