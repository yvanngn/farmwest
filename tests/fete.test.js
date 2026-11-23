// 22/11 : la fête d'accueil chez le Maire (quête « Se présenter au Maire »).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { feteTick, feteAllows, feteDue, timePaused, fetePlace, useTable, take, eat, chifoumi, beats, canChifoumi, TABLES, TAKE_MAX, SPOTS, ARRIVE, distToRanch, feteQ } from '../src/systems/fete.js';
import { act } from '../src/systems/actions.js';
import { sleep } from '../src/systems/time.js';
import { talk, registerNPC } from '../src/systems/social.js';
import * as N from '../src/data/npcs.js';

const setup = (state = {}) => {
  const m = makeGame({ state: { intro: { step: 'done', myst: 'done' }, scene: 'farm', minute: 600, ...state } });
  const said = []; m.g.bus.on('say', d => said.push(d));
  for (const v of Object.values(N)) if (v && v.id && v.name) registerNPC(m.g, v);
  m.g.enterScene = (to, sp) => { m.S.scene = to; m.S.x = sp.x; m.S.y = sp.y; };
  return { ...m, said };
};

test('fête : invitation à 18 h, seulement vers le ranch, pas de sommeil avant', () => {
  const { g, S, said } = setup();
  assert.equal(feteTick(g), null, 'pas avant 18 h');
  S.minute = 1080; assert.equal(feteTick(g), 'invite'); assert.ok(feteDue(S));
  assert.ok(said.some(d => d.lines.join(' ').includes('Maire')));
  assert.equal(feteAllows(S, 'farm', 'place'), true, 'la place est sur le chemin');
  assert.equal(feteAllows(S, 'place', 'rondpoint'), true);
  assert.equal(feteAllows(S, 'rondpoint', 'ranch'), true);
  assert.equal(feteAllows(S, 'farm', 'carriere'), false, 'la carrière : non');
  assert.equal(feteAllows(S, 'rondpoint', 'town'), false, 'le centre-ville : non');
  assert.equal(feteAllows(S, 'farm', 'house'), false, 'même pas rentrer dans la cabane');
  assert.ok(distToRanch('farm') > distToRanch('place') && distToRanch('place') > distToRanch('rondpoint'));
  S.minute = 1200; assert.equal(sleep(g), false, 'dormir : il faut d’abord se présenter');
});

test('fête : au ranch le soir, tout le monde est là, le temps est en pause, il reprend en sortant', () => {
  const { g, S, said } = setup({ minute: 1100 });
  feteTick(g); g.enterScene('ranch', ARRIVE);
  assert.equal(feteTick(g), 'start'); assert.ok(timePaused(S));
  assert.ok(said.some(d => d.name === 'Manuel' && d.lines[0].includes(S.name)), 'le Maire nous accueille par notre nom');
  fetePlace(g);
  for (const id in SPOTS) if (g.npcs[id]) assert.equal(g.npcs[id].scene, 'ranch', id + ' est à la fête');
  g.enterScene('rondpoint', { x: 23, y: 8 }); assert.equal(feteTick(g), 'end');
  assert.ok(!timePaused(S)); assert.ok(feteQ(S).done); assert.equal(feteAllows(S, 'rondpoint', 'town'), true, 'après la fête, on va où l’on veut');
});

test('fête : à minuit, le Maire vient chercher le héros', () => {
  const { g, S, said } = setup({ minute: 1080 });
  feteTick(g); S.minute = 1440;
  assert.equal(feteTick(g), 'fetch'); assert.ok(g.cutscene);
  const d = said.find(x => x.name === 'Manuel'); d.onEnd();
  assert.equal(S.scene, 'ranch'); assert.ok(feteQ(S).on); assert.ok(!g.cutscene);
});

test('fête : manger, emporter 3 plats au plus, chifoumi', () => {
  const { g, S, said } = setup({ minute: 1100, energy: 10 });
  feteTick(g); g.enterScene('ranch', ARRIVE); feteTick(g);
  const t = TABLES[0]; assert.equal(act(g, t.x, t.y), 'table');
  const e0 = S.energy; eat(g, 'bread'); assert.ok(S.energy > e0);
  for (let i = 0; i < 5; i++) take(g, 'croissant');
  assert.equal(S.inv.croissant, TAKE_MAX, '3 plats au plus');
  assert.ok(beats(0, 2) && beats(1, 0) && beats(2, 1) && !beats(0, 1));
  fetePlace(g); assert.ok(canChifoumi(S, 'jade'));
  g.rnd = () => .99;   // Jade joue « ciseaux » (2) : la pierre gagne
  const before = Object.values(S.inv).reduce((a, b) => a + b, 0);
  assert.equal(chifoumi(g, 'jade', 0, l => said.push({ lines: l })), 'gagne');
  assert.equal(Object.values(S.inv).reduce((a, b) => a + b, 0), before + 1, 'un petit cadeau');
  assert.ok(!canChifoumi(S, 'jade'), 'un cadeau par habitant');
  assert.equal(talk(g, 'luna'), 'fete'); assert.ok(feteQ(S).met.includes('luna'));
});

// 23/11 : avant la fête, les habitants en parlent ; dès le lendemain, Remy apprend à cuisiner (chaudron, avant le four).
import { questVisible } from '../src/systems/quests.js';
import { cuistotTalk } from '../src/systems/resto.js';
test('fête : on en parle avant ; Remy donne le chaudron le lendemain ; Ghostbuster caché jusqu’au hululement', () => {
  const { g, S, said } = setup();
  talk(g, 'luna'); assert.match(said.at(-1).lines[0], /ce soir/i, 'Luna parle de la fête');
  assert.equal(questVisible(S, 'ghost'), false); S.quests.ghost = { n1: 1 }; assert.equal(questVisible(S, 'ghost'), true);
  assert.equal(questVisible(S, 'cuisine'), false);
  feteQ(S).done = true; assert.equal(questVisible(S, 'cuisine'), true);
  cuistotTalk(g, g.npcs.cuistot); assert.ok(S.recipes.includes('chaudron'), 'le plan du chaudron, sans le four');
  cuistotTalk(g, g.npcs.cuistot); assert.ok(S.resto.asked, 'ensuite, il parle de son four');
});
