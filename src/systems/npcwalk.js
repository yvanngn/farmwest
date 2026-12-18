// 27/11 (nuit, chantier « Habitants vivants », lot 2) : un habitant ne saute plus d'un lieu à l'autre, il y marche.
// Quand sa routine change de lieu, il met WALK_MIN minutes de jeu : la première moitié, il va de sa place à la porte de
// la zone ; la seconde, il entre par la porte de la nouvelle zone et va jusqu'à sa place (même zone : tout le trajet).
// Les trajets suivent les cases libres (recherche en largeur), et sont gardés en cache. Logique pure, fonction de l'heure.
import { isSolid } from '../world/map.js';
import { SCENES, LAYOUTS } from '../world/scenes.js';
import { FARM_LINKS } from '../data/buildings.js';
import { CFG } from '../config.js';

export const WALK_MIN = 24;   // 💡 minutes de jeu pour aller d'un lieu à l'autre
const CACHE = new Map();
let foretVue = null;   // 07/12 : le labyrinthe change chaque semaine : les trajets gardés ne valent plus
const sizeOf = sc => LAYOUTS[sc] ? [LAYOUTS[sc][0].length, LAYOUTS[sc].length] : sc === 'farm' ? [CFG.W, CFG.H] : null;   // 07/12 : la ferme aussi (on la traverse pour aller à la clairière)
// Trajet de case en case de a à b (centres de cases) ; [a, b] si on ne trouve pas.
export function scenePath(sc, a, b) {
  const sz = sizeOf(sc), ax = Math.floor(a.x), ay = Math.floor(a.y), bx = Math.floor(b.x), by = Math.floor(b.y);
  if (LAYOUTS.foret !== foretVue) { foretVue = LAYOUTS.foret; CACHE.clear(); }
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
    // 18/12 (l'utilisateur : « un habitant traverse les bâtiments ») : arrivée injoignable → on va jusqu'à la case joignable la plus proche
    let fin = goal; if (!prev.has(goal) && SCENES[sc] && SCENES[sc].outdoor) {   // (dedans, derrière un comptoir : on garde la ligne droite)
      let best = Infinity; for (const k of prev.keys()) { const d = Math.hypot(k % W - bx, Math.floor(k / W) - by); if (d < best) { best = d; fin = k; } } }
    if (prev.has(fin)) {
      const cells = []; for (let k = fin; k !== -1; k = prev.get(k)) cells.push({ x: k % W + .5, y: Math.floor(k / W) + .6 });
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
// 07/12 : les portes « lot » (retour à la ferme) et « edge:N/S/E/W » (bords de la ferme principale) comptent aussi dans le réseau
// (avant, la clairière, la forêt et le sentier étaient hors réseau : on partait par la 1re porte de la zone, celle de l'école en ville).
export const cible = t => !t ? null : t === 'lot' ? 'farm' : t.startsWith('edge:') ? (typeof FARM_LINKS[0][t.slice(5)] === 'string' ? FARM_LINKS[0][t.slice(5)] : null) : t;
const voisins = sc => [...new Set(((SCENES[sc] && SCENES[sc].doors) || []).map(d => cible(d.to)).filter(t => t && SCENES[t]))];
const VERS = new Map();
export function porteVers(sc, other) {
  const k = sc + '>' + other; if (VERS.has(k)) return VERS.get(k);
  const prev = new Map([[sc, null]]), q = [sc]; let hop = null;
  while (q.length && !hop) { const z = q.shift(); for (const v of voisins(z)) { if (prev.has(v)) continue; prev.set(v, z); if (v === other) { let x = v; while (prev.get(x) !== sc) x = prev.get(x); hop = x; break; } q.push(v); } }
  VERS.set(k, hop); return hop;
}
export function doorOf(sc, other, pres = null) {
  const D = (SCENES[sc] && SCENES[sc].doors) || []; if (!D.length) return null;
  const hop = D.some(o => cible(o.to) === other) ? other : porteVers(sc, other);
  // 07/12 (l'utilisateur) : la route la plus rapide : parmi les portes qui mènent au bon endroit, la plus proche ; sans route connue
  // (il rentre « nulle part », chez lui hors carte), la porte la plus proche de lui plutôt que la 1re de la liste
  const proche = L => !pres || L.length < 2 ? L[0] : L.reduce((a, o) => Math.hypot(o.x - pres.x, o.y - pres.y) < Math.hypot(a.x - pres.x, a.y - pres.y) ? o : a);
  const bonnes = D.filter(o => cible(o.to) === (hop || other)), sz = sizeOf(sc);
  const dehors = D.filter(o => { const t = cible(o.to); return SCENES[t] && (SCENES[t].outdoor || t === 'farm' || t === 'town'); });   // vers une autre zone dehors (pas dans une boutique ni chez le héros)
  const d = bonnes.length ? proche(bonnes) : proche(dehors.length ? dehors : D);
  return { x: Math.min(d.x, sz ? sz[0] - 1 : d.x) + .5, y: Math.min(d.y, sz ? sz[1] - 1 : d.y) + .5 };
}
function along(pts, t) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); L.push(l); tot += l; }
  let d = Math.max(0, Math.min(1, t)) * tot;
  for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const f = L[i] ? Math.min(1, d / L[i]) : 1, a = pts[i], b = pts[i + 1], dx = b.x - a.x, dy = b.y - a.y;
    return { x: a.x + dx * f, y: a.y + dy * f, dir: Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0) }; } d -= L[i]; }
  return { ...pts[pts.length - 1], dir: 0 };
}
// 07/12 (l'utilisateur : « qu'il trouve la route la plus rapide ») : la suite des zones à traverser (le moins de zones possible)
const CHEMINS = new Map();
export function cheminZones(a, b) {
  const k = a + '>' + b; if (CHEMINS.has(k)) return CHEMINS.get(k);
  const prev = new Map([[a, null]]), q = [a]; let out = null;
  while (q.length && !out) { const z = q.shift(); if (z === b) { out = []; for (let x = b; x != null; x = prev.get(x)) out.unshift(x); break; } for (const v of voisins(z)) if (!prev.has(v)) { prev.set(v, z); q.push(v); } }
  CHEMINS.set(k, out); return out;
}
// Les morceaux du trajet, zone par zone (porte d'entrée → porte de sortie), avec leur longueur ; null si pas de route connue.
const LONG = pts => { let l = 0; for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); return l; };
export function morceaux(from, to) {
  if (!from || !to || from.scene === 'none' || to.scene === 'none' || !sizeOf(from.scene) || !sizeOf(to.scene)) return null;
  const Z = from.scene === to.scene ? [from.scene] : cheminZones(from.scene, to.scene); if (!Z || Z.some(z => !sizeOf(z))) return null;
  const out = []; let a = from;
  Z.forEach((sc, i) => { if (i) a = doorOf(sc, Z[i - 1], out[i - 1] && out[i - 1].b); const b = i < Z.length - 1 ? doorOf(sc, Z[i + 1], a) : to; if (!a || !b) return; const p = scenePath(sc, a, b); out.push({ sc, a, b, p, l: Math.max(.5, LONG(p)) }); });
  return out.length === Z.length ? out : null;
}
// 07/12 (l'utilisateur : Lony marche au pas de l'école au buisson) : durée du trajet au pas, en minutes de jeu (au moins WALK_MIN)
export const PAS = 2;   // 💡 cases par minute de jeu (≈ 2,6 cases par seconde)
export function trajetMin(from, to) { const M = morceaux(from, to); return M ? Math.max(WALK_MIN, Math.ceil(M.reduce((s, m) => s + m.l, 0) / PAS)) : WALK_MIN; }
// Où est l'habitant pendant le trajet de from (lieu précis {scene, x, y}) à to, à l'avancement u (0 → 1) ? null : arrivé.
export function walkBetween(from, to, u) {
  if (u >= 1 || !from || !to) return null;
  const same = from.scene === to.scene && from.scene !== 'none';
  if (same) { const p = along(scenePath(from.scene, from, to), u); return { scene: from.scene, ...p }; }
  { const M = morceaux(from, to);   // 07/12 : on traverse chaque zone du chemin (on le voit passer), au lieu de sauter d'une porte à l'autre
    if (M) { let d = Math.max(0, u) * M.reduce((s, m) => s + m.l, 0); for (const m of M) { if (d <= m.l || m === M[M.length - 1]) return { scene: m.sc, ...along(m.p, Math.min(1, d / m.l)) }; d -= m.l; } } }
  if (u < .5) {   // il quitte sa zone par la porte
    if (from.scene === 'none' || !sizeOf(from.scene)) return { scene: 'none', x: 0, y: 0, dir: 0 };
    const door = doorOf(from.scene, to.scene, from); if (!door) return { scene: 'none', x: 0, y: 0, dir: 0 };
    return { scene: from.scene, ...along(scenePath(from.scene, from, door), u * 2) };
  }
  if (to.scene === 'none' || !sizeOf(to.scene)) return { scene: 'none', x: 0, y: 0, dir: 0 };
  const door = doorOf(to.scene, from.scene, to); if (!door) return null;
  return { scene: to.scene, ...along(scenePath(to.scene, door, to), (u - .5) * 2) };
}
// 03/12 (patch 0.6.0, lot 3, demande de l'utilisateur) : plus de téléportation. Si un habitant changerait d'endroit d'un coup
// (fin d'une scène, fin de l'étal, changement de routine sans trajet), il y va à pied, vite (GLIDE_MIN minutes de jeu).
export const GLIDE_MIN = 8;   // 💡 ≈ 6 s
// 07/12 (soir, l'utilisateur : « ils avancent en saccade ») : la place ne change qu'une fois par minute de jeu ; en marche, on
// glisse entre la place de cette minute et celle de la suivante (placeNext), selon la fraction de minute écoulée.
// 12/12 (l'utilisateur : « Igor va à la fête du Maire en saccade ») : placeSmooth place l'habitant, puis finSmooth (appelé APRÈS les placements
// imposés : fête, Maire au ranch, Franck au saloon, Jade, visite d'Igor) décide de la marche ; la marche suit l'horloge réelle (tr, en minutes),
// pour avancer même quand le temps du jeu est en pause (fête au ranch). Sans finSmooth (tests), placeSmooth fait tout comme avant.
export function placeSmooth(n, t, place, placeNext, tr) {
  n._virt = null; place();
  { const f = t - Math.floor(t);
    if (placeNext && n.walking && f > 0) {
      const A = { scene: n.scene, x: n.x, y: n.y }, keep = { ...n }; placeNext();
      const B = { scene: n.scene, x: n.x, y: n.y, walking: n.walking }; Object.assign(n, keep);
      if (B.walking && B.scene === A.scene && Math.hypot(B.x - A.x, B.y - A.y) < 60) { n.x = A.x + (B.x - A.x) * f; n.y = A.y + (B.y - A.y) * f; }
    } }
  if (tr === undefined) finSmooth(n, t);
}
// 18/12 : la ligne droite seulement si rien de plein ne la coupe (sinon, le chemin case par case)
const libre = (A, B) => { const S0 = { scene: A.scene, objs: {} }, n = Math.ceil(Math.hypot(B.x - A.x, B.y - A.y) * 3); for (let i = 1; i < n; i++) { const x = A.x + (B.x - A.x) * i / n, y = A.y + (B.y - A.y) * i / n; if (isSolid(S0, Math.floor(x), Math.floor(y))) return false; } return true; };
const droit = (A, B, u) => A.scene === B.scene ? { scene: B.scene, x: A.x + (B.x - A.x) * u, y: A.y + (B.y - A.y) * u, dir: Math.abs(B.x - A.x) > Math.abs(B.y - A.y) ? (B.x > A.x ? 3 : 2) : (B.y > A.y ? 0 : 1) } : null;
// court trajet dans la même zone : en ligne droite (le chemin case par case partirait du centre d'une case : petit saut)
const glisse = (A, B, u) => { const d = A.scene === B.scene ? Math.hypot(B.x - A.x, B.y - A.y) : Infinity;
  if (d < 6 && libre(A, B)) return droit(A, B, u); if (d < 6) { const p = along(scenePath(A.scene, A, B), u); return { scene: A.scene, ...p }; } const w = walkBetween(A, B, u); if (w && A.scene === B.scene && u < .1 && Math.hypot(w.x - A.x, w.y - A.y) > 1) return droit(A, B, u); return w || droit(A, B, u); };
