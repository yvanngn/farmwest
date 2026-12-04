import { MSG, fill } from '../data/messages.js';   // 05/12 : textes du registre
import { TOOLS } from '../data/items.js';
import { OUTILS_TXT } from '../data/outils.js';
// 27/11 (lot 5 du patch 0.3.0, [1], demande de l'utilisateur) : en partie à plusieurs, les objets par terre (bois, pierre,
// ce qui sort d'un trou…) sont visibles par tous ; le premier qui les ramasse les a : le serveur tranche (message « claim »),
// l'objet disparaît chez tout le monde (« dropTaken »). En solo, rien ne change (pickDrops).
// Logique pure : l'envoi passe par des fonctions fournies (send, claim), testable avec un faux serveur.
import { add, room, pickSound, SCATTER_MS } from './inventory.js';
import { ITEMS } from '../data/items.js';
const net = g => (g.netDrops ||= {});
// Mes nouveaux objets au sol reçoivent un identifiant commun et sont annoncés aux autres. tag : nom de la zone pour les autres.
export function shareDrops(g, uid, send, tag) {
  const S = g.S; g.dropSeq ||= 0; g.myUid = uid;
  for (const d of S.drops || []) if (!d.nid) { d.nid = `${uid}:${++g.dropSeq}`; send('drop', { nid: d.nid, s: tag(d.scene), x: d.x, y: d.y, id: d.id, n: d.n, fx: d.fx, fy: d.fy, ...(isTool(d.id) ? { o: uid } : {}) }); }   // 03/12 : un outil posé est à son propriétaire (o)
}
// Un objet posé par un autre joueur. scene : la zone chez moi (déjà traduite).
export function onNetDrop(g, p, scene) { if (p && p.nid && !(g.dropGone || {})[p.nid]) net(g)[p.nid] = { nid: p.nid, o: p.o, scene, x: p.x, y: p.y, id: p.id, n: p.n, fx: p.fx ?? p.x, fy: p.fy ?? p.y, born: g.now() }; }
// Quelqu'un l'a ramassé : il disparaît chez moi aussi.
export function onDropTaken(g, nid) {
  (g.dropGone ||= {})[nid] = true; delete net(g)[nid];
  g.S.drops = (g.S.drops || []).filter(d => d.nid !== nid);
}
// Objets visibles à cet endroit (les miens partagés + ceux des autres), hors ceux qu'on attend du serveur.
export const netDropsIn = (g, scene) => Object.values(net(g)).filter(d => d.scene === scene);
// Je marche dessus : on demande au serveur (une seule fois par objet). Renvoie le nombre de demandes envoyées.
export function netPickAt(g, x, y, claim) {
  const S = g.S, sc = S.scene || 'farm', mine = (S.drops || []).filter(d => d.nid && d.scene === sc && d.x === x && d.y === y), theirs = netDropsIn(g, sc).filter(d => d.x === x && d.y === y);
  let n = 0;
  for (const d of [...mine, ...theirs]) {
    if (isTool(d.id) && d.o && d.o !== g.myUid) {   // 03/12 (l'utilisateur) : l'outil d'un autre joueur : on ne le prend pas
      if (!(g.toolWarned ||= {})[d.nid]) { g.toolWarned[d.nid] = true; g.bus.emit('toast', OUTILS_TXT.pasATtoi); }
      continue;
    }
    if ((d.pending && !stale(g, d)) || (d.born && g.now() - d.born < SCATTER_MS) || (!isTool(d.id) && room(S, d.id) < d.n)) continue;   // encore en l'air ; sac trop plein : on le laisse (rien n'est réclamé)
    d.pending = true; d.pendT = g.now(); (g.dropAsk ||= {})[d.nid] = d; claim(d.nid); n++;
  }
  return n;
}
// 03/12 (patch 0.6.0, lot 1) : sans réponse du serveur (message perdu), l'objet ne reste pas caché : il réapparaît et se réclame de nouveau.
export const PEND_MS = 3000;
export const stale = (g, d) => !d.pendT || g.now() - d.pendT > PEND_MS;
export const dropVisible = (g, d) => !d.pending || stale(g, d);
export const isTool = id => TOOLS.some(t => t.id === id);
// Réponse du serveur : ok → l'objet est à moi ; sinon un autre l'a eu.
export function onClaimed(g, nid, ok) {
  const d = (g.dropAsk || {})[nid]; if (!d) return false; delete g.dropAsk[nid];
  if (ok && isTool(d.id)) { (g.S.tools ||= {})[d.id] = 1; g.bus.emit('sfx', 'pickup'); }   // 03/12 : un outil va dans les outils
  else if (ok) { add(g, d.id, d.n); g.bus.emit('sfx', pickSound(d.id)); g.bus.emit('pop', { t: fill(MSG.divers.gain, { n: d.n, icone: ITEMS[d.id] ? ITEMS[d.id].i : '' }), x: d.x, y: d.y }); }
  onDropTaken(g, nid); return ok;
}
