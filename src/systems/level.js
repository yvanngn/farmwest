import { ITEMS } from '../data/items.js';
import { QUETE_AMI, QUETE_PTS } from '../data/amitie.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)
// Lot 8 : expérience (XP) et niveaux du joueur. Logique pure (pas de DOM) ; l'XP vit dans S.pxp.
// Gains (demande de l'utilisateur) : 1 XP par petit objet cassé (arbre, caillou), fleur ou champignon cueilli ;
// 5 XP par objet fabriqué ; plusieurs dizaines par quête résolue, plus pour une quête principale.
// Niveaux : le niveau 1 vient vite, puis la courbe est exponentielle ; niveau 10 maximum pour l'instant.
export const MAX_LEVEL = 12;   // 25/11 : 11 (vitesse) et 12 (zoo)
export const LEVEL_CAP = 10;   // 25/11 (l'utilisateur) : on ne dépasse pas le niveau 10 pour l'instant (11 et 12 sont prêts)
export const XP = { small: 1, craft: 5, quest: 32, questMain: 80, step: 8, daily: 25, fete: 32 };   // 25/11 (l'utilisateur) : quêtes un peu moins généreuses (−20 %)   // 24/11 : la fête d'accueil rapporte comme une petite quête (40), pas comme une quête principale (100)   // 💡 quêtes : 40 / 100, étape d'une quête principale 10, quête du jour 30
// XP totale pour atteindre chaque niveau : LEVELS[n] (LEVELS[0] = 0). Niveau 1 en 10 XP, niveau 2 à la fin du 1er jour (100),
// niveau 3 pas avant le 4e jour (350) — 24/11. 25/11 (demande de l'utilisateur) : niveau 10 vers le 100e jour pour un joueur
// moyen (tools/simulate.mjs : ≈ 60 XP par jour une fois lancé) ; les écarts grandissent à chaque niveau.
export const EARLY_LEVELS = [0, 30, 240, 560];   // 13/12 (l'utilisateur : « pas niveau 2 dès le 1er jour, trop d'infos ») : avant 160 / 420   // 25/11 (l'utilisateur) : plus d'XP par niveau au début (on ne passe plus niveau 2 en 2 minutes)
export const LEVELS = [...EARLY_LEVELS, 820, 1100, 1520, 2120, 2880, 3920, 5280, 7380, 9980];   // 04/12 (décision de l'utilisateur) : XP à gagner pour les niveaux 6 à 10 × 0,8 (avant 1600, 2350, 3300, 4600, 6300 ; 11 et 12 gardent leurs écarts : 7380, 9980)   // niveaux 11 et 12 (validés le 25/11)
export function levelOf(xp) { let n = 0; while (n < Math.min(MAX_LEVEL, LEVEL_CAP) && (xp || 0) >= LEVELS[n + 1]) n++; return n; }
export const level = S => levelOf(S.pxp || 0);
// Barre d'XP : progression vers le niveau suivant (0 → 1), pleine au niveau maximum.
export function xpBar(S) {
  const xp = S.pxp || 0, n = levelOf(xp);
  if (n >= Math.min(MAX_LEVEL, LEVEL_CAP)) return { level: n, cur: xp - LEVELS[n], need: 0, p: 1 };
  const cur = xp - LEVELS[n], need = LEVELS[n + 1] - LEVELS[n];
  return { level: n, cur, need, p: cur / need };
}
// Ce qui se débloque à chaque niveau (demande de l'utilisateur : forêt niveau 3, caverne niveau 5 — une quête l'ouvrira —,
// la plupart des recettes selon le niveau, celles du début au niveau 1). La suite sera décidée plus tard.
export const UNLOCKS = { 5: ['La caverne sombre (une quête l’ouvrira)'] };
export const ZONE_LEVEL = { foret: 3, wild: 5 };
export const zoneOpen = (S, scene) => level(S) >= (ZONE_LEVEL[scene] || 0);
// 25/12 (l'utilisateur : « pas de choses qu'on ne peut pas faire trop rapidement ») : une recette ne s'ouvre qu'au bon niveau ET une fois
// qu'on a déjà eu chacun de ses ingrédients (laine, sucre, farine, bœuf, poisson, mûres…) ; une vieille sauvegarde sans S.seen garde tout
const dejaEu = (S, i) => S.seen[i] || (S.inv && S.inv[i] > 0) || (i === 'fish' && [...Object.keys(S.seen), ...Object.keys(S.inv || {})].some(k => ITEMS[k] && ITEMS[k].fishItem));   // « fish » = n'importe quel poisson
export const recipeOpen = (S, r) => !(r && r.unique && S[r.unique]) && level(S) >= ((r && r.lvl) || 0) && (!S.seen || !r || !r.in || Object.keys(r.in).every(i => dejaEu(S, i)));

