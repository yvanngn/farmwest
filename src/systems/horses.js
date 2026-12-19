// 27/11 (lot 4 du patch 0.3.0, [13], demande de l'utilisateur) : les chevaux du ranch se déplacent naturellement : ils marchent,
// s'arrêtent pour brouter, repartent ailleurs (demi-tours compris), toujours dans l'enclos (jamais dans une clôture).
// Logique pure et déterministe : la position ne dépend que du cheval et du temps (le même pour tous les joueurs).
export const HORSE_PEN = { x0: 7.5, x1: 31, y0: 17.5, y1: 23.8 };   // intérieur de l'enclos (clôture x 5…33, y 15…25), marge d'une case
export const HORSES = [{ col: '#7a4a2a' }, { col: '#3a2a20' }, { col: '#c8a070' }, { col: '#7a4a2a' }];
export const HORSE_SPEED = .9, HORSE_SEG = 9;   // 💡 cases par seconde au pas ; durée d'un « trajet + broutage » (s)
const hash = n => { n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const spot = (i, k, P = HORSE_PEN) => { return { x: P.x0 + hash(i * 7919 + k * 31 + 1) * (P.x1 - P.x0), y: P.y0 + hash(i * 104729 + k * 17 + 2) * (P.y1 - P.y0) }; };
// { x, y, left (tourné vers la gauche), moving, grazing }. tSec : temps en secondes.
export function horseAt(i, tSec, pen = HORSE_PEN) {
  const t = tSec + i * 3.7, k = Math.floor(t / HORSE_SEG), u = t - k * HORSE_SEG;
  const a = spot(i, k, pen), b = spot(i, k + 1, pen), d = Math.hypot(b.x - a.x, b.y - a.y), walk = Math.min(HORSE_SEG * .7, d / HORSE_SPEED);
  const prev = spot(i, k - 1, pen), lastLeft = a.x < prev.x;
  if (u < walk) { const f = u / walk; return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, left: Math.abs(b.x - a.x) > .05 ? b.x < a.x : lastLeft, moving: true, grazing: false }; }
  return { x: b.x, y: b.y, left: Math.abs(b.x - a.x) > .05 ? b.x < a.x : lastLeft, moving: false, grazing: hash(i * 13 + k) < .7 };   // arrêt : il broute (le plus souvent) ou regarde autour
}
