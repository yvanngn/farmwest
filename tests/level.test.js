import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { LEVELS, MAX_LEVEL, levelOf, level, xpBar, gainPxp, questXpTick, seedQuestXp, zoneOpen, recipeOpen, XP } from '../src/systems/level.js';
import { hitObject } from '../src/systems/resources.js';
import { craftHand, canCraftHand } from '../src/systems/cooking.js';
import { act } from '../src/systems/actions.js';
import { HAND_RECIPES } from '../src/data/recipes.js';
import { POT_RECIPES } from '../src/data/patterns.js';
import { migrate, defaultState } from '../src/core/state.js';

test('lot 8 : niveau 1 vite, puis courbe exponentielle, niveau 10 maximum', () => {
  assert.equal(LEVELS[1], 30, 'le niveau 1 en 30 XP (25/11)');
  assert.equal(LEVELS.length, MAX_LEVEL + 1);
  // 24/11 : les seuils des niveaux 2 et 3 sont fixés (100, 350) ; ensuite chaque niveau demande plus que le précédent
  assert.equal(LEVELS[2], 240); assert.equal(LEVELS[3], 560);   // 13/12 (l'utilisateur) : début plus lent
  for (let n = 4; n < MAX_LEVEL; n++) assert.ok(LEVELS[n + 1] - LEVELS[n] > LEVELS[n] - LEVELS[n - 1], 'chaque niveau demande plus que le précédent');
  // 25/11 : niveau 10 vers le 100e jour d'un joueur moyen (tools/simulate.mjs)
  assert.ok(LEVELS[10] >= 5000 && LEVELS[10] <= 5600, '04/12 (décision de l’utilisateur) : XP des niveaux 6 à 10 × 0,8 → niveau 10 à 5 280 XP');
  assert.equal(levelOf(0), 0); assert.equal(levelOf(29), 0); assert.equal(levelOf(30), 1); assert.equal(levelOf(1e9), 10, '25/11 : bloqué au niveau 10 pour l’instant');
  assert.deepEqual(xpBar({ pxp: 1e9 }).p, 1);
});

test('lot 8 : 1 XP par arbre ou caillou cassé, 5 par objet fabriqué, plusieurs dizaines par quête (plus pour une principale)', () => {
  const { g, S } = makeGame({ state: { pxp: 0, sel: 'axe', energy: 100 } });
  S.objs = { '20,20': { t: 'tree', k: 'oak', g: 3, hp: 1 }, '21,20': { t: 'rock', hp: 1 } };
  S.x = 20.5; S.y = 21; hitObject(g, 20, 20); assert.equal(S.pxp, 1);
  S.sel = 'pick'; hitObject(g, 21, 20); assert.equal(S.pxp, 2);
  S.inv = { wood: 5, stone: 2 }; S.recipes = ['campfire']; S.pxp = 30; assert.equal(craftHand(g, 'campfire'), true); assert.equal(S.pxp, 35);
  const Q = { a: { n: 'A', steps: [{ done: () => true }] }, b: { n: 'B', main: true, steps: [{ done: () => true }, { done: s => !!s.fin }] } };
  S.pxp = 0; S.xpQuests = {};
  assert.equal(questXpTick(g, Q), XP.quest + XP.step, 'quête secondaire résolue + une étape de la principale');
  assert.equal(questXpTick(g, Q), 0, 'une seule fois');
  S.fin = true; assert.equal(questXpTick(g, Q), XP.step + XP.questMain);
  assert.ok(XP.questMain > XP.quest && XP.quest >= 20);
  const T = { pxp: 0, fin: true }; seedQuestXp(T, Q); assert.equal(questXpTick({ S: T, bus: g.bus }, Q), 0, 'déjà fait avant le lot 8 : pas d’XP d’un coup');
});