export const PLANS_OFFERTS = { lit: 2, chest: 5, tissu_fibre: 5 };   // 25/12 (l'utilisateur) : le plan du coffre arrive surtout quand le sac est plein pour la première fois (inventory.js) ; au niveau 5 au plus tard   // 24/12 (l'utilisateur) : le tissu au niveau 5, avec le foulard   // 07/12 (l'utilisateur) : le plan du lit au niveau 2, celui du coffre au niveau 3, en cadeau
export function gainPxp(g, n, why) {
  const S = g.S, before = level(S);
  if (!n) return before;
  S.pxp = (S.pxp || 0) + n;
  const after = level(S);
  g.bus.emit('xp', { n, why, xp: S.pxp, level: after });
  for (let l = before + 1; l <= after; l++) {
    for (const [r, L] of Object.entries(PLANS_OFFERTS)) if (L === l && !(S.recipes ||= []).includes(r)) { S.recipes.push(r); g.bus.emit('xpinfo', { big: true, text: fill(MSG.level.planOffert, { quoi: MSG.level['plan_' + r] }) }); }   // 07/12 : plans offerts
    g.bus.emit('levelUp', { level: l, unlocks: unlocksAt(l) });
    g.bus.emit('sfx', 'levelup');
    g.bus.emit('xpinfo', { big: true, text: fill(MSG.level.niveau, { l }) + (unlocksAt(l).length ? fill(MSG.level.debloque, { quoi: unlocksAt(l).join(', ') }) : '') });   // 05/12 : à part, sous la barre d'XP
  }
  return after;
}
// Débloqué à un niveau : zones et recettes (les recettes sont passées par l'appelant pour éviter les dépendances circulaires).
let RECIPE_LEVELS = [];
export function registerRecipeLevels(list) { RECIPE_LEVELS = list; }   // [{ n: 'Nom', lvl }]
export const unlocksAt = l => [...(UNLOCKS[l] || []), ...RECIPE_LEVELS.filter(r => r.lvl === l).map(r => r.n)];   // 05/12 : on nomme les recettes débloquées   // 25/11 : plus de « recette débloquée » au passage de niveau (les recettes s'apprennent par les patrons et les quêtes)

// Quêtes : XP quand une étape d'une quête principale est faite, et quand une quête entière est résolue.
// Les quêtes se déduisent de l'état : on retient ce qui a déjà rapporté de l'XP (S.xpQuests), pour ne payer qu'une fois.
export function questXpTick(g, QUESTS) {
  const S = g.S, seen = (S.xpQuests ||= {});
  let total = 0; const why = [];
  for (const id in QUESTS) {
    const q = QUESTS[id];
    q.steps.forEach((st, i) => { const k = id + ':' + i; if (!seen[k] && !st.locked && st.done(S)) { seen[k] = 1; const sx = st.xp ?? XP.step; if (q.main && sx) { total += sx; why.push(st.t); } } });   // 05/12 : une étape peut ne rien rapporter (xp: 0)
    if (!seen[id] && q.steps.every(st => st.done(S))) { seen[id] = 1; total += q.xp ?? (q.main ? XP.questMain : XP.quest); why.push('quête « ' + q.n + ' » terminée'); const ami = S.social && S.social[QUETE_AMI[id]]; if (ami) ami.points += QUETE_PTS; }   // 17/12 : un peu d'amitié aussi
  }
  // 25/11 : on dit d'où vient l'XP (avant, la barre montait « toute seule », par exemple en arrivant sur la place ou la nuit)
  if (total) { g.bus.emit('xpinfo', fill(MSG.level.xpQuetes, { total, raisons: why.slice(0, 2).join(' · ') + (why.length > 2 ? '…' : '') })); gainPxp(g, total, 'quest'); }
  return total;
}
// Partie déjà en cours avant le lot 8 : on marque les quêtes déjà faites sans rapporter d'XP d'un coup.
export function seedQuestXp(S, QUESTS) {
  const seen = (S.xpQuests ||= {});
  for (const id in QUESTS) { const q = QUESTS[id]; q.steps.forEach((st, i) => { if (st.done(S)) seen[id + ':' + i] = 1; }); if (q.steps.every(st => st.done(S))) seen[id] = 1; }
}

// 25/11 (demande de l'utilisateur) : plus on monte de niveau, moins chaque effort coûte d'énergie et plus on casse vite
// (arbres, cailloux…), avec un plancher dans les deux cas.
export const ENERGY_PER_LEVEL = 0.03, ENERGY_MIN = 0.7;   // −3 % par niveau, jamais moins de 70 %
export const HIT_PER_LEVEL = 0.02, HIT_MIN = 0.8;         // −2 % de temps entre deux coups par niveau, jamais moins de 80 %
export const energyFactor = S => Math.max(ENERGY_MIN, 1 - ENERGY_PER_LEVEL * Math.max(0, level(S) - 1));
export const hitFactor = S => Math.max(HIT_MIN, 1 - HIT_PER_LEVEL * Math.max(0, level(S) - 1));
