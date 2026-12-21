// 04/12 : Red Rhum, l'année 2 : arrivée sur la ferme, envoyé dans la zone résidentielle, mépris, rumeurs, sabotage du train
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rrPhase, rrPlace, rrTalk, rumeurRed, trainSabote, rrQ, PHASES } from '../src/systems/redrhum.js';

test('04/12 : Red Rhum : absent l’an 1 ; sur la ferme ; envoyé au quartier ; rumeurs ; sabotage du train', () => {
  const S = { year: 1, season: 0, day: 1, minute: 600, name: 'Yvan' }, said = [];
  const g = { S, bus: { emit: (e, d) => { if (e === 'say') { said.push(d); if (d.onChoose) d.onChoose(0); } } } };
  assert.equal(rrPhase(S), 'absent'); assert.equal(rrPlace(S).scene, 'none');
  S.year = 2; assert.equal(rrPhase(S), 'absent', '21/12 : plus à l’année 2');
  S.pxp = 9980; assert.equal(rrPhase(S), 'ferme', 'au niveau 10'); assert.equal(rrPlace(S).scene, 'farm');
  rrTalk(g, { name: 'Red Rhum' }); assert.ok(rrQ(S).envoye); assert.equal(rrPhase(S), 'mepris'); assert.equal(rrPlace(S).scene, 'quartier');
  assert.equal(rumeurRed(S, 'luna'), null, 'pas encore de rumeurs');
  S.day += PHASES.rumeurs; assert.equal(rrPhase(S), 'rumeurs');
  assert.ok(['luna', 'igor', 'ed', 'jojo', 'hailey', 'franck'].some(id => rumeurRed(S, id)), 'certains répètent une rumeur');
  assert.ok(!trainSabote(S)); S.day += PHASES.sabotage - PHASES.rumeurs; assert.ok(trainSabote(S));
});
