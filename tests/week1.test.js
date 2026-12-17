// 27/11 (soir) : la semaine du Maire — une lettre par jour (jours 1 à 7), objectifs du jour, récompense
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { WEEK1, week1Tick, week1Unread, readWeek1, goalsOf, week1Rewards } from '../src/systems/week1.js';
import { openMailbox, hasUnread } from '../src/systems/mail.js';
import { QUESTS } from '../src/systems/quests.js';
import { bump } from '../src/systems/stats.js';

test('semaine du Maire : 7 lettres, une par jour, un objectif déjà fait est coché d’office (03/12), récompense une fois', () => {
  assert.equal(WEEK1.length, 7); for (const L of WEEK1) assert.ok(L.lines.length && L.goals.length >= 1 && L.reward.money > 0);   // 03/12 : semaine allégée
  const { g, S } = makeGame({ state: { day: 1, money: 0, inv: {}, week1: { start: null, got: 0, read: 0, base: {}, done: [] } } });   // 18/12 : vieille partie (une lettre par jour) ; le rythme du joueur : rythme.test.js
  assert.ok(week1Tick(g)); assert.ok(week1Unread(S) && hasUnread(S)); assert.equal(week1Tick(g), false, 'une seule par jour');
  S.tent = { x: 1, y: 1 }; S.tools = { pick: 1, axe: 1 }; S.quests = { fete: { attended: true } };
  assert.equal(openMailbox(g), 'semaine'); assert.ok(goalsOf(S, 0).every(x => x.ok));
  assert.ok(QUESTS.semaine1.unlock(S) && QUESTS.semaine1.steps.every(st => st.done(S)));
  assert.equal(week1Rewards(g), 1); assert.equal(S.money, WEEK1[0].reward.money); assert.equal(week1Rewards(g), 0, 'une seule fois');
  S.day = 2; assert.ok(week1Tick(g)); readWeek1(g);
  assert.ok(!goalsOf(S, 1)[0].ok); bump(g, 'wood', 20); assert.ok(goalsOf(S, 1)[0].ok, 'le bois compte');
  for (let i = 0; i < 6; i++) S.social['h' + i] = { points: 0, talks: 1 }; S.week1.read = 5; assert.ok(goalsOf(S, 4)[0].ok, 'déjà faites avant la lettre : coché');
  S.day = 30; week1Tick(g); assert.equal(S.week1.got, 7, 'pas plus de 7 lettres');
});

test('03/12 : suites « Les premières cultures » (grange retapée) et « Chez soi » (cabane retapée)', async () => {
  const { QUESTS } = await import('../src/systems/quests.js');
  const { g, S } = makeGame({ state: { day: 8 } });
  S.tools = {}; assert.equal(QUESTS.agri.unlock(S), false); S.tools = { shovel: 1 }; assert.ok(QUESTS.agri.unlock(S));
  bump(g, 'harvest', 1, 'wheat'); assert.ok(QUESTS.agri.steps.slice(0, 3).every(st => st.done(S)), 'récolte faite avant : cochée');
  assert.equal(QUESTS.chezsoi.steps.length, 3); assert.ok(QUESTS.maison, 'l’autre quête « maison » existe toujours');
});
