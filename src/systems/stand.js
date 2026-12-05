// 19/11 (demande de l'utilisateur) : l'étal du centre-ville, à côté de la fontaine, remplace le bac de vente (façon Hay Day).
// On y met des objets en vente : les habitants les achètent de temps en temps. Moins cher = vendu plus vite (quelques minutes) ;
// au prix fort, il faut attendre que la nuit passe. Au début, 10 objets en vente au plus (une pile de 10). (25/11 : voir DELAYS)
// Les habitants y mettent aussi en vente des objets, régulièrement, mais assez cher. Logique pure (g.rnd, g.now).
import { ITEMS } from '../data/items.js';
import { add, has } from './inventory.js';
import { sellable } from './economy.js';
import { dayIndex } from './time.js';
import { weekday } from './time.js';
import { TASTES_PLUS } from '../data/tastes.js';
import { ETAL_TEXTS as TX, fill } from '../data/etaltexts.js';
import { noteSold, seenItem } from './collection.js';
import { MSG } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

// 01/12 (patch 0.4.0, demande de l'utilisateur) : des étagères (une par lot, 10 objets au plus par lot) : 5 au départ, une de
// plus par niveau de réputation de l'étal, 15 au plus. (Remplace les 10 objets + 2 au niveau 6.)
export const STAND_CAP = 5, STAND_MAX = 15, STACK = 3;   // 01/12 (l'utilisateur) : 3 objets par étagère
export const REP_STEP = 20;   // 💡 XP de réputation : niveau L à partir de 20 × (L − 1)² (niveau 2 : 20, niveau 11 : 2000)
export const repXp = S => (S && S.etal && S.etal.rep) || 0;
export const repLevel = S => 1 + Math.floor(Math.sqrt(repXp(S) / REP_STEP));
export const repNext = S => REP_STEP * repLevel(S) ** 2;
export const standCap = S => Math.min(STAND_MAX, STAND_CAP + repLevel(S) - 1);
export const OFFERS_PER_DAY = 3, OFFER_MULT = 2.5;    // 💡 offres des habitants : 3 par jour, 2,5 × le prix de base
export const BUYERS = ['Myst', 'Luna', 'Franck', 'Hailey', 'Manu', 'Igor', 'Ed', 'Suzie', 'Remy', 'Harry', 'Rouky', 'Jojo'];
// 04/12 (audit Q2) : une sauvegarde incomplète (champ absent) faisait planter la nuit : on complète ce qui manque
const ST = S => { const s = (S.stand ||= {}); s.lots ||= []; s.offers ||= []; s.log ||= []; s.pending ||= []; if (s.day === undefined) s.day = null; return s; };
export const stand = S => S.stand || { lots: [], offers: [], day: null, log: [] };
export const used = S => stand(S).lots.length;   // 01/12 : étagères occupées
export const items = S => stand(S).lots.reduce((a, l) => a + l.n, 0);
export const unitPrice = (id, mult, c = 1) => Math.max(1, Math.round(ITEMS[id].p * c * mult));
// ── 01/12 (patch 0.4.0) : l'étal vivant. S.etal = { day, sat: { id: ventes récentes }, dem: [demandes], rep, nextAuction }.
export const DEM_BONUS = 1.3, DEM_SPEED = 0.5, LIKE_SPEED = 0.75, MARKET_SPEED = 0.6, REP_BONUS = 0.02;   // 💡
export const AUCTION_MIN = 60, AUCTION_MIN_GAP = 2, AUCTION_LEN = 60;   // 💡 lot d'au moins 60 $ ; tous les 2 ou 3 jours ; 1 h de jeu
export const isMarketDay = S => weekday(S) === 5;   // 💡 le samedi
const today = S => `${S.year}-${S.season}-${S.day}`;
const MK = S => { const m = (S.etal ||= { day: null }); if (m.demOn === undefined) m.demOn = !!(m.dem && m.dem.length); m.sat ||= {}; m.dem ||= []; m.rep ||= 0; m.nextAuction ||= 0; return m; };   // 04/12 (audit Q2) : champs manquants complétés   // 05/12 : demOn (anciennes parties : déjà lancées si elles avaient des demandes)
const hash = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 10000) / 10000; };
const npcList = g => Object.values(g.npcs || {}).filter(n => n && n.name && n.id);
const tasteOf = (n, id) => { const t = n.taste || {}, P = TASTES_PLUS[n.id] || {}; for (const d of ['adore', 'aime', 'naime', 'deteste']) if ((t[d] || []).includes(id) || (P[d] || []).includes(id)) return d; return 'neutre'; };
const TW = { adore: 4, aime: 2, neutre: 1, naime: 0.2, deteste: 0 };
export const likers = (g, id) => npcList(g).filter(n => ['adore', 'aime'].includes(tasteOf(n, id)));
// Cours du jour : base 0,85 à 1,2 selon le jour, baisse si on en a beaucoup vendu (saturation), hausse si demandé.
export function coursOf(S, id) {
  const M = S.etal; if (!M || !ITEMS[id]) return 1;
  const base = 0.85 + 0.35 * hash(M.day + ':' + id), sat = Math.max(0.7, 1 - 0.02 * (M.sat[id] || 0)), dem = M.dem.some(d => d.id === id && !d.done) ? 1.15 : 1;
  return Math.round(base * sat * dem * 100) / 100;
}
export const fairPrice = (S, id) => Math.max(1, Math.round(ITEMS[id].p * coursOf(S, id)));
export const trend = (S, id) => { const c = coursOf(S, id); return c >= 1.05 ? 'haut' : c <= 0.95 ? 'bas' : 'juste'; };
export const priceTip = mult => mult <= 1 ? TX.bonPrix : mult <= 2 ? TX.prixMoyen : TX.tropCher;
// Les demandes du jour, d'après les goûts des habitants (2 ou 3 ; 4 le jour de marché).
// 05/12 (l'utilisateur) : pas de demandes tant qu'on n'a pas lu le panneau des demandes (près de l'étal) : la première lecture
// explique comment ça marche et les lance. Sans lecture, un courrier le rappelle le 2e jour (mail.js).
export const demandsOn = S => !!(S.etal && S.etal.demOn);
export function startDemands(g) { const M = MK(g.S); if (M.demOn) return false; M.demOn = true; M.day = today(g.S); rollDemands(g); return true; }
function rollDemands(g) {
  const S = g.S, M = MK(S), pairs = [];
  if (!M.demOn) { M.dem = []; return; }
  for (const n of npcList(g)) for (const d of ['adore', 'aime']) for (const id of [...((n.taste || {})[d] || []), ...((TASTES_PLUS[n.id] || {})[d] || [])]) if (ITEMS[id] && sellable(id) && !ITEMS[id].seed && seenItem(S, id)) pairs.push({ who: n.name, id });   // 03/12 (l'utilisateur) : seulement ce que le joueur a déjà eu en main (donc qu'il peut avoir ou faire)
  const k = isMarketDay(S) ? 4 : 2 + (g.rnd() < 0.5 ? 1 : 0), out = [];
  while (out.length < k && pairs.length) { const [p] = pairs.splice((g.rnd() * pairs.length) | 0, 1); if (!out.some(d => d.id === p.id)) out.push({ ...p, n: 1 + ((g.rnd() * 3) | 0), done: false }); }
  M.dem = out;
}
export function ensureMarket(g) {
  const S = g.S, M = MK(S), d = today(S); if (M.day === d) return M;
  for (const k of Object.keys(M.sat)) { M.sat[k] = Math.floor(M.sat[k] / 2); if (!M.sat[k]) delete M.sat[k]; }   // la saturation retombe
  M.day = d; rollDemands(g);
  if (isMarketDay(S)) g.bus.emit('toast', TX.marche);
  return M;
}
export const demands = S => ((S.etal && S.etal.dem) || []).filter(d => d.done || seenItem(S, d.id));   // 03/12 : (anciennes demandes d'objets jamais vus : cachées)
function pickBuyer(g, id) {
  const L = npcList(g), w = L.map(n => TW[tasteOf(n, id)]), tot = w.reduce((a, b) => a + b, 0);
  if (!tot) return BUYERS[(g.rnd() * BUYERS.length) | 0];
  let r = g.rnd() * tot; for (let i = 0; i < L.length; i++) if ((r -= w[i]) < 0) return L[i].name; return L[L.length - 1].name;
}
// 25/11 (règles de l'utilisateur) : étal façon Hay Day. TOUT se vend ; le prix ne décide que du délai (en temps de jeu) :
// × 0,25 → 10 s · × 0,75 → 10 min · × 1 → 30 min · × 1,5 → 1 h · × 2 → 4 h · × 3 → 8 h · × 3,5 → la nuit suivante.
// Entre deux repères, le délai suit une courbe douce. Pas cher = vite vendu (la caisse se libère) ; cher = la caisse reste
// prise longtemps, mais ça rapporte plus. L'argent arrive la nuit, avec Franck, le coursier.
export const PRICE_MIN = 0.25, PRICE_MAX = 3.5;
export const DELAYS = [[0.25, 10 / 60], [0.75, 10], [1, 30], [1.5, 60], [2, 240], [3, 480], [3.5, Infinity]];   // [prix, minutes de jeu]
export const PRICE_STEPS = DELAYS.map(d => d[0]);
export const priceRange = (id, S) => { const p = ITEMS[id].p * (S ? coursOf(S, id) : 1); return [Math.max(1, Math.round(p * PRICE_MIN)), Math.max(1, Math.round(p * PRICE_MAX))]; };
export const NIGHT_LAST = 960;   // entre × 3 et × 3,5, le délai va de 8 h à 16 h de jeu ; × 3,5 et plus : la nuit suivante
export function saleDelay(mult) {   // en minutes de jeu (Infinity = la nuit suivante)
  mult = Math.max(PRICE_MIN, Math.min(PRICE_MAX, mult));
  for (let i = 1; i < DELAYS.length; i++) {
    const [m0, d0] = DELAYS[i - 1], [m1, d1] = DELAYS[i];
    if (mult > m1 - 1e-9 && i < DELAYS.length - 1) continue;
    if (mult >= PRICE_MAX - 1e-9) return Infinity;
    const t = (mult - m0) / (m1 - m0), b = d1 === Infinity ? NIGHT_LAST : d1;
    return Math.exp(Math.log(d0) + (Math.log(b) - Math.log(d0)) * Math.max(0, Math.min(1, t)));
  }
  return Infinity;
}
// Temps de jeu « absolu », en minutes (jour × 1440 + minute du jour).
export const gameAbs = S => dayIndex(S) * 1440 + (S.minute || 0);
export function leftLabel(S, l) {   // temps restant d'un lot en vente (25/11)
  if (l.night || l.due == null) return 'cette nuit';
  const d = Math.max(0, l.due - gameAbs(S));
  return d < 1 ? 'tout de suite' : d < 59.5 ? `${Math.max(1, Math.round(d))} min` : `${Math.round(d / 30) / 2} h`.replace('.', ',');
}
export function waitLabel(mult) {
  const d = saleDelay(mult);
  if (d === Infinity) return 'la nuit prochaine';
  if (d < 1) return 'en quelques secondes';
  if (d < 59.5) return `en ${Math.max(1, Math.round(d))} min`;
  const h = d / 60; return `en ${h < 10 ? Math.round(h * 2) / 2 : Math.round(h)} h`.replace('.', ',');
}
export function listItem(g, id, n, mult) {   // mult : par rapport au juste prix du jour (cours)
  const S = g.S, st = ST(S); const M = ensureMarket(g);
  if (!sellable(id) || !(mult > 0)) return false;
  mult = Math.max(PRICE_MIN, Math.min(PRICE_MAX, mult));
  n = Math.min(n | 0, STACK, S.inv[id] || 0);
  if (used(S) >= standCap(S)) { g.bus.emit('toast', fill(TX.plein, { n: standCap(S) })); return false; }
  if (n <= 0 || !has(S, id, n)) { g.bus.emit('toast', MSG.stand.rienMettreVente); return false; }
  add(g, id, -n);
  const di = M.dem.findIndex(d => d.id === id && !d.done && !d.lot && d.n <= n), dem = di >= 0 ? M.dem[di] : null;
  let d = saleDelay(mult); const liked = likers(g, id).length > 0;
  if (d !== Infinity) d *= (dem ? DEM_SPEED : 1) * (liked ? LIKE_SPEED : 1) * (isMarketDay(S) ? MARKET_SPEED : 1);
  const price = Math.round(unitPrice(id, mult, coursOf(S, id)) * n * (dem ? DEM_BONUS : 1));
  const lot = { id, n, mult, price, due: d === Infinity ? null : gameAbs(S) + d, night: d === Infinity, who: dem ? dem.who : pickBuyer(g, id) };
  if (dem) { dem.lot = true; lot.dem = di; lot.demDay = M.day; }
  const day = dayIndex(S);
  if (price >= AUCTION_MIN && day >= (M.nextAuction || 0) && g.rnd() < 0.5) {   // enchère rapide (pas sur une demande)
    const names = npcList(g).filter(x => tasteOf(x, id) !== 'deteste').map(x => x.name), bid = [];
    while (bid.length < 2 + (g.rnd() < 0.5 ? 1 : 0) && names.length) bid.push(names.splice((g.rnd() * names.length) | 0, 1)[0]);
    if (bid.length >= 2 && !dem) { lot.auction = { bidders: bid, start: price, end: gameAbs(S) + AUCTION_LEN, final: Math.round(price * (1.3 + 0.5 * g.rnd())), winner: bid[(g.rnd() * bid.length) | 0], done: false };
      M.nextAuction = day + AUCTION_MIN_GAP + (g.rnd() < 0.5 ? 1 : 0); g.bus.emit('toast', fill(TX.enchereDebut, { noms: bid.join(', '), objet: ITEMS[id].n })); }
  }
  st.lots.push(lot);
  g.bus.emit('sfx', 'ui'); g.bus.emit('inv');
  return true;
}
// Enchère en cours : l'offre monte avec le temps ; à la fin, le joueur accepte ou refuse.
export function auctionNow(S, l) {
  const A = l.auction; if (!A) return null;
  const k = Math.max(0, Math.min(1, 1 - (A.end - gameAbs(S)) / AUCTION_LEN)), i = Math.floor(k * 6) % A.bidders.length;
  return { who: A.done ? A.winner : A.bidders[i], v: A.done ? A.final : Math.round(A.start + (A.final - A.start) * k), done: A.done };
}
export function answerAuction(g, i, yes) {
  const S = g.S, st = ST(S), l = st.lots[i]; if (!l || !l.auction || !l.auction.done) return false;
  const A = l.auction;
  if (yes) { l.price = A.final; l.who = A.winner; delete l.auction; sell(g, l, i, true); g.bus.emit('sfx', 'coin'); g.bus.emit('toast', fill(TX.enchereAccepte, { who: A.winner, v: A.final })); }
  else { delete l.auction; l.refused = true; g.bus.emit('toast', TX.enchereRefus); }
  return true;
}
export function unlist(g, i) {
  const st = ST(g.S), l = st.lots[i]; if (!l) return false;
  st.lots.splice(i, 1); add(g, l.id, l.n); if (l.dem != null && g.S.etal && g.S.etal.dem[l.dem]) g.S.etal.dem[l.dem].lot = false; g.bus.emit('inv'); return true;
}
// 22/11 (demande de l'utilisateur) : l'argent des ventes n'arrive pas tout de suite. Il attend dans « pending » ; la nuit,
// un coursier fait sa tournée et le rapporte (standNewDay). Au réveil, on voit le total et le détail (S.stand.paid).
function sell(g, l, i, quiet = false) {
  const S = g.S, st = ST(S), M = MK(S), who = l.who || BUYERS[(g.rnd() * BUYERS.length) | 0];
  st.lots.splice(i, 1);
  const dem = l.dem != null && l.demDay === M.day && M.dem[l.dem] && M.dem[l.dem].id === l.id ? M.dem[l.dem] : null, wasDem = l.dem != null;
  const v = Math.round(l.price * (1 + REP_BONUS * (repLevel(S) - 1)));   // clients plus généreux avec la réputation
  const sale = { id: l.id, n: l.n, v, who, ...(wasDem ? { dem: true } : {}) };
  (st.pending ||= []).push(sale); noteSold(S, l.id, l.n, v);   // 01/12 : collection
  st.log.unshift(sale); st.log.length = Math.min(st.log.length, 20);
  M.sat[l.id] = (M.sat[l.id] || 0) + l.n; M.rep = (M.rep || 0) + l.n + (wasDem ? 5 : 0); if (dem) dem.done = true;
  g.bus.emit('pigeon');   // un pigeon de Suzie s'envole avec le lot (02/12 : dessiné en vol sur la place, renderer.js)
  if (!quiet) { g.bus.emit('sfx', 'coin'); g.bus.emit('toast', fill(wasDem ? TX.venteDemande : TX.vente, { who, n: l.n, objet: ITEMS[l.id].n, v })); }
}
export const pendingTotal = S => (stand(S).pending || []).reduce((a, x) => a + x.v, 0);
// Appelé souvent (HUD) : les lots dont le délai est passé trouvent preneur.
// Les lots d'avant le 25/11 (délais en temps réel) sont convertis : le délai de leur prix, à partir de maintenant.
const fix = (S, l) => { if (l.due === undefined && l.night === undefined) { const d = saleDelay(l.mult || 1); l.due = d === Infinity ? null : gameAbs(S) + d; l.night = d === Infinity; } return l; };
export function standTick(g) {
  const S = g.S, st = stand(S), now = gameAbs(S); let k = 0;
  if (S.etal) ensureMarket(g);
  for (let i = st.lots.length - 1; i >= 0; i--) { const l = fix(S, st.lots[i]);
    if (l.auction) { if (!l.auction.done && now >= l.auction.end) { l.auction.done = true; g.bus.emit('sfx', 'ui'); g.bus.emit('toast', fill(TX.enchereFin, { who: l.auction.winner, v: l.auction.final, objet: ITEMS[l.id].n })); } continue; }
    if (!l.night && l.due != null && now >= l.due) { sell(g, l, i); k++; } }
  return k;
}
// La nuit : ce qui attendait la nuit est vendu (au prix fort, il faut 2 nuits), puis le coursier apporte l'argent de toutes
// les ventes de la journée ; nouvelles offres des habitants. Renvoie le versement { total, sales } (ou null).
export function standNewDay(g) {
  const S = g.S, st = ST(S);
  const morning = gameAbs(S);   // (appelé au matin : tout ce qui devait partir pendant la nuit est vendu)
  for (let i = st.lots.length - 1; i >= 0; i--) { const l = fix(S, st.lots[i]); if (l.auction) continue; if (l.night || (l.due != null && l.due <= morning)) sell(g, l, i, true); }   // (une enchère attend la réponse du joueur)
  const sales = st.pending || [], total = sales.reduce((a, x) => a + x.v, 0);
  st.pending = [];
  const by = (f) => { const m = {}; for (const x of sales) m[f(x)] = (m[f(x)] || 0) + x.v; return Object.entries(m).sort((a, b) => b[1] - a[1])[0]?.[0]; };
  st.paid = sales.length ? { day: `${S.year}-${S.season}-${S.day}`, total, sales, best: by(x => x.who), star: by(x => x.id) } : null;   // 01/12 : meilleur client, produit star
  if (total) S.money += total;
  rollOffers(g); ensureMarket(g);
  return st.paid;
}
const POOL = () => Object.keys(ITEMS).filter(id => { const it = ITEMS[id]; return sellable(id) && it.p >= 2 && !it.seed && !it.keep; });
export function rollOffers(g) {
  const S = g.S, st = ST(S), pool = POOL(); st.offers = [];
  for (let i = 0; i < OFFERS_PER_DAY && pool.length; i++) {
    const id = pool[(g.rnd() * pool.length) | 0], n = 1 + ((g.rnd() * 3) | 0);
    st.offers.push({ id, n, price: Math.round(ITEMS[id].p * OFFER_MULT) * n, who: BUYERS[(g.rnd() * BUYERS.length) | 0] });
  }
  st.day = `${S.year}-${S.season}-${S.day}`;
  return st.offers;
}
export function ensureOffers(g) { const S = g.S, st = ST(S); if (st.day !== `${S.year}-${S.season}-${S.day}`) rollOffers(g); return st.offers; }
export function buyOffer(g, i) {
  const S = g.S, o = ST(S).offers[i];
  if (!o || S.money < o.price) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.stand.pasAssezArgent); return false; }
  S.money -= o.price; add(g, o.id, o.n); ST(S).offers.splice(i, 1);
  g.bus.emit('sfx', 'coin'); g.bus.emit('toast', fill(MSG.stand.achete, { who: o.who, o: o.n, id: ITEMS[o.id].n, price: o.price })); g.bus.emit('inv');
  return true;
}
