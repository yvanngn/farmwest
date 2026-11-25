// 25/11 (demande de l'utilisateur) : en multijoueur, on voit EXACTEMENT la ferme d'un autre joueur quand on la visite :
// ses arbres, cailloux, champs, animaux, bâtiments, tente… Logique pure (pas de DOM, pas de réseau).
// - Le propriétaire envoie l'état de sa ferme (farmSnapshot) quand quelqu'un s'y trouve (au plus toutes les 2 s, et
//   seulement s'il a changé) ; le visiteur le range dans g.farmViews[lot].
// - Chez le voisin (scène « farm:N »), on dessine et on se cogne avec une « vue » : sa ferme, avec moi dedans (farmView).
// - Visite en lecture seule : on ne coupe ni ne récolte rien chez les autres.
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
    V = g._farmView = { ...S, ...JSON.parse(JSON.stringify(snap)), nature: { ...(S.nature || {}), farm: (snap.nature && snap.nature.farm) || {} }, mounds: snap.mounds || {}, _snap: snap };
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
