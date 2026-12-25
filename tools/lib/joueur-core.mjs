// 04/12 (chantier 2, lot E1) : moteur du robot joueur (tools/joueur.mjs, tools/simu-massive.mjs). Il joue une partie neuve avec les
// vrais systèmes du jeu et renvoie tout ce qu'il a relevé. Rien ici n'est chargé par le jeu.
import { CFG } from '../../src/config.js';
import { createGame } from '../../src/core/game.js';
import { defaultState } from '../../src/core/state.js';
import { genObjects } from '../../src/world/map.js';
import { tickTime } from '../../src/systems/time.js';
import * as T from '../../src/systems/time.js';
import { QUESTS, questProgress, questVisible } from '../../src/systems/quests.js';
import { NPCS } from '../../src/data/npcs.js';
import { FIELD_TOOLS } from '../../src/data/repairs.js';
import { registerNPC, talk } from '../../src/systems/social.js';
import { igorTick } from '../../src/systems/igorvisit.js';
import { week1Tick, week1Rewards, readWeek1, week1Unread } from '../../src/systems/week1.js';
import { questXpTick, seedQuestXp } from '../../src/systems/level.js';
import { standTick, listItem } from '../../src/systems/stand.js';
import { etalTick, endEtalScene } from '../../src/systems/etal.js';
import { feteTick, feteDue } from '../../src/systems/fete.js';
import { deployTent, sleepTent } from '../../src/systems/camp.js';
import { openMailbox } from '../../src/systems/mail.js';
import { remyOpen, debutTick, buyFaucille, faucilleEnVente, FAUCILLE_PRIX } from '../../src/systems/debut.js';   // 18/12
import { TENT_ZONE } from '../../src/systems/camp.js';
import { fieldToolAt, pickFieldTool, contribute, isRepaired, needOf, repairState } from '../../src/systems/repair.js';
import { hitObject } from '../../src/systems/resources.js';
import { ensureNature, hitNature } from '../../src/systems/nature.js';
import { pickDrops } from '../../src/systems/inventory.js';
import { enterScene } from '../../src/systems/actions.js';
import { spawnIn } from '../../src/systems/admin.js';
import { repairOven, cuistotTalk } from '../../src/systems/resto.js';
import { PICKUPS, grangeAction, BREAK_TOOL } from '../../src/systems/grange.js';
import { tileAt, SCENES } from '../../src/world/scenes.js';
import { dailyQuest, deliverDaily } from '../../src/systems/daily.js';
import { add } from '../../src/systems/inventory.js';
import { craftHand, pickBush, canCraftHand as canCraftHandR } from '../../src/systems/cooking.js';
import { placePot, cookPot, usePot } from '../../src/systems/pots.js';
import { BUSHES, HAND_RECIPES } from '../../src/data/recipes.js';
import { FETE_FROM } from '../../src/systems/fete.js';
import { hasUnread } from '../../src/systems/mail.js';
import { ghostTick } from '../../src/systems/ghost.js';   // 17/12 : le fil rouge
import { fantomeTick, fantomeAct, parlerFantome, igorGhostbuster, ABRI, MAUSOLEE } from '../../src/systems/fantome.js';
import { aDire } from '../../src/systems/fil.js';
import { TRAPPES, CAVE, CAVE_COFFRE, TRACES, LETTRE } from '../../src/data/fil.js';
import { till, plant, harvest, canTill } from '../../src/systems/farming.js';
import { agriOk } from '../../src/systems/skills.js';
import { isRipe } from '../../src/systems/farming.js';
import { consume } from '../../src/systems/player.js';
import { sellItems, buy } from '../../src/systems/economy.js';
import { room, usedSlots, stackSize, slots as sacSlots } from '../../src/systems/inventory.js';
import { donnerPoissons } from '../../src/systems/rouky.js';
import { BUILDINGS } from '../../src/data/buildings.js';
import { ensureMounds, digMound } from '../../src/systems/mounds.js';
import { roukyTalk, giveBone } from '../../src/systems/rouky.js';
import { cast, hook, fishTick, land, zoneAt } from '../../src/systems/fishing.js';
import { igorForgeTalk, useFour } from '../../src/systems/forge.js';
import { readLetter, hitMeteor, contributeCenter, letterTick } from '../../src/systems/golgolas.js';
import { rockLetterTick } from '../../src/systems/bigrock.js';
import { buyPattern } from '../../src/systems/pots.js';
import { PATTERNS } from '../../src/data/patterns.js';
import { lacks } from '../../src/systems/skills.js';
import { NEED } from '../../src/data/tools.js';
import { jojoTalk, updateWild, caveDoor, enterWild, enterMines } from '../../src/systems/wild.js';
import { JOURNAL } from '../../src/data/fil.js';
import { pageLue, journalTick } from '../../src/systems/fil.js';
import { CHEMIN } from '../../src/data/caverne.js';
import { newRoom } from '../../src/systems/cave.js';
import { merlinTalk, porteMines, aMagie } from '../../src/systems/magie.js';
import { MERLIN, COMPOS } from '../../src/data/magie.js';
import { startBattle, tickBattle, heroAct, closeBattle } from '../../src/systems/battle.js';
import { coopTalk, coopDeposit, coopSite, COOP_NEED } from '../../src/systems/coopjob.js';
import { buyAnimal, canBuyAnimal, build, buy as buyItem } from '../../src/systems/economy.js';
import { act } from '../../src/systems/actions.js';
import { levelOf as lvlOf } from '../../src/systems/level.js';
import { feedAll, interactAnimal } from '../../src/systems/animals.js';
import { giveRelics } from '../../src/systems/museum.js';
import { RELICS } from '../../src/data/relics.js';
import { forge as forgeItem } from '../../src/systems/forge.js';
import { NATURE, VEINS } from '../../src/data/nature.js';
import { hitChariot, canGrowSac, growSac, sacCost } from '../../src/systems/chariots.js';   // 22/12
import { PARTS as CHARIOT_PARTS } from '../../src/data/chariots.js';
import { stackCost, buyStack } from '../../src/systems/economy.js';   // 22/12
import { equippable, equip } from '../../src/systems/equip.js';
import { TELEGRAPHE } from '../../src/data/lunafranck.js';
import { telegrapheOk } from '../../src/systems/lunafranck.js';
const telegrapheAchat = (g, id) => { const c = TELEGRAPHE.find(t => t[0] === id); g.S.money -= c[1]; ((g.S.luna ||= {}).cmd ||= []).push([id, (((g.S.year || 1) - 1) * 120 + (g.S.season || 0) * 30 + (g.S.day || 1)) + 1]); };
import { MOBS } from '../../src/data/wild.js';
import { IGOR_ETAPES } from '../../src/data/igor.js'; import { HAILEY_ETAPES } from '../../src/data/hailey.js'; import { SUZIE_ETAPES, JADE_ETAPES } from '../../src/data/famille.js';
import { ED_ETAPES } from '../../src/data/ed.js'; import { ED2_ETAPES } from '../../src/data/ed2.js'; import { REMY_ETAPES } from '../../src/data/remy.js'; import { MANU_ETAPES } from '../../src/data/manu.js';
import { MYST_ETAPES } from '../../src/data/myst.js'; import { LUNA_ETAPES, FRANCK_ETAPES } from '../../src/data/lunafranck.js'; import { SIMPLET_ETAPES } from '../../src/data/simplet.js';
import { familleIci, familleTick } from '../../src/systems/famille.js'; import { remyIci, remyTick } from '../../src/systems/remy.js'; import { achilleeIci, haileyTick } from '../../src/systems/hailey.js';
import { animauxIci, mystTick, enFlash, flashIci, flashTick } from '../../src/systems/myst.js'; import { harnaisIci, chevalEd, edTick } from '../../src/systems/ed.js'; import { rdvIci, rdvSpot, lunaFranckTick } from '../../src/systems/lunafranck.js';
import { clientsIci, ed2Tick, afficheAnnonce } from '../../src/systems/ed2.js'; import { enclosOuvert, hammerEnclos } from '../../src/systems/manu.js'; import { ENCLOS_MANU } from '../../src/data/manu.js';
export const HISTOIRES = [['igor', IGOR_ETAPES], ['hailey', HAILEY_ETAPES], ['suzie', SUZIE_ETAPES], ['jade2', JADE_ETAPES], ['ed', ED_ETAPES], ['ed2', ED2_ETAPES], ['remy', REMY_ETAPES], ['manu', MANU_ETAPES], ['myst', MYST_ETAPES], ['luna', LUNA_ETAPES], ['franck', FRANCK_ETAPES], ['simplet', SIMPLET_ETAPES], ['jojo', JOJO_ETAPES], ['harry', HARRY_ETAPES], ['sara', SARA_ETAPES]];   // 25/12 : Jojo, Harry, Sara
import { JOJO_ETAPES } from '../../src/data/jojo.js'; import { HARRY_ETAPES } from '../../src/data/harry.js'; import { SARA_ETAPES } from '../../src/data/sara.js';
import { jojoIci, jojoTick } from '../../src/systems/jojo.js'; import { harryIci, harryTick } from '../../src/systems/harry.js'; import { saraIci, saraTick } from '../../src/systems/sara.js';   // 22/12 : histoires des habitants
import { BERRY_PICK } from '../../src/data/recipes.js';
import { LEVELS } from '../../src/systems/level.js';

// 04/12 (lot E3) : réglages d'ESSAI, appliqués en mémoire le temps d'une partie puis annulés (rien n'est écrit dans le jeu).
//  maxE : énergie max ; slots : cases du sac ; food : × énergie rendue par les plats ; berry : [min, max] baies par buisson ;
//  quarry : cailloux qui repoussent par jour à la carrière ; mobs : × points de vie et attaque des monstres ; levels : × XP demandée (niveaux 6 à 10)
export function applyReglages(R = {}) {
  const undo = [];
  const set = (o, k, v) => { const old = o[k]; undo.push(() => { o[k] = old; }); o[k] = v; };
  if (R.food) for (const it of Object.values(ITEMS)) if (it.eat && it.eat.e >= 20) set(it.eat, 'e', Math.round(it.eat.e * R.food));
  if (R.berry) { set(BERRY_PICK, 0, R.berry[0]); set(BERRY_PICK, 1, R.berry[1]); }
  if (R.quarry) for (const k of ['carriere', 'carriere_haut']) if (NATURE[k]) set(NATURE[k], 'rocksDay', R.quarry);
  if (R.mobs) for (const m of Object.values(MOBS)) { set(m, 'hp', Math.round(m.hp * R.mobs)); if (m.atk) set(m, 'atk', Math.round(m.atk * R.mobs)); }
  if (R.levels) for (let i = 6; i < LEVELS.length; i++) set(LEVELS, i, Math.round(LEVELS[i] * R.levels));
  return () => { while (undo.length) undo.pop()(); };
}
import { pickFlower } from '../../src/systems/nature.js';
import { ensureShrooms, pickShroom } from '../../src/systems/foret.js';
import { POT_RECIPES } from '../../src/data/patterns.js';
import { recipeOpen } from '../../src/systems/level.js';
import { SHOP_BUYS } from '../../src/data/shops.js';
import { ITEMS } from '../../src/data/items.js';
import { levelOf } from '../../src/systems/level.js';
import { stats as statsOf, statsTick } from '../../src/systems/stats.js';

// 04/12 (lot E1) : profils de joueur (hypothèses modifiables). Une journée de jeu ≈ 15 min réelles.
//  stopE : il arrête ses activités sous cette part d'énergie ; bed : heure du coucher (minutes) ; eat : mange pour reprendre de
//  l'énergie ; food : plats qu'il garde toujours sur lui (04/12 : un joueur a toujours un peu à manger) ; quests : suit les quêtes (sinon il explore et cueille) ; realPerDay : journées de jeu jouées par jour réel.
export const PROFILS = {
  tranquille: { food: 2, stopE: 0.4, bed: 20 * 60, eat: true, quests: true, realPerDay: 2, label: 'Tranquille (30 min par jour)' },
  moyen: { food: 4, stopE: 0.06, bed: 23 * 60, eat: true, quests: true, realPerDay: 4, label: 'Moyen (1 h par jour)' },
  acharne: { food: 6, stopE: 0.06, bed: 24 * 60 + 30, eat: true, quests: true, realPerDay: 8, label: 'Acharné (2 h par jour)' },
  decouvreur: { food: 3, stopE: 0.2, bed: 22 * 60, eat: true, quests: false, realPerDay: 4, label: 'Découvreur (ignore les quêtes)' },
};

