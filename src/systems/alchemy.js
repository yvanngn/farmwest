import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)
// 25/11 (demande de l'utilisateur) — niveau 9 : l'alchimie avec Luna. Un courrier de Luna invite le joueur ;
// en lui parlant, elle apprend la première potion, à préparer au chaudron. Les potions donnent des effets
// temporaires (en minutes réelles) qui se cumulent. Logique pure.
export const ALCHEMY_LEVEL = 9;
export const POTION_MS = 15 * 60 * 1000;   // 15 minutes réelles
export const POTIONS = { potion_vie: { hp: 20 } };   // 💡 +20 PV max par potion
export const LUNA_MAIL = [
  "« Coucou ! C'est Luna.",
  "Tu ne le sais pas, mais avant d'arriver à Farmwest, j'ai appris l'alchimie avec ma grand-mère.",
  "Passe me voir au quartier : je t'apprendrai à préparer des potions dans ton chaudron. — Luna »"
];
export const LUNA_TEACH = [
  "Te voilà ! Assieds-toi, je vais te montrer.",
  "La potion de vie : trois pâquerettes et deux bûches de bois dans ton chaudron. Le bois donne la force, les fleurs la douceur.",
  "Bois-la et tu tiendras mieux les coups pendant un quart d'heure. Et si tu en bois plusieurs… les effets s'additionnent !"
];
export function lunaTalk(g, n) {
  const S = g.S;
  if (!(S.mail && S.mail.lunaRead) || (S.recipes || []).includes('potion_vie')) return false;
  S.recipes = [...(S.recipes || []), 'potion_vie'];
  g.bus.emit('say', { name: n.name, title: n.title, color: n.color, voice: n.voice, lines: LUNA_TEACH, onEnd: () => { g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.alchemy.nouvelleRecettePotion); } });
  return true;
}
// Boire une potion : un effet de plus dans S.buffs (cumulable).
export function drinkPotion(g, id) {
  const P = POTIONS[id]; if (!P) return false;
  const S = g.S; (S.buffs ||= []).push({ id, hp: P.hp || 0, left: POTION_MS });
  S.maxHp += P.hp || 0; S.hp += P.hp || 0;
  g.bus.emit('toast', fill(MSG.alchemy.maxPendantMinutes, { hp: P.hp, buffs: S.buffs.length, buffs2: S.buffs.length > 1 ? 's' : '' }));
  return true;
}
export function buffTick(g, dtMs) {
  const S = g.S; if (!S.buffs || !S.buffs.length) return;
  for (const b of S.buffs) b.left -= dtMs;
  const done = S.buffs.filter(b => b.left <= 0); if (!done.length) return;
  S.buffs = S.buffs.filter(b => b.left > 0);
  for (const b of done) { S.maxHp -= b.hp; S.hp = Math.min(S.hp, S.maxHp); }
  g.bus.emit('toast', MSG.alchemy.effetUnePotion);
}
