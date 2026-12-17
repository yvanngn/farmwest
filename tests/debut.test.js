// Lot 8 : début de partie (aucun outil, accueil du chef, grange-tunnels).
const HOUSE_DOOR_X = 21, GRANGE_DOOR_X = 32;   // 07/12 (soir) : grange à l'est de la cabane
import { test } from 'node:test';
import * as SC from '../src/world/scenes.js';   // 01/12 : le centre-ville a changé d'échelle : on ne code plus ses coordonnées en dur
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { defaultState, migrate } from '../src/core/state.js';
import { createGame } from '../src/core/game.js';
import { act } from '../src/systems/actions.js';
import { hasTool, canUpgrade } from '../src/systems/skills.js';
import { autoPickup, PICKUPS } from '../src/systems/grange.js';
import { registerNPC, placeNPC } from '../src/systems/social.js';
import { CHEF, OUT_FROM, OUT_TO } from '../src/data/npcs.js';
import { isSolid, ground } from '../src/world/map.js';

const start = (extra = {}) => makeGame({ state: { tools: {}, intro: { met: false }, grange: { found: [], broken: [] }, ...extra } });

test('nouvelle partie : aucun outil, arrivée en train, cabane et grange délabrées', () => {
  const S = defaultState();
  assert.deepEqual(S.tools, { hammer: 1 }, 'seulement le marteau');
  assert.equal(S.intro.arrived, false);
  assert.equal(S.scene, 'gare'); assert.equal(LAY.gare[Math.floor(S.y)][Math.floor(S.x)], '=', 'sur le quai de la gare (Farmwest)');
  assert.equal(isRepaired(S, 'house'), false);
  assert.equal(isRepaired(S, 'grange'), false);
  assert.equal(hasTool(S, 'hand'), true);
  assert.equal(hasTool(S, 'axe'), false);
});
test('sans hache : on ne coupe pas, et pas d’indice précis sur l’emplacement', () => {
  const { g, S, toasts } = start({ sel: 'hand' });
  S.objs['30,20'] = { t: 'tree', k: 'oak', g: 3, hp: 3 };
  S.x = 30.5; S.y = 21.5; S.dir = 1;
  act(g, 30, 20);
  assert.match(toasts().at(-1), /outil pour couper/);
  assert.equal(canUpgrade(S, 'axe').why, 'missing');
});

test('dehors : la pioche contre la grange, la hache parmi les arbres du sud', () => {
  const { g, S } = start({ tools: {} });
  for (const t of FIELD_TOOLS) { assert.equal(act(g, t.x, t.y), 'pick'); assert.equal(S.tools[t.tool], 1); }
  assert.equal(fieldToolAt(S, 14, 3), null, 'une seule fois');
  const trees = AXE_GROVE.filter(([x, y]) => genObjects()[x + ',' + y]?.t === 'tree').length;
  assert.equal(trees, AXE_GROVE.length, 'la hache est cachée parmi des arbres');
});

test('grange (une fois réparée) : les planches, la faucille, l’éboulis, la pelle', () => {
  const { g, S } = start({ tools: { axe: 1, pick: 1 } });
  assert.equal(act(g, GRANGE_DOOR_X, 8), 'door');
  assert.equal(S.scene, 'grange');
  // 14/12 : grange doublée (case d'origine x, y → 2x − 1, 2y − 2) : un coup casse tout le bloc de 2 × 2
  assert.equal(isSolid(S, 17, 2), true);
  assert.equal(act(g, 17, 2), 'break');
  assert.equal(isSolid(S, 17, 2), false, 'le passage est ouvert'); assert.equal(isSolid(S, 18, 3), false, 'tout le bloc');
  assert.equal(act(g, 23, 4), 'sickle');
  assert.equal(act(g, 25, 12), 'break', 'éboulis à la pioche');
  assert.equal(act(g, 35, 16), 'shovel');
  assert.deepEqual(S.grange.found.sort(), PICKUPS.map(p => p.tool).sort());
  assert.equal(act(g, 39, 14), 'collapse', 'la suite des tunnels reste fermée');
});
test('ancienne sauvegarde : outils gardés, pas d’accueil', () => {
  const s = migrate({ name: 'x', tools: { axe: 2, pick: 1, sickle: 1, sword: 1 } });
  assert.equal(s.tools.axe, 2);
  assert.equal(s.intro.met, true);
  assert.equal(migrate({ name: 'y' }).tools.sword, 1);
});

// ---- 15/11 midi : maire, chiens, forêt, emplacements de ferme ----
import { ensureShrooms, pickShroom } from '../src/systems/foret.js';
import { MUSHROOMS, ITEMS } from '../src/data/items.js';

import { buyAnimal, build, canBuyAnimal } from '../src/systems/economy.js';
import { FARM_LOTS } from '../src/data/buildings.js';
import { applyPresence } from '../src/net/multiplayer.js';
import { LAYOUTS } from '../src/world/scenes.js';

test('chiens : il faut un chenil, puis ils vivent en liberté', () => {
  const { g, S } = makeGame({ state: { money: 1e5, inv: { wood: 99, stone: 99 }, animals: [], built: { coop: false, pigsty: false, kennel: false, barn: false } } });
  assert.equal(canBuyAnimal(S, 'dog').why, 'home');
  assert.equal(build(g, 'kennel'), true); S.built.kennel = { x: 30, y: 10 };   // 27/11 (lot 7) : placé sur la ferme
  assert.equal(buyAnimal(g, 'dog'), true);
  assert.equal(S.animals[0].type, 'dog');
});

