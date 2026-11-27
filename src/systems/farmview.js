// 25/11 (demande de l'utilisateur) : en multijoueur, on voit EXACTEMENT la ferme d'un autre joueur quand on la visite :
// ses arbres, cailloux, champs, animaux, bâtiments, tente… Logique pure (pas de DOM, pas de réseau).
// - Le propriétaire envoie l'état de sa ferme (farmSnapshot) quand quelqu'un s'y trouve (au plus toutes les 2 s, et
//   seulement s'il a changé) ; le visiteur le range dans g.farmViews[lot].
// - Chez le voisin (scène « farm:N »), on dessine et on se cogne avec une « vue » : sa ferme, avec moi dedans (farmView).
// - 25/11 (demande de l'utilisateur) : on peut AIDER chez les autres (couper, casser, réparer, semer, ouvrir les coffres) :
//   l'action se joue sur la vue (withView), ce qui a changé sur la ferme part chez le propriétaire (« farmEdit »), qui
//   l'applique (applyFarmPatch) ; ce qu'on récolte va dans notre sac, l'XP et l'énergie sont les nôtres.
import { setFarmLot, genObjects, freeForObj } from '../world/map.js';
export const FARM_KEYS = ['objs', 'plots', 'animals', 'built', 'repair', 'tent', 'fires', 'chests', 'pots', 'tilled', 'coopJob', 'flags', 'tools', 'bed', 'workbench', 'rainbow', 'grange', 'home', 'furni'];   // 27/11 (soir) : + la maison (niveaux, pièces) et ses meubles
export const SNAP_MS = 2000;
// 25/11 : chez un voisin, sa ferme est « farm:N » et ses bâtiments « house@N », « grange@N »… (on y entre librement).
export const OWNER_INSIDE = new Set(['house', 'maison', 'maison_etage', 'maison_cave', 'grange', 'coop', 'barn', 'pigsty']);
export const lotOfScene = sc => { const m = /^farm:(\d)$/.exec(sc || '') || /^[a-z_]+@(\d)$/.exec(sc || ''); return m ? +m[1] : null; };
export const baseScene = sc => /^farm:\d$/.test(sc || '') ? 'farm' : String(sc || 'farm').replace(/@\d$/, '');
// Scène vue d'un autre joueur → chez moi : 'farm:L' / 'house@L' deviennent 'farm' / 'house' si L est ma ferme.
export const sceneHome = (sc, myLot) => { const l = lotOfScene(sc); return l != null && l === (myLot ?? -1) ? baseScene(sc) : sc; };
// Ma scène → pour les autres : ma ferme et mes bâtiments portent mon numéro de ferme.
export const sceneTag = (sc, lot) => { sc = sc || 'farm'; if (sc === 'farm') return 'farm:' + (lot || 0); return OWNER_INSIDE.has(sc) ? sc + '@' + (lot || 0) : sc; };

// L'état de MA ferme, à envoyer aux visiteurs (copie JSON : rien de partagé avec S).
export function farmSnapshot(S) {
  const o = { lot: S.farmLot || 0 };
  for (const k of FARM_KEYS) if (S[k] !== undefined) o[k] = S[k];
  o.drops = (S.drops || []).filter(d => (d.scene || 'farm') === 'farm');
  if (S.nature && S.nature.farm) o.nature = { farm: S.nature.farm };
  if (S.mounds && S.mounds.farm) o.mounds = { farm: S.mounds.farm };
  return JSON.parse(JSON.stringify(o));
}