test('lot 8 : passage de niveau annoncé ; 19/11 : forêt barrée par un gros arbre (hache en cuivre), caverne au niveau 5', () => {
  const { g, S, toasts, clock } = makeGame({ state: { pxp: 0 } });
  const ups = []; g.bus.on('levelUp', e => ups.push(e));
  gainPxp(g, LEVELS[3], 'test'); assert.deepEqual(ups.map(u => u.level), [1, 2, 3]);
  S.scene = 'farm'; S.farmLot = 0; S.sel = 'axe';
  assert.equal(act(g, 71, 27), 'locked'); assert.match(toasts().at(-1), /bûcheron niveau 3/); assert.equal(S.scene, 'farm');
  S.skills.wood = { xp: 160 }; for (let i = 0; i < 20 && S.scene === 'farm'; i++) { act(g, 71, 27); clock.t += 1000; }
  assert.equal(S.scene, 'clairiere', 'arbre abattu à la hache en cuivre : le chemin est ouvert');
  assert.equal(zoneOpen({ pxp: LEVELS[4] }, 'wild'), false); assert.equal(zoneOpen({ pxp: LEVELS[5] }, 'wild'), true);
  assert.equal(HAND_RECIPES.campfire.lvl, 1, 'recettes du début : niveau 1'); assert.equal(HAND_RECIPES.chaudron.lvl, 5, '25/12 : on cuisine vers le niveau 5');
  assert.equal(HAND_RECIPES.lit.lvl, 2); assert.equal(HAND_RECIPES.chest.lvl, 3, '07/12 : lit et coffre offerts aux niveaux 2 et 3');
  assert.equal(POT_RECIPES.confiture_baies.lvl, 5); assert.equal(POT_RECIPES.confiture_mures.lvl, 5, '25/12 (l’utilisateur) : recettes étalées, peu de choses au niveau 1');
  assert.ok([...Object.values(HAND_RECIPES), ...Object.values(POT_RECIPES)].filter(r => r.lvl === 1).length <= 5, '25/12 : au plus 5 recettes au niveau 1');
  const all = [...Object.values(HAND_RECIPES), ...Object.values(POT_RECIPES)].filter(r => !/sucree/.test(r.out));   // (25/11 : les confitures sucrées, comme les confitures, sont du début)
  assert.ok(all.filter(r => r.lvl > 1).length >= all.length / 2, 'la plupart des recettes dépendent du niveau');
  const s0 = { pxp: 0, recipes: ['campfire'], inv: { wood: 9, stone: 9 } };
  assert.equal(canCraftHand(s0, 'campfire'), false, 'niveau 0 : pas encore'); s0.pxp = 30; assert.equal(canCraftHand(s0, 'campfire'), true);
  assert.equal(recipeOpen({ pxp: LEVELS[3] }, HAND_RECIPES.bague_cuivre), false);
});

test('lot 8 : nouvelle partie au niveau 0 ; anciennes parties gardent leurs accès', () => {
  assert.equal(level(defaultState()), 0);
  assert.equal(level(migrate({ name: 'x', intro: { met: true, arrived: true }, repair: { house: { wood: 80, stone: 30 } } })), 3);
  assert.equal(level(migrate({ name: 'x', intro: { met: true, arrived: true }, repair: { house: { wood: 0, stone: 0 } } })), 1);
  assert.equal(migrate({ name: 'x', pxp: 42 }).pxp, 42);
});

// 24/11 (demande de l'utilisateur) : niveau 2 à la fin du 1er jour, pas plus ; niveau 3 pas avant le 4e jour.
test('25/11 : niveau 2 le 2e jour (plus en 2 minutes), niveau 3 vers la fin de la 1re semaine (simulation)', async () => {
  const { execFileSync } = await import('node:child_process'); const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fw-')), j = path.join(dir, 's.json');
  for (const prof of ['tranquille', 'moyen', 'acharne']) {
    execFileSync('node', ['tools/simulate.mjs', '9', '12345', '--profil=' + prof, '--out=' + path.join(dir, 's.md'), '--json=' + j]);
    const d = JSON.parse(fs.readFileSync(j, 'utf8')).days;
    assert.equal(d[0].lvl, 1, `${prof} : pas de niveau 2 le 1er jour (${d[0].xp} XP)`);
    assert.equal(d[1].lvl, 2, `${prof} : niveau 2 le 2e jour (${d[1].xp} XP)`);
    assert.ok(d[4].lvl < 3, `${prof} : pas de niveau 3 avant la fin de la 1re semaine`);
    assert.ok(d[8].lvl >= 3, `${prof} : niveau 3 vers le 7e-9e jour`);
  }
});