test('forêt : champignons de saison au pied des arbres, gros et rares plus chers', () => {
  let k = 11; const { g, S } = makeGame({ rnd: () => ((k = (k * 9301 + 49297) % 233280) / 233280), state: { scene: 'foret', season: 2, inv: {}, tools: { knife: 1 } } });
  const all = {};
  for (let d = 1; d <= 30; d++) { S.day = d; Object.assign(all, Object.fromEntries(Object.entries(ensureShrooms(g)).map(([kk, m]) => [d + ':' + kk, m]))); }
  const ms = Object.values(all), autumn = MUSHROOMS[2].map(m => m.id);
  assert.ok(ms.every(m => autumn.includes(m.sp)), 'seulement les espèces d’automne');
  const count = sz => ms.filter(m => m.size === sz).length;
  assert.ok(count('s') > count('m') && count('m') > count('l') && count('l') > 0, 'gros = rare');
  assert.ok(ms.filter(m => m.sp === 'truffe_blanche').length < ms.filter(m => m.sp === 'cepe').length, 'espèce rare = rare');
  assert.ok(ITEMS.cepe_l.p > ITEMS.cepe_s.p && ITEMS.truffe_blanche_s.p > ITEMS.cepe_l.p);
  const L = LAYOUTS.foret;
  for (const kk of Object.keys(S.foret.shrooms)) { const [x, y] = kk.split(',').map(Number); assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => L[y + b][x + a] === 'T'), 'au pied d’un arbre'); }
  const [x, y] = Object.keys(S.foret.shrooms)[0].split(',').map(Number);
  assert.equal(pickShroom(g, x, y), 'progress', 'la jauge se remplit'); pickShroom(g, x, y); assert.ok(pickShroom(g, x, y));
  assert.equal(Object.values(S.inv).reduce((a, b) => a + b, 0), 1);
});

test('forêt : des habitants s’y promènent à certaines heures', () => {
  // 27/11 (nuit) : 990 et plus 970 : elle met maintenant 24 min à marcher jusqu'à la forêt
  const { g, S } = start({ minute: 1010, day: 2 });   // 07/12 : trajet au pas, par la ferme et la clairière (au plus 45 min)
  registerNPC(g, LUNA); registerNPC(g, FRANCK);
  placeNPC(g.npcs.luna, S, OUT_FROM, OUT_TO);
  assert.equal(g.npcs.luna.scene, 'foret');
  S.day = 3; placeNPC(g.npcs.luna, S, OUT_FROM, OUT_TO);
  assert.equal(g.npcs.luna.scene, 'quartier', 'pas tous les jours');
  S.minute = 400; S.day = 2; placeNPC(g.npcs.franck, S, OUT_FROM, OUT_TO);
  assert.equal(g.npcs.franck.scene, 'franck', 'Franck dort le matin (coursier de nuit, 25/11)');
  for (const n of [LUNA, CHEF]) for (const w of n.walks) assert.equal(LAYOUTS.foret[Math.floor(w.at.y)][Math.floor(w.at.x)], '.');
});

test('une ferme de départ par joueur : 4 emplacements, chacun annonce le sien', () => {
  assert.equal(FARM_LOTS.length, 4);
  assert.equal(defaultState().farmLot, 0);
  const others = {}; applyPresence(others, { a: [{ name: 'Léa', look: {}, farmLot: 2 }] }, 'moi', 0);
  assert.equal(others.a.farmLot, 2);
});

// ---- 15/11 soir : cabane délabrée, Myst, gare, villa du maire ----
import { REPAIRS, FIELD_TOOLS, AXE_GROVE, REPAIR_STEP } from '../src/data/repairs.js';
import { isRepaired, contribute, repairNear, fieldToolAt } from '../src/systems/repair.js';
import { isPlatform, isStation, isCliff, genObjects } from '../src/world/map.js';
import { MYST } from '../src/data/npcs.js';
import { mystTick } from '../src/systems/social.js';
import { LAYOUTS as LAY } from '../src/world/scenes.js';

const ruined0 = () => ({ repair: { house: { wood: 0, stone: 0 }, grange: { wood: 0, stone: 0 } }, intro: { met: true, myst: false, arrived: true }, tools: { hammer: 1 } });

test('cabane délabrée : on ne peut pas entrer, on dépose bois et pierres jusqu’à remplir les jauges', () => {
  const { g, S, toasts } = start({ ...ruined0(), inv: { wood: 30, stone: 3 }, sel: 'hammer' });
  S.x = 21.5; S.y = 9.6;
  assert.equal(repairNear(S), 'house', 'la fenêtre des besoins s’affiche devant');
  assert.equal(act(g, HOUSE_DOOR_X, 8), 'repair', 'la porte ne s’ouvre pas : on dépose');
  assert.equal(S.scene, 'farm');
  assert.deepEqual(S.repair.house, { wood: 5, stone: 3 }, '05/12 : 5 par 5, jamais plus que ce qu’on a (3 pierres)');
  assert.equal(S.inv.wood, 30 - REPAIR_STEP);
  while (S.inv.wood) act(g, 20, 6);
  assert.equal(act(g, 20, 6), 'missing'); assert.match(toasts().at(-1), /manque/);
  S.inv.wood = 200; S.inv.stone = 200;
  while (!isRepaired(S, 'house')) assert.equal(act(g, 20, 6), 'repair');
  assert.deepEqual(S.repair.house, REPAIRS.house.need, 'jamais plus que nécessaire');
  assert.equal(S.inv.wood, 200 - (REPAIRS.house.need.wood - 30));
  assert.equal(act(g, HOUSE_DOOR_X, 8), 'door', 'on peut entrer');
});

test('grange délabrée : fermée jusqu’à sa réparation', () => {
  const { g, S } = start({ ...ruined0(), inv: {}, sel: 'hammer' });
  assert.equal(act(g, GRANGE_DOOR_X, 8), 'missing');
  assert.equal(S.scene, 'farm');
  S.repair.grange = { ...REPAIRS.grange.need };
  assert.equal(act(g, GRANGE_DOOR_X, 8), 'door');
});

