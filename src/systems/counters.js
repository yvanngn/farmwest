// 27/11 (lot 4 du patch 0.3.0, [4] et [6], décisions de l'utilisateur) : les comptoirs. Un habitant à son comptoir n'est nulle
// part ailleurs ; on n'achète que s'il est derrière, aux heures d'ouverture : 9 h – 18 h, fermé le dimanche. Exceptions : Raoul
// (la halle, ses deux soirs) et Franck (coursier de nuit) ; la bibliothèque de Mary ouvre de 12 h à 23 h.
// Le magasin d'amélioration est supprimé. Logique pure.
import { SHOP_VENDOR, VENDOR_POS, agC, SHOP_V } from '../world/scenes.js';
import { ROUTINES } from '../data/routines.js';
import { walkBetween, WALK_MIN } from './npcwalk.js';
export const COUNTER_FROM = 9 * 60, COUNTER_TO = 18 * 60;
export const HOURS = { library: [12 * 60, 23 * 60], bakery: [7 * 60, 20 * 60], butcher: [10 * 60, 19 * 60], general: [9 * 60, 20 * 60], animals: [11 * 60, 18 * 60], sheriff: [10 * 60, 18 * 60], mairie: [10 * 60, 16 * 60] };   // 02/12 (l'utilisateur) ; les autres : 9 h – 18 h
export const SUNDAY_OPEN = { bakery: [7 * 60, 12 * 60] };   // 02/12 : la boulangerie ouvre le dimanche matin
const dayN = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
export const isSunday = S => (dayN(S) - 1) % 7 === 6;
export const hoursOf = shop => HOURS[shop] || [COUNTER_FROM, COUNTER_TO];
export const counterOpen = (S, shop) => { const [a, b] = isSunday(S) && SUNDAY_OPEN[shop] ? SUNDAY_OPEN[shop] : hoursOf(shop); return (!isSunday(S) || !!SUNDAY_OPEN[shop]) && S.minute >= a && S.minute < b; };
export const shopOfVendor = id => id === 'ivan' ? 'museum' : Object.keys(SHOP_VENDOR).find(k => SHOP_VENDOR[k] === id) || null;
const sceneOfShop = shop => shop === 'museum' ? 'musee_int' : 'shop_' + shop;   // 02/12 (soir) : Luna derrière le guichet de la mairie (shop_mairie)
const SPOT = { museum: agC('musee_int', { x: 10.5, y: 4.4 }), sheriff: agC('shop_sheriff', { x: 6.5, y: 3.6 }) };   // derrière le comptoir du musée ; Jojo devant son bureau
const VS = {}; const vSpot = shop => SHOP_V[shop] ? (VS[shop] ||= agC('shop_' + shop, { ...SHOP_V[shop] })) : null;   // 18/12 : derrière le comptoir de chaque boutique
export const IVAN_READ = agC('shop_library', { x: 13.5, y: 5.6 }), MARY_SPOT = agC('shop_library', { x: 5.5, y: 4.6 });   // 12/12 : sur le plan doublé   // à la bibliothèque : Ivan à une table, Mary derrière son comptoir
// Michou : 3 jours par semaine, il joue du ukulélé devant sa boutique ; dès qu'il nous voit, il rentre (pour la journée).
const hash = n => { n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); return ((n ^ (n >>> 13)) >>> 0); };
export const ukuleleDay = S => { const w = Math.floor((dayN(S) - 1) / 7), d = (dayN(S) - 1) % 7, days = new Set(); for (let k = 0; days.size < 3; k++) days.add(hash(w * 31 + k + 7) % 6); return days.has(d); };
export const michouOutside = (S, door) => ukuleleDay(S) && !['rain', 'storm', 'snow'].includes(S.weather) &&   // 07/12 : pas de ukulélé sous la pluie
 counterOpen(S, 'general') && (S.michouIn || 0) !== dayN(S) && !!door;