// Je visite la ferme N et j'ai reçu son état : la vue à dessiner. Mes propres champs (position, apparence, vie, énergie,
// heure, objet en main) restent les miens ; la ferme est celle du propriétaire. La même vue est réutilisée d'une image à
// l'autre (les secousses d'objets y vivent) ; elle est refaite quand un nouvel état arrive.
const MINE = ['x', 'y', 'dir', 'look', 'name', 'sel', 'hp', 'maxHp', 'energy', 'maxE', 'minute', 'day', 'season', 'year', 'weather', 'inv', 'money', 'intro', 'game', 'tools', 'equip', 'pxp', 'skills', 'recipes'];   // 27/11 (nuit) : mes outils restent les miens chez un voisin (avant : on avait les siens)
// 27/11 (soir, demande de l'utilisateur) : une ferme sans propriétaire en ligne a le même modèle que la ferme principale
// (herbe, arbres, baies, fleurs, quelques cailloux) : un état de départ tiré de son numéro (toujours le même).
const DEFAULTS = {};
export function defaultFarm(lot, season = 0, myLot = 0) {
  const k = lot + ':' + season; if (DEFAULTS[k]) return DEFAULTS[k];
  setFarmLot(lot); const objs = genObjects(9001 + lot * 7919), flowers = {}; let seed = 4242 + lot * 31 + season * 7; const r = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const FL = FLOWERS[season] || FLOWERS[0];
  for (let t = 0, n = 0; t < 4000 && n < NATURE.farm.flowers; t++) { const x = 1 + (r() * (CFG.W - 2) | 0), y = 1 + (r() * (CFG.H - 2) | 0), kk = x + ',' + y; if (!freeForObj(x, y) || objs[kk]) continue; const v = r(); flowers[kk] = v < .08 ? FL[2].id : v < .3 ? FL[1].id : FL[0].id; n++; }
  setFarmLot(myLot);
  return (DEFAULTS[k] = { lot, objs, built: {}, repair: {}, nature: { farm: { day: null, flowers, rocks: {} } }, _default: true });
}
export function farmView(g) {
  const S = g.S, lot = lotOfScene(S.scene), snap = lot != null && ((g.farmViews && g.farmViews[lot]) || (lot !== (S.farmLot ?? -1) && defaultFarm(lot, S.season || 0, S.farmLot || 0)));
  if (!snap) return null;
  let V = g._farmView;
  if (!V || V._snap !== snap) {
    V = g._farmView = { ...S, ...JSON.parse(JSON.stringify(snap)), nature: { ...(S.nature || {}) }, mounds: snap.mounds || {}, _snap: snap };
    if (snap.nature && snap.nature.farm) V.nature.farm = JSON.parse(JSON.stringify(snap.nature.farm)); else delete V.nature.farm;
    delete V.lot;
  }
  for (const k of MINE) V[k] = S[k];
  V.scene = baseScene(S.scene); V.farmLot = lot;
  return V;
}

// Reçu d'un autre joueur : on garde l'état de sa ferme (jamais la mienne).
import { homeFor } from './home.js';
import { VIEW_FURNI } from '../world/map.js';
import { FLOWERS } from '../data/items.js';
import { NATURE } from '../data/nature.js';
import { CFG } from '../config.js';
export function receiveFarm(g, p) {
  if (!p || !p.data || typeof p.lot !== 'number' || p.lot === (g.S.farmLot ?? -1)) return false;
  (g.farmViews ||= {})[p.lot] = p.data;
  if (p.data.home) homeFor(p.lot, p.data.home);   // 27/11 (soir) : sa maison avec ses pièces
  for (const k in VIEW_FURNI) if (k.endsWith('@' + p.lot)) delete VIEW_FURNI[k];
  for (const k in p.data.furni || {}) VIEW_FURNI[k + '@' + p.lot] = p.data.furni[k];   // 27/11 (nuit) : on ne traverse pas ses meubles
  return true;
}

// Côté propriétaire : faut-il envoyer l'état de ma ferme ? (quelqu'un est dessus, et il a changé ou un visiteur arrive)
export function snapshotDue(g, now, st) {
  const visitors = Object.keys(g.others || {}).filter(id => { const sc = g.others[id].scene || ''; return sc === 'farm' || OWNER_INSIDE.has(sc); }).sort().join();   // sur ma ferme ou dans mes bâtiments
  if (!visitors) { st.who = ''; return null; }
  if (now - (st.t || 0) < SNAP_MS && visitors === st.who) return null;
  const data = farmSnapshot(g.S), json = JSON.stringify(data);
  if (json === st.json && visitors === st.who) { st.t = now; return null; }
  st.t = now; st.json = json; st.who = visitors;
  return data;
}

// 25/11 : versions différentes entre joueurs → avertissement (une fois par joueur et par version).
export function versionWarnings(others, mine, seen) {
  const out = [];
  for (const id in others) { const o = others[id]; if (!o.v || o.v === mine || seen[id] === o.v) continue; seen[id] = o.v; out.push({ name: o.name || 'Un joueur', v: o.v }); }
  return out;
}

// Dans la vue de la ferme N (dessinée comme « farm »), les autres joueurs : ceux qui sont sur la ferme N y apparaissent,
// ceux qui sont sur la mienne n'y sont pas.
export function othersInView(others, lot, myLot) {
  const out = {};
  for (const id in others) { const o = others[id], sc = o.scene || 'farm'; out[id] = { ...o, scene: lotOfScene(sc) === lot ? baseScene(sc) : sc === 'farm' || OWNER_INSIDE.has(sc) ? sceneTag(sc, myLot) : sc }; }
  return out;
}

