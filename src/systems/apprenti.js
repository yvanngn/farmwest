// 21/12 (l'utilisateur) : l'apprenti d'Ed. Après son service du matin au bar, il va au port, se pose sur son transat tout
// l'après-midi, puis vers 18 h prend sa barque (on ne peut pas s'en servir) et s'en va vers le sud. Logique pure.
import { edMiTemps } from './ed2.js';
export const TRANSAT = { x: 30, y: 7 };        // 💡 sur le quai du port
export const BARQUE = { x: 20.2, y: 15.2 };    // 💡 amarrée au bout du ponton du milieu
export const DEPART = 1095, NAVIGUE = 45;      // 18 h 15 : il embarque ; 45 min pour sortir par le sud 💡
const jourN = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
export const apprentiTravaille = S => edMiTemps(S) && (jourN(S) - 1) % 7 !== 0;   // pas le lundi (Ed au repos, le bar fermé le matin)
// la barque : amarrée jusqu'au départ, puis elle descend vers le sud avec lui ; null quand elle est partie
export function apprentiBarque(S) {
  if (!apprentiTravaille(S)) return null;
  const m = S.minute ?? 0; if (m < DEPART) return { ...BARQUE, avec: false };
  const t = (m - DEPART) / NAVIGUE; if (t >= 1) return null;
  return { x: BARQUE.x + t * 1.5, y: BARQUE.y + t * 6, avec: true };
}
export const parasolOuvert = S => S.weather === 'rain' || S.weather === 'storm' || S.weather === 'snow';   // 21/12 (l'utilisateur) : sous la pluie, il reste, parasol ouvert
