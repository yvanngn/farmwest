// 26/11 (demande de l'utilisateur) : en partie à plusieurs, qui joue sur cette carte — sa ferme, son argent, son XP, son
// niveau et sa dernière connexion. Logique pure : les lignes viennent du serveur (game_players), la présence de g.others.
import { levelOf } from './level.js';
import { FARM_LOTS } from '../data/buildings.js';

export const farmLabel = (lot, name) => name ? `Ferme de ${name}` : (FARM_LOTS[lot] || {}).n || 'Ferme';
// Depuis combien de temps (texte court).
export function since(ms, now) {
  if (ms == null) return 'jamais';
  const m = Math.max(0, Math.round((now - ms) / 60000));
  if (m < 2) return 'à l’instant'; if (m < 60) return `il y a ${m} min`;
  const h = Math.round(m / 60); if (h < 24) return `il y a ${h} h`;
  const d = Math.round(h / 24); return d < 2 ? 'hier' : `il y a ${d} jours`;
}
// rows : [{ name, lot, money, pxp, seen }] ; me : mon état (chiffres à jour) ; others : joueurs connectés (présence).
export function playerRows(rows, me, others, now) {
  const on = new Set(Object.values(others || {}).map(o => o.name)), out = (rows || []).map(r => {
    const self = r.name === me.name, money = self ? me.money : r.money, pxp = self ? me.pxp : r.pxp;
    return { name: r.name, self, lot: r.lot, farm: r.lot == null ? 'Ferme pas encore choisie' : farmLabel(r.lot, r.name),
      money: money == null ? null : Math.round(money), pxp: pxp == null ? null : Math.round(pxp), level: pxp == null ? null : levelOf(pxp),   // (même numéro que la barre d'XP)
      online: self || on.has(r.name), seen: self ? 'en ligne' : on.has(r.name) ? 'en ligne' : since(r.seen, now) };
  });
  return out.sort((a, b) => (b.self - a.self) || (b.online - a.online) || a.name.localeCompare(b.name, 'fr'));
}