// Michou nous voit (en ville, à moins de 5 cases de sa porte) : il rentre. Renvoie true s'il vient de rentrer.
export function michouSees(S, door) {
  if (!michouOutside(S, door) || (S.scene || 'farm') !== 'town' || Math.hypot(S.x - door.x, S.y - door.y) > 5) return false;
  S.michouIn = dayN(S); return true;
}
// Placement : aux heures d'ouverture, le vendeur est à son comptoir (et seulement là). Renvoie true si placé.
// 04/12 (l'utilisateur : « j'ai parlé au forgeron qui a disparu ensuite ») : un vendeur hors de ses heures d'ouverture,
// mais dont la routine dit « travail », reste dans sa boutique (à l'arrière), au lieu de disparaître.
export function vendorSpot(n) {
  const shop = shopOfVendor(n.id); if (!shop) return null;
  return { scene: sceneOfShop(shop), ...(shop === 'library' ? MARY_SPOT : SPOT[shop] || vSpot(shop) || VENDOR_POS) };
}
// 24/12 (perf) : ouvert à telle minute, sans recopier toute la sauvegarde ({ ...S } à chaque image et pour chaque vendeur)
const openAt = (S, m, shop) => { const m0 = S.minute; S.minute = m; try { return counterOpen(S, shop); } finally { S.minute = m0; } };
export function placeAtCounter(n, S, door, awayOf = null) {
  const shop = shopOfVendor(n.id);
  const put = (scene, p, dir = 0) => { n.scene = scene; n.x = p.x; n.y = p.y; n.dir = dir; n.walking = false; n.sleeping = false; return true; };
  if (n.id === 'ivan' && !isSunday(S) && S.minute >= COUNTER_TO && S.minute < COUNTER_TO + WALK_MIN) { const w = walkBetween({ scene: sceneOfShop('museum'), ...SPOT.museum }, { scene: 'shop_library', ...IVAN_READ }, (S.minute - COUNTER_TO) / WALK_MIN); if (w) { n.scene = w.scene; n.x = w.x; n.y = w.y; n.dir = w.dir; n.walking = w.scene !== 'none'; n.sleeping = false; return true; } }   // 07/12 (l'utilisateur) : à 18 h, il va à pied du musée à la bibliothèque
  if (n.id === 'ivan' && !isSunday(S) && S.minute >= COUNTER_TO && S.minute < hoursOf('library')[1]) return put('shop_library', IVAN_READ, 1);
  if (n.id === 'ivan' && !isSunday(S) && S.minute >= hoursOf('library')[1] && S.minute < hoursOf('library')[1] + WALK_MIN) { const w = walkBetween({ scene: 'shop_library', ...IVAN_READ }, { scene: 'none', x: 0, y: 0 }, (S.minute - hoursOf('library')[1]) / WALK_MIN); if (w) { n.scene = w.scene; n.x = w.x; n.y = w.y; n.dir = w.dir; n.walking = w.scene !== 'none'; n.sleeping = false; return true; } }   // 04/12 : il sort par la porte   // le soir, il lit à la bibliothèque (pour Mary)
  // 01/12 (demande de l'utilisateur) : un vendeur n'apparaît pas d'un coup à l'ouverture (ni ne disparaît à la fermeture) : il entre par la porte de sa boutique et marche jusqu'à son comptoir (et inversement)
  if (shop && !(n.id === 'harry' && S.coopJob && !S.coopJob.done) && !(n.id === 'michou' && michouOutside(S, door))) {
    const [a, b] = isSunday(S) && SUNDAY_OPEN[shop] ? SUNDAY_OPEN[shop] : hoursOf(shop), sc = sceneOfShop(shop)   /* 24/12 : horaires du dimanche (Suzie rentre à pied à midi) */, spot = { scene: sc, ...(shop === 'library' ? MARY_SPOT : SPOT[shop] || vSpot(shop) || VENDOR_POS) }, away0 = awayOf && awayOf(), away = away0 && away0.scene !== 'none' ? away0 : { scene: 'none', x: 0, y: 0 };   // 04/12 : il part vers sa prochaine étape (ou en vient), pas vers nulle part
    const w = openAt(S, a, shop) && S.minute >= a && S.minute < a + WALK_MIN ? walkBetween(away, spot, (S.minute - a) / WALK_MIN)
      : openAt(S, b - 1, shop) && S.minute >= b && S.minute < b + WALK_MIN ? walkBetween(spot, away, (S.minute - b) / WALK_MIN) : null;
    if (w) { n.scene = w.scene; n.x = w.x; n.y = w.y; n.dir = w.dir; n.walking = w.scene !== 'none'; n.sleeping = false; return true; }
  }
  if (!shop || !counterOpen(S, shop)) return n.offDuty === 'none' && !ROUTINES[n.id] ? put('none', { x: 0, y: 0 }) : false;   // 27/11 (nuit) : avec une routine, il vit sa vie hors des heures d'ouverture
  if (n.id === 'harry' && S.coopJob && !S.coopJob.done) return false;   // Harry est sur le chantier du poulailler (dessiné là-bas)
  if (n.id === 'michou' && michouOutside(S, door)) { n.ukulele = true; return put('town', door); }
  n.ukulele = false;
  return put(sceneOfShop(shop), shop === 'library' ? MARY_SPOT : SPOT[shop] || vSpot(shop) || VENDOR_POS);
}
// Peut-on acheter à ce comptoir ? null si oui, sinon le message à afficher.
export function counterClosed(S, shop, npcs = {}) {
  if (shop === 'market') return '🔒 La halle est vide. Raoul le voyageur y vient deux soirs par semaine (voir le panneau d’affichage).';
  const [a, b] = hoursOf(shop), h = m => `${m / 60} h`;
  if (isSunday(S)) return `🔒 Fermé le dimanche. Reviens demain, entre ${h(a)} et ${h(b)}.`;
  if (!counterOpen(S, shop)) return `🔒 Fermé, reviens entre ${h(a)} et ${h(b)}.`;
  const id = shop === 'museum' ? 'ivan' : SHOP_VENDOR[shop], v = id && npcs[id];
  if (v && v.scene !== sceneOfShop(shop)) return `🔒 ${v.name} n’est pas là.`;
  return null;
}
