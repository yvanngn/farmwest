import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { useEnergy } from '../src/systems/player.js';
import { newDay, sleep } from '../src/systems/time.js';
import { act } from '../src/systems/actions.js';
import { deployTent, nightTip } from '../src/systems/camp.js';
import { questProgress } from '../src/systems/quests.js';
import { registerNPC, placeNPC } from '../src/systems/social.js';
import { HAILEY, OUT_FROM, OUT_TO } from '../src/data/npcs.js';
import { SCENES, LAYOUTS } from '../src/world/scenes.js';

const fresh = st => makeGame({ state: { repair: { house: { wood: 0, stone: 0 }, grange: { wood: 0, stone: 0 } }, intro: { met: true, myst: false, arrived: true }, bed: false, tent: null, inv: { tent: 1 }, tools: {}, ...st } });

test('énergie à 0 : réveil à la clinique, 10 % de frais (Hailey au travail)', () => {
  const { g, S } = makeGame({ state: { energy: 3, money: 1000, scene: 'farm', day: 2, minute: 600, pxp: 0 } });   // (niveau 0 : pas de réduction d'énergie)
  const said = []; g.bus.on('clinic', d => said.push(d));
  assert.equal(useEnergy(g, 3), true);
  assert.equal(S.scene, 'clinique'); assert.equal(S.money, 900); assert.ok(S.energy > 0);
  assert.equal(said[0].fee, 100);
});

test('ne pas dormir : aucune énergie récupérée le lendemain (et pas d’amende)', () => {
  const { g, S } = makeGame({ state: { energy: 40, money: 1000 } });
  newDay(g, false);
  assert.equal(S.energy, 40); assert.equal(S.money, 1000);
});

test('quête « Premiers pas » : déployer la tente depuis le sac, puis dormir, outils, cabane (20/11 : plus de feu)', async () => {
  const { g, S } = fresh({ x: 21.5, y: 9.6 });   // 07/12 : devant la cabane (à droite du chemin nord-sud)
  assert.equal(questProgress(S, 'debut').cur, 0);
  assert.equal(deployTent(g), true); assert.ok(S.tent);
  { const { HOUSE } = await import('../src/world/map.js'); assert.ok(Math.abs(S.tent.x - HOUSE.door.x) <= 6 && S.tent.y > HOUSE.y1, '07/12 : la tente se monte à côté de la cabane, là où elle est maintenant'); }
  assert.equal(questProgress(S, 'debut').cur, 1);
  S.minute = 1000; assert.equal(nightTip(g), false, 'pas avant 18h');
  S.minute = 1080; const said = []; g.bus.on('say', d => said.push(d));
  assert.equal(nightTip(g), true); assert.ok(said[0].lines.some(l => /clinique/.test(l))); assert.equal(nightTip(g), false, 'une seule fois');
  act(g, S.tent.x, S.tent.y); said.at(-1).onChoose(0);
  assert.equal(questProgress(S, 'debut').cur, 2);
  S.tools = { pick: 1 }; assert.equal(questProgress(S, 'debut').cur, 3, 'la pioche, puis la hache');
  S.tools = { pick: 1, axe: 1 }; assert.equal(questProgress(S, 'debut').cur, 4);
  assert.equal(questProgress(S, 'debut').steps ? 0 : questProgress(S, 'debut').q.steps[questProgress(S, 'debut').cur].id, 'four', '03/12 : la cabane est une quête à part (Igor, jour 2) ; ensuite : le four');
});

test('déployer la tente loin de la cabane : refusé avec une explication', () => {
  const { g, S } = fresh({ x: 42, y: 26 });   // 07/12 : loin de la cabane (à droite)
  assert.equal(deployTent(g), false); assert.equal(S.tent, null);
});

test('Hailey travaille à la clinique du quartier de 7h à 23h', () => {
  const { g, S } = makeGame({ state: { minute: 600, quests: { etal: { met: true, day: 0 } } } });   // 02/12 : (avant la présentation de l'étal, elle attend devant l'étal)
  registerNPC(g, HAILEY); const n = g.npcs.hailey;
  placeNPC(n, S, OUT_FROM, OUT_TO); assert.equal(n.scene, 'clinique');
  S.minute = 1400; placeNPC(n, S, OUT_FROM, OUT_TO); assert.equal(n.scene, 'hailey', 'le soir, elle rentre chez elle, dans le quartier');
  assert.ok(SCENES.quartier.doors.some(d => d.to === 'hailey'));
  assert.ok(SCENES.quartier.doors.some(d => d.to === 'clinique'));
  assert.equal(LAYOUTS.quartier[5].slice(27, 31), 'XXXX');
  assert.ok(HAILEY.story.some(s => /burn-out/.test(s.t)), 'son histoire va jusqu’au burn-out');
});

test('lot 1 : pas couché à 1h → infirmerie le matin ; la nuit, Hailey double le tarif (20 %)', async () => {
  const { tickTime } = await import('../src/systems/time.js');
  const { CFG } = await import('../src/config.js');
  const { g, S } = fresh({});
  S.money = 1000; S.minute = CFG.BED_LIMIT - 1; const d = S.day;
  tickTime(g, CFG.MS_PER_MIN);
  assert.equal(S.scene, 'clinique'); assert.equal(S.money, 800); assert.equal(S.day, d + 1); assert.equal(S.minute, CFG.DAY_START + 120);
});

test('lot 1 : rappel de 18h chaque soir après le premier conseil', async () => {
  const { tickTime } = await import('../src/systems/time.js');
  const { CFG } = await import('../src/config.js');
  const { g, S } = fresh({}); const t = []; g.bus.on('toast', m => t.push(m));
  (S.quests ||= {}).debut = { nuit: true };
  S.minute = CFG.SLEEP_FROM - 1; tickTime(g, CFG.MS_PER_MIN);
  assert.ok(t.some(m => /18h/.test(m)));
});

test('16/11 : Hailey appelée pendant son jour de repos → tarif doublé et réplique dédiée', async () => {
  const { toClinic, haileyOff } = await import('../src/systems/clinic.js');
  const { g, S } = makeGame({ state: { money: 1000, day: 7, minute: 600 } });
  const ev = []; g.bus.on('clinic', d => ev.push(d));
  assert.equal(haileyOff(S), 'repos');
  toClinic(g); assert.equal(S.money, 800); assert.equal(ev[0].off, 'repos');
  S.day = 8; S.minute = 600; assert.equal(haileyOff(S), null, 'au travail : tarif normal');
});

test('02/12 : tant que l’étal n’est pas présenté, Hailey l’attend devant (sauf si on est soigné à la clinique)', () => {
  const { g, S } = makeGame({ state: { minute: 600, quests: {} } });
  registerNPC(g, HAILEY); const n = g.npcs.hailey;
  placeNPC(n, S, OUT_FROM, OUT_TO); assert.equal(n.scene, 'none', 'devant l’étal (dessinée sur la place)');
  S.scene = 'clinique'; placeNPC(n, S, OUT_FROM, OUT_TO); assert.equal(n.scene, 'clinique', 'elle nous soigne');
  S.scene = 'farm'; S.minute = 432; placeNPC(n, S, OUT_FROM, OUT_TO); assert.equal(n.walking, false, '06/12 : avant la présentation, elle attend devant l’étal, sans partir au nord');
});