export function playGame({ days: DAYS = 21, seed: SEED = 1, profil = 'moyen', reglages = null, ecoute = null, chaqueJour = null } = {}) {   // 04/12 (U1) : ecoute(g) au début, chaqueJour(g, jour) chaque soir
  const undoReglages = applyReglages(reglages || {});
  try { return playGame0({ DAYS, SEED, profil, reglages: reglages || {}, ecoute, chaqueJour }); } finally { undoReglages(); }
}
function playGame0({ DAYS, SEED, profil, reglages, ecoute, chaqueJour }) {
  const P = PROFILS[profil] || PROFILS.moyen;
let seed = SEED; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const clock = { t: 1e12 };

// ── Partie neuve, juste après l'intro (comme « Passer l'intro ») ──
const S = defaultState(); S.name = 'Robot'; S.treeSeed = SEED * 7919; S.objs = genObjects(S.treeSeed);
Object.assign(S, { scene: 'farm', x: 16.5, y: 30, intro: { met: true, myst: 'done', arrived: true, step: 'done' } });
if (reglages.maxE) { S.maxE = reglages.maxE; S.energy = reglages.maxE; }
if (reglages.slots) S.invSlots = reglages.slots;
const g = createGame({ state: S, rnd, now: () => clock.t });
for (const id in NPCS) registerNPC(g, NPCS[id]);
seedQuestXp(g.S, QUESTS);
// Dialogues : lus jusqu'au bout tout de suite (onEnd), sans boucle infinie
const toasts = [], crashes = [];
let sayDepth = 0;
g.bus.on('minijeu', m => { if (m && m.onFin) { (g.miniJeux ||= []).push(m.jeu); safe('mini-jeu ' + m.jeu, () => m.onFin(true)); } });   // 22/12 : le robot réussit les petits jeux (on teste l'enchaînement des histoires)
g.bus.on('say', d => { if (sayDepth > 5) return; sayDepth++; try { if (d && d.onChoose && g.choix != null) { const c = g.choix; g.choix = null; d.onChoose(c); } d && d.onEnd && d.onEnd(); } finally { sayDepth--; } });   // 22/12 : g.choix = réponse à donner au prochain choix
g.bus.on('toast', t => toasts.push({ day: day(), t: String(t) }));
if (ecoute) ecoute(g);
g.enterScene = (to, sp) => enterScene(g, to, sp || spawnIn(g.S, to));
const day = () => T.dayIndex(g.S);
const safe = (what, f) => { try { return f(); } catch (e) { crashes.push({ day: day(), what, err: (e.stack || String(e)).split('\n').slice(0, 3).join(' ← ').replace(/file:\/\/\S*?\/farmwest\//g, '') }); return false; } };

// une action du joueur prend un peu de temps réel (geste, délai entre deux coups) : l'horloge du jeu avance avec
function pass(ms = 700) {
  clock.t += ms;
  safe('temps', () => tickTime(g, ms)); safe('statistiques', () => statsTick(g, ms));   // (argent gagné / dépensé, comme la boucle du jeu)
  // ce que la boucle du jeu fait 4 fois par seconde (main.js, hudT)
  safe('igor', () => igorTick(g, false)); safe('semaine', () => { week1Tick(g); week1Rewards(g); debutTick(g); });
  safe('xp quêtes', () => questXpTick(g, QUESTS)); safe('étal', () => { standTick(g); etalTick(g); if (g.etalScene) { endEtalScene(g, false); g.etalScene = null; g.cutscene = false; } }); safe('fête', () => feteTick(g)); safe('lettres', () => { letterTick(g); rockLetterTick(g); });
}
const visited = new Set(['farm']);
  const go = (scene) => { visited.add(scene); if (g.S.scene !== scene) safe('changer de zone : ' + scene, () => enterScene(g, scene, spawnIn(g.S, scene))); pass(300); };   // point d'arrivée de la zone (comme la téléportation du mode test)
const at = (x, y) => { g.S.x = x + .5; g.S.y = y + 1.4; };   // juste en dessous de la case visée (portée des outils)
const tired = () => g.S.energy < Math.max(6, P.stopE * (g.S.maxE || 100));
function collect() {   // ramasser ce qui est tombé dans la zone
  clock.t += 2000;
  const sc = g.S.scene || 'farm', seen = new Set();   // seulement ce qui tient dans le sac (un joueur ne repasse pas sur ce qu'il ne peut pas prendre)
  for (const d of [...(g.S.drops || [])]) { const k = d.x + ',' + d.y; if ((d.scene || 'farm') !== sc || seen.has(k)) continue; if (room(g.S, d.id) <= 0 && (questKeep(d.id) || (ITEMS[d.id] && ITEMS[d.id].unique))) makeRoom(1, d.id); if (room(g.S, d.id) <= 0) continue; /* 22/12 : objet de quête au sol : place faite */ seen.add(k); g.S.x = d.x + .5; g.S.y = d.y + .5; safe('ramasser', () => pickDrops(g, d.x, d.y)); }
}
const need = id => { if (isRepaired(g.S, id)) return { wood: 0, stone: 0 }; const n = needOf(g.S, id) || {}, r = repairState(g.S, id); return { wood: Math.max(0, (n.wood || 0) - (r.wood || 0)), stone: Math.max(0, (n.stone || 0) - (r.stone || 0)) }; };
const inv = id => g.S.inv[id] || 0;
const invValue = () => Object.entries(g.S.inv).reduce((a, [id, n]) => a + (ITEMS[id] && ITEMS[id].p && Number.isFinite(n) ? ITEMS[id].p * n : 0), 0);   // valeur du sac au prix du jeu (lot E4)
const foodStock = () => Object.keys(g.S.inv).reduce((a, id) => a + (ITEMS[id] && ITEMS[id].eat && ITEMS[id].eat.e >= 20 ? g.S.inv[id] || 0 : 0), 0);   // plats qui rendent vraiment de l'énergie
const canCook = id => { const r = POT_RECIPES[id]; return r && safe('', () => recipeOpen(g.S, r)) && Object.entries(r.in).every(([k, n]) => inv(k) >= n + (questKeep(k) ? 5 : 0)); };   /* 23/12 : ne pas cuisiner les carottes du cheval d'Ed */
const nextRecipe = fresh => Object.keys(POT_RECIPES).filter(id => canCook(id) && (!fresh || !(g.S.recipes || []).includes(id))).sort((a, b) => ((ITEMS[b] && ITEMS[b].eat && ITEMS[b].eat.e) || 0) - ((ITEMS[a] && ITEMS[a].eat && ITEMS[a].eat.e) || 0))[0];
const potToMake = () => (g.S.recipes || []).includes('chaudron') && !(g.S.pots || []).length && !inv('chaudron');
const wantWood = () => coopLeft('wood') + need('house').wood + need('grange').wood + (g.S.resto && g.S.resto.oven ? 0 : 15) + (potToMake() ? 5 : 0) + (g.S.mail && g.S.mail.forgeRead && !(g.S.forge && g.S.forge.four) ? 30 : 0) + 5 + (gq().veutRester && !gq().mausolee ? 50 : 0) + besoinHist('wood');
const fourToBuild = () => !!(g.S.mail && g.S.mail.forgeRead) && !(g.S.forge && g.S.forge.four);
const coopLeft = k => isRepaired(g.S, 'grange') && g.S.coopJob && !g.S.coopJob.done ? Math.max(0, COOP_NEED[k] - (g.S.coopJob[k] || 0)) : 0;
const wantStone = () => coopLeft('stone') + need('house').stone + need('grange').stone + (g.S.resto && g.S.resto.oven ? 0 : 30) + (potToMake() ? 10 : 0) + (fourToBuild() ? 60 : 0) + (chap('fil4') && !inv('ghostbuster') ? 30 : 0) + (gq().veutRester && !gq().mausolee ? 75 : 0) + besoinHist('stone') + 5;   // 22/12 : pierres du Ghostbuster et du mausolée

const poser = places => { for (const [x, y] of places) { if (!g.S.toPlace) break; g.S.x = x + .5; g.S.y = y + 1.8; safe('placer', () => act(g, x, y)); } };

// ── Stratégies : chacune dit si elle a quelque chose à faire, puis le fait (une petite étape) ──
/* première graine du sac (le blé ne se trouve plus gratuitement) */
const semable = id => g.S.inv[id] > 0 && ITEMS[id] && ITEMS[id].seed && agriOk(g.S, ITEMS[id]) && (ITEMS[id].season == null || ITEMS[id].season === (g.S.season || 0));
const manqueFoin = () => { const n = (g.S.animals || []).filter(a => a.type !== 'cat' && a.type !== 'dog').length; return n > 0 && inv('hay') + 3 * inv('hay_seed') < 3 * n; };   // 25/12 : le foin des bêtes se cultive (cher à l'achat)
const veutGraine = () => manqueFoin() ? 'hay_seed' : !(g.S.ed && g.S.ed.ok && g.S.ed.ok.cheval) && inv('carrot') < 5 ? 'carrot_seed' : 'wheat_seed';
const graine = () => (semable(veutGraine()) ? veutGraine() : null) || (semable('wheat_seed') ? 'wheat_seed' : null) || Object.keys(g.S.inv).find(semable);
/* 14/12 : cherche la salle du boss (tirée au hasard) et le combat, sorts compris */
function combatBoss(salle, boss) {
  let e = null;
  for (let i = 0; i < 40 && !e; i++) { safe('salle', salle); g.enemies = []; safe('caverne', () => updateWild(g, 0.1)); e = (g.enemies || []).find(o => o.type === boss && o.hp > 0); }
  if (!e) { go('farm'); return 'pas de ' + boss; }
  safe('combat', () => startBattle(g, e));
  const how = finirCombat(boss);
  if (how === 'lose') g.lostDay = day(); collect(); go('farm'); return how === 'win' ? undefined : boss + ' : ' + (how || 'trop long');
}
/* 24/12 : mener jusqu'au bout un combat en cours (boss, ou combat lancé par une histoire : Hailey, Ed, Jade) */
function finirCombat(boss = 'histoire') {
  const hp0 = Math.round(g.S.hp), mets0 = Object.keys(g.S.inv).filter(id => ITEMS[id] && ITEMS[id].eat).reduce((n, id) => n + g.S.inv[id], 0), foes0 = g.battle ? g.battle.foes.map(f => f.type + f.hp).join(',') : '';
  for (let t = 0; t < 4000 && g.battle && !g.battle.over; t++) {
    clock.t += 100; safe('combat', () => tickBattle(g, 0.1)); const B = g.battle; if (!B || !B.turn) continue;
    const hp = g.S.hp / (g.S.maxHp || 100), food = Object.keys(g.S.inv).find(id => g.S.inv[id] > 0 && ITEMS[id] && ITEMS[id].eat && (ITEMS[id].eat.h || ITEMS[id].eat.e >= 20));
    const mana = g.S.magie && g.S.magie.on ? g.S.magie.mana : 0;
    const a = B.foes.some(f => f.hp > 0 && f.prep) ? { act: 'defend' } : hp < (boss === 'histoire' ? 0.5 : 0.35) && food ?   /* 24/12 : coup spécial annoncé → garde */ { act: 'item', item: food } : hp < 0.15 && boss !== 'histoire' ? { act: 'flee' } : mana >= 30 ? { act: 'sort', sort: 'feu', target: 0 } : boss !== 'histoire' && inv('potion_force') && !(g.S.force && g.S.force.left > 0) ? { act: 'item', item: 'potion_force' } : !((B.hero.cd || {}).fort > 0) && g.S.energy > 10 ? { act: 'tech', tech: 'fort' } : { act: 'attack', target: 0 };   /* 25/12 : potion de force et coup fort, comme à la caverne */
    if (!safe('agir', () => heroAct(g, a))) safe('agir', () => heroAct(g, { act: 'attack', target: 0 }));
  }
  const how = g.battle && g.battle.over; safe('fin du combat', () => closeBattle(g)); (g.fights ||= []).push({ day: day(), how: how || 'stop', foes: 1, hp: Math.round(g.S.hp), boss, hp0, mets0, foes0 });
  return how;
}
const gq = () => (g.S.quests && g.S.quests.ghost) || {}, chap = id => questVisible(g.S, id) && questProgress(g.S, id).cur < QUESTS[id].steps.length;
const pageADire = p => !pageLue(g.S, p.id) && (p.ch === 'cabane' ? isRepaired(g.S, 'house') : chap(p.ch) && (p.ch !== 'fil7' || gq().cave));
const STRATS = [
  /* 23/12 : le flash-back de Myst (8 cœurs) : on joue Myst enfant, on va toucher chaque souvenir des deux foyers */
  { n: 'flash-back de Myst', serves: [], want: () => safe('', () => enFlash(g.S)), run: () => {
    for (let k = 0; k < 40 && enFlash(g.S); k++) { const L = safe('', () => flashIci(g.S)) || []; if (!L.length) { safe('flash', () => flashTick(g)); pass(); continue; } const p = L[0]; g.S.x = p.x + .5; g.S.y = p.y + .6; safe('flash', () => flashTick(g)); pass(); }
    if (enFlash(g.S)) return 'flash-back bloqué (' + g.S.scene + ')'; } },
  // 17/12 : le fil rouge (data/fil.js), chapitre par chapitre
  { n: 'fil : pleurs', serves: ['cabane.nuit'], want: () => !!gq().ratee, run: () => { go('farm'); safe('pleurs', () => ghostTick(g)); pass(); } },
  { n: 'fil : cimetière', serves: ['fil2.voir', 'fil2.sourd', 'fil4.parle', 'fil7.rendu'], want: () => chap('fil2') || (chap('fil4') && inv('ghostbuster') > 0) || (chap('fil7') && gq().reste && !gq().veutRester), run: () => {
    const m = g.S.minute; go('cimetiere'); g.S.minute = 1230; g.S.x = 20.5; g.S.y = 10.5; safe('voir', () => fantomeTick(g)); for (let i = 0; i < 2; i++) safe('parler au fantôme', () => parlerFantome(g)); g.S.minute = m; pass(); go('farm'); } },
  { n: 'fil : témoins et indices', serves: ['fil3.femme', 'fil3.homme', 'fil5.indices', 'fil6.aveu', 'preuve.compris'], want: () => Object.keys(g.npcs).some(id => aDire(g.S, id) && (id !== 'rouky' || g.S.money >= ABRI.prix)), run: () => {
    for (const id of Object.keys(g.npcs)) if (aDire(g.S, id)) { safe('écouter ' + id, () => talk(g, id)); pass(); } } },
  { n: 'fil : Ghostbuster', serves: ['fil4.gb'], want: () => chap('fil4') && !inv('ghostbuster') && inv('iron_ore') >= 5 && inv('stone') >= 30 && inv('ruby') >= 1 && inv('emerald') >= 1, run: () => { safe('Ghostbuster', () => igorGhostbuster(g, g.npcs.igor)); pass(); } },
  { n: 'fil : abri', serves: ['fil6.abri', 'fil6.malle'], want: () => gq().abriPaye && !gq().abriCasse && (g.S.tools || {}).pick && !tired(), run: () => { go('plage'); for (let i = 0; i < 500 && !tired() && !gq().abriCasse; i++) { safe('abri', () => fantomeAct(g, ABRI.x, ABRI.y)); if (i % 5 === 0) pass(400); } go('farm'); } },
  { n: 'fil : cave', serves: ['fil7.cave', 'fil7.reste'], want: () => chap('fil7') && !gq().reste, run: () => { go('house'); safe('trappe', () => fantomeAct(g, TRAPPES.house.x, TRAPPES.house.y, enterScene)); g.S.scene = CAVE; makeRoom(2); safe('cave', () => fantomeAct(g, CAVE_COFFRE.x, CAVE_COFFRE.y)); pass(); collect(); go('farm'); } },   // 22/12 : de la place pour le squelette
  { n: 'fil : mausolée', serves: ['fil7.mausolee'], want: () => gq().veutRester && !gq().mausolee && inv('wood') >= 50 && inv('stone') >= 75, run: () => { go('quartier'); safe('mausolée', () => fantomeAct(g, MAUSOLEE.x, MAUSOLEE.y)); pass(); go('farm'); } },   // 22/12 : une étape à la fois
  // 18/12 : chapitres 6 (traces de Dale) et 9 (lettre du père) : on marche sur l'endroit
  { n: 'fil : traces et lettre', serves: [...TRACES.map(t => 'dale.' + t.id), 'pere.lettre'], want: () => (chap('dale') && TRACES.some(t => !(gq().traces || {})[t.id])) || (chap('pere') && !gq().pere), run: () => {
    for (const o of [...TRACES.filter(t => chap('dale') && !(gq().traces || {})[t.id]), ...(chap('pere') && !gq().pere ? [LETTRE] : [])]) { go(o.scene); g.S.x = o.x + .5; g.S.y = o.y + .6; safe('trace', () => journalTick(g)); pass(); } go('farm'); } },
  { n: 'fil : pages du journal', serves: JOURNAL.map(p => p.ch + '.' + p.id), want: () => JOURNAL.some(p => pageADire(p)), run: () => { for (const p of JOURNAL) if (pageADire(p)) { go(p.scene); g.S.x = p.x + .5; g.S.y = p.y + .6; safe('page ' + p.id, () => journalTick(g)); pass(); } go('farm'); } },
  // 04/12 (l'utilisateur) : quêtes, puis bois et pierres tant qu'il y a de l'énergie ; ensuite (sans énergie) cueillir, cuisiner, manger
  { n: 'courrier', serves: ['champ.courrier', 'golgolas.lettre', 'forge.lettre', 'monstres.lettre'],
    want: () => g.mailDay !== day() || week1Unread(g.S) || hasUnread(g.S), run: () => { g.mailDay = day(); go('farm'); safe('boîte aux lettres', () => openMailbox(g)); safe('lettre du Maire', () => readWeek1(g)); pass(); } },
  { n: 'tente', serves: ['debut.tente', 'semaine1.g0'], want: () => inv('tent') > 0 && !g.S.tent, run: () => { go('farm'); g.S.x = (TENT_ZONE.x0 + TENT_ZONE.x1) / 2 + .5; g.S.y = TENT_ZONE.y0 + 1.4; safe('tente', () => deployTent(g)); pass(); } },   // devant la cabane (TENT_ZONE, camp.js ; 18/12 : suit la cabane déplacée)
  { n: 'outils au sol', serves: ['debut.pioche', 'debut.hache', 'semaine1.g1'], want: () => FIELD_TOOLS.some(t => fieldToolAt({ ...g.S, scene: 'farm' }, t.x, t.y)), run: () => {   // 18/12 : la pioche n'arrive que le lendemain de la première vente
    go('farm'); for (const t of FIELD_TOOLS) if (fieldToolAt(g.S, t.x, t.y)) { at(t.x, t.y); safe('outil au sol', () => pickFieldTool(g, t.x, t.y)); pass(); } } },
  { n: 'fête du Maire', serves: ['fete.aller', 'fete.saluer', 'fete.partir', 'semaine1.g2'], want: () => feteDue(g.S), run: () => {
    go('ranch'); for (let i = 0; i < 6; i++) { const id = Object.keys(g.npcs)[i]; safe('parler à la fête', () => talk(g, id)); pass(); } go('farm'); } },
  { n: 'parler aux habitants', serves: ['semaine2.g2'], want: () => (g.talkedDay !== day()), run: () => {
    g.talkedDay = day(); for (const id of Object.keys(g.npcs).slice(0, 4)) { safe('parler', () => talk(g, id)); pass(); } } },
  // on utilise d'abord ce qu'on a (réparer coûte peu d'énergie), puis on va chercher la suite
  { n: 'réparer cabane et grange', serves: ['cabane.cabane', 'debut.grange', 'semaine7.g0', 'semaine7.g1'], want: () => (g.S.tools || {}).hammer && ['house', 'grange'].some(id => !isRepaired(g.S, id) && (inv('wood') > 0 && need(id).wood || inv('stone') > 0 && need(id).stone)) && g.S.energy > 1, run: () => {
    go('farm'); g.S.sel = 'hammer';
    const keep = { stone: (g.S.resto && g.S.resto.oven ? 0 : 30) + (potToMake() ? 10 : 0), wood: (g.S.resto && g.S.resto.oven ? 0 : 15) + (potToMake() ? 5 : 0) };   // on garde de quoi faire le four et le chaudron
    const hide = k => { const n = Math.min(inv(k), keep[k]); g.S.inv[k] = inv(k) - n; return n; }, hidden = { stone: hide('stone'), wood: hide('wood') };
    try { for (const id of ['house', 'grange']) for (let i = 0; i < 300 && !isRepaired(g.S, id) && !tired(); i++) { const r = safe('réparer', () => contribute(g, id)); pass(400); if (!r) break; } }
    finally { for (const k in hidden) g.S.inv[k] = inv(k) + hidden[k]; } } },
  { n: 'champ', serves: ['champ.becher', 'champ.semer', 'champ.recolter', 'agri.becher', 'agri.semer', 'agri.recolter'], want: () => (g.S.tools || {}).shovel && (graine() || Object.values(g.S.plots || {}).some(p => safe('', () => isRipe(p, clock.t)))) && g.fieldDay !== day() && !tired(), run: () => {
    g.fieldDay = day(); go('farm'); let n = 0;
    if (faucilleEnVente(g.S) && g.S.money >= FAUCILLE_PRIX + 50) { go('shop_forge'); safe('faucille', () => buyFaucille(g)); go('farm'); }   // 18/12 : faucille chez Igor
    if (!(g.S.tools || {}).sickle) { g.S.sel = 'hand'; for (const k of Object.keys(g.S.plots || {})) { const [x, y] = k.split(',').map(Number); if (safe('', () => isRipe(g.S.plots[k], clock.t))) { at(x, y); safe('récolter', () => harvest(g, x, y)); pass(); n++; } } collect(); }
    if ((g.S.tools || {}).sickle) { g.S.sel = 'sickle'; for (const k of Object.keys(g.S.plots || {})) { const [x, y] = k.split(',').map(Number); if (safe('', () => isRipe(g.S.plots[k], clock.t))) { at(x, y); safe('récolter', () => harvest(g, x, y)); pass(); n++; break; } } collect(); }
    g.S.sel = 'shovel';
    for (let y = 12; y < 24 && graine() && n < 30; y++) for (let x = 14; x < 22 && graine() && n < 30; x++) {
      if (g.S.objs[x + ',' + y] || (g.S.plots || {})[x + ',' + y]) continue;
      if (!safe('', () => canTill(g.S, x, y))) continue;
      at(x, y); safe('bêcher', () => till(g, x, y)); safe('semer', () => plant(g, x, y, graine())); pass(400); n++;
    }
    if (!n) return 'rien à semer (graine ' + graine() + ')'; return 'semé ' + n + ' ' + Object.keys(g.S.plots || {}).length; } },
  { n: 'bois', serves: ['cabane.cabane', 'debut.grange', 'semaine2.g0', 'semaine7.g0', 'semaine7.g1'], want: () => (g.S.tools || {}).axe && inv('wood') < wantWood() && !tired(), run: () => {
    go('farm'); g.S.sel = 'axe'; let cut = 0;
    for (const k of Object.keys(g.S.objs)) {   // on enchaîne les arbres adultes ; un arbre refusé est réessayé demain
      if (inv('wood') >= wantWood() || tired() || cut >= 6) break;
      const o = g.S.objs[k]; if (!o || o.t !== 'tree' || (o.g != null && o.g < 3) || g.blockedObj?.[k] === day()) continue;
      const [x, y] = k.split(',').map(Number); at(x, y);
      for (let i = 0; i < 20 && g.S.objs[k] && !tired(); i++) { const r = safe('couper', () => hitObject(g, x, y)); if (r === false) { if (!tired()) (g.blockedObj ||= {})[k] = day(); break; } pass(); }
      if (!g.S.objs[k]) cut++;
    }
    collect(); if (!cut) return 'rien à couper'; } },
  { n: 'pierres (carrière)', serves: ['cabane.cabane', 'debut.grange', 'semaine2.g1', 'debut.four', 'semaine4.g1'], want: () => (g.S.tools || {}).pick && inv('stone') < wantStone() && !tired(), run: () => {
    libre(3); go('carriere'); safe('carrière', () => ensureNature(g, 'carriere')); g.S.sel = 'pick'; let broke = 0;   // 22/12 : de la place dans le sac avant de miner
    const N = (g.S.nature || {}).carriere;
    for (const [k, o] of Object.entries((N && N.rocks) || {})) {   // on enchaîne les cailloux ; un caillou trop dur (niveau de minage) est sauté
      if (inv('stone') >= wantStone() || tired() || broke >= 8) break;
      if (o.border || g.blockedRock?.[k] === day()) continue;
      if (o.t === 'vein' && safe('', () => lacks(g.S, ['mining', NEED.vein[o.v] || 1]))) continue;   // filon trop dur pour son niveau de minage
      const [x, y] = k.split(',').map(Number); at(x, y);
      for (let i = 0; i < 20 && N.rocks[k] && !tired(); i++) { const r = safe('casser', () => hitNature(g, x, y)); if (r === false) { if (!tired()) (g.blockedRock ||= {})[k] = day(); break; } pass(); }
      if (!N.rocks[k]) { broke++; collect(); }   // 22/12 : ramasser tout de suite
    }
    collect(); go('farm'); if (!broke) return 'plus de cailloux cassables'; } },
  { n: 'four de Remy', serves: ['debut.four', 'semaine4.g0', 'semaine4.g1'], want: () => remyOpen(g.S) && !(g.S.resto && g.S.resto.knife) && ((g.S.tools || {}).hammer && inv('wood') >= 15 && inv('stone') >= 30 || (g.S.resto && g.S.resto.oven) || !(g.S.resto && g.S.resto.asked)), run: () => {
    go('resto'); const n = g.npcs.cuistot;
    if (g.S.resto && g.S.resto.oven) { safe('le dire à Remy', () => cuistotTalk(g, n)); pass(); go('farm'); return; }   // four réparé : on va le lui dire (il donne le couteau)
    safe('parler à Remy', () => cuistotTalk(g, n)); pass();
    if ((g.S.tools || {}).hammer && inv('wood') >= 15 && inv('stone') >= 30) { g.S.sel = 'hammer'; safe('réparer le four', () => repairOven(g)); pass(); safe('le dire à Remy', () => cuistotTalk(g, n)); pass(); }
    go('farm'); } },
  { n: 'outils de la grange', serves: ['semaine7.g1', 'champ.outils', 'debut.grange'], want: () => isRepaired(g.S, 'grange') && PICKUPS.some(p => !(g.S.tools || {})[p.tool]), run: () => {
    go('grange');   // les tunnels : on casse planches (hache) et éboulis (pioche), puis on prend la faucille et la pelle
    for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) if (BREAK_TOOL[tileAt('grange', x, y)]) { at(x, y); safe('grange', () => grangeAction(g, x, y)); }
    for (const p of PICKUPS) { at(p.x, p.y); safe('prendre un outil', () => grangeAction(g, p.x, p.y)); pass(); }
    go('farm'); } },
  { n: 'Jojo (épée)', serves: ['monstres.lettre', 'monstres.jojo'], want: () => g.S.mail && g.S.mail.monstresRead && !g.S.wildOpen && g.jojoDay !== day(), run: () => {
    g.jojoDay = day(); go('town'); safe('Jojo', () => jojoTalk(g, g.npcs.jojo)); pass(); go('farm'); } },
  /* 14/12 : la magie de Merlin (lettre au niveau 8, trois boss de la caverne, potion, mines et dragon) */
  { n: 'Merlin', serves: ['magie.tour', 'magie.potion'], want: () => g.S.mail && g.S.mail.merlinRead && !aMagie(g.S) && g.merlinDay !== day() && (!(g.S.quests.magie || {}).demande || Object.keys(COMPOS).every(id => inv(id) > 0)), run: () => {
    g.merlinDay = day(); go('montagne'); safe('Merlin', () => merlinTalk(g, MERLIN)); pass(); go('farm'); } },
  { n: 'boss pour Merlin', serves: ['magie.gelee', 'magie.coeur', 'magie.soie'], want: () => (g.S.quests.magie || {}).demande && !aMagie(g.S) && Object.keys(COMPOS).some(id => !inv(id)) && g.bossDay !== day() && g.S.hp > 0.9 * (g.S.maxHp || 100) && !tired() && foodStock() >= 3 && !(g.lostDay != null && day() - g.lostDay < 3), run: () => {
    g.bossDay = day(); const id = Object.keys(COMPOS).find(id => !inv(id)), boss = COMPOS[id], n = Math.max(0, CHEMIN.findIndex(c => c.boss === boss));
    enterWild(g.S); go('wild'); return combatBoss(() => newRoom(g, n, 'W', false), boss); } },
  { n: 'mines et dragon', serves: ['magie.porte', 'magie.dragon'], want: () => aMagie(g.S) && !(g.S.quests.magie || {}).dragon && g.mineDay !== day() && g.S.hp > 0.9 * (g.S.maxHp || 100) && !tired() && foodStock() >= 5 && !(g.lostDay != null && day() - g.lostDay < 3), run: () => {
    g.mineDay = day(); go('montagne'); if (!safe('porte', () => porteMines(g))) return 'porte fermée'; safe('mines', () => enterMines(g)); go('wild');
    return combatBoss(() => newRoom(g, 5, 'W', true), 'dragon'); } },
  { n: 'caverne (combats)', serves: ['monstres.caverne'], want: () => g.S.wildOpen && (g.S.tools || {}).sword && g.caveDay !== day() && g.S.hp > 0.6 * (g.S.maxHp || 100) && !tired() && (foodStock() >= 2 || (g.focus === 'monstres.caverne' && g.S.hp >= 0.95 * (g.S.maxHp || 100))) && !(g.lostDay != null && day() - g.lostDay < 3), run: () => {   // comme un joueur : avec de quoi manger, et pas le lendemain d'une défaite
    g.caveDay = day(); enterWild(g.S); go('wild'); /* comme la grille du jeu */ safe('caverne', () => updateWild(g, 0.1)); let won = 0;
    for (let fight = 0; fight < 4 && g.S.hp > 0.4 * (g.S.maxHp || 100) && !tired(); fight++) {
      let e = (g.enemies || []).find(e => e.hp > 0);
      for (let room = 0; !e && room < 6; room++) { safe('salle suivante', () => caveDoor(g, 'next')); safe('caverne', () => updateWild(g, 0.1)); pass(500); e = (g.enemies || []).find(e => e.hp > 0); }   // les monstres ne sont que dans certaines salles
      if (!e) break;
      safe('combat', () => startBattle(g, e, (g.enemies || []).filter(o => o !== e && o.hp > 0 && Math.hypot(o.x - e.x, o.y - e.y) < 4)));
      for (let t = 0; t < 2000 && g.battle && !g.battle.over; t++) {   // tour par tour : on attend sa jauge, puis on agit
        clock.t += 100; safe('combat', () => tickBattle(g, 0.1));
        const B = g.battle; if (!B || !B.turn) continue;
        const hp = g.S.hp / (g.S.maxHp || 100), food = Object.keys(g.S.inv).find(id => g.S.inv[id] > 0 && ITEMS[id] && ITEMS[id].eat && (ITEMS[id].eat.h || ITEMS[id].eat.e >= 20));
        const vivants = B.foes.filter(f => f.hp > 0).length, cd = B.hero.cd || {};
        const boss = B.foes.some(f => f.hp > 0 && MOBS[f.type] && MOBS[f.type].boss), force = boss && inv('potion_force') && !(g.S.force && g.S.force.left > 0);
        const a = B.foes.some(f => f.hp > 0 && f.prep) ? { act: 'defend' } : force ? { act: 'item', item: 'potion_force' } : hp < 0.45 && food ? { act: 'item', item: food } : hp < 0.2 ? { act: 'flee' } : vivants >= 2 && !(cd.balayage > 0) && g.S.energy > 12 ? { act: 'tech', tech: 'balayage' } : !(cd.fort > 0) && g.S.energy > 10 ? { act: 'tech', tech: 'fort' } : { act: 'attack', target: 0 };   // 22/12 : manger plus tôt, techniques
        if (!safe('agir', () => heroAct(g, a))) safe('agir', () => heroAct(g, { act: 'attack', target: 0 }));
      }
      const how = g.battle && g.battle.over, foes = g.battle ? g.battle.foes.length : 0; safe('fin du combat', () => closeBattle(g)); (g.fights ||= []).push({ day: day(), how: how || 'stop', foes, hp: Math.round(g.S.hp) }); if (how === 'win') won++; if (how === 'lose') { g.lostDay = day(); break; }
      safe('caverne', () => updateWild(g, 0.1)); pass(1000);
    }
    collect(); go('farm'); if (!won) return 'aucun combat gagné'; } },
  { n: 'demande du panneau', serves: ['semaine3.g0'], want: () => { const q = safe('', () => dailyQuest(g)); return q && !q.done && inv(q.item) >= q.qty; }, run: () => {
    go('place'); safe('remettre la demande', () => deliverDaily(g)); pass(); go('farm'); } },
  { n: 'saluer', serves: ['semaine5.g0'], want: () => Object.values(g.S.social || {}).filter(r => r.talks > 0).length < 6, run: () => {
    let k = 0; for (const id of Object.keys(g.npcs)) if (!(g.S.social[id] && g.S.social[id].talks > 0) && k < 3) { k++; safe('saluer', () => talk(g, id)); pass(); } } },
  { n: 'baies', serves: ['semaine6.g1', 'cuisine.cuire'], want: () => Math.max(inv('berry'), inv('mure')) < 4 && (g.S.recipes || []).includes('chaudron') && g.berryDay !== day(), run: () => {
    g.berryDay = day(); go('farm'); for (const [x, y] of BUSHES) { at(x, y); safe('cueillir', () => pickBush(g, x, y)); pass(300); } collect(); } },   // les baies tombent au sol
  { n: 'chaudron', serves: ['semaine6.g0', 'semaine6.g1', 'cuisine.fabriquer', 'cuisine.poser', 'cuisine.cuire'], want: () => (g.S.recipes || []).includes('chaudron') && (!(g.S.pots || []).length || (Math.max(inv('berry'), inv('mure')) >= 4 && !(g.S.pots || []).some(p => p.cook))) && g.potDay !== day(), run: () => {
    go('farm');
    if (!(g.S.pots || []).length) { if (!inv('chaudron')) safe('fabriquer le chaudron', () => craftHand(g, 'chaudron'));
      if (inv('chaudron')) { let ok = false; for (let y = 10; y < 26 && !ok; y++) for (let x = 8; x < 26 && !ok; x++) { if (g.S.objs[x + ',' + y]) continue; g.S.x = x + .5; g.S.y = y + 1.5; ok = !!safe('poser le chaudron', () => placePot(g, x, y)); } } }   // première case d'herbe libre près de la cabane
    if (!(g.S.pots || []).length) return 'pas encore de chaudron';   // (réessayé plus tard dans la journée, quand il aura les pierres)
    g.potDay = day();
    const pot = (g.S.pots || [])[0], b = inv('berry') >= 4 ? 'berry' : 'mure'; if (pot && inv(b) >= 4) {   // confiture : 4 baies (data/patterns.js)
      g.S.x = pot.x + .5; g.S.y = pot.y + 1.4; safe('cuire', () => cookPot(g, pot, { [b]: 4 })); }
    pass(); } },
  { n: 'reprendre au chaudron', serves: ['semaine6.g1', 'cuisine.cuire'], want: () => (g.S.pots || []).some(p => p.cook), run: () => {
    go('farm'); for (const p of g.S.pots) if (p.cook) { g.S.x = p.x + .5; g.S.y = p.y + 1.4; libre(1); safe('reprendre le plat', () => usePot(g, p)); pass(); } } },
  { n: 'manger', serves: [], want: () => P.eat && g.S.energy < (Math.max(0.3, P.stopE) + 0.05) * (g.S.maxE || 100) && Object.keys(g.S.inv).some(id => g.S.inv[id] > 0 && ITEMS[id] && ITEMS[id].eat && ITEMS[id].eat.e >= 20), run: () => {
    const id = Object.keys(g.S.inv).filter(id => g.S.inv[id] > 0 && ITEMS[id] && ITEMS[id].eat && !questKeep(id)).sort((a, b) => ITEMS[b].eat.e - ITEMS[a].eat.e)[0];
    const e0 = g.S.energy; safe('manger', () => consume(g, id)); clock.t += 1500; g.eating = null; g.eatE = (g.eatE || 0) + Math.max(0, g.S.energy - e0); } },
  { n: 'vendre aux marchands', serves: [], want: () => g.shopDay !== day() && Object.keys(g.S.inv).some(id => (g.S.inv[id] || 0) > 30 && !['wood', 'stone', 'tent'].includes(id)), run: () => {
    g.shopDay = day(); go('town');
    for (const shop of Object.keys(SHOP_BUYS)) { const picks = {}; for (const id of Object.keys(g.S.inv)) if ((g.S.inv[id] || 0) > 10 && ITEMS[id] && !ITEMS[id].tool && !questKeep(id) && SHOP_BUYS[shop](id, ITEMS[id])) picks[id] = g.S.inv[id] - 10; if (Object.keys(picks).length) safe('vendre', () => sellItems(g, picks, 'shop:' + shop)); }
    pass(); go('farm'); } },
  { n: 'acheter des graines', serves: ['champ.semer', 'agri.semer'], want: () => (g.S.tools || {}).shovel && (!graine() || manqueFoin() || (veutGraine() === 'carrot_seed' && inv('carrot_seed') + inv('carrot') < 5)) && g.S.money > 80 && g.seedDay !== day(),   /* 23/12 : on achète les graines de carotte même avec du blé en poche */ run: () => {
    g.seedDay = day(); go('town'); const ids = Object.keys(ITEMS).filter(id => ITEMS[id].seed && ITEMS[id].buy && agriOk(g.S, ITEMS[id])).sort((a, b) => (b === veutGraine()) - (a === veutGraine()) || (b === 'wheat_seed') - (a === 'wheat_seed') || ITEMS[a].buy - ITEMS[b].buy);   // 22/12 : carottes pour le cheval d'Ed
    let n = 0; for (const id of ids) { const k = Math.min(id === 'hay_seed' ? 8 : 20, Math.floor((g.S.money * 0.3) / ITEMS[id].buy)); if (k > 0 && safe('acheter', () => buy(g, id, k))) { n += k; break; } }
    go('farm'); if (!n) return 'rien à acheter (sac : ' + Object.keys(g.S.inv).filter(id => g.S.inv[id] > 0).length + ')'; } },
  { n: 'faire de la place', serves: [], want: () => (g.roomDay !== day() || (g.roomN || 0) < 3) && usedSlots(g.S) >= sacSlots(g.S) - 3, run: () => {
    if (g.roomDay !== day()) g.roomN = 0; g.roomN = (g.roomN || 0) + 1; g.roomDay = day();   // 22/12 : jusqu'à 3 fois par jour   // on garde : bois, pierres, graines, baies et mûres, sa nourriture (une pile), 2 fleurs pour les cadeaux ; tout le reste se vend
    const keepN = id => reserveGB(id) && id !== 'stone' && id !== 'wood' ? reserveGB(id) : questKeep(id) ? Infinity : CHARIOT_PARTS.includes(id) ? (sacCost(g.S) ? 99 : 0) : RELICS[id] || (id === 'bone' && !(g.S.tools || {}).rod) || /_seed$/.test(id) ? Infinity : id === 'straw' && (g.S.recipes || []).some(r => r === 'chapeau_paille') ? 40 : ['berry', 'mure'].includes(id) ? 10 : id === 'wood' ? Math.max(80, wantWood ? wantWood() : 80) : id === 'stone' ? Math.max(80, wantStone()) : ['tent'].includes(id) || (ITEMS[id] && (ITEMS[id].tool || ITEMS[id].seed)) ? Infinity : (ITEMS[id] && ITEMS[id].eat && ITEMS[id].eat.e >= 20) ? 10 : ITEMS[id] && /fleur|flower|paquerette|coquelicot|bleuet/.test(id + (ITEMS[id].n || '')) ? 2 : 0;
    go('town');
    for (const shop of Object.keys(SHOP_BUYS)) { const picks = {}; for (const id of Object.keys(g.S.inv)) { const k = keepN(id); if ((g.S.inv[id] || 0) > k && ITEMS[id] && SHOP_BUYS[shop](id, ITEMS[id])) picks[id] = g.S.inv[id] - k; } if (Object.keys(picks).length) safe('vendre', () => sellItems(g, picks, 'shop:' + shop)); }
    go('place'); for (const id of Object.keys(g.S.inv)) { const k = keepN(id); if ((g.S.inv[id] || 0) > k && ITEMS[id] && ITEMS[id].p) safe('étal', () => listItem(g, id, g.S.inv[id] - k, 1)); }
    go('farm'); } },
  { n: 'creuser les tas', serves: ['rouky.os', 'pages.pages'], want: () => (g.S.tools || {}).shovel && g.digDay !== day() && !tired(), run: () => {
    g.digDay = day(); let n = 0;
    for (const sc of ['farm', 'foret', 'carriere']) { if (sc === 'foret' && !visited.has('foret') && !(g.S.flags && g.S.flags.foretTree)) continue; go(sc); const M = safe('', () => ensureMounds(g.S, sc)); g.S.sel = 'shovel';
      for (const k of Object.keys((M && M.at) || {}).slice(0, 8)) { if (tired()) break; const [x, y] = k.split(',').map(Number); g.S.x = x + .5; g.S.y = y + .5; const r = safe('creuser', () => digMound(g, x, y)); pass(500); if (r && r !== 'tired' && r !== 'noshovel') n++; }
      collect(); }
    go('farm'); if (!n) return 'rien à creuser'; } },
  { n: 'Rouky (canne à pêche)', serves: ['rouky.voir', 'rouky.os', 'rouky.donner'], want: () => !(g.S.tools || {}).rod && (g.S.mail && g.S.mail.roukyRead || (g.S.quests && g.S.quests.rouky)) && g.roukyDay !== day(), run: () => {
    g.roukyDay = day(); go('plage'); const n = g.npcs.rouky; safe('Rouky', () => roukyTalk(g, n)); pass(); if (inv('bone') > 0) safe('donner l’os', () => giveBone(g)); pass(); go('farm'); } },
  { n: 'pêcher', serves: ['peche.premier', 'collectionrouky.tous'], want: () => (g.S.tools || {}).rod && g.fishDay !== day(), run: () => {   // 25/12 : la pêche ne coûte pas d'énergie ; il change d'eau chaque jour
    g.fishDay = day(); const eaux = ['plage', 'farm', 'port', 'town', 'montagne'].filter(z => z === 'plage' || z === 'farm' || visited.has(z)), sc = eaux[day() % eaux.length];
    go(sc); g.S.sel = 'rod'; g.fishSpots ||= {};
    let spot = g.fishSpots[sc];
    if (!spot) for (let y = 0; y < 120 && !spot; y++) for (let x = 0; x < 160 && !spot; x++) if (safe('', () => zoneAt(g.S, x, y))) spot = g.fishSpots[sc] = [x, y];
    if (!spot) { go('farm'); return 'pas d’eau trouvée'; }
    let caught = 0;
    for (let i = 0; i < 6; i++) {   // le combat est joué comme un joueur qui le réussit (le ferrage et la remontée)
      g.S.x = spot[0] + .5; g.S.y = spot[1] + 1.5; if (!safe('lancer', () => cast(g, spot[0], spot[1]))) break;
      if (g.fishing && g.fishing.phase === 'wait' && Number.isFinite(g.fishing.bite)) { const w = Math.max(0, g.fishing.bite - clock.t); pass(Math.min(w, 120_000)); clock.t = Math.max(clock.t, g.fishing.bite); safe('', () => fishTick(g, .1)); }   // on attend la touche (le temps du jeu passe)
      if (g.fishing && g.fishing.phase === 'bite' && safe('ferrer', () => hook(g))) caught++;   // hook remonte le poisson lui-même
      g.fishing = null; pass(2000);
    }
    safe('poissons pour Rouky', () => { if (g.S.quests.rouky) donnerPoissons(g, () => {}); });
    go('farm'); if (!caught) return 'rien pris'; } },
  { n: 'forge d’Igor', serves: ['forge.lettre', 'forge.igor', 'forge.four', 'forge.patron'], want: () => g.S.mail && g.S.mail.forgeRead && !(g.S.forge && g.S.forge.four && g.forgeDone) && g.forgeDay !== day(), run: () => {
    g.forgeDay = day(); go('shop_forge'); safe('Igor', () => igorForgeTalk(g, g.npcs.igor)); pass();
    if (!(g.S.forge && g.S.forge.four) && inv('stone') >= 60 && inv('wood') >= 30) { g.S.sel = 'hammer'; safe('gros four', () => useFour(g)); pass(); }
    if (g.S.forge && g.S.forge.four) { for (const id of Object.keys(PATTERNS)) if (PATTERNS[id].forge && g.S.money > PATTERNS[id].price + 100) safe('patron', () => buyPattern(g, id)); g.forgeDone = true; }
    go('farm'); } },
  { n: 'Golgolas', serves: ['golgolas.lettre', 'golgolas.meteorite', 'golgolas.materiaux'], want: () => g.S.golgo && g.S.golgo.letter && g.golgoDay !== day() && !tired(), run: () => {
    g.golgoDay = day(); go('farm'); safe('lettre de Golgolas', () => readLetter(g)); go('golgolas'); g.S.sel = 'pick';
    for (let i = 0; i < 150 && !tired(); i++) { const r = safe('météorite', () => hitMeteor(g)); if (r === 'done' || r === 'nopick' || r === 'tired') break; pass(); }
    if (!(chap('fil4') && !inv('ghostbuster')) && !(gq().veutRester && !gq().mausolee) && !demandesHistoires().some(d => Object.keys(d).some(k => /_ore$/.test(k)))) safe('dons au centre', () => contributeCenter(g)); collect(); go('farm'); } },   // 22/12 : on garde bois et pierres pour le mausolée
  { n: 'poulailler', serves: ['poulailler.acheter', 'poulailler.poule'], want: () => lvlOf(g.S.pxp || 0) >= 3 && !(g.S.built && g.S.built.coop) && g.S.money >= 1500 + 100 && g.coopDay !== day(), run: () => {
    g.coopDay = day(); go('town'); if (!g.S.coopJob) safe('Harry', () => coopTalk(g, g.npcs.harry));   // 04/12 : le poulailler s'achète chez Harry (1 500 $, niveau 3)
    if (!safe('acheter le poulailler', () => build(g, 'coop'))) { go('farm'); return 'pas pu l’acheter'; }
    go('farm');   // on le pose sur la ferme : on essaie quelques places au nord de l'enclos
    poser([[30, 13], [26, 13], [22, 13], [34, 13], [18, 13], [30, 17], [24, 17]]);
    pass(); if (g.S.toPlace) return 'pas de place trouvée'; } },
  { n: 'animaux', serves: ['poulailler.poule'], want: () => g.S.built && g.S.built.coop && g.animalDay !== day(), run: () => {
    g.animalDay = day();   // 04/12 : 3 poules au plus (150 $) ; du foin pour les nourrir ; on ramasse les œufs. 25/12 : puis lapins, bergerie et moutons quand il est riche
    const nb = t => (g.S.animals || []).filter(a => a.type === t).length, acheter = t => { if (safe('', () => canBuyAnimal(g.S, t).ok)) { go('town'); safe('acheter ' + t, () => buyAnimal(g, t)); } };
    if (nb('chicken') < 3 && g.S.money > 300) acheter('chicken');
    else if (nb('rabbit') < 2 && libreArgent() > 1400) acheter('rabbit');
    if (!(g.S.built && g.S.built.barn) && libreArgent() > BUILDINGS.barn.cost.money + 500 && safe('bergerie', () => build(g, 'barn'))) { go('farm'); poser([[30, 20], [26, 20], [22, 20], [34, 20], [30, 24], [24, 24], [18, 20], [34, 13]]); }
    if (g.S.built && g.S.built.barn && nb('sheep') < 2 && libreArgent() > 1800) acheter('sheep');
    const faim = (g.S.animals || []).filter(a => !a.fed).length - inv('hay');
    if (faim > 0 && libreArgent() > faim * ITEMS.hay.buy + 800) {   /* 25/12 : foin acheté seulement quand il a de l'avance (40 $ pièce, plus qu'un œuf) */ go('town'); safe('acheter du foin', () => buyItem(g, 'hay', faim)); }
    go('farm'); safe('nourrir', () => feedAll(g)); for (const a of g.S.animals || []) { for (let i = 0; i < 2; i++) safe('s’occuper', () => interactAnimal(g, a)); pass(200); } } },
  { n: 'tisser', serves: [], want: () => g.weaveDay !== day() && lvlOf(g.S.pxp || 0) >= 3, run: () => {
    g.weaveDay = day(); let n = 0;   // 04/12 : métier de tisseur : patrons au magasin général, vêtements à vendre, sac en toile (+2 places)
    for (const id of ['p_chapeau', 'p_bonnet', 'p_foulard', 'p_gilet']) { const P = PATTERNS[id]; if (P && !(g.S.recipes || []).includes(P.recipe) && (P.lvl || 0) <= lvlOf(g.S.pxp || 0) && libreArgent() > P.price + 300) { go('town'); safe('patron', () => buyPattern(g, id)); } }
    for (const id of ['tissu_fibre', 'gilet_laine', 'foulard', 'bonnet', 'chapeau_paille']) for (let k = 0; k < 5 && safe('', () => canCraftHandR(g.S, id)); k++) { if (safe('tisser ' + id, () => craftHand(g, id))) n++; pass(); }
    const clothes = Object.keys(g.S.inv).filter(id => g.S.inv[id] > 0 && ITEMS[id] && ITEMS[id].cloth);
    if (clothes.length) { go('place'); for (const id of clothes) safe('étal', () => listItem(g, id, g.S.inv[id], 1.2)); go('farm'); }
    if (!n && !clothes.length) return 'rien à tisser'; } },
  { n: 'musée', serves: [], want: () => g.museumDay !== day() && Object.keys(RELICS).some(id => inv(id) > 0), run: () => {
    g.museumDay = day(); go('musee_int'); safe('musée', () => giveRelics(g)); pass(); go('farm'); } },
  { n: 'forger', serves: ['forge.forger'], want: () => g.S.forge && g.S.forge.four && (g.S.recipes || []).includes('pantalon_force') && !inv('pantalon_force') && g.forgeItemDay !== day(), run: () => {
    g.forgeItemDay = day(); go('shop_forge'); safe('forger', () => forgeItem(g, 'pantalon_force')); pass(); go('farm'); } },
  { n: 'explorer', serves: [], want: () => !P.quests && g.exploreDay !== day(), run: () => {
    g.exploreDay = day(); for (const z of ['place', 'town', 'rondpoint', 'quartier', 'ranch', 'plage', 'port', 'gare', 'carriere', 'foret']) { go(z); pass(2000); } go('farm'); } },
  { n: 'cueillette', serves: ['semaine6.g1', 'cuisine.cuire'], want: () => (g.S.tools || {}).knife && g.pickDay !== day(), run: () => {   // (cueillir ne coûte pas d'énergie : on le fait même fatigué)
    g.pickDay = day(); let n = 0;   // baies et mûres de la ferme, fleurs au couteau (toutes les zones visitées), champignons de la forêt
    go('farm'); if (inv('berry') + inv('mure') < 30) { for (const [x, y] of BUSHES) { at(x, y); if (safe('cueillir', () => pickBush(g, x, y))) n++; pass(300); } collect(); }   // 25/12 : assez de baies = on les laisse
    for (const sc of ['farm', 'place', 'quartier', 'rondpoint', 'ranch']) { go(sc); const N = safe('', () => ensureNature(g, sc)); const fl = Object.keys((N && N.flowers) || (g.S.nature && g.S.nature[sc] && g.S.nature[sc].flowers) || {}).slice(0, 4);
      for (const k of fl) { const [x, y] = k.split(',').map(Number); at(x, y); for (let i = 0; i < 4; i++) { const r = safe('fleur', () => pickFlower(g, x, y)); pass(400); if (r !== 'progress') { if (r) n++; break; } } } }
    if (g.S.flags && g.S.flags.foretTree) { go('foret'); const M = safe('', () => ensureShrooms(g)) || {};
      for (const k of Object.keys(M).slice(0, 6)) { const [x, y] = k.split(',').map(Number); at(x, y); for (let i = 0; i < 4; i++) { const r = safe('champignon', () => pickShroom(g, x, y)); pass(400); if (r !== 'progress') { if (r) n++; break; } } } }
    go('farm'); if (!n) return 'rien à cueillir'; } },
  { n: 'cuisiner', serves: ['cuisine.cuire', 'semaine6.g1'], want: () => (g.S.pots || []).some(p => !p.cook) && (foodStock() < P.food || nextRecipe(true)), run: () => {   // (plusieurs fois par jour : dès qu'un chaudron est libre)
    go('farm'); let n = 0;
    for (const pot of g.S.pots || []) { if (pot.cook) continue; const id = nextRecipe(true) || nextRecipe(false); if (!id) break;   // d'abord une recette jamais faite (on explore), sinon de quoi manger
      g.S.x = pot.x + .5; g.S.y = pot.y + 1.4; if (safe('cuisiner ' + id, () => cookPot(g, pot, { ...POT_RECIPES[id].in }))) n++; pass(); }
    if (!n) return 'rien à cuisiner'; } },
  { n: 'vendre à l’étal', serves: ['etal.vendre', 'etal.vendu', 'agri.vendre', 'chezsoi.etal'], want: () => !g.soldDay || day() - g.soldDay >= 2, run: () => {
    go('place'); pass(); const id = ['flower', 'wood', 'stone'].find(i => inv(i) > 0); if (!id) return 'rien à vendre';
    g.soldDay = day(); safe('mettre en vente', () => listItem(g, id, 1, 1)); pass(); go('farm'); } },
  // 22/12 (demande de l'utilisateur) : minerais pour les quêtes (fer du Ghostbuster) : on mine beaucoup (le niveau de minage monte) et on vise les filons voulus
  { n: 'minerais pour les quêtes', serves: ['fil4.gb'], want: () => (g.S.tools || {}).pick && g.oreDay !== day() && !tired() && oreWanted().length > 0, run: () => {
    g.oreDay = day(); libre(4); const W = oreWanted();   // 22/12 : de la place pour les minerais
    for (const sc of ['carriere', 'dedale']) { if (sc === 'dedale' && !(g.S.bigrock && g.S.bigrock.broken)) continue;
      go(sc); safe('zone', () => ensureNature(g, sc)); g.S.sel = 'pick'; const N = (g.S.nature || {})[sc]; let broke = 0;
      const R = Object.entries((N && N.rocks) || {}).sort(([, a], [, b]) => (b.t === 'vein' && W.includes(VEINS[b.v]?.ore) ? 1 : 0) - (a.t === 'vein' && W.includes(VEINS[a.v]?.ore) ? 1 : 0));
      for (const [k, o] of R) { if (tired() || broke >= 25) break; if (o.border) continue;
        if (o.t === 'vein' && safe('', () => lacks(g.S, ['mining', NEED.vein[o.v] || 1]))) continue;
        const [x, y] = k.split(',').map(Number); at(x, y);
        for (let i = 0; i < 20 && N.rocks[k] && !tired(); i++) { if (safe('miner', () => hitNature(g, x, y)) === false) break; pass(); }
        if (!N.rocks[k]) { broke++; collect(); } }   // 22/12 : ramasser tout de suite (les objets au sol disparaissent)
      collect(); }
    go('farm'); } },
  // 22/12 : chariots cassés (au marteau) : les pièces servent à agrandir le sac ; on l'agrandit dès qu'on peut
  { n: 'chariots et sac', serves: [], want: () => (g.S.tools || {}).hammer && !tired() && (canGrowSac(g.S) || (sacCost(g.S) && g.chariotDay !== day() && (g.S.chariots || []).length > 0)), run: () => {
    g.chariotDay = day();
    for (const C of [...(g.S.chariots || [])]) { if (tired()) break; go(C.scene); g.S.sel = 'hammer'; at(C.x, C.y);
      for (let i = 0; i < 30 && (g.S.chariots || []).includes(C) && !tired(); i++) { if (!safe('chariot', () => hitChariot(g, C.x, C.y))) break; pass(); }
      collect(); }
    while (canGrowSac(g.S)) if (!safe('agrandir le sac', () => growSac(g))) break;
    go('farm'); } },
  // 22/12 : piles plus grandes (magasin d'amélioration) dès qu'on a l'argent, sinon le sac déborde (piles de 10)
  { n: 'piles plus grandes', serves: [], want: () => stackCost(g.S) != null && libreArgent() >= stackCost(g.S) + 150, run: () => { go('town'); safe('piles', () => buyStack(g)); go('farm'); } },
  // 22/12 (demande de l'utilisateur) : s'équiper pour gagner les combats : acheter au Troll, forger l'épée d'Igor, porter le meilleur
  { n: 'équipement', serves: ['monstres.caverne', 'magie.gelee', 'fil4.gb'], want: () => g.equipDay !== day() && g.S.wildOpen, run: () => {
    g.equipDay = day();
    if (!inv('potion_force') && libreArgent() >= (ITEMS.potion_force.buy || 1e9) + 500) safe('potion de force', () => buy(g, 'potion_force'));
    for (const id of ['armure_cuir', 'casque_cuir', 'jambieres_cuir', 'brassieres_cuir', 'massue_troll', 'manteau_fourrure', 'chapeau_fourrure']) if (!inv(id) && !Object.values(g.S.equip || {}).includes(id) && libreArgent() >= (ITEMS[id].buy || 1e9) + 200) safe('acheter ' + id, () => buy(g, id));
    if ((g.S.recipes || []).includes('epee_igor') && !inv('epee_igor') && !Object.values(g.S.equip || {}).includes('epee_igor') && inv('lingot_fer') >= 4 && inv('wood') >= 5) { go('shop_forge'); safe('forger épée', () => forgeItem(g, 'epee_igor')); }
    if ((g.S.recipes || []).includes('lingot_fer') && inv('iron_ore') >= 10 && !(chap('fil4') && !inv('ghostbuster'))) { go('shop_forge'); safe('lingot', () => forgeItem(g, 'lingot_fer')); }
    // 22/12 : les 3 armes de la forge : patron dès qu'on peut, lingots, puis l'arme
    if (g.S.forge && g.S.forge.four) {
      for (const pid of ['p_sabre', 'p_epee_cobalt', 'p_hache_guerre']) if (!(g.S.recipes || []).includes(PATTERNS[pid].recipe) && libreArgent() >= PATTERNS[pid].price + 300) safe('patron arme', () => buyPattern(g, pid));
      go('shop_forge');
      for (const [l, ore] of [['lingot_fer', 'iron_ore'], ['lingot_cobalt', 'cobalt_ore'], ['lingot_nickel', 'nickel_ore'], ['lingot_argent', 'silver_ore'], ['lingot_or', 'gold_ore']]) for (let k = 0; k < 6 && (g.S.recipes || []).includes(l) && inv(ore) >= 5 && !questKeep(ore); k++) safe('lingot', () => forgeItem(g, l));
      for (const w of ['hache_guerre', 'epee_cobalt', 'sabre_cuivre']) if (!(w === 'sabre_cuivre' && demandesHistoires().some(d => d.copper_ore)) && ((g.S.recipes || []).includes(w) && !inv(w) && !Object.values(g.S.equip || {}).includes(w))) safe('forger ' + w, () => forgeItem(g, w));
    }
    const val = id => id ? ((ITEMS[id].atk || 0) * 2 + (ITEMS[id].def || 0) * 3) : -1;
    for (const id of equippable(g.S)) { const sl = ITEMS[id].equip; if (val(id) > val((g.S.equip || {})[sl])) safe('équiper', () => equip(g, id)); }
    go('farm'); } },
  // 22/12 : rubis et émeraude du Ghostbuster au télégraphe si on a de quoi
  { n: 'pierres précieuses', serves: ['fil4.gb'], want: () => telegrapheOk(g.S) && g.teleDay !== day() && chap('fil4') && !inv('ghostbuster') && ((!inv('ruby') && g.S.money >= 500) || (!inv('emerald') && g.S.money >= 500)), run: () => {
    g.teleDay = day(); for (const [id, prix] of TELEGRAPHE) if ((id === 'ruby' || id === 'emerald') && !inv(id) && g.S.money >= prix + 150) safe('télégraphe ' + id, () => telegrapheAchat(g, id)); } },
  // 22/12 (demande de l'utilisateur) : vendre régulièrement à l'étal pour avoir des sous (le surplus des récoltes, œufs, minerais…)
  { n: 'vendre le surplus à l’étal', serves: ['etal.vendre', 'etal.vendu'], want: () => g.surplusDay !== day(), run: () => {
    g.surplusDay = day(); go('place'); const garde = id => questKeep(id) || ['wood', 'stone', 'tent', 'berry', 'mure'].includes(id) || /_seed$/.test(id) || (ITEMS[id] && (ITEMS[id].tool || ITEMS[id].keep || ITEMS[id].equip || ITEMS[id].relic));
    for (const id of Object.keys(g.S.inv)) { const n = (g.S.inv[id] || 0) - reserveGB(id) - (ITEMS[id] && ITEMS[id].eat ? 20 : 0); /* 22/12 : on garde de quoi manger (la caverne en demande) */ if (n > 0 && (reserveGB(id) && id !== 'stone' && id !== 'wood' || !garde(id)) && ITEMS[id] && ITEMS[id].p > 0) safe('étal ' + id, () => listItem(g, id, n, 1)); }
    go('farm'); } },
  // 22/12 : payer Rouky (1 000 $) quand on a l'argent (le robot ne répondait jamais au choix)
  { n: 'payer Rouky', serves: ['fil6.aveu', 'fil6.abri'], want: () => aDire(g.S, 'rouky') === 'aveu' && g.S.money >= 1000, run: () => { g.choix = 0; safe('payer Rouky', () => talk(g, 'rouky')); g.choix = null; pass(); } },
  // 22/12 (demande de l'utilisateur) : les gestes des histoires dans le monde : aller sur chaque endroit signalé (indices de Suzie,
  // chat de Jade, raiponce et dodo de Remy, achillée de Hailey, bêtes de Myst, harnais et cheval d'Ed, rendez-vous de Franck) et laisser le jeu réagir
  { n: 'histoires : gestes dans le monde', serves: [], want: () => g.histDay !== day(), run: () => {   /* 24/12 : même fatigué (ce ne sont que des pas) */
    g.histDay = day(); const m0 = g.S.minute, sc0 = g.S.scene; let fait = 0;
    const spots = () => [...familleIci(g.S), ...remyIci(g.S), ...achilleeIci(g.S), ...animauxIci(g.S), ...harnaisIci(g.S), ...clientsIci(g.S), ...jojoIci(g.S), ...harryIci(g.S), ...saraIci(g.S)];
    const ticks = () => { for (const f of [familleTick, remyTick, haileyTick, mystTick, edTick, lunaFranckTick, ed2Tick, jojoTick, harryTick, saraTick]) { const r = safe('geste', () => f(g)); if (r) fait++; } };
    for (const sc of Object.keys(SCENES)) {
      g.S.scene = sc; let L = spots(); const c = safe('', () => chevalEd(g.S, g.now() / 1000)); if (!L.length && !(c && c.scene === sc)) continue;
      g.S.scene = sc0; go(sc);
      for (const o of spots()) { g.S.x = o.x + .5; g.S.y = o.y + .6; ticks(); pass(); }
      const ch = safe('', () => chevalEd(g.S, g.now() / 1000)); if (ch && ch.scene === sc) { g.S.x = ch.x + 5; g.S.y = ch.y; ticks(); g.S.x = ch.x; g.S.y = ch.y; ticks(); pass(); }
    }
    // le rendez-vous de Franck : le soir du jour dit, derrière la banque
    for (let k = 0; k < 7; k++) { g.S.minute = 1260; if (safe('', () => rdvIci({ ...g.S, scene: 'town' }))) { go('town'); const p = safe('', () => rdvSpot()); if (p) { g.S.x = p.x + .5; g.S.y = p.y + .6; ticks(); } break; } }
    if (safe('', () => enclosOuvert(g.S)) && (g.S.tools || {}).hammer && (g.S.manu.materiaux || inv('wood') >= 40 || inv('stone') >= 20)) {   /* 24/12 : dépôts en plusieurs fois */ go('ranch'); g.S.sel = 'hammer'; for (let i = 0; i < ENCLOS_MANU.coups + 2 && enclosOuvert(g.S); i++) { safe('enclos', () => hammerEnclos(g)); pass(); } fait++; }
    if (safe('', () => afficheAnnonce(g))) fait++;
    g.S.minute = m0; go('farm'); if (!fait) return 'rien trouvé'; } },
  // 22/12 : acheter ce que les histoires demandent et qui se vend (fer à la forge, tissu chez le Troll), en gardant une réserve
  { n: 'acheter pour les histoires', serves: [], want: () => g.achatDay !== day() && g.S.money - reserveQuete() > 300 && demandesHistoires().some(d => Object.entries(d).some(([k, n]) => ITEMS[k] && ITEMS[k].buy && inv(k) < n)), run: () => {
    g.achatDay = day(); for (const d of demandesHistoires()) for (const [k, n] of Object.entries(d)) { const it = ITEMS[k]; if (!it || !it.buy) continue; const q = Math.min(n - inv(k), Math.floor((g.S.money - reserveQuete() - 300) / it.buy)); if (q > 0) safe('acheter ' + k, () => buy(g, k, q)); } } },
  // 22/12 : la tisane (Suzie) : patron du magasin général, puis à la main (2 baies + 2 pâquerettes)
  { n: 'tisane pour les histoires', serves: [], want: () => g.tisaneDay !== day() && demandesHistoires().some(d => d.tisane && inv('tisane') < d.tisane), run: () => {
    g.tisaneDay = day(); if (!(g.S.recipes || []).includes('tisane') && g.S.money > PATTERNS.p_tisane.price + 50) { go('town'); safe('patron tisane', () => buyPattern(g, 'p_tisane')); }
    if (safe('', () => canCraftHandR(g.S, 'tisane'))) safe('tisane', () => craftHand(g, 'tisane')); else return 'il manque baies ou pâquerettes'; } },
  // 22/12 (demande de l'utilisateur) : les liens : parler chaque jour à tous les habitants (histoires, scènes de cœurs, demandes)
  { n: 'liens : parler à tous', serves: [], want: () => g.liensDay !== day(), run: () => {
    g.liensDay = day(); for (const id of Object.keys(g.npcs)) { g.choix = ['igor', 'hailey', 'mineur', 'jade', 'myst', 'suzie', 'remy'].includes(id) ? 0 : null; safe('lien ' + id, () => talk(g, id)); g.choix = null; if (g.battle) combatEnCours(); pass(); } } },   // 22/12 : on accepte la proposition (défi, balade…)
];
// 22/12 : libérer n cases du sac sur place (on vend le moins cher au marchand le plus proche n'est pas possible ici : on jette le moins utile)
// 22/12 (cerveau du robot) : l'argent à garder pour l'objectif du moment (Rouky 1 000 $, achats de l'histoire suivie…)
const reserveCoop = () => lvlOf(g.S.pxp || 0) >= BUILDINGS.coop.lvl && !(g.S.built && g.S.built.coop) ? BUILDINGS.coop.cost.money + 100 : 0;   // 25/12 : il économise pour le poulailler
function reserve() { let r = reserveCoop(); if (chap('fil6') && !gq().abriPaye) r += 1000; const f = g.focus; if (f && f.startsWith('hist:')) { const d = demandeDe(f.slice(5)); if (d) for (const [k, n] of Object.entries(d)) if (ITEMS[k] && ITEMS[k].buy) r += Math.max(0, n - inv(k)) * ITEMS[k].buy; } return r; }
function histProgres() { return HISTOIRES.map(([k]) => Object.keys((g.S[k] && g.S[k].fait) || {}).length).join(','); }
function reserveQuete() { return chap('fil6') && !gq().abriPaye ? 1000 : 0; }   // 22/12 : l'argent de Rouky passe avant les achats des histoires
function libreArgent() { return (g.S.money || 0) - reserve(); }
function demandeDe(k) { const H = HISTOIRES.find(h => h[0] === k); if (!H) return null; const st = g.S[k], c = coeursDe({ ed: 'cocher', ed2: 'ed', jade2: 'jade', manu: 'chef', simplet: 'mineur' }[k] || k), e = H[1].find(e => c >= e.h && !(st && st.fait && st.fait[e.id])); return e ? (e.demande || (k === 'manu' && e.id === 'ranch' ? ENCLOS_MANU.besoin : {})) : null; }   /* 23/12 : l'enclos du Maire (bois, pierres) */
// L'objectif du jour : la première étape de l'histoire principale que le robot sait jouer, sinon une histoire d'habitant (tour à tour)
function choisirFocus() {
  for (const id of Object.keys(QUESTS)) { const q = QUESTS[id]; if (!q.main || !questVisible(g.S, id)) continue; const { done } = questProgress(g.S, id); const i = q.steps.findIndex((s, k) => !done[k]); if (i < 0) continue; const k = id + '.' + q.steps[i].id; if (k === 'fil4.gb' && (!inv('ruby') || !inv('emerald')) && !telegrapheOk(g.S) && demandeDe('luna') && !((g.skip || {})['hist:luna'] > day())) return 'hist:luna';   // 22/12 : le rubis passe par le télégraphe de Luna
    if (STRATS.some(s => s.serves.includes(k)) && !((g.skip || {})[k] > day())) return k; }
  const ouvertes = HISTOIRES.map(h => h[0]).filter(k => demandeDe(k) && !((g.skip || {})['hist:' + k] > day())); if (!ouvertes.length) return null;
  const cur = g.focus && g.focus.startsWith('hist:') && ouvertes.includes(g.focus.slice(5)) && (g.focusDays || 0) < 12 ? g.focus.slice(5) : ouvertes[(g.focusN = ((g.focusN || 0) + 1)) % ouvertes.length];
  return 'hist:' + cur;
}
const POUR_HISTOIRES = new Set(['histoires : gestes dans le monde', 'liens : parler à tous', 'acheter pour les histoires', 'minerais pour les quêtes', 'bois', 'pierres (carrière)', 'tisane pour les histoires', 'vendre le surplus à l’étal']);
const sertFocus = s => g.focus && (g.focus.startsWith('hist:') ? POUR_HISTOIRES.has(s.n) : s.serves.includes(g.focus));
// 22/12 : jouer le combat ouvert par une histoire (bagarre du saloon…)
function combatEnCours() {
  for (let t = 0; t < 3000 && g.battle && !g.battle.over; t++) { clock.t += 100; safe('combat', () => tickBattle(g, 0.1)); const B = g.battle; if (!B || !B.turn) continue;
    const food = Object.keys(g.S.inv).find(id => g.S.inv[id] > 0 && ITEMS[id] && ITEMS[id].eat && ITEMS[id].eat.h), hp = g.S.hp / (g.S.maxHp || 100);
    if (!safe('agir', () => heroAct(g, hp < .45 && food ? { act: 'item', item: food } : { act: 'attack', target: 0 }))) safe('agir', () => heroAct(g, { act: 'attack', target: 0 })); }
  const how = g.battle && g.battle.over; safe('fin du combat', () => closeBattle(g)); (g.fights ||= []).push({ day: day(), how: how || 'stop', histoire: true }); }
// 22/12 : au moins n cases libres (sinon on jette le moins utile)
function libre(n) { const free = sacSlots(g.S) - usedSlots(g.S); if (free < n) makeRoom(n - free); }
function makeRoom(n, garder = null) {   // 25/12 : libère n cases (et non n sortes d'objets) ; une pile à la fois, les objets de quête en dernier, les pierres du Ghostbuster jamais
  const but = Math.min(sacSlots(g.S), Math.max(0, sacSlots(g.S) - usedSlots(g.S)) + n), st = stackSize(g.S);
  for (let i = 0; i < 40 && sacSlots(g.S) - usedSlots(g.S) < but; i++) {
    const id = Object.keys(g.S.inv).filter(id => g.S.inv[id] > 0 && id !== garder && ITEMS[id] && !ITEMS[id].tool && !ITEMS[id].unique && !ITEMS[id].relic && !(reserveGB(id) && g.S.inv[id] - ((g.S.inv[id] % st) || st) < reserveGB(id))).sort((a, b) => (questKeep(a) - questKeep(b)) || ((ITEMS[a].p || 0) * Math.min(st, g.S.inv[a]) - (ITEMS[b].p || 0) * Math.min(st, g.S.inv[b])))[0];
    if (!id) break;
    g.S.inv[id] -= (g.S.inv[id] % st) || st; if (g.S.inv[id] <= 0) delete g.S.inv[id];
  } }
// 22/12 : demandes d'objets des étapes d'histoire en cours (l'étape suivante de chaque habitant, à son nombre de cœurs)
function demandesHistoires() { const out = []; for (const [k, E] of HISTOIRES) { const st = g.S[k], c = coeursDe({ ed: 'cocher', ed2: 'ed', jade2: 'jade', manu: 'chef', simplet: 'mineur' }[k] || k), e = E.find(e => c >= e.h && !(st && st.fait && st.fait[e.id])); if (e && !e.demande && k === 'manu' && e.id === 'ranch' && !(st && st.fait && st.fait.ranch)) out.push({ ...ENCLOS_MANU.besoin }); if (e && e.demande) { const D = (st && st.depot && st.depot[e.id]) || {}; out.push(Object.fromEntries(Object.entries(e.demande).map(([i, n]) => [i, Math.max(0, n - (D[i] || 0))]).filter(([, n]) => n > 0))); } } /* 22/12 : moins ce qui est déjà déposé */ return out; }
function besoinHist(k) { let n = 0; for (const d of demandesHistoires()) n = Math.max(n, d[k] || 0); if (g.S.manu && g.S.manu.vu && g.S.manu.vu.ranch && !g.S.manu.enclos) n = Math.max(n, ENCLOS_MANU.besoin[k] || 0); return n; }   // 22/12 : bois/pierres des histoires
function coeursDe(id) { const r = (g.S.social || {})[id]; return r ? Math.min(10, Math.floor((r.points || 0) / 250)) : 0; }
// 22/12 : objets gardés pour les quêtes en cours (jamais vendus pour faire de la place)
g.questKeep = id => questKeep(id); g.demandesH = () => demandesHistoires();
function questKeep(id) { if (reserveGB(id)) return inv(id) <= reserveGB(id);
  if (RELICS[id] || (id === 'bone' && !(g.S.tools || {}).rod) || (id === 'hay' && (g.S.animals || []).length) || pourTisser(id)) return true;   /* 25/12 : musée, os de Rox, foin des bêtes, matière à tisser */
  if (['berry', 'mure', 'paquerette'].includes(id) && inv(id) > 30) return false;   /* 25/12 : pas plus qu'il n'en faut (sinon le sac se bouche et le chaudron reste plein) */
  if ((id === 'wood' || id === 'stone') && g.S.manu && g.S.manu.vu && g.S.manu.vu.ranch && !g.S.manu.enclos && !g.S.manu.materiaux) return true;   /* 24/12 (accord de l'utilisateur) : le bois et les pierres de l'enclos de Manu, gardés */
  if (demandesHistoires().some(d => d[id])) return true; if (id === 'carrot' && !(g.S.ed && g.S.ed.ok && g.S.ed.ok.cheval) && inv('carrot') <= 8) return true; if (['raiponce', 'viande_dodo', 'achillee', 'remede_cheval'].includes(id)) return true; if ((id === 'paquerette' || id === 'berry') && demandesHistoires().some(d => d.tisane)) return true; return (id === 'squelette' && !gq().rendu) || ['chaudiere', 'sifflet_vapeur', 'piston', 'bielles', 'roue_motrice', 'manometre'].includes(id); }
// 25/12 : quantités mises de côté pour le Ghostbuster et le mausolée (le surplus se vend ou se jette, sinon les pierres n'ont plus de place)
function reserveGB(id) { if (gq().veutRester && !gq().mausolee && (id === 'wood' || id === 'stone')) return id === 'wood' ? 50 : 75; return chap('fil4') && !inv('ghostbuster') ? ({ ruby: 1, emerald: 1, iron_ore: 5, stone: 30 }[id] || 0) : 0; }
// 25/12 : matière gardée pour les vêtements dont il connaît le patron
function pourTisser(id) { return (g.S.recipes || []).some(r => HAND_RECIPES[r] && HAND_RECIPES[r].cat === 'couture' && HAND_RECIPES[r].in[id] && inv(id) <= 3 * HAND_RECIPES[r].in[id]); }
// 22/12 : minerais manquants pour les quêtes en cours
function oreWanted() { const out = []; if (chap('fil4') && !inv('ghostbuster') && inv('iron_ore') < 5) out.push('iron_ore'); for (const d of demandesHistoires()) for (const [k, n] of Object.entries(d)) if (/_ore$/.test(k) && inv(k) < n && !out.includes(k)) out.push(k); return out; }   // 22/12 : + minerais demandés par les histoires

// le découvreur ne suit pas les quêtes : seulement les gestes de base (dormir, manger, ramasser, explorer, cueillir, vendre)
  const QUEST_ONLY = new Set(['fête du Maire', 'four de Remy', 'demande du panneau', 'cadeau', 'chaudron', 'reprendre au chaudron', 'réparer cabane et grange', 'outils de la grange']);
  if (!P.quests) for (const s of STRATS) if (QUEST_ONLY.has(s.n)) s.want = () => false;
  // ── Une journée : on fait ce qui reste à faire jusqu'à la fatigue ou au soir, puis on dort ──
const log = [], qDone = {}, econ = {};
const snapQuests = () => { for (const id of Object.keys(QUESTS)) { if (!questVisible(g.S, id)) continue; const { done } = questProgress(g.S, id); QUESTS[id].steps.forEach((s, i) => { const k = id + '.' + s.id; if (done[i] && !qDone[k]) qDone[k] = day(); }); } };
// relevés : nouveautés du jour (outils, recettes, zones, objets, étapes de quêtes), argent, énergie, niveau, temps par activité
const seenSet = () => new Set([...Object.keys(g.S.tools || {}).map(k => 'outil:' + k), ...(g.S.recipes || []).map(k => 'recette:' + k), ...[...visited].map(k => 'zone:' + k), ...Object.keys(g.S.seen || {}).map(k => 'objet:' + k), ...Object.keys(g.S.fishLog || {}).map(k => 'poisson:' + k)]);
let known = seenSet();
for (let d = 0; d < DAYS; d++) {
  const today = day(), did = [], st0 = { ...statsOf(g.S) }, m0 = g.S.money, xp0 = g.S.pxp || 0, actMin = {};
  { const avance = Object.values(qDone).some(d => d >= today - 1) || histProgres() !== g.histP; g.histP = histProgres();
    if (g.focus && !avance && (g.focusDays || 0) >= 6) { (g.skip ||= {})[g.focus] = today + 10; g.focusDays = 0; }   // 22/12 : objectif sans progrès depuis 6 jours → mis de côté 10 jours
    const f = safe('focus', () => choisirFocus()); g.focusDays = f === g.focus && !avance ? (g.focusDays || 0) + 1 : 0; g.focus = f; }   // 22/12 : objectif du jour
  let outAt = null; g.eatE = 0;
  // une stratégie qui ne fait rien avancer deux fois de suite est laissée de côté jusqu'au lendemain
  const key = () => JSON.stringify([g.S.inv, g.S.tools, g.S.tent, g.S.repair, g.S.resto, g.S.quests, g.S.week1, g.S.stand && g.S.stand.lots, g.S.golgo, g.S.forge, g.S.fishLog, g.S.mail, g.S.plots, g.S.scene === 'farm' ? 0 : 1]);   // (tout ce qu'une action peut faire avancer)
  const stuck = {};
  for (let step = 0; step < 120 && g.S.minute < Math.min(P.bed, CFG.BED_LIMIT - 30); step++) {
    // bois ou pierres d'abord ? celle dont il manque proportionnellement le plus (l'énergie ne suffit pas pour tout)
    const order = inv('stone') / Math.max(1, wantStone()) <= inv('wood') / Math.max(1, wantWood()) ? [...STRATS].sort((a, b) => (b.n.startsWith('pierres') ? 1 : 0) - (a.n.startsWith('pierres') ? 1 : 0)) : STRATS;   // bois ou pierres d'abord ? celle dont il manque le plus (pierres si égalité)
    const prio = process.env.SANS_CERVEAU ? order : [...order.filter(s => s.n === 'manger'), ...order.filter(s => s.n !== 'manger' && sertFocus(s)).sort((a, b) => (b.n === 'minerais pour les quêtes') - (a.n === 'minerais pour les quêtes')), ...order.filter(s => s.n !== 'manger' && !sertFocus(s))];   // 22/12 : cerveau : l'objectif d'abord
    const s = prio.find(s => (stuck[s.n] || 0) < 2 && safe('choix ' + s.n, () => s.want()));
    if (!s) break;
    const k0 = key(), t0 = g.S.minute, st0 = inv('stone'), w0 = inv('wood'), m0r = g.S.money, e0r = g.S.energy, v0r = invValue(), r = safe(s.n, () => s.run()); if (g.battle && !g.battle.over) finirCombat();   /* 24/12 : combat lancé par une histoire */
    { const E = (econ[s.n] ||= { money: 0, energy: 0, min: 0 }); E.money += g.S.money - m0r; E.value = (E.value || 0) + invValue() - v0r; E.energy += Math.max(0, e0r - g.S.energy); E.min += Math.max(0, g.S.minute - t0); }   // (lot E4 : rentabilité de chaque activité)
    if (process.env.FLUX) { (g.flux ||= {})[s.n] ||= { stone: 0, wood: 0 }; g.flux[s.n].stone += inv('stone') - st0; g.flux[s.n].wood += inv('wood') - w0; }
    actMin[s.n] = (actMin[s.n] || 0) + Math.max(0, g.S.minute - t0);
    if (outAt == null && tired()) outAt = g.S.minute;
    if (key() === k0 || typeof r === 'string') stuck[s.n] = (stuck[s.n] || 0) + 1; else { stuck[s.n] = 0; s.lastEffect = today; }
    did.push(s.n + (typeof r === 'string' ? ` (${r})` : (stuck[s.n] >= 2 ? ' (sans effet)' : '')));
    snapQuests();
  }
  if (process.env.DEBUGDAY && +process.env.DEBUGDAY === today) console.log('j' + today, 'minute', g.S.minute, 'énergie', g.S.energy, 'stuck', JSON.stringify(stuck), STRATS.map(s => s.n + ':' + safe('', () => s.want())).join(' | '));
  // le soir : si la fête du Maire n'a pas encore eu lieu, on attend 18 h au lieu de se coucher (sinon jamais de fête)
  if (!(g.S.quests && g.S.quests.fete && g.S.quests.fete.done)) { go('farm'); for (let i = 0; i < 200 && g.S.minute < FETE_FROM; i++) pass(30_000); }
  if (feteDue(g.S)) STRATS.find(s => s.n === 'fête du Maire').run();
  go('farm'); const before = day(), mNight = g.S.money;
  safe('dormir', () => g.S.tent ? sleepTent(g) : T.sleep(g));
  if (day() === before) { g.S.minute = CFG.BED_LIMIT - 1; for (let i = 0; i < 20 && day() === before; i++) pass(60_000); }   // pas pu dormir : la nuit tombe d'elle-même
  (econ['nuit (étal, coursier)'] ||= { money: 0, energy: 0, min: 0 }).money += g.S.money - mNight;
  snapQuests();
  const now = seenSet(), news = [...now].filter(k => !known.has(k)), steps = Object.entries(qDone).filter(([, d]) => d === today).map(([k]) => 'quête:' + k); known = now;
  const st1 = statsOf(g.S);
  log.push({ day: today, focus: g.focus, did: [...new Set(did)], wood: inv('wood'), stone: inv('stone'), money: g.S.money, energy: Math.round(g.S.energy), level: g.S.pxp,
    lvl: levelOf(g.S.pxp || 0), xp: (g.S.pxp || 0) - xp0, earned: (st1.earned || 0) - (st0.earned || 0), spent: (st1.spent || 0) - (st0.spent || 0), dMoney: g.S.money - m0,
    outAt, eatE: Math.round(g.eatE || 0), food: foodStock(), news: [...news, ...steps], actMin });
  if (chaqueJour) safe('chaqueJour', () => chaqueJour(g, today));
}

if (process.env.DEBUG) { console.log('baies', inv('berries'), 'mûres', inv('mures'), 'pots', JSON.stringify(g.S.pots), 'recettes', g.S.recipes); console.log(toasts.filter(t => /baie|chaudron|🍲|mûre|cuis/i.test(t.t)).slice(-12).map(t => 'j' + t.day + ' ' + t.t).join('\n')); console.log('outils', g.S.tools, 'énergie', g.S.energy, 'bois voulu', wantWood(), 'pierres voulues', wantStone(), 'grange', need('grange'), 'repair', JSON.stringify(g.S.repair));
  const trees = Object.values(g.S.objs).filter(o => o && o.t === 'tree'); console.log('arbres', trees.length, 'adultes', trees.filter(o => o.g == null || o.g >= 3).length);
  const N = (g.S.nature || {}).carriere; console.log('carrière', N && Object.values(N.rocks || {}).map(o => (o.border ? 'b' : '') + o.t).reduce((a, x) => (a[x] = (a[x] || 0) + 1, a), {}));
  for (const s of STRATS) console.log(s.n, safe('', () => s.want())); }

  if (process.env.FLUX) console.log(JSON.stringify(g.flux));
  return { econ, fights: g.fights || [], g, S: g.S, toasts, crashes, log, qDone, STRATS, day, inv, profil, P };
}
