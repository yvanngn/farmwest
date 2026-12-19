// 19/12 : l'histoire d'Igor (fer, lancer de fer à cheval, Jessie Jade, la cheville de bois) et la fonte en lingots
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { igorTalk, gagneDefi, jessieOk, COUP_LANCER } from '../src/systems/igor.js';
import { forge, forgeQ, FORGE_RECIPES } from '../src/systems/forge.js';
import { rollCoupure, coupures } from '../src/systems/gazette.js';
import { AVIS_AU, GAZETTE_X } from '../src/data/gazette.js';
import { VEINS } from '../src/data/nature.js';
import { ITEMS } from '../src/data/items.js';

test('19/12 : Igor, quatre temps aux paliers de cœurs', () => {
  const said = [], ev = [], S = { inv: {}, recipes: [], day: 1, season: 0, year: 1 }, g = { S, bus: { emit: (k, v) => ev.push([k, v]) } }, say = (l, x) => said.push([l, x]);
  for (const id of ['lingot_fer', 'lingot_or', 'epee_igor']) assert.ok(ITEMS[id], id);
  assert.equal(ITEMS.epee_igor.equip, 'arme');
  assert.equal(igorTalk(g, say, 2), false);
  assert.equal(igorTalk(g, say, 3), true); assert.equal(igorTalk(g, say, 3), false, 'une seule demande');
  S.inv.iron_ore = 30; assert.equal(igorTalk(g, say, 4), true); assert.ok(S.igor.fait.fer && !S.inv.iron_ore);
  // 5 cœurs : le défi (choix « relever » → petit jeu)
  assert.equal(igorTalk(g, say, 5), true); const [, x] = said.at(-1); assert.equal(x.choices.length, 2);
  x.onChoose(0); const mj = ev.find(e => e[0] === 'minijeu'); assert.equal(mj[1].coup.g, 'lancer');
  mj[1].onFin(false); assert.ok(!S.igor.fait.fers, 'perdu : on peut rejouer');
  assert.equal(igorTalk(g, say, 5), true, 'la revanche'); mj[1].onFin(true);
  assert.ok(S.igor.fait.fers && S.recipes.includes('epee_igor') && S.recipes.includes('lingot_fer'));
  assert.equal(gagneDefi(g, say), false, 'une seule fois');
  // 8 cœurs : Jessie Jade
  assert.equal(jessieOk(S), false); assert.equal(igorTalk(g, say, 8), true); assert.equal(jessieOk(S), true);
  // 10 cœurs : la cheville ; Igor apprend la fonte de l'or
  assert.equal(igorTalk(g, say, 10), true); assert.ok(S.recipes.includes('lingot_or'));
  forgeQ(S).four = true; S.inv.gold_ore = 10; assert.ok(forge(g, 'lingot_or')); assert.ok(forge(g, 'lingot_or')); assert.equal(S.inv.lingot_or, 2);
  assert.equal(igorTalk(g, say, 10), true); assert.ok(S.igor.fait.cheville && !S.inv.lingot_or);
  assert.equal(igorTalk(g, say, 10), false, 'histoire finie');
  assert.ok(COUP_LANCER.p.adv.reduce((a, b) => a + b, 0) > .99);
});

test('19/12 : l’or est bien le minerai le plus rare de la carrière ; l’épée se forge avec des lingots de fer', () => {
  const w = Object.values(VEINS).filter(v => v.w > 0).sort((a, b) => a.w - b.w); assert.equal(w[0].ore, 'gold_ore');
  assert.deepEqual(FORGE_RECIPES.lingot_or.in, { gold_ore: 5 });
  const S = { inv: { iron_ore: 20, wood: 5 }, recipes: ['lingot_fer', 'epee_igor'], forge: { asked: true, four: true, made: [] } }, g = { S, bus: { emit: () => {} } };
  for (let i = 0; i < 4; i++) assert.ok(forge(g, 'lingot_fer')); assert.ok(forge(g, 'epee_igor')); assert.equal(S.inv.epee_igor, 1);
});

test('19/12 : l’avis de Jessie Jade attend la scène des 8 cœurs d’Igor', () => {
  const rang = +Object.entries(AVIS_AU).find(([, n]) => GAZETTE_X[n].id === 'vautour')[0], n = AVIS_AU[rang];
  const mk = igor => { const S = { inv: {}, primes: {}, gazette: { on: true, found: [] }, flags: {}, level: 30, day: 1, season: 0, year: 1, ...(igor ? { igor } : {}) }; return { S, rnd: () => 0, bus: { emit: () => {} } }; };
  const tire = g => { for (let i = 0; i < 60; i++) rollCoupure(g, 2); return coupures(g.S); };
  const sans = mk(null), avec = mk({ fait: { jessie: 1 }, vu: {} });
  const a = tire(sans), b = tire(avec);
  assert.ok(a.length >= rang && !a.includes(n), 'pas d’avis sans la scène'); assert.ok(b.includes(n), 'l’avis paraît après la scène');
});
