import { CFG } from '../src/config.js';
// Lot 10 : Terres sauvages (zone de combat façon Zelda Game Boy).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame, seq, ramasse } from './helpers.js';
import { act } from '../src/systems/actions.js';
import { updateWild, hitZRock, openWild, caveDoor, hitBig, openCaveChest } from '../src/systems/wild.js';
import { ROOM_TYPES, rollType, caveLayout, newRoom, CW, CH, CMID, has, CHEST } from '../src/systems/cave.js';
import { LAYOUTS } from '../src/world/scenes.js';
import { attack } from '../src/systems/combat.js';
import { ZROCKS, GATE } from '../src/data/wild.js';
import { fulfillOrder, village } from '../src/systems/market.js';
import { PROJECTS } from '../src/data/requests.js';
import { defaultState } from '../src/core/state.js';

const rand = (k = 5) => () => ((k = (k * 9301 + 49297) % 233280) / 233280);

test('l’entrée de la caverne (au bout de la forêt) est fermée au début', () => {
  assert.equal(defaultState().wildOpen, false);
  const { g, S } = makeGame({ state: { wildOpen: false, scene: 'foret' } });
  assert.equal(act(g, GATE.x, GATE.y), 'locked');
  assert.equal(S.scene, 'foret');
});

test('25/11 : niveau 5 — lettre du shérif, Jojo donne l’épée et la clé, la caverne s’ouvre', async () => {
  const { levelMails, openMailbox } = await import('../src/systems/mail.js'), { jojoTalk } = await import('../src/systems/wild.js');
  const { questVisible, questProgress } = await import('../src/systems/quests.js');
  const { g, S } = makeGame({ state: { wildOpen: false, tools: { axe: 1 }, inv: {}, mail: { cadeau2: true, cadeau2Read: true, cadeau3: true, cadeau3Read: true, cadeau4: true, cadeau4Read: true, cadeau5: true, cadeau5Read: true, tisane: true, tisaneRead: true, seeds: true, seedsRead: true, rouky: true, roukyRead: true } } });
  const n = { name: 'Jojo', color: '#d8b04a' };
  assert.equal(jojoTalk(g, n), false, 'avant sa lettre : rien');
  S.scene = 'foret'; assert.equal(act(g, GATE.x, GATE.y), 'locked', 'grille fermée à clé');
  assert.equal(levelMails(g, 4), 0); assert.equal(levelMails(g, 5), 1); assert.equal(openMailbox(g), 'monstres');
  assert.ok(questVisible(S, 'monstres'));
  assert.equal(jojoTalk(g, n), true); assert.equal(S.wildOpen, true); assert.equal(S.tools.sword, 1);
  assert.equal(jojoTalk(g, n), false, 'une seule fois');
  assert.equal(act(g, GATE.x, GATE.y), 'door'); assert.equal(S.scene, 'wild');
  assert.equal(questProgress(S, 'monstres').cur, 3, 'quête finie en entrant');
});

test('lot 10 : salles 20 fois plus grandes, tirées au hasard avec les probabilités choisies, toujours traversables', () => {
  assert.ok(CW * CH >= 20 * 10 * 8 * 0.95);
  assert.equal(Math.round(ROOM_TYPES.reduce((a, [, p]) => a + p, 0) * 100), 100);
  const n = {}, r = rand(3); for (let k = 0; k < 20000; k++) { const t = rollType(r); n[t] = (n[t] || 0) + 1; }
  for (const [t, p] of ROOM_TYPES) assert.ok(Math.abs(n[t] / 20000 - p) < 0.015, t + ' ' + n[t]);
  for (const [t] of ROOM_TYPES) for (let seed = 1; seed < 40; seed++) {
    const { rows, chest } = caveLayout(seed * 7919, t), seen = new Set(['0,' + CMID]), q = ['0,' + CMID];
    while (q.length) { const [x, y] = q.shift().split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (!seen.has(k) && rows[y + b] && '.D'.includes(rows[y + b][x + a] || 'T')) { seen.add(k); q.push(k); } } }
    assert.ok(seen.has((CW - 1) + ',' + CMID), `${t} ${seed} : de l'entrée à la sortie`);
    if (chest) assert.ok(seen.has(chest.x + ',' + chest.y), `${t} : coffre accessible`);
  }
});

