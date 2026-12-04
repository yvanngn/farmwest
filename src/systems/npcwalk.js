// 27/11 (nuit, chantier « Habitants vivants », lot 2) : un habitant ne saute plus d'un lieu à l'autre, il y marche.
// Quand sa routine change de lieu, il met WALK_MIN minutes de jeu : la première moitié, il va de sa place à la porte de
// la zone ; la seconde, il entre par la porte de la nouvelle zone et va jusqu'à sa place (même zone : tout le trajet).
// Les trajets suivent les cases libres (recherche en largeur), et sont gardés en cache. Logique pure, fonction de l'heure.
import { isSolid } from '../world/map.js';
import { SCENES, LAYOUTS } from '../world/scenes.js';

export const WALK_MIN = 24;   // 💡 minutes de jeu pour aller d'un lieu à l'autre
const CACHE = new Map();
const sizeOf = sc => LAYOUTS[sc] ? [LAYOUTS[sc][0].length, LAYOUTS[sc].length] : null;
// Trajet de case en case de a à b (centres de cases) ; [a, b] si on ne trouve pas.
export function scenePath(sc, a, b) {
  const sz = sizeOf(sc), ax = Math.floor(a.x), ay = Math.floor(a.y), bx = Math.floor(b.x), by = Math.floor(b.y);
  const ck = `${sc}|${ax},${ay}|${bx},${by}`; if (CACHE.has(ck)) return CACHE.get(ck);
  let out = [a, b];
  if (sz) {
    const [W, H] = sz, S0 = { scene: sc, objs: {} }, prev = new Map(), K = (x, y) => y * W + x, q = [[ax, ay]], goal = K(bx, by);
    prev.set(K(ax, ay), -1);
    for (let i = 0; i < q.length && !prev.has(goal); i++) {
      const [x, y] = q[i];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, k = K(nx, ny);
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || prev.has(k)) continue;
        if (k !== goal && isSolid(S0, nx, ny)) continue;
        prev.set(k, K(x, y)); q.push([nx, ny]);
      }
    }
    if (prev.has(goal)) {
      const cells = []; for (let k = goal; k !== -1; k = prev.get(k)) cells.push({ x: k % W + .5, y: Math.floor(k / W) + .6 });
      cells.reverse(); cells[0] = { x: a.x, y: a.y }; cells[cells.length - 1] = { x: b.x, y: b.y };
      out = cells.filter((p, i) => i === 0 || i === cells.length - 1 || !(cells[i - 1].x === p.x && cells[i + 1].x === p.x) && !(cells[i - 1].y === p.y && cells[i + 1].y === p.y));   // on garde les coins
    }
  }
  if (CACHE.size > 400) CACHE.clear();
  CACHE.set(ck, out); return out;
}
// Porte de la zone sc pour aller vers (ou venir de) la zone other.
// 04/12 (l'utilisateur : Hailey allait vers la ferme, disparaissait et revenait devant l'étal) : quand les deux zones ne se
// touchent pas, on prenait la 1re porte (celle de la ferme pour la place). On cherche maintenant, dans le réseau des zones, la
// porte qui mène vers l'autre zone (chemin le plus court en nombre de zones).
const voisins = sc => [...new Set(((SCENES[sc] && SCENES[sc].doors) || []).map(d => d.to).filter(t => t && SCENES[t]))];
const VERS = new Map();
export function porteVers(sc, other) {
  const k = sc + '>' + other; if (VERS.has(k)) return VERS.get(k);
  const prev = new Map([[sc, null]]), q = [sc]; let hop = null;
  while (q.length && !hop) { const z = q.shift(); for (const v of voisins(z)) { if (prev.has(v)) continue; prev.set(v, z); if (v === other) { let x = v; while (prev.get(x) !== sc) x = prev.get(x); hop = x; break; } q.push(v); } }
  VERS.set(k, hop); return hop;
}
export function doorOf(sc, other) {
  const D = (SCENES[sc] && SCENES[sc].doors) || []; if (!D.length) return null;
  const hop = D.some(o => o.to === other) ? other : porteVers(sc, other);
  const d = D.find(o => o.to === other) || (hop && D.find(o => o.to === hop)) || D[0], sz = sizeOf(sc);
  return { x: Math.min(d.x, sz ? sz[0] - 1 : d.x) + .5, y: Math.min(d.y, sz ? sz[1] - 1 : d.y) + .5 };
}
function along(pts, t) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); L.push(l); tot += l; }
  let d = Math.max(0, Math.min(1, t)) * tot;
  for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const f = L[i] ? Math.min(1, d / L[i]) : 1, a = pts[i], b = pts[i + 1], dx = b.x - a.x, dy = b.y - a.y;
    return { x: a.x + dx * f, y: a.y + dy * f, dir: Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0) }; } d -= L[i]; }
  return { ...pts[pts.length - 1], dir: 0 };
}
// Où est l'habitant pendant le trajet de from (lieu précis {scene, x, y}) à to, à l'avancement u (0 → 1) ? null : arrivé.
export function walkBetween(from, to, u) {
  if (u >= 1 || !from || !to) return null;
  const same = from.scene === to.scene && from.scene !== 'none';
  if (same) { const p = along(scenePath(from.scene, from, to), u); return { scene: from.scene, ...p }; }
  if (u < .5) {   // il quitte sa zone par la porte
    if (from.scene === 'none' || !sizeOf(from.scene)) return { scene: 'none', x: 0, y: 0, dir: 0 };
    const door = doorOf(from.scene, to.scene); if (!door) return { scene: 'none', x: 0, y: 0, dir: 0 };
    return { scene: from.scene, ...along(scenePath(from.scene, from, door), u * 2) };
  }
  if (to.scene === 'none' || !sizeOf(to.scene)) return { scene: 'none', x: 0, y: 0, dir: 0 };
  const door = doorOf(to.scene, from.scene); if (!door) return null;
  return { scene: to.scene, ...along(scenePath(to.scene, door, to), (u - .5) * 2) };
}
// 03/12 (patch 0.6.0, lot 3, demande de l'utilisateur) : plus de téléportation. Si un habitant changerait d'endroit d'un coup
// (fin d'une scène, fin de l'étal, changement de routine sans trajet), il y va à pied, vite (GLIDE_MIN minutes de jeu).
export const GLIDE_MIN = 8;   // 💡 ≈ 6 s
export function placeSmooth(n, t, place) {
  const prev = n._last; n._virt = null; place();
  const cur = { scene: n.scene, x: n.x, y: n.y };
  if (prev && !n.glide && !n.walking && prev.scene !== 'none' && t - prev.t >= 0 && t - prev.t < 5 &&
      (prev.scene !== cur.scene || Math.hypot(prev.x - cur.x, prev.y - cur.y) > 2)) n.glide = { from: { scene: prev.scene, x: prev.x, y: prev.y }, t0: t };
  if (n.glide) {
    const w = t >= n.glide.t0 ? walkBetween(n.glide.from, cur, (t - n.glide.t0) / GLIDE_MIN) : null;
    if (w) { n.scene = w.scene; n.x = w.x; n.y = w.y; n.dir = w.dir; n.walking = w.scene !== 'none'; n.sleeping = false; }
    else n.glide = null;
  }
  n._last = n.scene === 'none' && n._virt ? { ...n._virt, t } : { scene: n.scene, x: n.x, y: n.y, t };
}
