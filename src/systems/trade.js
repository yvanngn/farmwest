// 27/11 (nuit, demande de l'utilisateur) : échange entre deux joueurs, « façon troc ». Logique pure (pas de DOM).
// On propose l'échange depuis la roue d'émojis (🤝) ; l'autre accepte. Chacun pose des objets de son sac et de l'argent ;
// changer son offre retire les deux validations. Quand les deux ont validé la même version des deux offres, chacun
// applique de son côté : il donne ce qu'il a mis, il reçoit ce que l'autre a mis.
import { add } from './inventory.js';
import { nearestPlayer } from './duel.js';
import { ITEMS } from '../data/items.js';

const send = (g, payload) => g.bus.emit('net', { event: 'trade', payload: { ...payload, from: g.uid || 'moi' } });
const empty = () => ({ items: {}, money: 0, rev: 0 });
const clean = (S, o) => {   // une offre reçue : seulement des objets connus, des quantités entières positives
  const items = {};
  for (const [id, n] of Object.entries((o && o.items) || {})) { const k = Math.floor(+n); if (ITEMS[id] && !ITEMS[id].tool && k > 0) items[id] = Math.min(k, 999); }
  return { items, money: Math.max(0, Math.min(1e7, Math.floor(+(o && o.money) || 0))), rev: Math.floor(+(o && o.rev) || 0) };
};
// Ce que je peux encore mettre : ce que j'ai dans le sac (les outils ne s'échangent pas).
export const canOffer = (S, id, n) => !!ITEMS[id] && !ITEMS[id].tool && n >= 0 && (S.inv[id] || 0) >= n;

export function askTrade(g, to = nearestPlayer(g)) {
  if (!to || g.trade || g.battle) return false;
  g.tradeAsked = to; send(g, { act: 'ask', to, name: g.S.name });
  g.bus.emit('toast', `🤝 Tu proposes un échange à ${(g.others && g.others[to] && g.others[to].name) || 'ce joueur'}…`);
  return true;
}
export function openTrade(g, peer, name) {
  g.trade = { peer, name: String(name || 'Joueur').slice(0, 20), mine: empty(), theirs: empty(), okMe: null, okThem: null, done: false };
  g.bus.emit('trade', 'open');
  return g.trade;
}
// Je change mon offre (objet : quantité totale voulue ; argent : somme).
export function setOffer(g, id, n) {
  const T = g.trade; if (!T || T.done) return false;
  const M = T.mine;
  if (id === '$') { const v = Math.max(0, Math.min(g.S.money || 0, Math.floor(n) || 0)); if (v === M.money) return false; M.money = v; }
  else { n = Math.max(0, Math.floor(n) || 0); if (!canOffer(g.S, id, n)) return false; if ((M.items[id] || 0) === n) return false; if (n) M.items[id] = n; else delete M.items[id]; }
  M.rev++; T.okMe = T.okThem = null;
  send(g, { act: 'offer', to: T.peer, offer: M });
  g.bus.emit('trade', 'change');
  return true;
}
// Je valide : je donne les versions que j'ai vues. Si l'autre a déjà validé les mêmes, l'échange se fait.
export function okTrade(g) {
  const T = g.trade; if (!T || T.done) return false;
  T.okMe = { mine: T.mine.rev, theirs: T.theirs.rev };
  send(g, { act: 'ok', to: T.peer, mine: T.mine.rev, theirs: T.theirs.rev });
  g.bus.emit('trade', 'change');
  return tryFinish(g);
}
export function cancelTrade(g, notify = true) {
  const T = g.trade; if (!T) return false;
  if (notify && !T.done) send(g, { act: 'cancel', to: T.peer });
  g.trade = null; g.bus.emit('trade', 'close');
  return true;
}
const same = (T) => T.okMe && T.okThem && T.okMe.mine === T.mine.rev && T.okMe.theirs === T.theirs.rev && T.okThem.mine === T.theirs.rev && T.okThem.theirs === T.mine.rev;
function tryFinish(g) {
  const T = g.trade; if (!T || T.done || !same(T)) return false;
  const S = g.S;
  // dernière vérification : j'ai toujours ce que j'ai mis (sinon on annule, sans rien perdre)
  if ((S.money || 0) < T.mine.money || Object.entries(T.mine.items).some(([id, n]) => (S.inv[id] || 0) < n)) {
    send(g, { act: 'cancel', to: T.peer }); g.bus.emit('toast', '🤝 Échange annulé : il te manque ce que tu proposais.'); g.trade = null; g.bus.emit('trade', 'close'); return false;
  }
  for (const [id, n] of Object.entries(T.mine.items)) add(g, id, -n);
  S.money -= T.mine.money;
  for (const [id, n] of Object.entries(T.theirs.items)) add(g, id, n);
  S.money += T.theirs.money;
  T.done = true; g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', `🤝 Échange conclu avec ${T.name} !`);
  g.trade = null; g.bus.emit('trade', 'close');
  return true;
}
// Message reçu de l'autre joueur.
export function onTrade(g, p) {
  if (!p || p.to !== (g.uid || 'moi')) return false;
  if (p.act === 'ask') {
    if (g.trade || g.battle) { send(g, { act: 'no', to: p.from }); return true; }
    g.bus.emit('say', { name: '🤝 Échange', color: '#d8b04a', lines: [`${String(p.name || 'Un joueur').slice(0, 20)} te propose un échange.`], choices: ['🤝 Voyons ça', 'Non merci.'],
      onChoose: i => { if (i === 0 && !g.trade) { send(g, { act: 'go', to: p.from, name: g.S.name }); openTrade(g, p.from, p.name); } else send(g, { act: 'no', to: p.from }); } });
    return true;
  }
  if (p.act === 'go' && g.tradeAsked === p.from && !g.trade) { g.tradeAsked = null; openTrade(g, p.from, p.name); return true; }
  if (p.act === 'no') { g.tradeAsked = null; g.bus.emit('toast', '🤝 Échange refusé.'); return true; }
  const T = g.trade; if (!T || T.peer !== p.from) return false;
  if (p.act === 'offer') { T.theirs = clean(g.S, p.offer); T.okMe = T.okThem = null; g.bus.emit('trade', 'change'); return true; }
  if (p.act === 'ok') { T.okThem = { mine: Math.floor(+p.mine), theirs: Math.floor(+p.theirs) }; g.bus.emit('trade', 'change'); tryFinish(g); return true; }
  if (p.act === 'cancel') { g.trade = null; g.bus.emit('trade', 'close'); g.bus.emit('toast', `🤝 ${T.name} a annulé l'échange.`); return true; }
  return false;
}
