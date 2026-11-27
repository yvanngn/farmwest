// 27/11 (lot 4 du patch 0.3.0, [4], réponses de l'utilisateur) : les comptoirs. Un habitant à son comptoir n'est nulle part
// ailleurs ; on n'achète que s'il est derrière, aux heures d'ouverture : 9 h – 18 h pour tous, fermé le dimanche, aucune exception
// (Raoul, à la halle le soir, reste à part : décision du 25/11). Logique pure.
import { SHOP_VENDOR, VENDOR_POS } from '../world/scenes.js';
export const COUNTER_FROM = 9 * 60, COUNTER_TO = 18 * 60;
const dayN = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
export const isSunday = S => (dayN(S) - 1) % 7 === 6;
export const counterOpen = S => !isSunday(S) && S.minute >= COUNTER_FROM && S.minute < COUNTER_TO;
export const shopOfVendor = id => Object.keys(SHOP_VENDOR).find(k => SHOP_VENDOR[k] === id) || null;
// Placement : pendant les heures d'ouverture, le vendeur est derrière son comptoir (et seulement là). Renvoie true si placé.
export function placeAtCounter(n, S) {
  const shop = shopOfVendor(n.id); if (!shop || !counterOpen(S)) return false;
  if (n.id === 'harry' && S.coopJob && !S.coopJob.done) return false;   // Harry est sur le chantier du poulailler (dessiné là-bas)
  n.scene = 'shop_' + shop; n.x = VENDOR_POS.x; n.y = VENDOR_POS.y; n.dir = 0; n.walking = false; n.sleeping = false; return true;
}
// Peut-on acheter à ce comptoir ? null si oui, sinon le message à afficher.
export function counterClosed(S, shop, npcs = {}) {
  if (isSunday(S)) return '🔒 Fermé le dimanche. Reviens demain, entre 9 h et 18 h.';
  if (!counterOpen(S)) return '🔒 Fermé, reviens entre 9 h et 18 h.';
  const id = SHOP_VENDOR[shop], v = id && npcs[id];
  if (v && v.scene !== 'shop_' + shop) return `🔒 ${v.name} n’est pas là.`;
  return null;
}
