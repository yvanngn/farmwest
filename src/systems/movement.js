import { isSolid } from '../world/map.js';
import { ADMIN, ADMIN_SPEED } from './admin.js';
import { speedMult } from './equip.js';
import { montureMult } from './ed.js';   // 19/12 : plus vite à cheval
import { bodiesNear, bumps } from './bodies.js';
import { farmView } from './farmview.js';
import { setFarmLot } from '../world/map.js';

export const SPEED = 4.5; // tuiles / s
export const RUN_MULT = 1.8;   // 27/11 (nuit) : +0,2 ; 26/11 : course (bouton d'action maintenu en marchant, ou Maj au clavier) 💡
const R = 0.3;

export function blocked(S, x, y) {
  return isSolid(S, Math.floor(x - R), Math.floor(y)) || isSolid(S, Math.floor(x + R), Math.floor(y))
    || isSolid(S, Math.floor(x - R), Math.floor(y - 0.25)) || isSolid(S, Math.floor(x + R), Math.floor(y - 0.25));
}

// Déplacement avec glissement le long des obstacles (axe par axe).
// 24/11 : bodies = habitants et animaux de la zone (bodies.js) : on ne leur passe plus au travers.
export function tryMove(S, dx, dy, bodies = []) {
  const coince = blocked(S, S.x, S.y);   // 21/12 : déjà dans un mur ou un meuble (réveil dans le lit de la clinique) : on peut toujours en sortir
  if ((coince || !blocked(S, S.x + dx, S.y)) && !bumps(bodies, S.x, S.y, S.x + dx, S.y)) S.x += dx;
  if ((coince || !blocked(S, S.x, S.y + dy)) && !bumps(bodies, S.x, S.y, S.x, S.y + dy)) S.y += dy;
}

// 0 bas, 1 haut, 2 gauche, 3 droite
export const dirFrom = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0);

// Tuile juste devant le joueur (bouton d'action).
export function facingTile(S) {
  const [dx, dy] = [[0, 1], [0, -1], [-1, 0], [1, 0]][S.dir];
  // tuile occupée par les pieds, puis la voisine dans la direction regardée
  return { tx: Math.floor(S.x + dx * 0.8), ty: Math.floor(S.y - 0.1) + dy };
}

// keys : {up,down,left,right} ou analogique {ax,ay} (joystick). onArrive(tx,ty) appelé quand la cible est atteinte.
export function updatePlayer(g, dt, keys, onArrive) {
  const S = g.S, P = g.player;
  let dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  let dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  const analog = !!(keys.ax || keys.ay);
  if (analog) { dx = keys.ax; dy = keys.ay; }
  if (dx || dy) P.target = null;
  if (P.target) {
    const tx = P.target.tx + 0.5, ty = P.target.ty + 0.8, d = Math.hypot(tx - S.x, ty - S.y);
    if (d < P.target.reach) {
      const t = P.target; P.target = null;
      S.dir = dirFrom(t.tx + 0.5 - S.x, t.ty + 0.5 - S.y);
      onArrive && onArrive(t.tx, t.ty);
    } else { dx = (tx - S.x) / d; dy = (ty - S.y) / d; }
  }
  if (dx || dy) {
    const l = Math.hypot(dx, dy), sp = SPEED * (ADMIN.on ? ADMIN_SPEED : 1) * speedMult(S) * montureMult(S) * (g.running || keys.run ? RUN_MULT : 1) * dt * (analog ? Math.min(1, l) : 1), bx = S.x, by = S.y;
    const V = farmView(g), body = ADMIN.on || g.cutscene ? [] : bodiesNear(g);
    if (V) { setFarmLot(V.farmLot); tryMove(V, dx / l * sp, dy / l * sp, body); S.x = V.x; S.y = V.y; setFarmLot(S.farmLot); }   // 25/11 : chez un voisin, on se cogne à SA ferme
    else tryMove(S, dx / l * sp, dy / l * sp, body);
    { const T = (S.stats ||= {}); T.dist = (T.dist || 0) + Math.hypot(S.x - bx, S.y - by); }   // 27/11 : statistiques (💡 une case = 1 m)
    if (P.target && Math.hypot(S.x - bx, S.y - by) < sp * 0.1) P.target = null; // bloqué
    P.blocked = Math.hypot(S.x - bx, S.y - by) < sp * 0.35;   // 17/12 : on pousse contre un obstacle (arbre…)
    S.dir = dirFrom(dx, dy);
    P.running = !!(g.running || keys.run);   // 27/11 (lot 5) : course (animation plus rapide et plus marquée, envoyée aux autres)
    P.walkT += dt * (g.running || keys.run ? RUN_MULT * 1.25 : 1); P.walkFrame = 1 + ((P.walkT * 1000 / 105 | 0) % 8);   // 7e : cycle de 8 images ; 19/11 : une pose toutes les 105 ms (foulée de 420 ms, façon Stardew)
  } else { P.walkFrame = 0; P.running = P.blocked = false; }
}

// 17/12 (l'utilisateur) : bouton d'action maintenu. En marchant on court ; à l'arrêt, ou si on court droit contre un arbre ou un
// rocher (hache ou pioche affichée sur le bouton), on frappe sans avoir à relâcher. Contre le reste (porte, habitant…) : rien.
export const heldAct = (walking, blocked, tool) => !walking || (!!blocked && (tool === 'axe' || tool === 'pick'));
