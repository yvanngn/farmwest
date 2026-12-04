import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { matchRecipe, cookPot, usePot } from '../src/systems/pots.js';
import { sellPlace, unitPrice } from '../src/systems/economy.js';
import { construireCuisine, peutConstruireCuisine } from '../src/systems/cuisine.js';
import { store } from '../src/systems/chests.js';
import { rollWeather, meteoCultures } from '../src/systems/weather.js';
import { CROPS } from '../src/data/crops.js';
import { routineSteps } from '../src/systems/social.js';
import { succesTick, etatSucces, SUCCES } from '../src/systems/succes.js';
import { LETTER_LEVEL } from '../src/systems/golgolas.js';
import { ITEMS } from '../src/data/items.js';

test('04/12 : blé et maïs — vendus plus cher à la boulangerie ; pain de blé, pain de maïs, pop-corn ; tout poisson se cuit', () => {
  const B = sellPlace('shop:bakery'); assert.ok(unitPrice('corn', B.rateOf('corn')) > ITEMS.corn.p); assert.equal(B.rateOf('flour'), .2);
  const S = { pxp: 1e5, recipes: ['chaudron'] };
  assert.equal(matchRecipe(S, { wheat: 3 }), 'pain_ble'); assert.equal(matchRecipe(S, { corn: 2 }), 'pain_mais'); assert.equal(matchRecipe(S, { corn: 1 }), 'popcorn');
  assert.equal(matchRecipe(S, { carpe: 1 }), 'poisson_grille');
  const { g, S: S2, clock } = makeGame({ state: { inv: { truite: 1 }, recipes: ['chaudron'] } });
  const pot = { x: 1, y: 1, cook: null }; assert.equal(cookPot(g, pot, { truite: 1 }), 'poisson_grille'); assert.ok(!S2.inv.truite);
  assert.equal(LETTER_LEVEL, 6, 'lettre de Golgolas au niveau 6');
});

test('04/12 : la cuisine western — Harry, cabane retapée, 1000 $ 50 bois 50 pierres 10 tissus ; plus rapide, plus d’énergie ; placards à nourriture', () => {
  const { g, S, clock } = makeGame({ state: { money: 2000, inv: { wood: 60, stone: 60, tissu: 10, bread: 2, stone2: 0 }, recipes: ['chaudron'], repair: {} } });
  assert.equal(peutConstruireCuisine(S).why, 'cabane');
  S.repair.house = { wood: 40, stone: 15 };
  assert.equal(construireCuisine(g), true); assert.equal(S.money, 1000); assert.equal(S.inv.tissu || 0, 0);
  S.inv.wheat = 3; assert.equal(cookPot(g, S.cuisine, { wheat: 3 }), 'pain_ble');
  clock.t += 2500; assert.equal(usePot(g, S.cuisine), 'done', 'prêt plus vite qu’au chaudron (4 s)');
  assert.equal(S.inv.cuisine_pain_ble, 1); assert.ok(ITEMS.cuisine_pain_ble.eat.e > ITEMS.pain_ble.eat.e);
  assert.equal(store(g, S.placards, 'bread', 2), 2); assert.equal(store(g, S.placards, 'wood', 5), 0, 'que de la nourriture');
});

test('04/12 : météo vivante — sécheresse en été, la pluie fait pousser, la sécheresse et la neige retardent, l’orage couche des cultures ; les habitants s’abritent', () => {
  assert.equal(rollWeather(1, .9), 'drought'); assert.notEqual(rollWeather(0, .9), 'drought');
  const plots = () => ({ '1,1': { crop: 'corn', t0: 0 }, '2,1': { crop: 'corn', t0: 0 } });
  const mk = w => { const { g, S, clock } = makeGame({ state: { weather: w, plots: plots() } }); clock.t = 10000; return { g, S }; };
  { const { g, S } = mk('rain'); meteoCultures(g, CROPS); assert.ok(S.plots['1,1'].t0 < 0, 'pluie : avance'); }
  { const { g, S } = mk('drought'); meteoCultures(g, CROPS); assert.ok(S.plots['1,1'].t0 > 0, 'sécheresse : retard'); }
  { const { g, S } = mk('snow'); meteoCultures(g, CROPS, () => 1); assert.ok(S.plots['1,1'].t0 > 0, 'neige : retard'); }
  { const { g, S } = mk('storm'); g.rnd = () => .01; const r = meteoCultures(g, CROPS); assert.equal(r.perdues, 2); }
  const base = { day: 3, season: 0, year: 1, weather: 'sun' };
  const lieux = w => (routineSteps('luna', { ...base, weather: w }) || []).map(s => s.k);
  assert.ok(!lieux('snow').includes('balade') && !lieux('snow').includes('place'), 'neige : personne dehors en promenade');
});

test('04/12 : succès — des objectifs à long terme, notés une seule fois', () => {
  assert.ok(SUCCES.length >= 20); assert.equal(new Set(SUCCES.map(s => s.id)).size, SUCCES.length);
  const { g, S } = makeGame({ state: { fishLog: { carpe: { n: 10, best: 120 } } } });
  const t = []; g.bus.on('toast', x => t.push(x));
  const n = succesTick(g); assert.ok(n.includes('peche10') && n.includes('gros')); assert.equal(succesTick(g).length, 0);
  assert.ok(etatSucces(S).find(s => s.id === 'peche10').ok); assert.match(t[0], /Succès obtenu/);
});
