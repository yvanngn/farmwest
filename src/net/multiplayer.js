import { bigRock, mergeRockHits } from '../systems/bigrock.js';
import { stair, mergeStair } from '../systems/stair.js';
import { battleState, noteBattle, onJoin, onAllyAct } from '../systems/battle.js';
// Multijoueur : salon de la partie sur le serveur de jeu (positions diffusées + présence : nom, apparence).
// Rien n'est écrit en base à haute fréquence.
import { CFG } from '../config.js';
import { setBubble, cleanChat } from '../ui/emotes.js';
import { onDuel } from '../systems/duel.js';
import { onTrade } from '../systems/trade.js';
import { receiveFarm, receiveFarmEdit, snapshotDue, versionWarnings, sceneTag, sceneHome } from '../systems/farmview.js';
import { VERSION } from '../version.js';
import { applyClock, clockOut, bedCheck } from '../systems/netclock.js';
import { shareDrops, onNetDrop, onDropTaken, onClaimed, netPickAt } from '../systems/netdrops.js';
export const VERSION_TAG = `${VERSION.major}.${VERSION.minor}.${VERSION.patch}`;

export const STALE_MS = 15000;
// 26/11 : même immobile, on renvoie sa position toutes les 3 s. Avant, un joueur qui ne bougeait pas pendant 15 s
// disparaissait chez les autres (effacé comme « parti »), et celui qui arrivait ne le voyait pas.
export const HEARTBEAT_MS = 3000;
export const posDue = (msg, lastSent, now, lastT) => msg !== lastSent || now - lastT >= HEARTBEAT_MS;

// --- Fonctions pures (testables sans réseau) ---
// Chaque joueur a sa propre ferme : on envoie « farm:<emplacement> ». On ne voit un autre joueur sur
// « sa » ferme que s'il est sur la même (même emplacement) ; ailleurs (quartier, ville, forêt…) on se croise.
// 25/11 : les bâtiments de la ferme aussi (« house@2 ») : on ne voit plus dans SA cabane un joueur qui est dans la sienne.
export const sceneOut = (scene, lot) => sceneTag(scene, lot);
export const sceneIn = (s, myLot) => sceneHome(s || 'farm', myLot || 0);
export function applyPos(others, p, now, myLot = 0) {
  const o = others[p.id] || (others[p.id] = { x: p.x, y: p.y, look: null, name: '…' });
  const sc = sceneIn(p.s, myLot);
  if (o.scene !== sc) { o.x = p.x; o.y = p.y; }   // 27/11 (lot 5, [1]) : il entre dans une zone : on le place directement, sans glissade depuis son ancienne place
  o.tx = p.x; o.ty = p.y; o.dir = p.d; o.f = p.f; o.ts = now; o.scene = sc; o.run = !!p.r;   // 27/11 : il court
  if (p.w) o.swing = { tool: String(p.w), t0: now };   // 27/11 (lot 5, [1]) : son geste (pioche, hache, arrosoir, couteau…)
  return o;
}
// Avancement (0 → 1) du geste d'un autre joueur, ou null quand il est fini. 27/11 (lot 5).
export const SWING_MS = { axe: 585, pick: 585 }, swingP = (o, now) => { if (!o.swing) return null; const p = (now - o.swing.t0) / (SWING_MS[o.swing.tool] || 360); if (p >= 1) { o.swing = null; return null; } return Math.max(0, p); };

export function applyPresence(others, state, selfId, now) {
  for (const id in state) {
    if (id === selfId) continue;
    const m = state[id][0];
    const o = others[id] || (others[id] = { x: 6, y: 7, tx: 6, ty: 7, dir: 0, f: 0 });
    o.look = m.look; o.name = m.name; o.farmLot = m.farmLot ?? null; o.v = m.v || null; o.ts = now;
  }
  for (const id in others) if (!state[id]) delete others[id];
}

export function pruneStale(others, now) {
  for (const id in others) if (now - (others[id].ts ?? now) > STALE_MS) delete others[id];
}

export function lerpOthers(others, dt) {
  const k = Math.min(1, dt * 12);
  for (const id in others) { const o = others[id]; if (o.tx == null) continue; o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; }
}

export const posMessage = (S, frame, run = 0) => [S.x.toFixed(2), S.y.toFixed(2), S.dir, frame, sceneOut(S.scene, S.farmLot), run ? 1 : 0].join();