test('23/11 : plus d’accueil de Myst devant la cabane (le Maire accueille à la gare) ; Myst sort le soir', () => {
  const { g, S } = start({ ...ruined0(), minute: 600, x: 2, y: 20.6 });
  S.intro.myst = 'talk'; S.intro.arrived = true;
  registerNPC(g, MYST); const n = g.npcs.myst;
  assert.equal(mystTick(g), false, 'il ne fait plus de discours');
  S.intro.myst = 'done'; S.minute = 1200; placeNPC(n, S, OUT_FROM, OUT_TO); assert.equal(n.scene, 'quartier', 'il sort le soir, devant chez lui au fond du quartier');
  assert.ok(LAY.quartier[24].slice(3, 9) === 'XXXXXX' && LAY.quartier[19][4] === 'T' && LAY.quartier[20][1] === 'T', 'sa maison est tout en bas à gauche, à l’écart derrière une rangée d’arbres');   // 02/12 : la rangée remonte d'une case au-dessus du toit
  assert.equal(MYST.look.tall && MYST.look.coat, true, 'grand, long manteau');
});
test('lot 8 : plus de gare dans la ferme (falaise sur tout le bord ouest) ; plus de villa en ville (le Maire vit au ranch)', () => {
  for (let y = 0; y < 54; y++) assert.ok(!isStation(2, y) && !isPlatform(1, y));   // 27/11 (lot 7) : ferme 72 × 54
  assert.equal(isSolid({ scene: 'farm' }, 0, 20), true, 'la falaise');
  for (let y = 0; y < 54; y++) assert.equal(isCliff(0, y), y < 26 || y > 28, '20/11 : passage vers la ferme de l’Ouest, au milieu');
  for (let x = 5; x <= 16; x++) assert.equal(ground(x, 33), 'path');
  assert.equal(LAY.town.join('').split('W').length - 1, 80, "02/12 : la lettre W est la mairie (5 × 4, ×2 le 08/12), plus la villa");
});

test('vieilles sauvegardes : cabane et grange déjà debout', () => {
  const s = migrate({ name: 'x', tools: { axe: 1 }, intro: { met: true } });
  assert.equal(isRepaired(s, 'house'), true); assert.equal(isRepaired(s, 'grange'), true);
  assert.equal(s.intro.myst, 'done');
});

// ---- 15/11 soir (5) : quartier résidentiel au sud, centre-ville à droite ----
import { SCENES } from '../src/world/scenes.js';
import { LUNA, FRANCK } from '../src/data/npcs.js';


test('Farmwest : ferme → rond-point → zone résidentielle, où habitent Luna et Franck', () => {
  const { g, S } = start({ minute: 600 });
  assert.equal(act(g, 16, 53), 'door'); assert.equal(S.scene, 'rondpoint', '19/11 : la place du panneau, au sud de la ferme');
  assert.equal(act(g, 12, 17), 'door'); assert.equal(S.scene, 'place');
  assert.equal(act(g, 12, 17), 'door'); assert.equal(S.scene, 'quartier', 'la zone résidentielle, au sud de la fontaine');
  assert.equal(act(g, 22, 0), 'door'); assert.equal(S.scene, 'place'); S.scene = 'quartier';
  assert.ok(LAY.quartier.some(r => r.includes('X')));
  registerNPC(g, LUNA); S.minute = 1030; placeNPC(g.npcs.luna, S, OUT_FROM, OUT_TO);   // 02/12 : (10 h – 16 h : au guichet de la mairie)
  assert.equal(g.npcs.luna.scene, 'quartier', 'Luna sort dans le quartier');
  S.social.luna = { ...(S.social.luna || {}), points: 1250 };
  S.x = 8.5; S.y = 6.6; assert.equal(act(g, 8, 5), 'door'); assert.equal(S.scene, 'luna');
  assert.equal(SCENES.franck.doors[0].to, 'quartier');
  assert.equal(SCENES.farm.doors.some(d => d.to === 'luna' || d.to === 'franck'), false, 'plus de maisons d’habitants sur la ferme');
});

test('Farmwest 2d : la route de l’est mène à la forêt ; le centre-ville est à l’ouest du rond-point', () => {
  const { g, S } = start({ flags: { foretTree: true } });   // 19/11 : la forêt est à l'est de la ferme principale
  for (let x = 2; x <= 70; x++) assert.equal(ground(x, 27), 'path', '20/11 : au milieu');
  assert.equal(act(g, 71, 27), 'door'); assert.equal(S.scene, 'clairiere');   // 04/12 : la clairière, puis la forêt
  assert.ok(SCENES.town.doors.some(d => d.x === SCENES.town.W - 1 && d.to === 'route_ville'), 'à l’est du centre-ville : la route vers le rond-point');
  assert.ok(SCENES.place.doors.some(d => d.x === 0 && d.to === 'route_ville') && SCENES.route_ville.doors.some(d => d.to === 'town'));
});

test('20/11 : la route de l’est (vers la forêt) va jusqu’au bord, au milieu ; plus de chemin qui ne mène à rien en haut', () => {
  assert.equal(ground(71, 27), 'path'); assert.notEqual(ground(70, 5), 'path');   // 27/11 : ferme 72 × 54
});

test('champignons : sans couteau, le héros préfère ne pas les cueillir à la main', async () => {
  const { pickShroom: pick } = await import('../src/systems/foret.js');
  const { g, S, toasts } = start({ scene: 'foret', inv: {} });
  S.foret = { day: null, shrooms: { '5,5': { sp: 'cepe', size: 'm' } } };
  assert.equal(pick(g, 5, 5), false);
  assert.ok(S.foret.shrooms['5,5'], 'il reste par terre');
  assert.match(toasts().at(-1), /idée reçue/);
});

