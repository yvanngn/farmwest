// Farmwest — serveur de jeu (25/11/2026) : une connexion WebSocket par joueur, sur /farmwest/ws (Nginx la transmet ici).
// Messages JSON :
//   → { t: 'req', id, fn, args }      ← { t: 'res', id, ok, data | error }      (demandes : parties, sauvegarde, marché…)
//   → { t: 'room', game, meta }       rejoindre le salon de sa partie (multijoueur) ; meta = nom, apparence, ferme…
//   → { t: 'meta', meta }             mettre à jour sa présence
//   → { t: 'bc', ev, p }              diffuser un évènement aux autres joueurs du salon (positions, combats, rocher)
//   ← { t: 'bc', ev, p }   ← { t: 'presence', state: { uid: [meta] } }
//   → { t: 'claim', id }              27/11 : ramasser un objet au sol ; le premier gagne : ← { t: 'claimed', id, ok }, et les autres
//                                     reçoivent ← { t: 'bc', ev: 'dropTaken', p: { id, by } }
//   ← { t: 'prix', k, v }            30/11 : un prix d'objet vient d'être modifié dans l'éditeur commun (v null = prix d'origine)
//   ← { t: 'texts', k, v }            27/11 (soir) : un texte du jeu vient d'être modifié (éditeur du mode god), pour tous
import { WebSocketServer } from 'ws';
import { createDb, GameError } from './db.js';
import { suivreTextesCommuns } from './textesCommuns.js';

const PORT = +(process.env.PORT || 3000), HOST = process.env.HOST || '127.0.0.1';
const OPEN_FN = new Set(['bug_report', 'err_report', 'admin_stats', 'bug_fait', 'profiles_pins', 'hello', 'ping', 'texts_get', 'prix_get', 'profiles_list', 'profile_create', 'profile_open', 'profile_delete', 'login']);   // 28/11 : possibles avant d'être identifié
const nk = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const BC_EVENTS = new Set(['drop', 'pos', 'battle', 'battleJoin', 'battleAct', 'rock', 'stair', 'emote', 'chat', 'duel', 'farm', 'farmEdit', 'arcade']);   // 25/11 : 'farm' = l'état de la ferme d'un joueur, pour ceux qui la visitent   // 25/11 : émojis et chat   // évènements relayés entre joueurs

