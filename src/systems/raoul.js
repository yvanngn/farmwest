// 25/11 (demande de l'utilisateur) : Raoul le voyageur tient la halle du marché 2 soirs de suite par semaine (tirés au hasard,
// annoncés sur le panneau d'affichage dès le lundi). Il vend des fruits exotiques et des composants rares, et de temps en temps
// un objet unique. Pas encore de planche : on lui parle au comptoir. Logique pure.
import { RAOUL_GOODS, RAOUL_UNIQUES } from '../data/raoul.js';
import { add, canAdd } from './inventory.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)
export const RAOUL_FROM = 18 * 60, RAOUL_TO = 23 * 60;   // 💡 de 18 h à 23 h
export const RAOUL_STOCK = 4, UNIQUE_EVERY = 4;           // 💡 4 articles par soir ; un objet unique une visite sur 4
const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const dayIdx = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const weekOf = S => Math.floor((dayIdx(S) - 1) / 7);
// Premier des deux soirs de la semaine (0 = lundi … 5 = samedi ; le second est le lendemain).
export const raoulStart = (S, w = weekOf(S)) => hash(`${S.gameSeed || 'farmwest'}:raoul:${w}`) % 6;
export const raoulDays = S => { const a = raoulStart(S); return [a, a + 1]; };
export const raoulToday = S => raoulDays(S).includes((dayIdx(S) - 1) % 7);
export const raoulHere = S => raoulToday(S) && (S.minute || 0) >= RAOUL_FROM && (S.minute || 0) < RAOUL_TO;
export const raoulNotice = S => { const [a, b] = raoulDays(S); return `🐪 Raoul le voyageur sera à la halle du marché ${DAYS[a]} et ${DAYS[b]} soir, de 18 h à 23 h.`; };
// Stock du soir (même stock pour une même partie et un même jour).
export function raoulStock(S) {
  const d = dayIdx(S), h = hash(`${S.gameSeed || 'farmwest'}:stock:${d}`), ids = Object.keys(RAOUL_GOODS), out = [];
  for (let k = 0; out.length < RAOUL_STOCK && k < 40; k++) { const id = ids[hash(h + ':' + k) % ids.length]; if (!out.includes(id)) out.push(id); }
  const R = (S.raoul ||= { sold: [] }), w = weekOf(S);
  if (w % UNIQUE_EVERY === hash(`${S.gameSeed || 'farmwest'}:u`) % UNIQUE_EVERY) {
    const left = Object.keys(RAOUL_UNIQUES).filter(id => !R.sold.includes(id));
    if (left.length) out.push(left[hash(h + ':u') % left.length]);
  }
  return out;
}
const item = id => RAOUL_GOODS[id] || RAOUL_UNIQUES[id];
export function raoulBuy(g, id) {
  const S = g.S, it = item(id), R = (S.raoul ||= { sold: [] });
  if (!it || !raoulHere(S) || !raoulStock(S).includes(id) || (it.unique && R.sold.includes(id))) return false;
  if (S.money < it.buy) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.raoul.pasAssezArgent); return false; }
  if (!canAdd(S, id, 1)) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.raoul.tonSacEst); return false; }
  S.money -= it.buy; add(g, id, 1); if (it.unique) R.sold.push(id);
  g.bus.emit('sfx', 'buy'); g.bus.emit('toast', fill(MSG.raoul.achete, { it: it.i, it2: it.n, unique: it.unique ? ' — pièce unique !' : '' })); g.bus.emit('inv');
  return true;
}
// Au comptoir de la halle : Raoul s'il est là (choix d'articles), sinon null (la halle s'ouvre comme avant).
export function raoulTalk(g) {
  const S = g.S; if (!raoulHere(S)) return null;
  const st = raoulStock(S).filter(id => !(RAOUL_UNIQUES[id] && (S.raoul.sold || []).includes(id)));
  g.bus.emit('say', { name: 'Raoul le voyageur', color: '#d8a050', lines: ["Salam, l'ami ! Je reviens de très loin. Regarde ce que j'ai rapporté ce soir…"],
    choices: [...st.map(id => `${item(id).i} ${item(id).n} — ${item(id).buy} $${RAOUL_UNIQUES[id] ? ' ⭐ unique' : ''}`), 'Rien, merci.'],
    onChoose: i => { if (st[i]) { raoulBuy(g, st[i]); raoulTalk(g); } } });
  return 'raoul';
}