test('réparer demande le marteau', () => {
  const { g, S } = start({ ...ruined0(), inv: { wood: 5, stone: 5 }, sel: 'hand' });
  { const h = S.tools.hammer; delete S.tools.hammer; assert.equal(act(g, 20, 6), 'look', '08/12 : sans marteau, on regarde la ruine (pas de « prends le marteau »)'); S.tools.hammer = h || 1; }
  assert.equal(S.repair.house.wood, 0);
  S.sel = 'hammer'; assert.equal(act(g, 20, 6), 'repair');
});

test('mode test : outils, caverne, vitesse ; plage ouverte, pas de canne sinon', async () => {
  const { ADMIN, setAdmin, checkCode } = await import('../src/systems/admin.js');
  const { act } = await import('../src/systems/actions.js');
  const { isOpen } = await import('../src/systems/wild.js');
  const { g } = makeGame({ state: { scene: 'town', x: 20.5, y: 30.5 } });
  assert.ok(!g.S.tools.rod);
  assert.equal(act(g, SC.TOWN_AVENUE[0], SC.TOWN_H - 1), 'door', 'la plage est ouverte (au sud du centre-ville)'); g.S.scene = 'town';
  assert.ok(!checkCode('x') && checkCode(' Yvan ') && checkCode('YVAN'));   // 27/11 : le mot magique
  setAdmin(g, true);
  try {
    assert.ok(g.S.tools.rod && g.S.tools.sword && g.S.tools.axe);
    assert.ok(isOpen(g.S));
    assert.equal(act(g, SC.TOWN_AVENUE[0], SC.TOWN_H - 1), 'door');
  } finally { ADMIN.on = false; }
});

test('Farmwest lot 2 : rond-point, ranch du Maire et port reliés', () => {
  const { g, S } = start({ minute: 600 });
  act(g, 16, 53); assert.equal(S.scene, 'rondpoint'); assert.ok(isSolid(S, 12, 8), 'la fontaine au centre');
  act(g, 12, 17); assert.equal(S.scene, 'place');   // 05/12 : la place et le rond-point ont échangé
  assert.equal(act(g, 0, 8), 'door'); assert.equal(S.scene, 'route_ville');
  S.scene = 'place'; assert.ok(!SCENES.rondpoint.doors.some(d => d.to === 'ranch'), '20/11 : plus de ranch à l’est du rond-point');
  assert.equal(act(g, 12, 17), 'door'); assert.equal(S.scene, 'quartier');
  assert.equal(act(g, 20, 30), 'door'); assert.equal(S.scene, 'ranch', '20/11 : le ranch au sud de la zone résidentielle');
  assert.ok(isSolid(S, 5, 18), 'la clôture de l’enclos');
  assert.ok(!SCENES.ranch.doors.some(d => d.to === 'port'), 'le port n’est plus relié au ranch');
  S.scene = 'port'; assert.ok(!isSolid(S, 18, 14), 'on marche sur le ponton'); assert.ok(isSolid(S, 15, 14), 'pas dans l’eau');
  S.scene = 'ranch'; assert.equal(act(g, 15, 0), 'door'); assert.equal(S.scene, 'quartier'); S.scene = 'place';
  assert.equal(act(g, 12, 0), 'door'); assert.equal(S.scene, 'rondpoint'); assert.equal(act(g, 12, 0), 'door'); assert.equal(S.scene, 'farm');
});

test('Farmwest 2d : plage au sud (mer en bas), rivière et pont au rond-point, maison du Maire au ranch', () => {
  const P = LAY.plage; assert.ok(P[P.length - 1].includes('w') && !P[0].includes('w'), 'la mer est au sud');
  const { g, S } = start({ minute: 600 });
  S.scene = 'town'; assert.equal(act(g, SC.TOWN_AVENUE[0], SC.TOWN_H - 1), 'door'); assert.equal(S.scene, 'route_plage', '20/11 : une route descend vers la plage');
  assert.equal(act(g, 4, 43), 'door'); assert.equal(S.scene, 'plage');
  assert.equal(act(g, 19, 0), 'door'); assert.equal(S.scene, 'route_plage');
  S.scene = 'rondpoint'; assert.ok(isSolid(S, 3, 4), 'la rivière'); assert.ok(!isSolid(S, 3, 8), 'le pont');
  S.scene = 'ranch'; assert.equal(act(g, 6, 5), 'door'); assert.equal(S.scene, 'ranch_maison');
});