test('lot 10 : on voit les monstres de la salle ; sortie est = nouvelle salle plus profonde, ouest de la 1re = forêt', () => {
  const { g, S } = makeGame({ rnd: rand(), state: { wildOpen: true, scene: 'wild', x: 1.6, y: 4.5 } });
  updateWild(g, 0.016);
  assert.equal(S.wild.n, 0); assert.ok(LAYOUTS.wild[0].length === CW);
  if (has(S.wild.type, 'monstres')) assert.ok(g.enemies.length >= 6);
  assert.equal(caveDoor(g, 'next'), 'room'); assert.equal(S.wild.n, 1); updateWild(g, 0.016);
  assert.equal(caveDoor(g, 'prev'), 'room'); assert.equal(S.wild.n, 0); assert.ok(S.x > CW - 3);
  assert.equal(caveDoor(g, 'prev'), 'foret');
});

test('lot 10 : rocher géant, coffre du labyrinthe', () => {
  const { g, S } = makeGame({ rnd: rand(), state: { wildOpen: true, scene: 'wild', sel: 'pick', tools: { pick: 5 }, inv: {}, money: 0 } });
  newRoom(g, 0); S.wild.type = 'gros_rocher'; S.wild.big = { kind: 'rock', x: 20, y: 15, hp: 10 };
  for (let k = 0; k < 10 && S.wild.big; k++) { g.lastHit = -1e9; g.hitT = 0; hitBig(g, 20, 15); }
  assert.equal(S.wild.big, null);
  S.wild.type = 'labyrinthe'; S.wild.chest = { x: 5, y: 5, open: false };
  assert.ok(openCaveChest(g, 5, 5)); assert.ok(S.money >= CHEST.labyrinthe.money[0]); assert.ok(S.wild.chest.open);
});

test('lot 30a : toucher un monstre de la caverne lance le combat (avec ses voisins de salle)', () => {
  const { g, S } = makeGame({ rnd: rand(), state: { wildOpen: true, scene: 'wild', x: 25, y: 4.5, hp: 100 } });
  updateWild(g, 0.016); S.x = 25; S.y = 4.5; g.enemies.length = 0; g.player.iframe = 0;
  g.enemies.push({ type: 'pig', x: 25.3, y: 4.5, hp: 90, cd: 0, hit: 0, t: 0 }, { type: 'slime_v', x: 27, y: 4.5, hp: 60, cd: 0, hit: 0, t: 0 });
  updateWild(g, 0.016);
  assert.ok(g.battle); assert.equal(g.battle.foes.length, 2); assert.equal(S.hp, 100, 'pas de dégâts hors combat');
});

test('lot 30a : vaincre un slime bleu donne de la gelée, un cochon de l’argent', async () => {
  const { startBattle, heroAct } = await import('../src/systems/battle.js');
  const { g, S } = makeGame({ rnd: seq(0.5), state: { scene: 'wild', x: 5, y: 4, money: 0, inv: {}, tools: { sword: 1 } } });
  const slime = { type: 'slime_b', x: 5.5, y: 4, hp: 10, room: 0 }, pig = { type: 'pig', x: 4.5, y: 4, hp: 10, room: 0 };
  g.enemies.push(slime, pig); startBattle(g, slime, [pig]);
  g.battle.turn = true; heroAct(g, { act: 'attack', target: 0 });
  g.battle.turn = true; heroAct(g, { act: 'attack', target: 0 });
  assert.equal(g.battle.over, 'win'); assert.equal(S.inv.slime, 1); assert.equal(S.money, 10); assert.equal(g.enemies.length, 0);
});

