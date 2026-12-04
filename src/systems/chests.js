// Coffres posés au sol (sur sa ferme) : on y range ce qu'on veut. Logique pure.
import { isSolid, isPath, key } from '../world/map.js';
import { add, canAdd, stackSize } from './inventory.js';
import { MSG } from '../data/messages.js';
import { ITEMS } from '../data/items.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const CHEST_CELLS = 24;   // 💡 cases d'un coffre
// 25/11 (demande de l'utilisateur) : chaque coffre a une couleur et un titre (« bois »…), en solo comme à plusieurs.
export const CHEST_COLORS = { bois: ['#6a3e1e', '#8a5428', '#a8703a'], rouge: ['#7a2420', '#a8362c', '#d05a44'], bleu: ['#22406a', '#30609a', '#5a8ac8'], vert: ['#2a5428', '#3c7a36', '#62a45a'], jaune: ['#8a6a14', '#c49a24', '#e8c44a'], violet: ['#4a2a62', '#6a3c8a', '#9466b8'], gris: ['#4a4650', '#6a6672', '#94909c'], or: ['#8a6414', '#d4a020', '#ffe27a'] };   // « or » : le coffre en or de Manu
export const CHEST_TITLE_MAX = 16;
export function styleChest(c, { color, title } = {}) {
  if (color !== undefined) c.color = CHEST_COLORS[color] ? color : 'bois';
  if (title !== undefined) { const t = String(title).replace(/[<>]/g, '').trim().slice(0, CHEST_TITLE_MAX); if (t) c.title = t; else delete c.title; }
  return c;
}
export const chestAt = (S, x, y) => (S.scene || 'farm') === 'farm' && (S.chests || []).find(c => c.x === x && c.y === y) || null;
const cellsUsed = (c, st) => Object.values(c.items).reduce((a, n) => a + Math.ceil(n / st), 0);
export const chestRoom = (S, c, id) => { const st = stackSize(S), n = c.items[id] || 0, free = (c.cells || CHEST_CELLS) - cellsUsed(c, st); return free * st + (n % st ? st - (n % st) : 0); };

export function placeChest(g, x, y, id = 'chest') {   // 25/11 : aussi le coffre en or (chest_gold)
  const S = g.S;
  if ((S.scene || 'farm') !== 'farm' || !(S.inv[id] > 0)) return false;
  if (isSolid(S, x, y) || isPath(x, y) || (S.plots && S.plots[key(x, y)]) || Math.hypot(x + .5 - S.x, y + .5 - S.y) > 2.5) {
    g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.chests.poseCoffreSur); return false;
  }
  add(g, id, -1); (S.chests ||= []).push(id === 'chest_gold' ? { x, y, items: {}, color: 'or', gold: true } : { x, y, items: {} });
  if (S.sel === id && !(S.inv[id] > 0)) S.sel = 'hand';
  g.bus.emit('sfx', 'craft'); g.bus.emit('toast', MSG.chests.coffrePoseTouche);
  return true;
}
// Ranger (sac → coffre) ou reprendre (coffre → sac) jusqu'à n objets ; renvoie le nombre déplacé.
export function store(g, c, id, n) {
  if (c.placard && !(ITEMS[id] && ITEMS[id].eat)) { g.bus.emit('toast', MSG.cuisine.queNourriture); return 0; }   // 04/12 : les placards de la cuisine
  const S = g.S, k = Math.min(n, S.inv[id] || 0, chestRoom(S, c, id));
  if (k <= 0) return 0;
  add(g, id, -k); c.items[id] = (c.items[id] || 0) + k;
  return k;
}
export function takeOut(g, c, id, n) {
  const S = g.S, have = c.items[id] || 0;
  let k = Math.min(n, have); while (k > 0 && !canAdd(S, id, k)) k--;
  if (k <= 0) { g.bus.emit('toast', MSG.chests.sacPlein); return 0; }
  c.items[id] = have - k; if (!c.items[id]) delete c.items[id];
  add(g, id, k);
  return k;
}
// Reprendre un coffre vide dans son sac.
export function pickUpChest(g, c) {
  const S = g.S;
  if (Object.keys(c.items).length) { g.bus.emit('toast', MSG.chests.videAbordCoffre); return false; }
  const id = c.gold ? 'chest_gold' : 'chest';
  if (!canAdd(S, id, 1)) { g.bus.emit('toast', MSG.chests.sacPlein2); return false; }
  if (S.cachette && S.cachette.chest === c) { S.cachette.taken = true; delete S.cachette.chest; g.bus.emit('toast', MSG.chests.emportesCoffreGarde); }   // 25/11 : celui de la cachette de Manu
  else S.chests = S.chests.filter(x => x !== c);
  add(g, id, 1);
  return true;
}