test('Farmwest lot 3 : train → le Maire → diligence (arrêts le temps des explications) → ferme principale (plus de choix)', async () => {
  const { introTick, introActive, TRAIN_MS, GARE_PAUSE, RIDE } = await import('../src/systems/intro.js');
  const { INTRO_MYST } = await import('../src/data/npcs.js');
  const g = createGame({ state: defaultState(), rnd: () => .5, now: () => 0 });
  const said = [], sfx = []; g.bus.on('say', d => said.push(d)); g.bus.on('sfx', s => sfx.push(s));
  const end = () => { const d = said.at(-1); d.onEnd && d.onEnd(); };
  assert.ok(introActive(g.S)); assert.equal(g.S.intro.step, 'voyage');
  // 27/11 (soir) : le voyage — le train roule dans la campagne pendant les pensées du héros, puis arrive en gare
  introTick(g, .1); assert.equal(g.S.scene, 'voyage'); assert.ok(sfx.includes('whistle'), 'sifflet du train'); assert.equal(said.length, 1, 'pensées du héros dans le train');
  const x0 = g.voyX; introTick(g, 1); assert.ok(g.voyX > x0 + 3, 'le train roule pendant les pensées'); end();
  { let k = 0, wentDown = false, px = g.S.x, py = g.S.y, jump = 0; while (g.S.intro.step === 'voyage' && k++ < 300) { introTick(g, .1); if (g.voyTurn && g.voyTurn.down > 0) wentDown = true; if (g.S.intro.step === 'voyage') jump = Math.max(jump, Math.abs(g.S.x - px) + Math.abs(g.S.y - py)); px = g.S.x; py = g.S.y; } assert.ok(wentDown, '27/11 (soir) : le train tourne vers le bas'); assert.ok(jump < 2, '27/11 (nuit) : la caméra suit le train sans sauter au virage (' + jump + ')'); } assert.equal(g.S.intro.step, 'train');
  introTick(g, TRAIN_MS / 1000 + .1); assert.equal(g.S.scene, 'gare');
  assert.ok(g.S.intro.step === 'descente' || g.introHidden, 'il arrive en gare dans le train'); assert.equal(said.length, 1, 'pas deux fois les pensées');
  assert.equal(g.S.intro.step, 'train', '27/11 (nuit) : le train reste un moment à quai'); introTick(g, GARE_PAUSE / 1000 + .1); assert.equal(g.S.intro.step, 'descente');
  let n = 0; while (g.S.intro.step === 'descente' && n++ < 100) introTick(g, .1);
  assert.equal(g.introHidden, false); assert.equal(g.S.x, 4.5, 'descendu sur le quai');
  introTick(g, .1); assert.equal(said.at(-1).name, 'Myst', '05/12 : Myst accueille'); end();
  assert.equal(g.S.scene, 'gare'); assert.ok(g.ride, 'en diligence, encore à la gare');
  assert.equal(introTick(g, 1), 'locomotive', 'lot 8 : la locomotive repart une fois le héros monté'); assert.equal(g.ride.x, RIDE.gare.from, 'la diligence attend');
  n = 0; while (g.S.scene === 'gare' && n++ < 200) introTick(g, .2);
  assert.equal(g.S.scene, 'town');
  { const { LAYOUTS } = await import('../src/world/scenes.js');   // 17/12 : la diligence reste sur le chemin, d'un bout à l'autre de chaque zone
    for (const sc of ['town', 'route_ville']) { const L = LAYOUTS[sc], R = RIDE[sc]; assert.ok(R.to >= L[0].length - 1, sc + ' : traversée entière');
      for (let x = 0; x < L[0].length; x++) for (const y of [R.y - 1, R.y, R.y + .6]) assert.ok('.=D'.includes(L[Math.floor(y)][x]), `${sc} : hors du chemin en ${x},${y}`); } }
  let stops = 0, guard = 0;
  while (g.S.intro.step === 'diligence' && guard++ < 2000) {
    const before = said.length, x = g.ride && g.ride.x; introTick(g, .1);
    if (said.length > before) { stops++; assert.equal(g.ride.x, x, 'la diligence attend pendant l’explication'); assert.equal(introTick(g, 1), null, 'toujours à l’arrêt'); end(); }
  }
  assert.equal(stops, 4, '20/11 : la légende, le centre-ville (une seule fois), l’histoire sur la route, la place et l’étal');
  assert.ok(said.some(d => d.lines === INTRO_MYST.route) && said.some(d => d.lines === INTRO_MYST.place));
  assert.equal(g.S.scene, 'place');
  introTick(g, .1); assert.equal(said.at(-1).choices, undefined, '19/11 : plus de choix de ferme'); assert.equal(g.S.farmLot, 0); end();
  assert.equal(introActive(g.S), false); assert.equal(g.S.scene, 'farm'); assert.equal(g.S.intro.myst, 'done');
});

test('Farmwest lot 4 : grand arbre incassable et hache à son pied ; pas deux fois le même outil', async () => {
  const { BIG_TREE, FIELD_TOOLS } = await import('../src/data/repairs.js');
  const { pickFieldTool } = await import('../src/systems/repair.js');
  const { takePickup, PICKUPS } = await import('../src/systems/grange.js');
  const { hitObject } = await import('../src/systems/resources.js');
  const { g, S } = start({ sel: 'axe', tools: { hammer: 1, axe: 1 } });
  S.objs = genObjects();
  assert.equal(S.objs[BIG_TREE.x + ',' + BIG_TREE.y].t, 'bigtree'); assert.ok(isSolid(S, BIG_TREE.x, BIG_TREE.y));
  assert.equal(hitObject(g, BIG_TREE.x, BIG_TREE.y), false, 'incassable'); assert.ok(S.objs[BIG_TREE.x + ',' + BIG_TREE.y]);
  const axe = FIELD_TOOLS.find(t => t.tool === 'axe'); assert.ok(Math.abs(axe.x - BIG_TREE.x) <= 1 && Math.abs(axe.y - BIG_TREE.y) <= 1, 'la hache est au pied du grand arbre');
  assert.equal(isSolid(S, axe.x, axe.y), false);
  S.tools = { hammer: 1, axe: 3 }; assert.equal(pickFieldTool(g, axe.x, axe.y), null, 'déjà une hache : on ne la reprend pas'); assert.equal(S.tools.axe, 3);
  S.tools = { hammer: 1, shovel: 2 }; assert.equal(takePickup(g, PICKUPS.find(p => p.tool === 'shovel')), null); assert.equal(S.tools.shovel, 2);
  const m = migrate({ objs: { '1,1': { t: 'tree' } } }); assert.equal(m.objs['6,30'].t, 'bigtree', 'anciennes parties : le grand arbre apparaît');
});

