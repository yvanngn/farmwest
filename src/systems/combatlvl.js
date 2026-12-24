// 24/12 (demande de l'utilisateur) : niveau de combat, à part du niveau du jeu (1 à 10), comme dans un RPG.
// Il monte avec l'XP gagnée en combattant ; chaque niveau donne +8 PV, +3 MP, +1 force, +1 défense (choix de l'utilisateur).
// L'arme ajoute sa force, l'armure sa défense (equip). Logique pure.
import { MSG, fill } from '../data/messages.js';
export const COMBAT_MAX = 10;
export const COMBAT_XP = [0, 0, 30, 80, 160, 270, 420, 620, 870, 1170, 1520];   // XP de combat pour atteindre chaque niveau 💡
export const PAR_NIVEAU = { hp: 8, mp: 3, force: 1, def: 1 };
export const combatXp = S => (S.combat && S.combat.xp) || 0;
export const combatLvl = S => { let n = 1; while (n < COMBAT_MAX && combatXp(S) >= COMBAT_XP[n + 1]) n++; return n; };
export const bonusForce = S => (combatLvl(S) - 1) * PAR_NIVEAU.force;
export const bonusDef = S => (combatLvl(S) - 1) * PAR_NIVEAU.def;
export const bonusMp = S => (combatLvl(S) - 1) * PAR_NIVEAU.mp;
// après un combat gagné : XP de combat ; à chaque niveau, PV et MP max montent tout de suite
export function gainCombat(g, xp) {
  const S = g.S, avant = combatLvl(S); (S.combat ||= { xp: 0 }).xp = combatXp(S) + Math.max(0, xp | 0);
  const apres = combatLvl(S);
  for (let n = avant; n < apres; n++) {
    S.maxHp = (S.maxHp || 100) + PAR_NIVEAU.hp; S.hp = Math.min(S.maxHp, (S.hp || 0) + PAR_NIVEAU.hp);
    if (S.magie && S.magie.on) { S.magie.max += PAR_NIVEAU.mp; S.magie.mana = Math.min(S.magie.max, S.magie.mana + PAR_NIVEAU.mp); }
  }
  if (apres > avant) { g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(MSG.combat.niveau, { n: apres, ...PAR_NIVEAU })); }
  return apres > avant;
}