// --- Connexion (25/11 : salon de la partie sur le serveur de jeu ; avant : Supabase Realtime) ---
export function createMultiplayer({ sb: api, uid, g, world = CFG.WORLD }) {
  let pendingSwing = null;   // 27/11 (lot 5) : geste à envoyer avec la prochaine position
  let on = false, snapSt = {}, seenV = {}, last = 0, lastSent = '', lastPosT = 0, lastRock = -1, lastRockT = 0, lastStair = '', lastStairT = 0, lastBt = 0, btTail = null;
  const meta = () => ({ name: g.S.name, look: g.S.look, farmLot: g.S.farmLot ?? null, v: VERSION_TAG, rock: bigRock(g.S).hits });   // 25/11 : ferme pas encore choisie = null ; version du jeu   // chaque joueur annonce son emplacement de ferme
  return {
    join() {
      if (!api || on) return;
      on = true;
      g.netOn = true; g.bus.on('swing', t => { pendingSwing = t; });   // 27/11 (lot 5) : mes gestes partent avec ma position
      if (api.on) api.on('claimed', m => onClaimed(g, m.id, !!m.ok));   // 27/11 (lot 5) : objets au sol : réponse du serveur
      api.on('bc', ({ ev, p }) => {
        if (!p) return;
        if (ev === 'pos') applyPos(g.others, p, Date.now(), g.S.farmLot || 0);
        else if (ev === 'drop') onNetDrop(g, p, sceneIn(p.s, g.S.farmLot || 0));   // 27/11 (lot 5) : un objet posé au sol par un autre joueur
        else if (ev === 'dropTaken') onDropTaken(g, p.id);
        else if (ev === 'battle') noteBattle(g, p.id, p.st);   // lot 30c : combats des autres joueurs
        else if (ev === 'battleJoin') { if (p.host === uid) onJoin(g, p); }
        else if (ev === 'battleAct') { if (p.host === uid) onAllyAct(g, p); }
        else if (ev === 'duel') { if (p && g.others[p.from]) g.others[p.from].ts = Date.now(); onDuel(g, p); }   // 25/11 : duel entre joueurs (26/11 : un message de l'adversaire prouve qu'il est là)
        else if (ev === 'trade') { if (g.others[p.from]) g.others[p.from].ts = Date.now(); onTrade(g, p); }   // 27/11 (nuit) : échange entre joueurs
        else if (ev === 'rock') mergeRockHits(g.S, p.h);
        else if (ev === 'stair') mergeStair(g.S, p.h);   // 29/11 : l'escalier de la carrière est creusé à plusieurs
        else if (ev === 'farm') receiveFarm(g, p);
        else if (ev === 'farmEdit') receiveFarmEdit(g, p);
        else if (ev === 'arcade') g.bus.emit('arcadeNet', p);   // 26/11 : Farm Ball à deux   // 25/11 : un voisin m'aide sur ma ferme   // 25/11 : l'état de la ferme d'un autre joueur
        else if ((ev === 'emote' || ev === 'chat') && g.others[p.id]) setBubble(g.others[p.id], ev === 'chat' ? cleanChat(p.t) : String(p.e || '').slice(0, 4));   // 25/11 : émojis et chat   // lot 29 : coups partagés sur l'énorme rocher
      });
      api.on('presence', ({ state }) => { lastSent = '';   // quelqu'un arrive : on renvoie sa position (sinon il ne nous voit qu'au premier pas)
        applyPresence(g.others, state, uid, Date.now());
        for (const w of versionWarnings(g.others, VERSION_TAG, seenV)) g.bus.emit('toast', `⚠️ ${w.name} joue avec la version ${w.v} et toi la ${VERSION_TAG} : recharge le jeu (ou demande-lui de le faire) pour jouer sur la même carte.`);
        for (const k in state) for (const m of state[k]) if (m && m.rock) mergeRockHits(g.S, m.rock); });
      if (api.sleep && api.on) {   // 03/12 (patch 0.6.0, lot 2) : l'heure vient du serveur
        g.netClock = true; g.sendSleep = v => api.sleep(v); api.on('clock', m => applyClock(g, m));
        api.joinRoom(world, meta(), () => clockOut(g.S));
      } else api.joinRoom(world, meta());
    },
    resendPos() { lastSent = ''; lastPosT = 0; },   // 26/11 : après un combat, on renvoie sa position tout de suite
    track() { if (on) api.meta(meta()); },
    tick(now) {
      if (!on || now - last < CFG.NET_MS) return;
      last = now;
      bedCheck(g);   // 03/12 (lot 2) : levé du lit → plus en attente de la nuit
      const S = g.S, run = g.player.running ? 1 : 0, msg = posMessage(S, g.player.walkFrame, run);
      if (pendingSwing || posDue(msg, lastSent, now, lastPosT)) { lastSent = msg; lastPosT = now; api.bc('pos', { id: uid, x: +S.x.toFixed(2), y: +S.y.toFixed(2), d: S.dir, f: g.player.walkFrame, s: sceneOut(S.scene, S.farmLot), r: run, ...(pendingSwing ? { w: pendingSwing } : {}) }); pendingSwing = null; }
      shareDrops(g, uid, (ev, p) => api.bc(ev, p), sc => sceneOut(sc, S.farmLot));   // 27/11 (lot 5) : mes objets au sol, visibles par tous
      const h = bigRock(S).hits; if (h !== lastRock && now - lastRockT > 2000) { lastRock = h; lastRockT = now; api.bc('rock', { id: uid, h }); }
      { const hs = stair(S).hits, sig = hs.join(); if (sig !== lastStair && now - lastStairT > 2000) { lastStair = sig; lastStairT = now; if (hs.some(v => v)) api.bc('stair', { id: uid, h: hs }); } }   // ≤ 1 envoi / 2 s, seulement si ça change   // ≤ 1 envoi / 2 s, seulement si ça change
      const st = battleState(g);   // lot 30c : l'hôte d'un combat le diffuse (4 fois par seconde au plus), et encore 2 s après la fin
      if (st) btTail = { st, until: now + 2000 }; else if (btTail && now > btTail.until) btTail = null;
      if (btTail && now - lastBt > 250) { lastBt = now; api.bc('battle', { id: uid, st: st || btTail.st }); }
      const snap = snapshotDue(g, now, snapSt); if (snap) api.bc('farm', { id: uid, lot: snap.lot, data: snap });   // 25/11 : ma ferme, pour ceux qui la visitent
      pruneStale(g.others, Date.now());
    },
    send(event, payload) { if (on) api.bc(event, payload); },   // lot 30c
    pick(tx, ty) { if (on && api.claim) return netPickAt(g, tx, ty, id => api.claim(id)); return 0; },   // 27/11 (lot 5) : ramasser un objet partagé (le serveur tranche)
    get online() { return on && api.connected; }
  };
}