test('24/11 : l’XP de la fête seulement si on y est allé', async () => {
  const { QUESTS } = await import('../src/systems/quests.js');
  const { startFete, endFete } = await import('../src/systems/fete.js');
  const { g, S } = makeGame({ state: { pxp: 0, xpQuests: {}, intro: { step: 'done' }, minute: 1100, scene: 'farm' } });
  questXpTick(g, QUESTS); const x0 = S.pxp || 0;   // les autres quêtes déjà faites dans la partie de test
  (g.S.quests ||= {}).fete = { invited: true };
  startFete(g); endFete(g);   // le Maire « ramène » le héros sans qu'il soit au ranch (ce qui donnait l'XP)
  questXpTick(g, QUESTS); assert.equal((S.pxp || 0) - x0, 0, 'aucune XP de fête sans y être allé');
  const t = makeGame({ state: { pxp: 0, xpQuests: {}, intro: { step: 'done' }, minute: 1100, scene: 'ranch' } });
  questXpTick(t.g, QUESTS); const y0 = t.S.pxp || 0;
  (t.S.quests ||= {}).fete = { invited: true }; startFete(t.g); t.S.quests.fete.met = ['a', 'b', 'c', 'd', 'e']; t.S.scene = 'farm'; endFete(t.g);
  questXpTick(t.g, QUESTS); assert.equal(t.S.pxp - y0, 3 * XP.step + XP.fete, 'à la fête : 3 étapes + 40 XP');
});

// 04/12 (décisions de l'utilisateur) : niveau 5 → énergie max 120 ; niveau 6 → patron du sac en toile (+2 places, une fois)
test('04/12 : cadeaux des niveaux 5 (énergie max 120) et 6 (patron du sac en toile, +2 places une seule fois)', async () => {
  const { makeGame } = await import('./helpers.js'), { levelMails, openMailbox } = await import('../src/systems/mail.js'), { craftHand } = await import('../src/systems/cooking.js');
  const done = { tisane: true, tisaneRead: true, seeds: true, seedsRead: true, rouky: true, roukyRead: true, monstres: true, monstresRead: true, cadeau2: true, cadeau2Read: true, cadeau3: true, cadeau3Read: true, cadeau4: true, cadeau4Read: true };
  const { g, S } = makeGame({ state: { maxE: 100, energy: 50, invSlots: 12, recipes: [], mail: { ...done }, inv: { straw: 40, tissu: 4 } } });
  levelMails(g, 5); for (let i = 0; i < 5 && !(S.mail.cadeau5Read); i++) openMailbox(g);
  assert.equal(S.maxE, 120); assert.equal(S.energy, 70, 'les 20 points gagnés tout de suite');
  levelMails(g, 6); for (let i = 0; i < 5 && !(S.mail.cadeau6Read); i++) openMailbox(g);
  assert.ok(S.inv.chariot_fer === 1 && S.inv.chariot_toile === 1 && S.inv.chariot_clous === 1, '17/12 : les pièces d’un chariot, pour agrandir le sac');
});
test('25/12 : une recette ne s’ouvre qu’une fois chaque ingrédient déjà eu', async () => {
  const { recipeOpen } = await import('../src/systems/level.js'); const { HAND_RECIPES } = await import('../src/data/recipes.js');
  const S = { pxp: 1e5, seen: {}, inv: {} }; assert.equal(recipeOpen(S, HAND_RECIPES.bonnet), false, 'jamais eu de laine');
  S.seen.wool = 1; assert.equal(recipeOpen(S, HAND_RECIPES.bonnet), true);
});
test('26/12 : le sac en cuir fin donne 2 cases une seule fois', async () => {
  const { add, slots } = await import('../src/systems/inventory.js'); const { recipeOpen } = await import('../src/systems/level.js'); const { HAND_RECIPES } = await import('../src/data/recipes.js');
  const S = { inv: {}, pxp: 1e5, seen: { cuir_fin: 1, tissu: 1 }, invSlots: 10 }, g = { S, bus: { emit() {} } };
  assert.ok(recipeOpen(S, HAND_RECIPES.sac_cuir)); add(g, 'sac_cuir', 1); assert.equal(slots(S), 12); add(g, 'sac_cuir', 1); assert.equal(slots(S), 12);
  assert.ok(!recipeOpen(S, HAND_RECIPES.sac_cuir), 'la recette disparaît');
});