import { makeClock, joinClock, stepClock, setSleep, clockMsg } from './clock.js';
export function createServer({ db, port = PORT, host = HOST, log = console.log }) {
  const rooms = new Map();   // id de partie → Set de connexions
  const clocks = new Map();  // 03/12 (patch 0.6.0, lot 2) : id de partie → horloge du jeu (la même pour tous)
  const claims = new Map();  // 27/11 : id de partie → objets au sol déjà ramassés (le premier qui réclame l'a)
  const wss = new WebSocketServer({ port, host, maxPayload: 4 * 1024 * 1024 });
  // Textes tenus par le service commun (COMMON_URL) : interrogé régulièrement, différences diffusées à tous.
  const communs = process.env.COMMON_URL ? suivreTextesCommuns({
    base: process.env.COMMON_URL,
    diffuser: (k, v) => { const msg = JSON.stringify({ t: 'texts', k, v }); for (const c of wss.clients) if (c.readyState === 1) c.send(msg); },
    log,
  }) : null;
  // 30/11 : prix des objets (onglet Prix de l'éditeur commun), même mécanique : cache côté serveur, différences diffusées { t: 'prix', k, v }.
  const prixCommuns = process.env.COMMON_URL ? suivreTextesCommuns({
    base: process.env.COMMON_URL, chemin: 'prix',
    diffuser: (k, v) => { const msg = JSON.stringify({ t: 'prix', k, v }); for (const c of wss.clients) if (c.readyState === 1) c.send(msg); },
    log,
  }) : null;
  if (communs) communs.demarrer();
  if (prixCommuns) prixCommuns.demarrer();
  const send = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
  function presence(room) {
    const set = rooms.get(room); if (!set) return;
    const state = {}; for (const c of set) if (c.uid) state[c.uid] = [c.meta || {}];
    for (const c of set) send(c, { t: 'presence', state });
  }
  function leave(ws) {
    const r = ws.room; if (!r) return; const set = rooms.get(r); ws.room = null;
    if (set) { set.delete(ws); if (!set.size) { rooms.delete(r); claims.delete(r); clocks.delete(r); } else { presence(r); const k = clocks.get(r); if (k) { setSleep(k, ws.uid, false); tickClock(r); } } }
  }
  function roomClock(r, k, why) { const msg = JSON.stringify(clockMsg(k, Date.now(), why)); for (const c of rooms.get(r) || []) if (c.readyState === 1) c.send(msg); }
  function tickClock(r) { const k = clocks.get(r); if (!k) return; const uids = [...new Set([...(rooms.get(r) || [])].map(c => c.uid).filter(Boolean))], why = stepClock(k, uids, Date.now()); if (why) roomClock(r, k, why); }
  const clockBeat = setInterval(() => { for (const [r, k] of clocks) { tickClock(r); roomClock(r, k); } }, 5000);   // ≤ 1 message / 5 s par partie
  const FN = {
    hello: async (ws, a) => { ws.uid = await db.hello(a.name); return { uid: ws.uid }; },   // 25/11 : par le nom du joueur
    ping: () => true,
    // 04/12 (chantier 5) : rapports des joueurs. Possibles avant la connexion (une erreur peut arriver au chargement) ;
    // limités par connexion (pas d'inondation de la base). Le tableau de bord est réservé au mode god.
    bug_report: (ws, a) => { if ((ws.nbBugs = (ws.nbBugs || 0) + 1) > 5) throw new GameError('Merci, assez de rapports pour cette fois'); return db.bugReport(ws.uid, a || {}); },
    err_report: (ws, a) => { if ((ws.nbErr = (ws.nbErr || 0) + 1) > 30) return false; return db.errReport(ws.uid, a && a.list); },
    stats_jour: (ws, a) => { if ((ws.nbStats = (ws.nbStats || 0) + 1) > 200) return false; return db.statsJour(ws.uid, a || {}); },
    admin_stats: async (ws, a) => { if (nk(a && a.magic) !== 'yvan') throw new GameError('Réservé au mode god'); const r = await db.adminStats();
      r.enLigne = [...wss.clients].filter(c => c.uid).length; r.salons = [...rooms.entries()].map(([id, set]) => ({ id: id.slice(0, 8), joueurs: set.size })); return r; },
    bug_fait: (ws, a) => { if (nk(a && a.magic) !== 'yvan') throw new GameError('Réservé au mode god'); return db.bugFait(a.id); },
    // 28/11 : « Qui joue ? » : liste des profils, création, ouverture
    profiles_pins: async (ws, a) => { if (nk(a && a.magic) !== 'yvan') throw new GameError('Réservé au mode god'); return db.profilesPins(); },   // 29/11 : retrouver un code PIN oublié
    profiles_list: async (ws, a) => { return db.profilesList(); },
    profile_create: async (ws, a) => { const r = await db.profileCreate(a); ws.uid = r.uid; return r; },
    profile_open: async (ws, a) => { const r = await db.profileOpen(a); ws.uid = r.uid; return r; },
    login: async (ws, a) => { ws.uid = await db.login(a); return { uid: ws.uid }; },
    profile_delete: async (ws, a) => { await db.profileDelete(a); if (ws.uid === a.uid) ws.uid = null; return true; },   // 29/11
    profile_set: (ws, a) => db.profileSet(ws.uid, a),
    profile: (ws, a) => db.profile(ws.uid, a),
    create_game: (ws, a) => db.createGame(ws.uid, a),
    join_game: (ws, a) => db.joinGame(ws.uid, a),
    list_games: (ws) => db.openGames(ws.uid),   // 26/11 : parcourir les parties à rejoindre
    game_lots: (ws, a) => db.gameLots(ws.uid, a),
    game_players: (ws, a) => db.gamePlayers(ws.uid, a),   // 26/11 : liste des joueurs de la partie   // 25/11 : choix de la ferme
    claim_lot: (ws, a) => db.claimLot(ws.uid, a),
    my_games: ws => db.myGames(ws.uid),
    delete_game: (ws, a) => db.deleteGame(ws.uid, a),
    save_read: (ws, a) => db.saveRead(ws.uid, a),
    save_write: (ws, a) => db.saveWrite(ws.uid, a),
    save_hist: (ws, a) => db.saveHist(ws.uid, a),   // 04/12 (I5) : les 5 dernières journées
    save_hist_read: (ws, a) => db.saveHistRead(ws.uid, a),
    market_list: () => db.marketList(),
    market_mine: ws => db.marketMine(ws.uid),
    market_sell: (ws, a) => db.marketSell(ws.uid, a),
    market_buy: (ws, a) => db.marketBuy(ws.uid, a),
    market_cancel: (ws, a) => db.marketCancel(ws.uid, a),
    market_claim: ws => db.marketClaim(ws.uid),
    prix_get: () => (prixCommuns ? prixCommuns.instantane() : {}),   // 30/11 : prix modifiés (cache du serveur)
    texts_get: () => (communs ? communs.instantane() : db.textsAll()),   // 27/11 (soir) : textes modifiés depuis le jeu
    texts_set: async (ws, a) => { if (communs) throw new GameError('Les textes se modifient dans l’éditeur commun'); const r = await db.textsSet(ws.uid, a); const msg = JSON.stringify({ t: 'texts', k: r.k, v: r.v }); for (const c of wss.clients) if (c !== ws && c.readyState === 1) c.send(msg); return r; }   // tout le monde voit le changement tout de suite
  };
  wss.on('connection', ws => {
    ws.isAlive = true; ws.on('pong', () => { ws.isAlive = true; });
    ws.on('message', async raw => {
      let m; try { m = JSON.parse(raw); } catch { return; }
      if (m.t === 'req') {
        const f = FN[m.fn];
        if (!f) return send(ws, { t: 'res', id: m.id, ok: false, error: 'Fonction inconnue' });
        if (!OPEN_FN.has(m.fn) && !ws.uid) return send(ws, { t: 'res', id: m.id, ok: false, error: 'Connexion requise' });
        try { send(ws, { t: 'res', id: m.id, ok: true, data: await f(ws, m.args || {}) }); }
        catch (e) { if (!(e instanceof GameError)) log('erreur', m.fn, e.message); send(ws, { t: 'res', id: m.id, ok: false, error: e instanceof GameError ? e.message : 'Erreur du serveur' }); }
      } else if (m.t === 'room' && ws.uid) {
        if (!(await db.member(m.game, ws.uid))) return send(ws, { t: 'err', error: 'Pas membre de cette partie' });
        leave(ws); ws.room = m.game; ws.meta = m.meta || {};
        if (!rooms.has(ws.room)) rooms.set(ws.room, new Set());
        rooms.get(ws.room).add(ws); presence(ws.room);
        if (m.clock) { const k = clocks.get(ws.room); if (!k) clocks.set(ws.room, makeClock(m.clock, Date.now())); else if (joinClock(k, m.clock, Date.now())) { roomClock(ws.room, k, 'join'); } send(ws, clockMsg(clocks.get(ws.room), Date.now())); }   // 03/12 (lot 2)
      } else if (m.t === 'meta' && ws.room) { ws.meta = m.meta || {}; presence(ws.room); }
      else if (m.t === 'sleep' && ws.room && ws.uid) { const k = clocks.get(ws.room); if (k) { setSleep(k, ws.uid, !!m.on); tickClock(ws.room); } }   // 03/12 (lot 2) : au lit / levé
      else if (m.t === 'claim' && ws.room && m.id) {   // 27/11 (lot 5) : objet au sol, le premier qui le réclame l'a
        const id = String(m.id).slice(0, 80), got = claims.get(ws.room) || claims.set(ws.room, new Set()).get(ws.room), ok = !got.has(id);
        if (ok) { got.add(id); if (got.size > 20000) got.delete(got.values().next().value); const msg = JSON.stringify({ t: 'bc', ev: 'dropTaken', p: { id, by: ws.uid } }); for (const c of rooms.get(ws.room) || []) if (c !== ws && c.readyState === 1) c.send(msg); }
        send(ws, { t: 'claimed', id, ok });
      }
      else if (m.t === 'bc' && ws.room && BC_EVENTS.has(m.ev)) {
        if (m.ev === 'chat' && m.p) m.p.t = String(m.p.t || '').slice(0, 80);   // messages courts
        const msg = JSON.stringify({ t: 'bc', ev: m.ev, p: m.p });
        for (const c of rooms.get(ws.room) || []) if (c !== ws && c.readyState === 1) c.send(msg);
      }
    });
    ws.on('close', () => leave(ws));
  });
  const beat = setInterval(() => { for (const ws of wss.clients) { if (!ws.isAlive) { ws.terminate(); continue; } ws.isAlive = false; ws.ping(); } }, 30000);   // connexions mortes (téléphone en veille)
  wss.on('close', () => { clearInterval(beat); clearInterval(clockBeat); communs?.arreter(); prixCommuns?.arreter(); });
  return { wss, rooms, clocks, close: () => new Promise(r => { wss.close(r); for (const c of wss.clients) c.terminate(); }) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const db = createDb(process.env.DATABASE_URL);
  await db.migrate();
  createServer({ db });
  console.log(`Farmwest : serveur de jeu sur ${HOST}:${PORT}`);
}