test('Farmwest lot 4 : quêtes principales (cabane, coffre, pioche, hache, pelle), secondaires cachées au début, plus de bijou', async () => {
  const { QUESTS, questVisible } = await import('../src/systems/quests.js');
  const { contribute } = await import('../src/systems/repair.js');
  assert.ok(!QUESTS.igor, 'la quête du bijou est supprimée');
  const ids = QUESTS.debut.steps.map(s => s.id); for (const k of ['pioche', 'hache', 'four', 'grange']) assert.ok(ids.includes(k), k); assert.ok(QUESTS.cabane.steps.some(s => s.id === 'cabane'), '03/12 : la cabane est sa propre quête');
  assert.ok(!ids.includes('coffre'), '18/11 : le coffre devient une quête secondaire'); assert.ok(QUESTS.coffre && !QUESTS.coffre.main);
  assert.ok(!ids.includes('cuisine') && !ids.includes('pelle'), 'confiture retirée ; pelle fusionnée avec la grange');
  const { g, S } = start({ repair: { house: { wood: 39, stone: 15 }, grange: { wood: 0, stone: 0 } }, inv: { wood: 5, stone: 5 }, sel: 'hammer' });
  assert.equal(questVisible(S, 'coffre'), false, 'secondaire cachée'); assert.ok(!questVisible(S, 'debut'), '03/12 : cachée (la semaine du Maire la remplace)');
  const tries = []; g.bus.on('repairTry', id => tries.push(id));
  for (let i = 0; i < 3 && !isRepaired(S, 'house'); i++) contribute(g, 'house'); assert.ok(isRepaired(S, 'house'));
  S.inv.wood = S.inv.stone = 0; assert.equal(contribute(g, 'grange'), false); assert.deepEqual([tries[0], tries.at(-1)], ['house', 'grange'], '17/12 : la fenêtre des matériaux s’ouvre quand on répare, même sans matériaux');
  assert.ok(!S.recipes.includes('chest'), 'le coffre s’apprend auprès de Harry (lot 6)'); assert.ok(questVisible(S, 'coffre'));
});

test('Farmwest lot 6 (revu le 18/11) : Harry vend le plan du coffre ; métier de charpentier', async () => {
  const { HARRY } = await import('../src/data/npcs.js');
  const { registerNPC, talk, placeNPC } = await import('../src/systems/social.js');
  const { jobXp } = await import('../src/systems/jobs.js');
  const { craftHand } = await import('../src/systems/cooking.js');
  const { contribute } = await import('../src/systems/repair.js');
  const { g, S } = start({ minute: 600, repair: { house: { wood: 30, stone: 15 }, grange: { wood: 0, stone: 0 } }, inv: { wood: 120, stone: 40 }, sel: 'hammer' });
  registerNPC(g, HARRY); placeNPC(g.npcs.harry, S, 480, 1140); assert.equal(g.npcs.harry.scene, 'shop_carpenter', '27/11 : à 10 h, à son comptoir');
  talk(g, 'harry'); assert.ok(!S.recipes.includes('chest'), 'pas avant la cabane');
  for (let i = 0; i < 20 && !isRepaired(S, 'house'); i++) contribute(g, 'house');
  assert.ok(jobXp(S, 'charpentier') > 0, 'les coups de marteau comptent pour le métier');
  S.social.harry.talked = false; talk(g, 'harry'); assert.ok(!S.recipes.includes('chest'), '18/11 : plus offert, il faut acheter le plan');
  const { buyPattern } = await import('../src/systems/pots.js'); S.money = 100; assert.ok(buyPattern(g, 'p_coffre')); assert.equal(S.money, 40); assert.ok(S.recipes.includes('chest'));
  const before = jobXp(S, 'charpentier'); assert.ok(craftHand(g, 'chest')); assert.ok(jobXp(S, 'charpentier') > before);
});

test('Farmwest lot 6 : Remy Gusto habite la zone résidentielle', async () => {
  const { CUISTOT } = await import('../src/data/npcs.js');
  const { registerNPC, placeNPC } = await import('../src/systems/social.js');
  const { g, S } = start({ minute: 1400 });
  registerNPC(g, CUISTOT); placeNPC(g.npcs.cuistot, S, 480, 1140); assert.equal(g.npcs.cuistot.scene, 'remy', 'le soir, chez lui');
  S.scene = 'quartier'; assert.equal(act(g, 20, 24), 'door'); assert.equal(S.scene, 'remy');
});

test('7c : bureau du shérif au centre-ville (bloquant, commentaire du héros)', async () => {
  const { LAYOUTS, SOLID_TILES } = await import('../src/world/scenes.js');
  assert.equal(LAYOUTS.town[SC.TOWN_B.E.y + 1][SC.TOWN_B.E.x], 'E');   // (25/11 : ville agrandie) assert.ok(SOLID_TILES.includes('E'));
});

test('7e : marche en 8 images (héros qui descend du train)', async () => {
  const { WALK_N } = await import('../src/render/sprites.js');
  assert.equal(WALK_N, 8);
  const { introTick } = await import('../src/systems/intro.js');
  const g = createGame({ state: defaultState(), rnd: () => .5, now: () => 0 });
  g.S.intro.step = 'descente'; g.S.scene = 'gare'; Object.assign(g.S, { x: 2.9, y: 4.6 });
  const seen = new Set(); let n = 0;
  while (g.S.intro.step === 'descente' && n++ < 200) { introTick(g, .02); if (g.player.walkFrame) seen.add(g.player.walkFrame); }
  assert.ok(seen.size >= 6, 'au moins 6 images différentes : ' + seen.size);
  assert.ok([...seen].every(f => f >= 1 && f <= 8));
});

test('intro : « Passer l’intro » mène directement devant la ferme (première ferme libre)', async () => {
  const { introTick, introActive, skipIntro, FARM_DROP } = await import('../src/systems/intro.js');
  const g = createGame({ state: defaultState(), rnd: () => .5, now: () => 0 });
  introTick(g, .1); assert.ok(introActive(g.S));
  g.others = { x: { farmLot: 0, name: 'Bob' } };
  assert.equal(skipIntro(g), true);
  assert.equal(introActive(g.S), false); assert.equal(g.S.scene, 'farm'); assert.equal(g.S.farmLot, 1, 'ferme 0 prise → la 1');
  assert.equal(g.S.x, FARM_DROP.x); assert.equal(g.introHidden, false); assert.equal(g.ride, null);
  assert.equal(skipIntro(g), false, 'rien à passer ensuite');
});

