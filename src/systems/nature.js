// Nature : fleurs à cueillir, cailloux et filons à piocher (ferme, forêt, Caverne sombre ; jamais en ville),
// et arc-en-ciel les jours de pluie avec un trésor à son pied. Logique pure.
import { pieceDedale } from './train.js';   // 22/12
import { gemmeRare } from './gemmes.js';   // 22/12
import { sparkAfterHit } from './parfait.js';   // 18/12 : coup parfait
import { HAUT_ROUTE, HAUT_STAIRS, HAUT_FLOOR, syncForest, FOREST_ROUTE, LAYOUTS, QUARRY_ROUTE, QUARRY_RICH, DEDALE_ROUTE } from '../world/scenes.js';
import { key, freeForObj, isSolid } from '../world/map.js';
import { CFG } from '../config.js';
import { FLOWERS } from '../data/items.js';
import { NATURE, VEINS, VEIN_HP, VEIN_ORE, ROCK_HP, P_RARE_FLOWER, P_MID_FLOWER, RAINBOW } from '../data/nature.js';
import { add, scatter } from './inventory.js';
import { useEnergy } from './player.js';
import { gainXp, toolTier, hasTool, lacks } from './skills.js';
import { MINING_GAIN, energyCost, hitReady, NEED } from '../data/tools.js';
import { isWet } from './weather.js';
import { gainPxp, XP } from './level.js';
import { ensureBorder, dayNum, BORDER_STONES } from './quarry.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

const dayId = S => S.year + '-' + S.season + '-' + S.day;
const size = sc => sc === 'farm' ? [CFG.W, CFG.H] : [LAYOUTS[sc][0].length, LAYOUTS[sc].length];

export const natureAt = (S, sc) => (S.nature && S.nature[sc]) || null;

// Case libre pour y faire pousser une fleur ou sortir un caillou.
export function freeSpot(S, sc, x, y) {
  const N = natureAt(S, sc), k = key(x, y);
  if (N && (N.flowers[k] || N.rocks[k])) return false;
  if (N) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (N.flowers[key(x + dx, y + dy)]) return false;   // 25/11 : fleurs espacées (une case libre autour)
  if (sc === 'farm') return freeForObj(x, y) && !(S.objs && S.objs[k]) && !(S.plots && S.plots[k]) && !(S.tilled && S.tilled[k]) && !isSolid({ ...S, scene: 'farm' }, x, y) && Math.hypot(x - S.x, y - S.y) > 2 && !(x >= 14 && x <= 18 && y <= 10);   // 30/11 : le passage nord de la ferme (vers la carrière) reste libre de cailloux : sans pioche on ne doit pas être bloqué
  const L = LAYOUTS[sc];
  if ((sc === 'montagne' || sc === 'mont_prairie' || sc === 'mont_sentier' || sc === 'mont_cache' || sc === 'plage') && L && L[y]) return 'ns'.includes(L[y][x]) && Math.hypot(x - S.x, y - S.y) > 2;
  if (!L || !L[y] || L[y][x] !== '.') return false;
  if (sc === 'foret') return x > 0 && x < 27 && !FOREST_ROUTE.has(key(x, y)) &&   // lot 8 : jamais de caillou sur le chemin du labyrinthe
    !(S.foret && S.foret.shrooms && S.foret.shrooms[k]);
  if (sc === 'wild') return !(S.wild && S.wild.rocks && S.wild.rocks[k]) && !(x < 4 && y < 7);
  if (sc === 'carriere') return Math.hypot(x - S.x, y - S.y) > 2 && !QUARRY_ROUTE.has(key(x, y));
  if (sc === 'carriere_haut') return Math.hypot(x - S.x, y - S.y) > 2 && !inStairs(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => (L[y + b] || '')[x + a] === '.');   // 01/12 : cailloux aussi sur les sentiers (l'utilisateur), mais jamais sur les escaliers ni collés à la paroi (on ne pourrait plus les prendre)
  if (sc === 'dedale') return Math.hypot(x - S.x, y - S.y) > 2 && !DEDALE_ROUTE.has(k) && !(S.dedale && S.dedale.trees[k]);   // lot 30b   // lot 29 : jamais sur le milieu des allées
  return false;
}

