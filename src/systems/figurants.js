// 17/12 : figurants (data/figurants.js). Purs : tirés du jour et du lieu (tous les joueurs voient les mêmes), rien dans la sauvegarde.
import { FIGURANTS, FIG_LIEUX, FIG_PLACES, FIG_VITESSE, FIG_PAUSE } from '../data/figurants.js';
import { rng } from '../world/map.js';
import { townRecale, TOWN_STREET } from '../world/scenes.js';
// 18/12 : centre-ville resserré : les places écrites pour l'ancienne grande rue (rangées 22 à 27) passent sur la nouvelle
if (!FIG_PLACES.town._serre) { FIG_PLACES.town = FIG_PLACES.town.map(p => { const X = v => townRecale(v, 0).x, y = TOWN_STREET[0] + .3 + (p.y - 22.2) / 5.2 * 2.3;
  return p.a != null ? { ...p, a: X(p.a), b: X(p.b), y } : { ...p, x: X(p.x), y }; }); FIG_PLACES.town._serre = 1; }
import { isWet } from './weather.js';

const dayNum = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
const melange = (n, r) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
let memo = { k: '', l: [] };
function presents(S) {
  const sc = S.scene, d = dayNum(S), L = (FIG_LIEUX[sc] || []).findIndex(l => S.minute >= l.de && S.minute < l.a && !(l.dehors && isWet(S.weather)) && (!l.jour || (d - 1) % 7 + 1 === l.jour)); if (L < 0) return [];
  const k = sc + ':' + d + ':' + L; if (memo.k === k) return memo.l;
  const r = rng(d * 6151 + sc.length * 977 + L * 31 + 5), P = FIG_PLACES[sc], qui = melange(FIGURANTS.length, r), ou = melange(P.length, r);
  memo = { k, l: ou.slice(0, FIG_LIEUX[sc][L].n).map((p, i) => ({ ...P[p], look: FIGURANTS[qui[i % qui.length]], ph: r() })) }; return memo.l;
}
// now en ms : [{ look, x, y, dir, marche }]
export function figurants(S, now = 0) {
  return presents(S).map(f => {
    if (f.a == null) return { look: f.look, x: f.x, y: f.y, dir: f.dir, marche: false, fixe: true };
    const D = (f.b - f.a) / FIG_VITESSE, C = 2 * (D + FIG_PAUSE), t = (now / 1000 + f.ph * C) % C, aller = t < D + FIG_PAUSE, u = aller ? t : t - D - FIG_PAUSE, marche = u < D, q = Math.min(1, u / D);
    return { look: f.look, x: aller ? f.a + (f.b - f.a) * q : f.b - (f.b - f.a) * q, y: f.y, dir: marche ? aller ? 3 : 2 : 0, marche };
  });
}
