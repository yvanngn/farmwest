import { BAT_FERMES } from '../data/batiments.js';
import { doorAt, tileAt, SHOP_OF, TOWN_B, SCENES, townDoorX } from '../world/scenes.js';
import { TOWN_BAT, batSprite, decorH, decor, BAT_W, batWidth } from '../render/decors.js';
// 30/11 (soir) : toucher une entrée (porte, façade d'un magasin, y compris la partie du dessin qui dépasse du plan) : on y va et on entre tout de suite, même au joystick
// Entrées touchables : voir input.js
export function entranceTile(sc, tx, ty) {
  if (doorAt(sc, tx, ty)) return { tx, ty };
  if (sc === 'gare') { const t = tileAt(sc, tx, ty); return t === 'G' || (tx >= 6 && tx <= 13 && ty >= 0 && ty <= 4) ? { tx: 10, ty: 4 } : null; }   // 01/12 : la porte du bâtiment de la gare
  if (sc !== 'town') return null;
  const t = tileAt(sc, tx, ty);
  let k = SHOP_OF[t] || BAT_FERMES[t] ? t : null;
  // 12/12 : la rangée juste devant la porte (le pas de la porte, le bas de l'escalier de la mairie) entre aussi
  if (!k) for (const q of Object.keys(TOWN_B)) { const b = TOWN_B[q]; if ((SHOP_OF[q] || BAT_FERMES[q]) && ty === b.y + b.h && Math.abs(tx - townDoorX(b)) <= 1) { k = q; break; } }
  if (!k) {
    const px = (tx + .5) * 16, py = (ty + .5) * 16;
    for (const q of [...Object.keys(TOWN_BAT), 'R']) {
      const b = TOWN_B[q], n = q === 'R' ? (decor('saloon') ? 'saloon' : null) : batSprite(q); if (!b || !n) continue;
      const W = q === 'R' ? 270 : batWidth(q, b), bot = (b.y + b.h) * 16 + 7;
      // 12/12 (l'utilisateur : « la mairie, où je dois appuyer pour rentrer ») : l'escalier et le pas de la porte dépassent d'un pixel sous le plan
      // du bâtiment ; toucher la rangée devant la porte (à deux cases près (largeur de l'escalier)) entre aussi, au lieu de ne rien faire
      const devantPorte = Math.abs(tx - townDoorX(b)) <= 2 ? 9 : 0;
      if (Math.abs(px - (b.x + b.w / 2) * 16) <= W / 2 && py <= bot + devantPorte && py >= bot - decorH(n, W)) { k = q; break; }
    }
  }
  if (!k) return null;
  const b = TOWN_B[k];
  if (SHOP_OF[k] || BAT_FERMES[k]) return { tx: townDoorX(b), ty: b.y + b.h - 1 };
  // 08/12 (l'utilisateur : « certains bâtiments on y entre, d'autres il faut appuyer sur action ») : tout bâtiment qui a une
  // porte (restaurant, bar, école…) s'ouvre en la touchant, comme les magasins
  const d = (SCENES.town.doors || []).find(o => o.x >= b.x && o.x < b.x + b.w && o.y >= b.y && o.y < b.y + b.h);
  return d ? { tx: d.x, ty: d.y } : null;
}

// 12/12 (l'utilisateur : « la mairie n'est pas accessible en entrant direct ») : en marchant contre la façade d'un commerce du centre-ville, on entre (comme pour une porte)
// 12/12 (suite : « tu as fait du zèle, j'entre dans la forge par l'enclume ») : seulement en marchant vers la porte : rangée du bas du bâtiment,
// à une case au plus de la porte (3 cases de large) ; jamais par les côtés ni par le haut.
export function marcheEntre(sc, tx, ty) {
  if (sc !== 'town') return null;
  for (const q of Object.keys(TOWN_B)) { const b = TOWN_B[q], dx = townDoorX(b);
    if (ty !== b.y + b.h - 1 || Math.abs(tx - dx) > 1) continue;
    if (SHOP_OF[q]) return { tx: dx, ty };
    const d = (SCENES.town.doors || []).find(o => o.x >= b.x && o.x < b.x + b.w && o.y >= b.y && o.y < b.y + b.h); if (d) return { tx: d.x, ty: d.y };
  }
  return null;
}
