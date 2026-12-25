import { test } from 'node:test';
import assert from 'node:assert';
import { agenda, histoirePrete, bilan, releve, suiviHistoire, completion } from '../src/systems/agenda.js';
import { defis, defisTick } from '../src/systems/defis.js';
const S0 = () => ({ inv: {}, plots: {}, social: { jojo: { points: 600 } }, season: 0, day: 1, year: 1, stats: {}, money: 100 });
test('carnet du jour : histoire prête, défi, journée libre', () => {
  const S = S0(); assert.equal(histoirePrete(S, 'jojo'), 'etape'); const A = agenda(S, 0); assert.ok(A.some(t => t.includes('Jojo')));
  S.jojo = { fait: {}, vu: { medaillon: 1 } }; assert.equal(histoirePrete(S, 'jojo'), null);
  assert.deepEqual(suiviHistoire(S, 'jojo').suite, { titre: 'Le médaillon', h: 2, enCours: true });
  assert.ok(completion(S).total > 0);
});
test('résumé de la journée', () => {
  const S = S0(), r = releve(S); S.money = 350; S.stats.harvest = { corn: 4 }; S.stats.monsters = 2;
  const B = bilan(S, r); assert.equal(B.length, 3);
});
test('défis de la semaine : trois, comptés depuis le lundi, payés une fois', () => {
  const S = S0(), D = defis(S); assert.equal(D.length, 3); const d = D[0];
  S.stats[d.k] = d.k === 'harvest' ? { x: d.but } : d.but; const g = { S, bus: { emit() {} } };
  assert.equal(defisTick(g), d.id); assert.equal(S.money, 100 + d.prix); assert.equal(defisTick(g), null);
});
test('25/12 : ligne d’objectif : le but de la lettre du Maire en cours', async () => {
  const { objectif } = await import('../src/systems/agenda.js'); const { defaultState } = await import('../src/core/state.js');
  const S = defaultState(); S.week1 = { v: 2, read: 1, done: [] }; assert.ok(typeof objectif(S) === 'string');
});
