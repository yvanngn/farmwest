// 04/12 (demande de l'utilisateur) : la cuisine western de la cabane. Une fois la cabane retapée, Harry (le charpentier)
// la construit pour 1 000 $, 50 bois, 50 pierres et 10 tissus. Dans la cabane, le comptoir devient :
//   - un fourneau : même cuisine qu'au chaudron, mais plus rapide, et les plats « de la cuisine » rendent plus d'énergie ;
//   - des placards : un grand coffre réservé à la nourriture.
// Logique pure.
import { ITEMS } from '../data/items.js';
import { POT_RECIPES } from '../data/patterns.js';
import { add, has } from './inventory.js';
import { isRepaired } from './repair.js';
import { MSG } from '../data/messages.js';

export const CUISINE_COUT = { money: 1000, wood: 50, stone: 50, tissu: 10 };
export const CUISINE_VITESSE = 0.6;   // 💡 temps de cuisson × 0,6 (le chaudron : 4 s)
export const CUISINE_BONUS = 1.4;     // 💡 énergie et vie × 1,4
export const PLACARDS_CASES = 48;     // 💡 deux fois un coffre
export const PLAT_CUISINE = out => 'cuisine_' + out;
// Un plat « de la cuisine » pour chaque plat du chaudron qui se mange.
for (const r of Object.values(POT_RECIPES)) {
  const it = ITEMS[r.out]; if (!it || !it.eat || ITEMS[PLAT_CUISINE(r.out)]) continue;
  ITEMS[PLAT_CUISINE(r.out)] = { n: it.n + ' (cuisine)', p: Math.round(it.p * 1.2), i: it.i, eat: Object.fromEntries(Object.entries(it.eat).map(([k, v]) => [k, Math.round(v * CUISINE_BONUS)])), cuisine: true };
}
export const estNourriture = id => !!(ITEMS[id] && ITEMS[id].eat);
export const cuisineOk = S => !!S.cuisine;
export function peutConstruireCuisine(S) {
  if (S.cuisine) return { ok: false, why: 'built' };
  if (!isRepaired(S, 'house')) return { ok: false, why: 'cabane' };
  const c = CUISINE_COUT;
  if (S.money < c.money) return { ok: false, why: 'money' };
  for (const k of ['wood', 'stone', 'tissu']) if (!has(S, k, c[k])) return { ok: false, why: k };
  return { ok: true };
}
export function construireCuisine(g) {
  const S = g.S;
  if (!peutConstruireCuisine(S).ok) { g.bus.emit('sfx', 'denied'); return false; }
  const c = CUISINE_COUT; S.money -= c.money; for (const k of ['wood', 'stone', 'tissu']) add(g, k, -c[k]);
  S.cuisine = { kitchen: true, cook: null }; S.placards ||= { items: {}, placard: true, cells: PLACARDS_CASES };
  g.bus.emit('sfx', 'craft'); g.bus.emit('toast', MSG.cuisine.construite);
  return true;
}
// Le comptoir de la cabane : choisir entre le fourneau et les placards.
export function comptoir(g, usePot) {
  const S = g.S; if (!cuisineOk(S)) return false;
  S.placards ||= { items: {}, placard: true, cells: PLACARDS_CASES };
  g.bus.emit('say', { name: MSG.cuisine.titre, lines: [MSG.cuisine.choix], choices: [MSG.cuisine.fourneau, MSG.cuisine.placards, MSG.cuisine.rien],
    onChoose: i => { if (i === 0) usePot(g, S.cuisine); else if (i === 1) g.bus.emit('openChest', S.placards); } });
  return true;
}
