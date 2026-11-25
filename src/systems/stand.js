// 19/11 (demande de l'utilisateur) : l'étal du centre-ville, à côté de la fontaine, remplace le bac de vente (façon Hay Day).
// On y met des objets en vente : les habitants les achètent de temps en temps. Moins cher = vendu plus vite (quelques minutes) ;
// au prix fort, il faut attendre que la nuit passe. Au début, 10 objets en vente au plus (une pile de 10). (25/11 : voir DELAYS)
// Les habitants y mettent aussi en vente des objets, régulièrement, mais assez cher. Logique pure (g.rnd, g.now).
import { ITEMS } from '../data/items.js';
import { add, has } from './inventory.js';
import { sellable } from './economy.js';
import { dayIndex } from './time.js';
import { levelOf } from './level.js';

export const STAND_CAP = 10;                          // objets en vente au début
export const STAND_BONUS_LEVEL = 6, STAND_BONUS = 10;  // 25/11 (l'utilisateur) : au niveau 6, une caisse de plus (+10 objets)
export const standCap = S => STAND_CAP + (levelOf((S && S.pxp) || 0) >= STAND_BONUS_LEVEL ? STAND_BONUS : 0);
export const OFFERS_PER_DAY = 3, OFFER_MULT = 2.5;    // 💡 offres des habitants : 3 par jour, 2,5 × le prix de base
export const BUYERS = ['Myst', 'Luna', 'Franck', 'Hailey', 'Manu', 'Igor', 'Ed', 'Suzie', 'Remy', 'Harry', 'Rouky', 'Jojo'];
const ST = S => (S.stand ||= { lots: [], offers: [], day: null, log: [], pending: [] });
export const stand = S => S.stand || { lots: [], offers: [], day: null, log: [] };
export const used = S => stand(S).lots.reduce((a, l) => a + l.n, 0);
export const unitPrice = (id, mult) => Math.max(1, Math.round(ITEMS[id].p * mult));
// 25/11 (règles de l'utilisateur) : étal façon Hay Day. TOUT se vend ; le prix ne décide que du délai (en temps de jeu) :
// × 0,25 → 10 s · × 0,75 → 10 min · × 1 → 30 min · × 1,5 → 1 h · × 2 → 4 h · × 3 → 8 h · × 3,5 → la nuit suivante.
// Entre deux repères, le délai suit une courbe douce. Pas cher = vite vendu (la caisse se libère) ; cher = la caisse reste
// prise longtemps, mais ça rapporte plus. L'argent arrive la nuit, avec Franck, le coursier.
export const PRICE_MIN = 0.25, PRICE_MAX = 3.5;
export const DELAYS = [[0.25, 10 / 60], [0.75, 10], [1, 30], [1.5, 60], [2, 240], [3, 480], [3.5, Infinity]];   // [prix, minutes de jeu]
export const PRICE_STEPS = DELAYS.map(d => d[0]);
export const priceRange = id => { const p = ITEMS[id].p; return [Math.max(1, Math.round(p * PRICE_MIN)), Math.max(1, Math.round(p * PRICE_MAX))]; };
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
export function listItem(g, id, n, mult) {
  const S = g.S, st = ST(S);
  if (!sellable(id) || !(mult > 0)) return false;
  mult = Math.max(PRICE_MIN, Math.min(PRICE_MAX, mult));
  n = Math.min(n | 0, standCap(S) - used(S), S.inv[id] || 0);
  if (n <= 0 || !has(S, id, n)) { g.bus.emit('toast', used(S) >= standCap(S) ? `🧺 L’étal est plein (${standCap(S)} objets au plus).` : 'Rien à mettre en vente.'); return false; }
  add(g, id, -n);
  const d = saleDelay(mult);
  st.lots.push({ id, n, mult, price: unitPrice(id, mult) * n, due: d === Infinity ? null : gameAbs(S) + d, night: d === Infinity });
  g.bus.emit('sfx', 'ui'); g.bus.emit('inv');
  return true;
}
export function unlist(g, i) {
  const st = ST(g.S), l = st.lots[i]; if (!l) return false;
  st.lots.splice(i, 1); add(g, l.id, l.n); g.bus.emit('inv'); return true;
}
// 22/11 (demande de l'utilisateur) : l'argent des ventes n'arrive pas tout de suite. Il attend dans « pending » ; la nuit,
// un coursier fait sa tournée et le rapporte (standNewDay). Au réveil, on voit le total et le détail (S.stand.paid).
function sell(g, l, i, quiet = false) {
  const S = g.S, st = ST(S), who = BUYERS[(g.rnd() * BUYERS.length) | 0];
  st.lots.splice(i, 1);
  const sale = { id: l.id, n: l.n, v: l.price, who };
  (st.pending ||= []).push(sale);
  st.log.unshift(sale); st.log.length = Math.min(st.log.length, 20);
  if (!quiet) { g.bus.emit('sfx', 'coin'); g.bus.emit('toast', `🧺 ${who} a acheté ${l.n} × ${ITEMS[l.id].n} à ton étal (${l.price} $, versés cette nuit)`); }
}
export const pendingTotal = S => (stand(S).pending || []).reduce((a, x) => a + x.v, 0);
// Appelé souvent (HUD) : les lots dont le délai est passé trouvent preneur.
// Les lots d'avant le 25/11 (délais en temps réel) sont convertis : le délai de leur prix, à partir de maintenant.
const fix = (S, l) => { if (l.due === undefined && l.night === undefined) { const d = saleDelay(l.mult || 1); l.due = d === Infinity ? null : gameAbs(S) + d; l.night = d === Infinity; } return l; };
export function standTick(g) {
  const S = g.S, st = stand(S), now = gameAbs(S); let k = 0;
  for (let i = st.lots.length - 1; i >= 0; i--) { const l = fix(S, st.lots[i]); if (!l.night && l.due != null && now >= l.due) { sell(g, l, i); k++; } }
  return k;
}
// La nuit : ce qui attendait la nuit est vendu (au prix fort, il faut 2 nuits), puis le coursier apporte l'argent de toutes
// les ventes de la journée ; nouvelles offres des habitants. Renvoie le versement { total, sales } (ou null).
export function standNewDay(g) {
  const S = g.S, st = ST(S);
  const morning = gameAbs(S);   // (appelé au matin : tout ce qui devait partir pendant la nuit est vendu)
  for (let i = st.lots.length - 1; i >= 0; i--) { const l = fix(S, st.lots[i]); if (l.night || (l.due != null && l.due <= morning)) sell(g, l, i, true); }
  const sales = st.pending || [], total = sales.reduce((a, x) => a + x.v, 0);
  st.pending = [];
  st.paid = sales.length ? { day: `${S.year}-${S.season}-${S.day}`, total, sales } : null;
  if (total) S.money += total;
  rollOffers(g);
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
  if (!o || S.money < o.price) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', 'Pas assez d’argent.'); return false; }
  S.money -= o.price; add(g, o.id, o.n); ST(S).offers.splice(i, 1);
  g.bus.emit('sfx', 'coin'); g.bus.emit('toast', `🛒 Acheté à ${o.who} : ${o.n} × ${ITEMS[o.id].n} (−${o.price} $)`); g.bus.emit('inv');
  return true;
}