test('minerais : rubis ou émeraude, plus souvent sur les gros cailloux', () => {
  assert.ok(ZROCKS.zrock1.ore < ZROCKS.zrock2.ore && ZROCKS.zrock2.ore < ZROCKS.zrock3.ore && ZROCKS.zrock1.ore <= 0.02);
  const { g, S } = makeGame({ rnd: seq(0.01, 0.9), state: { scene: 'wild', sel: 'pick', inv: {}, tools: { pick: 5 } } });
  S.wild = { day: S.year + '-' + S.season + '-' + S.day, rocks: { '5,5': { t: 'zrock3', hp: 2 } } };
  hitZRock(g, 5, 5); hitZRock(g, 5, 5); ramasse(g);
  assert.equal(S.inv.stone, 3);
  assert.equal((S.inv.ruby || 0) + (S.inv.emerald || 0), 1);
});

test('lot 30a : perdre un combat dans la caverne → réveil à la clinique', async () => {
  const { startBattle, tickBattle, closeBattle } = await import('../src/systems/battle.js');
  const { g, S } = makeGame({ rnd: seq(0.5), state: { scene: 'wild', hp: 3, money: 1000 } });
  const e = { type: 'slime_b', x: S.x, y: S.y, hp: 100, room: 0 }; g.enemies.push(e); startBattle(g, e);
  g.battle.hero.atb = 0; g.battle.foes[0].atb = 0.99; tickBattle(g, 0.1);
  assert.equal(g.battle.over, 'lose'); closeBattle(g);
  assert.equal(S.scene, 'clinique'); assert.ok(S.hp > 0); assert.ok(S.money < 1000);
});

test('mode test : portail ouvert dès le début et épée posée devant', async () => {
  const { CFG } = await import('../src/config.js');
  const { pickTestSword, TEST_SWORD } = await import('../src/systems/wild.js');
  CFG.ACCES_TEST = true; CFG.CAVE_OPEN = true;
  try {
    const { g, S } = makeGame({ state: { tools: {}, wildOpen: false, scene: 'farm' } });
    assert.equal(pickTestSword(g, TEST_SWORD.x, TEST_SWORD.y), true);
    assert.equal(S.tools.sword, 1);
    assert.equal(pickTestSword(g, TEST_SWORD.x, TEST_SWORD.y), false, 'une seule fois');
    S.scene = 'foret'; assert.equal(act(g, 29, 9), 'door');
    assert.equal(S.scene, 'wild');
  } finally { CFG.ACCES_TEST = false; CFG.CAVE_OPEN = false; }
});

test('lot 30a : après une fuite, un court répit (on ne retombe pas tout de suite en combat)', async () => {
  const { startBattle, heroAct, closeBattle } = await import('../src/systems/battle.js');
  const { g, S } = makeGame({ rnd: seq(0.1), state: { scene: 'wild', x: 5, y: 4 } });
  g.wildRoom = 0; const e = { type: 'slime_v', x: 5.2, y: 4, hp: 60, cd: 0, hit: 0, room: 0, t: 0 }; g.enemies.push(e); startBattle(g, e);
  g.battle.turn = true; heroAct(g, { act: 'flee' }); assert.equal(g.battle.over, 'fled'); closeBattle(g);
  assert.ok(g.player.iframe > 0); updateWild(g, 0.016); assert.equal(g.battle, null);
});

test('caverne sombre : il fait sombre, sortie juste à l’arrivée', async () => {
  const { SCENES } = await import('../src/world/scenes.js');
  assert.equal(SCENES.wild.dark, true);
  assert.ok(SCENES.wild.doors.some(d => d.x === 0 && d.y === CMID && d.to === 'wild:prev'));
});

test('pour l’instant : caverne fermée, pas d’épée', async () => {
  const { isOpen } = await import('../src/systems/wild.js');
  const { g, S } = makeGame({ state: { wildOpen: true, tools: {} } });
  assert.equal(isOpen(S), false);
  assert.equal(openWild(g), false); assert.equal(S.tools.sword, undefined);
});