// Lot 29 : à la carrière, une partie des cailloux (et la plupart des filons) sortent dans les zones riches.
const taken = (S, sc, x, y) => !!(S.nature && S.nature[sc] && S.nature[sc].rocks && S.nature[sc].rocks[key(x, y)]);   // 01/12 : une case déjà prise par un caillou ou un filon n'est pas retirée au sort
const inStairs = (x, y) => x >= HAUT_STAIRS.x0 && x <= HAUT_STAIRS.x1 && y >= HAUT_STAIRS.y0 && y <= HAUT_STAIRS.y1;
// 01/12 : nombre de cases où un caillou peut apparaître (la zone de la carrière) : sert à calculer « 30 % de cailloux, 5 % de filons »
const ELIGIBLE = {};
function eligible(sc) {
  if (ELIGIBLE[sc] === undefined) { const [w, h] = size(sc), S0 = { x: -99, y: -99, nature: {} }; let n = 0; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (freeSpot(S0, sc, x, y)) n++; ELIGIBLE[sc] = n; }
  return ELIGIBLE[sc];
}
// Les cailloux d'une vieille sauvegarde qui seraient sur une case devenue impraticable (paroi, escalier, chemin gardé libre) disparaissent
function cleanQuarry(sc, N) {
  const S0 = { x: -99, y: -99, nature: {} };
  for (const k of Object.keys(N.rocks)) { const [x, y] = k.split(',').map(Number); if (!N.rocks[k].border && !freeSpot(S0, sc, x, y)) delete N.rocks[k]; }
}

function spot(g, sc, tries = 300, rich = 0) {
  const [w, h] = size(sc);
  if ((sc === 'carriere' || sc === 'carriere_haut') && rich && g.rnd() < rich) { const RZ = sc === 'carriere' ? QUARRY_RICH : [HAUT_FLOOR], R = RZ[g.rnd() * RZ.length | 0];
    for (let i = 0; i < 60; i++) { const x = R.x0 + (g.rnd() * (R.x1 - R.x0 + 1) | 0), y = R.y0 + (g.rnd() * (R.y1 - R.y0 + 1) | 0); if (freeSpot(g.S, sc, x, y) && !taken(g.S, sc, x, y)) return [x, y]; } }
  for (let i = 0; i < tries; i++) { const x = 1 + (g.rnd() * (w - 2) | 0), y = 1 + (g.rnd() * (h - 2) | 0); if (freeSpot(g.S, sc, x, y) && !taken(g.S, sc, x, y)) return [x, y]; }
  return null;
}

export function pickVein(r, W) {
  const w = id => W ? (W[id] || 0) : VEINS[id].w, tot = Object.keys(VEINS).reduce((a, id) => a + w(id), 0);
  let t = r * tot;
  for (const id of Object.keys(VEINS)) { if ((t -= w(id)) < 0) return id; }
  return 'copper';
}

