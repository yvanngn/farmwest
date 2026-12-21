// 22/12 (l'utilisateur) : les bouteilles du Golden Richard. Certains jours, la mer en rejette une sur le sable, au port ou à la
// plage (même tirage pour tous) ; dedans, une lettre de l'équipage (jamais deux fois la même), à rapporter au musée. Logique pure.
import { BOUTEILLE_CHANCE, BOUTEILLE_ZONES, LETTRES, GOLDEN_TXT as T } from '../data/golden.js';
import { LAYOUTS, SOLID_TILES } from '../world/scenes.js';
import { rng } from '../world/map.js';
import { add } from './inventory.js';
import { gainPxp, XP } from './level.js';
import { fill } from '../data/messages.js';
import { museum } from './museum.js';
const jourN = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
const RIVAGES = {};
// Cases de sable juste au-dessus de l'eau
export function rivage(sc) {
  return (RIVAGES[sc] ||= (() => { const L = LAYOUTS[sc] || [], out = [];
    for (let y = 1; y < L.length - 1; y++) for (let x = 2; x < (L[y] || '').length - 2; x++) { const t = L[y][x]; if (t && t !== 'w' && t !== 'D' && !SOLID_TILES.includes(t) && L[y + 1] && L[y + 1][x] === 'w') out.push([x, y]); }
    return out; })());
}
const restantes = S => LETTRES.filter(l => !museum(S).found.includes(l.id));
// La bouteille du jour (ou null)
export function bouteilleDuJour(S) {
  const d = jourN(S), r = rng(d * 4421 + 5); if (r() >= BOUTEILLE_CHANCE || !restantes(S).length) return null;
  const sc = BOUTEILLE_ZONES[(r() * BOUTEILLE_ZONES.length) | 0], R = rivage(sc); if (!R.length) return null;
  const [x, y] = R[(r() * R.length) | 0]; if (S.golden && S.golden.jour === d) return null;   // déjà ramassée aujourd'hui
  return { sc, x, y };
}
export function goldenAct(g, tx, ty) {
  const S = g.S, b = bouteilleDuJour(S); if (!b || b.sc !== S.scene || Math.abs(b.x - tx) > 1 || Math.abs(b.y - ty) > 1) return null;
  S.golden = { jour: jourN(S) }; const L = restantes(S), l = L[(g.rnd() * L.length) | 0];
  museum(S).found.push(l.id); add(g, l.id, 1); gainPxp(g, XP.small * 3, 'golden'); g.bus.emit('sfx', 'levelup');
  g.bus.emit('toast', T.bouteille);
  g.bus.emit('say', { name: l.de, color: '#e8d8a8', lines: [fill(T.lettre, l), ...l.t] });
  if (!restantes(S).length) g.bus.emit('toast', T.toutes);
  return 'bouteille';
}
export function decorsGolden(S) { const b = bouteilleDuJour(S); return b && b.sc === S.scene ? [{ x: b.x + .5, y: b.y + .6, e: '🍾', petit: true }] : []; }
