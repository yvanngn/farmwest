// 14/12 : la magie de Merlin, les sorts, l'équipement, les mines et le dragon
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { merlinTalk, manaTick, porteMines, aMagie } from '../src/systems/magie.js';
import { MERLIN, COMPOS, MANA, MAGIE_LEVEL } from '../src/data/magie.js';
import { equipDef, SLOTS, equip } from '../src/systems/equip.js';
import { bossDe, newRoom } from '../src/systems/cave.js';
import { NPCS } from '../src/data/npcs.js';
import { LAYOUTS, SCENES, TOUR_MERLIN, PORTE_MINES } from '../src/world/scenes.js';
import { levelMails, openMailbox } from '../src/systems/mail.js';

test('14/12 : Merlin écrit au niveau 8, demande 3 composants, puis donne la magie', () => {
  const { g, S } = makeGame({ state: {} });
  assert.ok(NPCS.merlin); assert.equal(MAGIE_LEVEL, 8);
  levelMails(g, 8); assert.equal(S.mail.merlin, true); for (let i = 0; i < 12 && !S.mail.merlinRead; i++) openMailbox(g); assert.equal(S.mail.merlinRead, true);
  assert.equal(merlinTalk(g, MERLIN), 'demande'); assert.equal(merlinTalk(g, MERLIN), 'attente');
  for (const id of Object.keys(COMPOS)) S.inv[id] = 1;
  assert.equal(merlinTalk(g, MERLIN), 'potion'); assert.ok(aMagie(S)); assert.equal(S.magie.mana, MANA.max);
  assert.ok(Object.keys(COMPOS).every(id => !S.inv[id]), 'composants donnés');
  S.magie.mana = 0; for (let i = 0; i < MANA.minParPoint * 3; i++) manaTick(S); assert.equal(S.magie.mana, 3, 'le mana remonte doucement');
});

test('14/12 : la porte des mines reste scellée sans magie ; tour et porte posées dans la montagne', () => {
  const { g, S } = makeGame({ state: {} });
  assert.equal(porteMines(g), false); S.magie = { on: true, mana: 10, max: 100 }; assert.equal(porteMines(g), true);
  const L = LAYOUTS.montagne; assert.equal(L[PORTE_MINES.y][PORTE_MINES.x], 'D'); assert.equal(L[TOUR_MERLIN.y + TOUR_MERLIN.h - 1][TOUR_MERLIN.x + 1], 'D');
  assert.ok(SCENES.montagne.doors.some(d => d.to === 'mines') && SCENES.montagne.doors.some(d => d.to === 'tour_merlin'));
});

test('14/12 : équipement (arme, casque, armure, brassières, jambières) et défense', () => {
  const { g, S } = makeGame({ state: {} });
  for (const k of ['arme', 'tete', 'corps', 'bras', 'jambes']) assert.ok(SLOTS[k], k);
  S.inv.armure_fer = 1; S.inv.casque_fer = 1; assert.ok(equip(g, 'armure_fer')); assert.ok(equip(g, 'casque_fer'));
  assert.equal(equipDef(S), 8);
});

test('14/12 : boss de la Caverne sombre selon la profondeur, dragon au fond des mines', () => {
  assert.equal(bossDe({ n: 1 }), 'roi_slime'); assert.equal(bossDe({ n: 7 }), 'golem'); assert.equal(bossDe({ n: 13 }), 'reine_araignee'); assert.equal(bossDe({ mine: true, n: 5 }), 'dragon');
  const { g, S } = makeGame({ state: {} }); newRoom(g, 5, 'W', true); assert.equal(S.wild.type, 'boss'); assert.ok(S.wild.mine);
  newRoom(g, 2, 'W', false); assert.ok(!S.wild.mine);
});

// 14/12 (rejeu de bout en bout) : chaque étape de la quête par les vrais combats
import { QUESTS } from '../src/systems/quests.js';
import { startBattle, heroAct } from '../src/systems/battle.js';
const gagne = (g, type) => { const e = { type, hp: 1 }; g.enemies = [e]; startBattle(g, e); for (let i = 0; i < 20 && !g.battle.over; i++) { g.battle.turn = true; heroAct(g, { act: 'attack' }); } const ok = g.battle.over; g.battle = null; return ok; };
test('14/12 : quête de la magie jouée de bout en bout (boss, potion, porte, dragon)', () => {
  const { g, S } = makeGame({ state: {} });
  const fait = () => QUESTS.magie.steps.filter(s => s.done(S)).length;
  levelMails(g, 8); for (let i = 0; i < 12 && !S.mail.merlinRead; i++) openMailbox(g);
  merlinTalk(g, MERLIN);
  for (const boss of Object.values(COMPOS)) assert.ok(gagne(g, boss), boss);
  for (const id of Object.keys(COMPOS)) assert.ok(S.inv[id] > 0, 'composant ' + id + ' tombé du boss');
  assert.equal(merlinTalk(g, MERLIN), 'potion');
  assert.ok(porteMines(g));
  assert.ok(gagne(g, 'dragon')); assert.ok(S.quests.magie.dragon);
  assert.equal(fait(), QUESTS.magie.steps.length, 'toutes les étapes cochées');
});