test('lot 8 : forêt-labyrinthe — cailloux, toujours un chemin (caverne, trouée, coffre), coffre au bout avec or et composants', async () => {
  const { forestPath, FOREST_CHEST, FOREST_ROUTE, LAYOUTS: L } = await import('../src/world/scenes.js');
  const { openForestChest, forestChestFull } = await import('../src/systems/foret.js');
  const { ensureNature } = await import('../src/systems/nature.js');
  const F = L.foret;
  assert.ok(F.join('').split('#').length > 15, 'des gros cailloux dans les murs');
  assert.ok(forestPath('0,9', '29,9'), 'entrée → caverne'); assert.ok(forestPath('0,9', '27,0'), 'entrée → trouée secrète');
  const c = FOREST_CHEST; assert.equal(F[c.y][c.x], '.');
  assert.ok(forestPath('0,9', c.x + ',' + c.y).length > 25, 'le coffre est loin, au bout du labyrinthe');
  // même avec les cailloux de la nature et le coffre, le chemin reste libre, jour après jour
  const { g, S } = makeGame({ rnd: (() => { let k = 7; return () => (k = (k * 9301 + 49297) % 233280) / 233280; })(), state: { scene: 'foret', x: 1.5, y: 9.5, flags: { gforetTree: true } } });
  for (let d = 1; d <= 20; d++) { S.day = d; ensureNature(g, 'foret'); }
  const N = S.nature.foret, blocked = (x, y) => F[y][x] !== 'D' && isSolid(S, x, y);
  assert.ok(Object.keys(N.rocks).length > 5, 'des cailloux à casser aussi');
  for (const k of Object.keys(N.rocks)) assert.ok(!FOREST_ROUTE.has(k), 'pas de caillou sur le chemin ' + k);
  assert.ok(forestPath('0,9', '29,9', blocked), 'toujours au moins un chemin vers la caverne');
  assert.equal(isSolid(S, c.x, c.y), true, 'on ne marche pas sur le coffre');
  const m0 = S.money; S.inv = {};
  assert.equal(act(g, c.x, c.y), 'chest');
  assert.ok(S.money > m0, 'de l’or'); assert.ok(Object.values(S.inv).reduce((a, b) => a + b, 0) >= 6, 'des composants');
  assert.equal(forestChestFull(S), false); assert.equal(openForestChest(g), false, 'vide jusqu’à la saison suivante');
  S.season = (S.season + 1) % 4; assert.equal(forestChestFull(S), true);
});

test('lot 11 : à chaque saison, un nouveau labyrinthe au hasard, jamais bloquant (caverne, trouée, coffre)', async () => {
  const { syncForest, forestPath, FOREST_CHEST, LAYOUTS: L, forestKey } = await import('../src/world/scenes.js');
  const seen = new Set();
  for (let year = 1; year <= 3; year++) for (let season = 0; season < 4; season++) {
    const S = { year, season, scene: 'farm' }; syncForest(S);
    seen.add(L.foret.join(''));
    const c = FOREST_CHEST, chest = (x, y) => x === c.x && y === c.y;
    assert.ok(forestPath('0,9', '29,9', chest), `caverne ${year}-${season}`); assert.ok(forestPath('0,9', '27,0', chest), `trouée ${year}-${season}`);
    assert.ok(forestPath('0,9', c.x + ',' + c.y).length > 20, 'coffre au bout');
    for (const [x, y] of [[10, 7], [19, 13], [19, 12], [5, 12]]) assert.equal(L.foret[y][x], '.', 'promenades des habitants');
  }
  assert.equal(seen.size, 12, 'une forme différente à chaque saison');
  const S = { year: 1, season: 0, foret: { layout: '9-9', cut: { '3,3': 1 }, shrooms: { '1,1': {} } }, nature: { foret: { rocks: { '4,4': {} } } } };
  syncForest(S); assert.deepEqual(S.foret.cut, {}); assert.equal(S.nature.foret, undefined, 'cailloux de l’ancien labyrinthe retirés');
});

test('05/12 : Myst attend sur le quai pendant que le héros descend du train (le Maire n’est pas là)', async () => {
  const { manuAtRanch } = await import('../src/systems/fete.js');
  const { MYST, CHEF, INTRO_MYST } = await import('../src/data/npcs.js');
  for (const step of ['train', 'descente', 'myst']) {
    const g = { S: { intro: { step }, scene: 'gare' }, npcs: { chef: { ...CHEF }, myst: { ...MYST } } }; manuAtRanch(g);
    assert.equal(g.npcs.myst.scene, 'gare', step); assert.equal(g.npcs.chef.scene, 'none', step);
  }
  assert.match(INTRO_MYST.fin.at(-1), /boîte aux lettres/);
});