// Une fois par jour et par lieu : nouvelles fleurs (celles d'hier fanent), cailloux et filons complétés.
export function ensureNature(g, sc) {
  if (sc === 'foret') syncForest(g.S);   // lot 11
  let C = NATURE[sc];
  if (!C) return null;
  const S = g.S; S.nature ||= {};
  const first = !S.nature[sc], N = S.nature[sc] ||= { day: null, flowers: {}, rocks: {} };   // 19/11 : au premier passage, le lieu est déjà plein
  if (N.day === dayId(S)) return N;
  N.day = dayId(S); N.flowers = {};
  const fl = FLOWERS[S.season];
  for (let i = 0; i < C.flowers; i++) {
    const p = spot(g, sc); if (!p) break;
    const v = g.rnd(); N.flowers[key(...p)] = v < P_RARE_FLOWER ? fl[2].id : v < P_RARE_FLOWER + P_MID_FLOWER ? fl[1].id : fl[0].id;
  }
  if (C.cover) { cleanQuarry(sc, N); const n = eligible(sc); C = first ? { ...C, rocks: Math.round(C.cover * n), veins: Math.round(C.veinCover * n), rocksDay: Math.round(C.cover * n) } : { ...C, rocks: n, veins: n }; }   // 01/12 : au début 30 % de cailloux et 5 % de filons ; ensuite +1 caillou et 10 % de chances d'un filon par jour, sans autre plafond que les cases libres
  const rocks = Object.values(N.rocks).filter(o => o.t === 'rock').length;
  for (let i = 0; i < Math.min(first ? C.rocks : C.rocksDay, C.rocks - rocks); i++) { const p = spot(g, sc, 300, C.rich || 0); if (p) N.rocks[key(...p)] = { t: 'rock', hp: ROCK_HP }; }
  const veins = Object.values(N.rocks).filter(o => o.t === 'vein').length;
  for (let i = 0, n = first ? C.veins : 1; i < n && veins + i < C.veins; i++) if (g.rnd() < (first && C.cover ? 1 : C.veinP)) { const p = spot(g, sc, 300, C.richVein || 0); if (p) N.rocks[key(...p)] = { t: 'vein', v: pickVein(g.rnd(), C.veinW), hp: VEIN_HP }; }
  if (sc === 'carriere') ensureBorder(S, N);   // 19/11 : gros cailloux de bordure
  return N;
}

// Farmwest (lot 5) : fleurs et champignons se cueillent au couteau, en restant appuyé : une petite jauge se remplit
// (CUEILLE_HITS coups d'action, l'action se répète quand on garde le doigt appuyé). Renvoie false sans couteau,
// 'progress' pendant la jauge, true quand c'est cueilli.
export const CUEILLE_HITS = 3;
export const KNIFE_FLOWER = "Je ne vais pas arracher ces fleurs à la main… Il me faudrait un couteau pour les couper proprement.";
export function cueillir(g, x, y, needLine) {
  const S = g.S, sc = S.scene || 'farm', k = sc + ':' + key(x, y);
  if (!(S.tools && S.tools.knife)) {
    if (g.now() - (g.knifeT || -1e9) > 60000) { g.knifeT = g.now(); g.bus.emit('toast', needLine); }   // 25/11 : une fois par minute au plus
    return false;
  }
  if (!g.cueille || g.cueille.k !== k) g.cueille = { k, scene: sc, x, y, n: 0 };
  g.cueille.n++; g.bus.emit('swing', 'knife');   // 27/11 (lot 2, [31]) : on voit le geste du couteau à chaque coup
  if (g.cueille.n < CUEILLE_HITS) { g.bus.emit('sfx', 'ui'); return 'progress'; }
  g.cueille = null;
  return true;
}
export function pickFlower(g, x, y) {
  const S = g.S, N = natureAt(S, S.scene || 'farm'), k = key(x, y), id = N && N.flowers[k];
  if (!id) return null;
  const c = cueillir(g, x, y, '🌸 ' + KNIFE_FLOWER); if (c !== true) return c;
  delete N.flowers[k];
  add(g, id, 1);
  gainPxp(g, XP.small, 'flower');   // lot 8
  g.bus.emit('sfx', 'collect'); g.bus.emit('pop', { t: '+🌸', x, y });
  return id;
}

