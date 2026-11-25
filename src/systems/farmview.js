// 25/11 (demande de l'utilisateur) : en multijoueur, on voit EXACTEMENT la ferme d'un autre joueur quand on la visite :
// ses arbres, cailloux, champs, animaux, bâtiments, tente… Logique pure (pas de DOM, pas de réseau).
// - Le propriétaire envoie l'état de sa ferme (farmSnapshot) quand quelqu'un s'y trouve (au plus toutes les 2 s, et
//   seulement s'il a changé) ; le visiteur le range dans g.farmViews[lot].
// - Chez le voisin (scène « farm:N »), on dessine et on se cogne avec une « vue » : sa ferme, avec moi dedans (farmView).
// - 25/11 (demande de l'utilisateur) : on peut AIDER chez les autres (couper, casser, réparer, semer, ouvrir les coffres) :
//   l'action se joue sur la vue (withView), ce qui a changé sur la ferme part chez le propriétaire (« farmEdit »), qui
//   l'applique (applyFarmPatch) ; ce qu'on récolte va dans notre sac, l'XP et l'énergie sont les nôtres.
import { setFarmLot } from '../world/map.js';
export const FARM_KEYS = ['objs', 'plots', 'animals', 'built', 'repair', 'tent', 'fires', 'chests', 'pots', 'tilled', 'coopJob', 'flags', 'tools', 'bed', 'workbench', 'rainbow', 'grange'];
export const SNAP_MS = 2000;
export const lotOfScene = sc => /^farm:\d$/.test(sc || '') ? +sc.slice(5) : null;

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
const MINE = ['x', 'y', 'dir', 'look', 'name', 'sel', 'hp', 'maxHp', 'energy', 'maxE', 'minute', 'day', 'season', 'year', 'weather', 'inv', 'money', 'intro', 'game'];
export function farmView(g) {
  const S = g.S, lot = lotOfScene(S.scene), snap = lot != null && g.farmViews && g.farmViews[lot];
  if (!snap) return null;
  let V = g._farmView;
  if (!V || V._snap !== snap) {
    V = g._farmView = { ...S, ...JSON.parse(JSON.stringify(snap)), nature: { ...(S.nature || {}) }, mounds: snap.mounds || {}, _snap: snap };
    if (snap.nature && snap.nature.farm) V.nature.farm = JSON.parse(JSON.stringify(snap.nature.farm)); else delete V.nature.farm;
    delete V.lot;
  }
  for (const k of MINE) V[k] = S[k];
  V.scene = 'farm'; V.farmLot = lot;
  return V;
}

// Reçu d'un autre joueur : on garde l'état de sa ferme (jamais la mienne).
export function receiveFarm(g, p) {
  if (!p || !p.data || typeof p.lot !== 'number' || p.lot === (g.S.farmLot ?? -1)) return false;
  (g.farmViews ||= {})[p.lot] = p.data; return true;
}

// Côté propriétaire : faut-il envoyer l'état de ma ferme ? (quelqu'un est dessus, et il a changé ou un visiteur arrive)
export function snapshotDue(g, now, st) {
  const visitors = Object.keys(g.others || {}).filter(id => (g.others[id].scene || '') === 'farm').sort().join();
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
  for (const id in others) { const o = others[id], sc = o.scene || 'farm'; out[id] = { ...o, scene: sc === 'farm:' + lot ? 'farm' : sc === 'farm' ? 'farm:' + (myLot || 0) : sc }; }
  return out;
}

// ---------------------------------------------------------------- aider chez les autres
const MAPS = ['objs', 'plots', 'tilled', 'repair', 'built', 'flags'];            // envoyés case par case
const WHOLE = ['animals', 'tent', 'fires', 'chests', 'pots', 'coopJob', 'bed', 'workbench', 'rainbow', 'grange'];   // envoyés en entier
const SKIP = new Set([...FARM_KEYS, 'drops', 'nature', 'mounds', 'scene', 'farmLot', 'x', 'y', 'dir', '_snap']);
export const OWNER_INSIDE = new Set(['house', 'maison', 'grange', 'coop', 'barn', 'pigsty']);   // chez le voisin : on n'entre pas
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
  try { r = fn(); } finally { g.S = real; g.inView = false; setFarmLot(myLot); }
  for (const k in V) if (!SKIP.has(k) && V[k] !== real[k]) real[k] = V[k];
  if (V.scene !== 'farm') {
    const sc = V.scene === 'farm:' + (myLot || 0) ? 'farm' : V.scene;
    if (OWNER_INSIDE.has(sc)) g.bus.emit('toast', '🏠 C’est chez ton voisin : tu ne peux pas y entrer.');
    else { real.scene = sc; real.x = V.x; real.y = V.y; }
    V.scene = 'farm'; V.x = real.x; V.y = real.y;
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