// ---------------------------------------------------------------- aider chez les autres
const MAPS = ['objs', 'plots', 'tilled', 'repair', 'built', 'flags'];            // envoyés case par case
const WHOLE = ['animals', 'tent', 'fires', 'chests', 'pots', 'coopJob', 'bed', 'workbench', 'rainbow', 'grange', 'home', 'furni'];   // 27/11 (soir) : + la maison (niveaux, pièces) et ses meubles   // envoyés en entier
const SKIP = new Set([...FARM_KEYS.filter(k => k !== 'tools'), 'drops', 'nature', 'mounds', 'scene', 'farmLot', 'x', 'y', 'dir', '_snap']);
const J = v => JSON.stringify(v ?? null);
// Ce qui a changé sur la ferme entre l'état reçu (base) et la vue (après mon action).
export function diffFarm(base, V) {
  const p = {};
  for (const k of MAPS) {
    const a = base[k] || {}, b = V[k] || {}, set = {}, del = [];
    for (const id in b) if (J(a[id]) !== J(b[id])) set[id] = b[id];
    for (const id in a) if (!(id in b)) del.push(id);
    if (Object.keys(set).length || del.length) p[k] = { set, del };
  }
  for (const k of WHOLE) if (J(base[k]) !== J(V[k])) p['=' + k] = V[k] ?? null;
  if (J(base.drops || []) !== J((V.drops || []).filter(d => (d.scene || 'farm') === 'farm'))) p['=drops'] = (V.drops || []).filter(d => (d.scene || 'farm') === 'farm');
  for (const k of ['nature', 'mounds']) { const b = V[k] && V[k].farm; if (J(base[k] && base[k].farm) !== J(b)) p['=' + k] = b ?? null; }
  return Object.keys(p).length ? JSON.parse(JSON.stringify(p)) : null;
}
// Appliquer une modification reçue (chez le propriétaire, ou sur la base du visiteur).
export function applyFarmPatch(S, p) {
  if (!p || typeof p !== 'object') return false;
  for (const k of MAPS) { const m = p[k]; if (!m) continue; const o = S[k] ||= {}; for (const id in m.set || {}) o[id] = m.set[id]; for (const id of m.del || []) delete o[id]; }
  for (const k of WHOLE) if ('=' + k in p) S[k] = p['=' + k];
  if ('=drops' in p) S.drops = [...(S.drops || []).filter(d => (d.scene || 'farm') !== 'farm'), ...(p['=drops'] || [])];
  for (const k of ['nature', 'mounds']) if ('=' + k in p) { S[k] ||= {}; if (p['=' + k] == null) delete S[k].farm; else S[k].farm = p['=' + k]; }
  return true;
}
// Reçu : un visiteur a changé quelque chose sur MA ferme.
export function receiveFarmEdit(g, p) {
  if (!p || p.lot !== (g.S.farmLot ?? -1) || !p.patch) return false;
  return applyFarmPatch(g.S, p.patch);
}
// Jouer fn chez un voisin : g.S devient la vue le temps de l'action. Mes champs (argent, XP, énergie, sac…) me reviennent,
// les changements de la ferme partent chez son propriétaire, et une porte du bord mène où elle doit.
export function withView(g, fn) {
  const V = farmView(g); if (!V) return fn();
  const real = g.S, myLot = real.farmLot; let r;
  g.S = V; g.inView = true; setFarmLot(V.farmLot);
  const from = V.scene;
  try { r = fn(); } finally { g.S = real; g.inView = false; setFarmLot(myLot); }
  for (const d of g.viewDrops || []) for (let i = 0; i < d.n; i++) { const a = d.x + [0, 1, -1, 0, 1, -1][i % 6], b = d.y + 1 + (i >= 3 ? 1 : 0);   // 27/11 (soir) : baies, bois… tombés chez le voisin
    (real.drops ||= []).push({ scene: 'farm:' + V.farmLot, x: a, y: b, id: d.id, n: 1, fx: d.x, fy: d.y, born: g.now() }); }
  g.viewDrops = null;
  for (const k in V) if (!SKIP.has(k) && V[k] !== real[k]) real[k] = V[k];
  if (V.scene !== from) {   // une porte : dans ses bâtiments, on reste chez lui ; ailleurs, on part
    const N = V.farmLot, sc = V.scene === 'farm' ? 'farm:' + N : OWNER_INSIDE.has(V.scene) ? V.scene + '@' + N : V.scene === 'farm:' + (myLot || 0) ? 'farm' : V.scene;
    real.scene = sc; real.x = V.x; real.y = V.y;
    V.scene = baseScene(sc); V.x = real.x; V.y = real.y;
  }
  sendEdits(g, V);
  return r;
}
export function sendEdits(g, V) {
  const patch = diffFarm(V._snap, V); if (!patch) return null;
  applyFarmPatch(V._snap, patch);   // la base suit : on n'enverra que les prochains changements
  g.bus.emit('net', { event: 'farmEdit', payload: { id: g.uid || 'moi', lot: V.farmLot, patch } });
  return patch;
}
