// 22/12 : test des boss (combat seul, 200 fois) : node tools/boss-test.mjs <boss> <rien|troll|cuir|fer|dragon> <poissons grillés>
// Le héros attaque, utilise le coup puissant et mange sous 45 % de PV (pas de magie).
import { makeGame } from '../tests/helpers.js';
import { startBattle, tickBattle, heroAct, closeBattle } from '../src/systems/battle.js';
import { MOBS } from '../src/data/wild.js';
const boss = process.argv[2] || 'roi_slime', kit = process.argv[3] || 'troll', food = +(process.argv[4] || 5);
let win = 0, N = 200, hpEnd = 0;
for (let k = 0; k < N; k++) {
  const { g, S } = makeGame({ state: {} }); let seed = k * 7919 + 1; g.rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  S.tools = { ...(S.tools || {}), sword: 1 }; S.hp = S.maxHp = 100; S.energy = S.maxE = 100;
  S.equip = kit === 'rien' ? {} : kit === 'cuir' ? { arme: 'massue_troll', tete: 'casque_cuir', corps: 'armure_cuir', jambes: 'jambieres_cuir', bras: 'brassieres_cuir' } : kit === 'dragon' ? { arme: 'epee_dragon', tete: 'casque_fer', corps: 'armure_ecailles', jambes: 'jambieres_fer', bras: 'brassieres_fer' } : kit === 'sabre' ? { arme: 'sabre_cuivre', tete: 'chapeau_fourrure', corps: 'manteau_fourrure' } : kit === 'cobalt' ? { arme: 'epee_cobalt', tete: 'casque_fer', corps: 'armure_fer', jambes: 'jambieres_fer', bras: 'brassieres_fer' } : kit === 'hache' ? { arme: 'hache_guerre', tete: 'casque_fer', corps: 'armure_ecailles', jambes: 'jambieres_fer', bras: 'brassieres_fer' } : kit === 'troll' ? { arme: 'massue_troll', tete: 'chapeau_fourrure', corps: 'manteau_fourrure' } : { arme: 'epee_igor', tete: 'casque_fer', corps: 'armure_fer', jambes: 'jambieres_fer', bras: 'brassieres_fer' };
  S.inv.poisson_grille = food;
  startBattle(g, { type: boss, hp: MOBS[boss].hp, x: 0, y: 0 });
  for (let t = 0; t < 4000 && g.battle && !g.battle.over; t++) { tickBattle(g, .1); const B = g.battle; if (!B || !B.turn) continue;
    const hp = S.hp / S.maxHp, cd = B.hero.cd || {}; const a = hp < .45 && S.inv.poisson_grille > 0 ? { act: 'item', item: 'poisson_grille' } : !(cd.fort > 0) && S.energy > 10 ? { act: 'tech', tech: 'fort' } : { act: 'attack', target: 0 };
    if (!heroAct(g, a)) heroAct(g, { act: 'attack', target: 0 }); }
  if (g.battle && g.battle.over === 'win') { win++; hpEnd += S.hp; }
}
console.log(boss, kit, 'nourriture', food, ':', Math.round(win / N * 100) + ' % de victoires');
