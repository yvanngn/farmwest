// 24/11 (demande de l'utilisateur) : les habitants et les animaux ont un « corps » : le héros ne passe plus au travers.
// Logique pure. Chaque corps est un petit cercle autour des pieds ; un déplacement qui entre dans un cercle est refusé,
// sauf s'il éloigne le héros (on ne reste jamais coincé si l'on apparaît collé à quelqu'un).
import { figurants } from './figurants.js';
import { roxPos } from './rouky.js';
import { bynouPos } from './bynou.js';
import { suzieAtStand, SUZIE_STAND } from './etal.js';

export const BODY_R = { person: 0.55, animal: 0.5 };   // distance minimale entre les pieds du héros et ceux de l'autre

// Tous les corps de la zone où se trouve le héros : [{ x, y, r }].
export function bodiesNear(g) {
  const S = g.S, scene = S.scene || 'farm', out = [];
  const person = (x, y) => out.push({ x, y, r: BODY_R.person }), animal = (x, y) => out.push({ x, y, r: BODY_R.animal });
  for (const id in g.npcs || {}) { const n = g.npcs[id]; if ((n.scene || 'farm') === scene && n.x != null) person(n.x, n.y); }
  for (const f of figurants(S)) if (f.fixe) person(f.x, f.y);   // 17/12 : figurants immobiles (les passants, eux, se croisent)
  if (scene === 'farm') for (const a of S.animals || []) animal(a.x, a.y);
  if (scene === 'place' && (suzieAtStand(S) || g.etalScene)) { person(SUZIE_STAND.x, SUZIE_STAND.y); if (g.etalScene && g.etalScene.buyer) person(g.etalScene.buyer.x, g.etalScene.buyer.y); if (!g.etalScene && g.haileyStay) person(g.haileyStay.x, g.haileyStay.y); }
  const rox = g.npcs && g.npcs.rouky && roxPos(g.npcs.rouky); if (rox && rox.scene === scene) animal(rox.x, rox.y);
  const cat = bynouPos(S, g.now ? g.now() : 0); if (cat && cat.scene === scene && !cat.chase) animal(cat.x, cat.y);   // (pendant la course, on peut l'attraper : pas de corps)
  for (const id in g.others || {}) { const o = g.others[id]; if ((o.scene || 'farm') === scene && o.x != null) person(o.x, o.y); }   // les autres joueurs
  return out;
}

// Le déplacement de (x0, y0) vers (x, y) entre-t-il dans un corps ?
export function bumps(bodies, x0, y0, x, y) {
  for (const b of bodies) {
    const d = Math.hypot(x - b.x, y - b.y);
    if (d < b.r && d < Math.hypot(x0 - b.x, y0 - b.y)) return true;
  }
  return false;
}