// trajet entre zones : à 6 cases par minute de jeu (3 fois le pas), au moins GLIDE_MIN, 40 min au plus
const longTrajet = (A, B) => { const M = morceaux(A, B); return M ? Math.min(40, Math.max(GLIDE_MIN, M.reduce((s, m) => s + m.l, 0) / 6)) : GLIDE_MIN; };
export function finSmooth(n, t, tr = t) {
  const prev = n._last;
  const cur = { scene: n.scene, x: n.x, y: n.y };
  // 12/12 (audit des routines) : tout saut se rattrape à pied — même en marche (changement de tronçon, porte d'arrivée, début d'une fête…) ;
  // un changement de zone en marche n'est normal que près d'une porte de la zone d'arrivée. Durée : 4 cases par minute de jeu, GLIDE_MIN au plus.
  if (n.glide && prev && n.glide.vers !== cur.scene) n.glide = null;   // la destination a changé de zone en route : on repart d'où il est
  if (prev && !n.glide && prev.scene !== 'none' && cur.scene !== 'none' && tr - prev.t >= 0 && tr - prev.t < 5) {
    const d = prev.scene === cur.scene ? Math.hypot(prev.x - cur.x, prev.y - cur.y) : Infinity;
    const porte = prev.scene !== cur.scene && n.walking && ((SCENES[cur.scene] || {}).doors || []).some(o => Math.hypot(o.x + .5 - cur.x, o.y + .5 - cur.y) < 4);
    if ((d > (n.walking ? 1.2 : 2) && d < Infinity) || (d === Infinity && !porte)) n.glide = { from: { scene: prev.scene, x: prev.x, y: prev.y }, vers: cur.scene, to: { ...cur }, t0: tr, dur: d < Infinity ? Math.min(GLIDE_MIN, Math.max(.5, d / 4)) : longTrajet(prev, cur) };
  }
  if (n.glide) {
    const fin = n.glide.t0 + (n.glide.dur || GLIDE_MIN), u = (tr - n.glide.t0) / (n.glide.dur || GLIDE_MIN);
    // même zone : on rattrape petit à petit depuis la position affichée (la cible peut bouger : jamais de saut)
    const ecart = prev && prev.scene === cur.scene ? Math.hypot(cur.x - prev.x, cur.y - prev.y) : Infinity;   // fini seulement une fois rattrapé (sinon : petit saut final)
    const w = u >= 0 && (u < 1 || (ecart > .3 && ecart < Infinity)) ? (ecart < Infinity ? droit(prev, cur, Math.min(1, Math.max(0, tr - prev.t) / Math.max(.5, fin - prev.t), 20 * Math.max(0, tr - prev.t) / Math.max(.01, ecart)))   /* 20 cases par minute au plus */ : glisse(n.glide.from, n.glide.to || cur, Math.min(u, .999))) : null;   // entre zones : vers le point visé au départ (le chemin ne change pas en route)   // pas de chemin connu : en ligne droite, jamais de saut   // au-delà : arrivé (jamais bloqué en route)
    if (w && !(w.scene === cur.scene && Math.hypot(w.x - cur.x, w.y - cur.y) < .05)) { n.scene = w.scene; n.x = w.x; n.y = w.y; n.dir = w.dir; n.walking = w.scene !== 'none'; n.sleeping = false; }
    else if (w) n.glide = null;   // rattrapé : il reprend sa place (et sa pose)
    else n.glide = null;
  }
  n._last = n.scene === 'none' && n._virt ? { ...n._virt, t: tr } : { scene: n.scene, x: n.x, y: n.y, t: tr };
}