// Caillou ou filon : coups de pioche ; un filon demande plus de coups, quel que soit son minerai.
export function hitNature(g, x, y) {
  const S = g.S, N = natureAt(S, S.scene || 'farm'), k = key(x, y), o = N && N.rocks[k];
  if (!o) return false;
  if (S.sel !== 'pick') { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', hasTool(S, 'pick') ? 'Il faut la pioche ⛏️' : 'Il te faut une pioche.'); return false; }
  const tier = toolTier(S, 'pick');
  { const weak = o.border ? lacks(S, NEED.boulder) : o.t === 'vein' ? lacks(S, ['mining', NEED.vein[o.v] || 1]) : null;   // 20/11 : niveau de minage
    if (weak) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', weak); return false; } }
  if (!hitReady(g)) return 'wait';   // le geste précédent n'est pas fini
  if (!useEnergy(g, energyCost(tier))) return false;
  o.hp -= tier; o.shake = 0.25;
  const bonus = g.parfait && o.hp <= 0 ? 1 : 0; sparkAfterHit(g, o, x, y, tier, true);   // 18/12 : coup parfait (parfait.js)
  g.bus.emit('swing', 'pick'); g.bus.emit('objHit', { x, y, t: 'rock', broken: o.hp <= 0 });
  g.bus.emit('sfx', bonus ? 'parfait' : o.hp <= 0 ? 'break' : 'pick');
  if (bonus) { g.parfaitFait = true; g.bus.emit('toast', fill(MSG.parfait.coupParfait, { objet: '🪨' })); }
  gainXp(g, 'mining', MINING_GAIN.hit);
  if (o.hp <= 0) {
    delete N.rocks[k]; pieceDedale(g); gemmeRare(g);   // 22/12 : pièces du train dans les dédales ; rubis et émeraudes très rares
    gainPxp(g, XP.small, 'rock');   // lot 8
    const nS = (o.border ? BORDER_STONES[0] + (g.rnd() * (BORDER_STONES[1] - BORDER_STONES[0] + 1) | 0) : 1) + bonus;   // 19/11 : gros caillou de bordure
    if (o.border) (N.broken ||= {})[k] = dayNum(S);
    scatter(g, 'stone', nS, x, y);
    let txt = `+${nS}🪨`;
    if (o.t === 'vein') {
      const V = VEINS[o.v], n = VEIN_ORE[0] + (g.rnd() * (VEIN_ORE[1] - VEIN_ORE[0] + 1) | 0);
      scatter(g, V.ore, n, x, y); gainXp(g, 'mining', 15); txt += ` +${n} ${V.n.replace('Filon', 'minerai')}`;
      if (o.v === 'gold') { g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', "De l'or ! ✨"); }
    }
    g.bus.emit('pop', { t: txt, x, y });
  }
  return true;
}

// Arc-en-ciel : décidé chaque matin de pluie ; trésor sur une case libre de la ferme.
export function rollRainbow(g) {
  const S = g.S;
  S.rainbow = null;
  if (!isWet(S.weather) || g.rnd() >= RAINBOW.p) return null;
  const p = spot(g, 'farm'); if (!p) return null;
  const from = RAINBOW.from[0] + (g.rnd() * (RAINBOW.from[1] - RAINBOW.from[0]) | 0);
  return (S.rainbow = { day: dayId(S), from, to: from + RAINBOW.length, x: p[0], y: p[1], found: false, told: false });
}
export const rainbowVisible = S => !!(S.rainbow && !S.rainbow.found && S.rainbow.day === dayId(S) && S.minute >= S.rainbow.from && S.minute < S.rainbow.to);

// Annonce une seule fois quand l'arc-en-ciel apparaît.
export function rainbowTick(g) {
  const S = g.S, R = S.rainbow;
  if (!rainbowVisible(S) || R.told) return false;
  R.told = true;
  g.bus.emit('toast', MSG.nature.arcCielDessus);
  return true;
}

export function digTreasure(g, x, y) {
  const S = g.S, R = S.rainbow;
  if ((S.scene || 'farm') !== 'farm' || !rainbowVisible(S) || R.x !== x || R.y !== y) return null;
  R.found = true;
  const m = RAINBOW.money[0] + (g.rnd() * (RAINBOW.money[1] - RAINBOW.money[0] + 1) | 0);
  S.money += m;
  const ore = VEINS[pickVein(0.5 + g.rnd() * 0.5)].ore; add(g, ore, 2);   // plutôt les minerais rares
  const fl = FLOWERS[S.season][2].id; add(g, fl, 1);
  g.bus.emit('sfx', 'levelup');
  g.bus.emit('toast', fill(MSG.nature.tresorMineraiUne, { m }));
  g.bus.emit('pop', { t: '+' + m + '$', x, y });
  return { money: m, ore, flower: fl };
}
