// 29/11 (demande de l'utilisateur) : la plage : chaque jour, des coquillages (2 sortes) et des crabes sur le sable ; on les ramasse
// en marchant dessus ou en les touchant. Les crabes se grillent au feu. Logique pure : g.rnd(), g.bus.emit.
import { LAYOUTS } from '../world/scenes.js';
import { key } from '../world/map.js';
import { add } from './inventory.js';
import { gainPxp, XP } from './level.js';

export const BEACH_DAILY = { shell_spiral: 7, shell_fan: 6, crab: 5 };   // 💡 nombre par jour
export const BEACH_NAMES = { shell_spiral: 'Un coquillage spirale', shell_fan: 'Une coquille en éventail', crab: 'Un crabe' };
const sand = (L, x, y) => L[y] && 'sa'.includes(L[y][x] || '.');

export function ensureBeach(g) {
  const S = g.S, day = S.year + '-' + S.season + '-' + S.day, P = (S.plage ||= { day: null, loot: {} });
  if (P.day === day) return P.loot;
  const L = LAYOUTS.plage, out = {}, H = L.length, W = L[0].length;
  for (const [id, n] of Object.entries(BEACH_DAILY)) {
    for (let tries = 0, k = 0; k < n && tries < 400; tries++) {
      const x = 2 + (g.rnd() * (W - 4) | 0), y = (id === 'crab' ? 11 : 1) + (g.rnd() * (H - (id === 'crab' ? 11 : 1)) | 0), kk = key(x, y);
      if (!sand(L, x, y) || out[kk] || (id === 'crab' && y < 11)) continue;   // les crabes restent sur la plage du bas (près de l'eau)
      out[kk] = id; k++;
    }
  }
  P.day = day; P.loot = out;
  return out;
}
export function pickBeach(g, x, y) {
  const S = g.S, k = key(x, y), id = S.plage && S.plage.loot && S.plage.loot[k];
  if (!id) return null;
  delete S.plage.loot[k]; add(g, id, 1); gainPxp(g, XP.small, 'beach');
  g.bus.emit('sfx', 'collect'); g.bus.emit('pop', { t: id === 'crab' ? '+🦀' : '+🐚', x, y });
  return id;
}
