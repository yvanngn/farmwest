// 23/11 (demande de l'utilisateur) : Bynou, le petit chat de la famille d'Ed (Ed, Suzie, Jade). Il traîne devant la maison
// à étages du quartier le jour, et rentre le soir. On peut le caresser. Logique pure (position selon l'heure, sans hasard).
// 24/11 (demande de l'utilisateur) : on voit Jade courir après Bynou dans le quartier. Si on attrape Bynou pour elle (bouton
// d'action sur le chat pendant la course), elle nous donne du sucre ; une fois par jour.
import { JADE, JADE_BYNOU } from '../data/npcs.js';
import { add } from './inventory.js';
import { placeFete } from './fetes.js';
import { bynouCoup, placeBynou } from './coupsdemain.js';   // 17/12
import { MSG } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const BYNOU_HOME = { scene: 'quartier', x: 36.4, y: 17.2 };
export const CHASE_HOURS = [[600, 720], [900, 1020]];          // 💡 de 10 h à 12 h et de 15 h à 17 h
export const CHASE_LOOP = { x: 32.5, y: 18.6, rx: 4.5, ry: 2.2, lapMs: 7000 };   // le tour de la cour, devant la maison d'Ed
export const JADE_LAG = 1.1;                                   // Jade court un peu derrière (en radians sur le tour)
export const SUGAR_GIFT = 1;                                   // 25/11 (l'utilisateur) : 1 sucre
const dayIndex = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);

const enClasse = S => (dayIndex(S) - 1) % 7 < 5 && S.minute >= 600 && S.minute < 960;   // 07/12 : en semaine, Jade est à l'école de 10 h à 16 h
export const chasing = S => !bynouCoup(S) && !(S.bynou && S.bynou.caught === dayIndex(S)) && !enClasse(S) && !['rain', 'storm', 'snow'].includes(S.weather) && CHASE_HOURS.some(([a, b]) => S.minute >= a && S.minute < b);
const loopAt = a => ({ x: CHASE_LOOP.x + Math.cos(a) * CHASE_LOOP.rx, y: CHASE_LOOP.y + Math.sin(a) * CHASE_LOOP.ry });
const angle = now => (now / CHASE_LOOP.lapMs) * Math.PI * 2;

export function bynouPos(S, now = 0) {
  { const p = placeBynou(bynouCoup(S)); if (p) return { ...p, moving: false, f: false }; }   // 17/12 : coup de main : il n'est pas devant chez lui
  if (S.minute < 420 || S.minute >= 1260) return null;           // 💡 dehors de 7 h à 21 h
  if (chasing(S)) {   // il file autour de la cour, Jade à ses trousses
    const a = angle(now), p = loopAt(a);
    return { scene: BYNOU_HOME.scene, x: p.x, y: p.y, moving: true, f: -Math.sin(a) < 0, chase: true };
  }
  const t = (S.minute % 60) / 60, dx = Math.sin(t * Math.PI * 2) * 1.6;   // il fait les cent pas devant la maison
  return { scene: BYNOU_HOME.scene, x: BYNOU_HOME.x + dx, y: BYNOU_HOME.y, moving: Math.abs(Math.cos(t * Math.PI * 2)) > .3, f: Math.cos(t * Math.PI * 2) < 0 };
}
export function bynouAt(S, x, y, now = 0) { const p = bynouPos(S, now); return !!p && p.scene === (S.scene || 'farm') && Math.abs(p.x - (x + .5)) < .9 && Math.abs(p.y - (y + .5)) < .9; }

// Pendant la course, Jade sort de chez elle et suit Bynou autour de la cour.
export function jadeChase(g) {
  const S = g.S, n = g.npcs && g.npcs.jade; if (!n || !chasing(S) || (S.minute < 420 || S.minute >= 1260) || placeFete(S, 'jade')) return false;   // 07/12 : un jour de fête, elle est à la fête
  const now = g.now(), a = angle(now) - JADE_LAG, p = loopAt(a), q = loopAt(a + .05);
  n.scene = BYNOU_HOME.scene; n.x = p.x; n.y = p.y; n.walking = true; n.sleeping = false;
  const dx = q.x - p.x, dy = q.y - p.y; n.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0);
  return true;
}

export const BYNOU_LINES = ['🐈 Bynou ronronne et se frotte contre tes jambes.', '🐈 Bynou s’étire, puis te regarde d’un air important.', '🐈 Bynou miaule. Il a l’air d’attendre une caresse de plus.'];
export function petBynou(g) {
  const S = g.S;
  if (chasing(S)) {   // on l'attrape pour Jade
    S.bynou = { ...(S.bynou || {}), caught: dayIndex(S), times: ((S.bynou && S.bynou.times) || 0) + 1 };
    g.bus.emit('sfx', 'meow'); add(g, 'sucre', SUGAR_GIFT);
    g.bus.emit('say', { name: JADE.name, color: JADE.color, voice: JADE.voice, lines: JADE_BYNOU.merci });
    g.bus.emit('toast', MSG.bynou.jadeDonneSucre);
    return 'caught';
  }
  g.bus.emit('sfx', 'meow');
  g.bus.emit('toast', BYNOU_LINES[(S.minute / 7 | 0) % 3]);
  return 'bynou';
}
