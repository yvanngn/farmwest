// 27/11 (lot 12) : maison du Maire, fontaine aux prédictions, calendrier de l'année
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { LAYOUTS, SCENES } from '../src/world/scenes.js';
import { throwCoin, WISHES } from '../src/systems/wishes.js';
import { dayEvents, addAgenda, removeAgenda, upcoming } from '../src/systems/calendar.js';

test('lot 12 : la maison du Maire — cuisine, salon et bibliothèque, escalier ; à l’étage 2 chambres, spa, mini-musée', () => {
  const R = LAYOUTS.ranch_maison.join(''), E = LAYOUTS.ranch_etage.join('');
  assert.ok(LAYOUTS.ranch_maison[0].length * LAYOUTS.ranch_maison.length > 4 * 9 * 7);
  for (const c of 'KqTLAe') assert.ok(R.includes(c), c);
  assert.equal((E.match(/BB/g) || []).length >= 2, true); assert.ok(E.includes('U') && E.includes('M') && E.includes('e'));
  assert.ok(SCENES.ranch_maison.doors.some(d => d.to === 'ranch_etage') && SCENES.ranch_etage.doors.some(d => d.to === 'ranch_maison'));
  for (const L of [LAYOUTS.ranch_maison, LAYOUTS.ranch_etage]) assert.ok(L.every(r => r.length === L[0].length));
});
test('lot 12 : la fontaine prend 1 $ et murmure une prédiction', () => {
  const { g, S } = makeGame({ state: { money: 3 } }); const said = []; g.bus.on('say', d => said.push(d.lines[1]));
  assert.ok(throwCoin(g)); assert.equal(S.money, 2); assert.ok(WISHES.some(w => said[0].includes(w)));
  S.money = 0; assert.equal(throwCoin(g), false);
});
test('lot 12 : calendrier — anniversaires, fêtes, et mes rendez-vous', () => {
  const S = { year: 1, season: 0, day: 1 };
  assert.ok(dayEvents(S, 0, 4).some(e => e.t.includes('Luna')));
  assert.ok(addAgenda(S, 0, 5, 'Pêche avec Rouky')); assert.ok(dayEvents(S, 0, 5).some(e => e.mine));
  assert.ok(upcoming(S).some(e => e.t === 'Pêche avec Rouky') && upcoming(S).some(e => e.ic === '🎂'));
  assert.equal(addAgenda(S, 0, 31, 'x'), false); assert.equal(addAgenda(S, 0, 3, '   '), false);
  assert.ok(removeAgenda(S, 0)); assert.equal(S.agenda.length, 0);
});