test('18/11 : quêtes secondaires de la cabane (agrandir, lit, coffre), visibles une fois la cabane retapée', async () => {
  const { QUESTS, questVisible, questProgress } = await import('../src/systems/quests.js');
  const { contribute, repairAt, installBed } = await import('../src/systems/repair.js');
  const { buyPattern } = await import('../src/systems/pots.js');
  const { craftHand } = await import('../src/systems/cooking.js');
  const { act } = await import('../src/systems/actions.js');
  const { g, S } = start({ repair: { house: { wood: 80, stone: 30 }, grange: { wood: 0, stone: 0 } }, inv: { wood: 160, stone: 60 }, money: 500, bed: false, sel: 'axe' });
  for (const id of ['cabane2', 'lit', 'coffre']) { assert.ok(QUESTS[id] && !QUESTS[id].main, id); assert.ok(questVisible(S, id), id); }
  S.repair.house = { wood: 0, stone: 0 }; assert.ok(!questVisible(S, 'lit'), 'cachées avant la cabane'); S.repair.house = { wood: 80, stone: 30 };
  // agrandir : le double de la cabane, marteau en main, la porte reste libre
  assert.equal(repairAt(S, 20, 6), null, 'sans marteau, on regarde seulement'); S.sel = 'hammer'; assert.equal(repairAt(S, 20, 6), 'house2'); assert.equal(repairAt(S, HOUSE_DOOR_X, 8), null, 'la porte');
  for (let i = 0; i < 200 && !isRepaired(S, 'house2'); i++) contribute(g, 'house2');
  assert.ok(isRepaired(S, 'house2')); assert.equal(S.repair.house2.wood, 80); assert.equal(S.repair.house2.stone, 30); assert.ok(questProgress(S, 'cabane2').done.every(Boolean));
  S.scene = 'farm'; S.x = 21.5; S.y = 9.6; assert.equal(act(g, HOUSE_DOOR_X, 8), 'door'); assert.equal(S.scene, 'maison', 'on entre dans la cabane agrandie');
  // lit : plan chez Harry → fabriquer → installer
  S.inv = { wood: 130, stone: 30 };
  assert.equal(questProgress(S, 'lit').cur, 0); assert.ok(buyPattern(g, 'p_lit')); assert.ok(craftHand(g, 'lit')); assert.equal(S.inv.bed, 1);
  assert.ok(installBed(g)); assert.equal(S.bed, true); assert.equal(S.inv.bed || 0, 0); assert.ok(questProgress(S, 'lit').done.every(Boolean));
  // coffre : plan chez Harry → fabriquer
  assert.ok(buyPattern(g, 'p_coffre')); assert.ok(craftHand(g, 'chest')); assert.ok(questProgress(S, 'coffre').done.every(Boolean));
});

test('26/11 : passer l’intro pendant qu’une bulle du Maire est ouverte ne bloque plus le jeu', async () => {
  const I = await import('../src/systems/intro.js');
  const { g, S } = makeGame({ state: { scene: 'gare', intro: { met: true, myst: 'wait', arrived: false, step: 'train' }, farmLot: 0 } });
  const bubbles = []; g.bus.on('say', m => bubbles.push(m)); let closed = 0; g.bus.on('sayClose', () => closed++);
  for (let t = 0; t < 400 && !bubbles.length; t++) I.introTick(g, 0.1);   // on avance jusqu'à la 1re bulle du Maire
  assert.ok(bubbles.length, 'une bulle est ouverte');
  assert.ok(I.skipIntro(g)); assert.equal(S.scene, 'farm'); assert.equal(closed, 1, 'la bulle est fermée');
  bubbles[0].onEnd && bubbles[0].onEnd();   // la bulle se ferme après coup : elle ne relance pas la suite de l'intro
  for (let t = 0; t < 50; t++) I.introTick(g, 0.1);
  assert.equal(S.scene, 'farm'); assert.equal(g.ride, null); assert.equal(g.introWait, false); assert.equal(S.intro.step, 'done');
});

test('05/12 : à l’intro, la diligence contourne la fontaine du rond-point', async () => {
  const { RIDE, rideY } = await import('../src/systems/intro.js');
  const R = RIDE.rondpoint;
  for (let x = R.from; x <= R.to; x += .25) {
    const y = rideY(R, x);
    if (x >= 10 && x <= 17) assert.ok(y >= 12, `trop près de la fontaine en x=${x} (y=${y})`);
  }
  assert.equal(rideY(R, R.from), R.y); assert.equal(rideY(R, R.to), R.y);
});

test('06/12 : cabane et grange écartées, pioche contre la grange, boîte aux lettres à l’écart, arrivée devant la cabane', async () => {
  const { HOUSE, GRANGE, MAILBOX_AT, isPath, moveBuildingsOffGrange } = await import('../src/world/map.js');
  const { FIELD_TOOLS } = await import('../src/data/repairs.js');
  const { FARM_DROP } = await import('../src/systems/intro.js');
  assert.ok(GRANGE.x0 - HOUSE.x1 >= 4, 'la grange à l’est de la cabane, avec un écart');
  assert.ok(MAILBOX_AT.x > HOUSE.x1 && MAILBOX_AT.x < GRANGE.x0, 'la boîte aux lettres entre la cabane et la grange');
  for (const B of [GRANGE, HOUSE]) for (let x = B.x0; x <= B.x1; x++) for (let y = B.y0; y <= B.y1; y++) assert.ok(!isPath(x, y), 'aucun chemin sous les bâtiments');
  const pick = FIELD_TOOLS.find(t => t.tool === 'pick'); assert.equal(pick.x, GRANGE.x1 + 1, 'la pioche contre le mur de la grange');
  assert.ok(MAILBOX_AT.x < HOUSE.x0 - 2 || MAILBOX_AT.x > HOUSE.x1 + 2, 'la boîte aux lettres n’est pas devant la cabane (pas de fenêtre de marteau)');
  { const { isGate } = await import('../src/world/map.js'), { CFG } = await import('../src/config.js');   // 07/12 (soir, l'utilisateur) : déposé au sud de la ferme, devant le portail, sur le chemin
    assert.ok(isGate(Math.floor(FARM_DROP.x), CFG.H - 1) && FARM_DROP.y > CFG.H - 4, 'déposé au sud, au portail'); assert.ok(isPath(Math.floor(FARM_DROP.x), Math.floor(FARM_DROP.y)), 'sur le chemin'); }
  const S = { built: { pigsty: { x: 20, y: 6 }, coop: { x: 30, y: 6 } }, objs: {} };
  assert.equal(moveBuildingsOffGrange(S), 2); assert.ok(S.built.coop.y > GRANGE.y1 + 1 && S.built.pigsty.y > GRANGE.y1 + 1, 'bâtiments reposés hors de la grange');
});
