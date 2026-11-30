// 30/11 (demande de l'utilisateur) : onglet « 💰 Prix » de l'éditeur commun (window.COMMON, option `prix`). Le service commun ne connaît pas
// les objets : farmwest lui donne la liste (id, nom, prix d'origine) et applique les prix modifiés à ITEMS. Hors de S : c'est de la donnée du build.
import { ITEMS } from '../data/items.js';

/** Prix d'origine du build, relevés avant toute modification venue du serveur. */
export const PRIX_ORIGINE = Object.fromEntries(Object.entries(ITEMS).filter(([, it]) => typeof it.p === 'number').map(([id, it]) => [id, it.p]));

/** Applique un prix modifié (null : retour au prix d'origine). */
export function appliquerPrix(id, p) {
  if (!ITEMS[id] || !(id in PRIX_ORIGINE)) return false;
  ITEMS[id].p = typeof p === 'number' && Number.isFinite(p) && p >= 0 ? p : PRIX_ORIGINE[id];
  return true;
}
export function appliquerTousPrix(prix) { let n = 0; for (const [id, p] of Object.entries(prix || {})) if (appliquerPrix(id, p)) n++; return n; }

/** Liste pour l'éditeur : un objet par ligne, avec son prix d'origine et son icône (émoji de secours). */
export const objetsPrix = () => Object.keys(PRIX_ORIGINE).map(id => ({ id, nom: ITEMS[id].n, prix: PRIX_ORIGINE[id], icone: ITEMS[id].i }));
