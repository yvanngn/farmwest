import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { concours, deposit, giveProjet, PROJETS, projetDone, records, mairieNewDay } from '../src/systems/mairie.js';
import { ITEMS } from '../src/data/items.js';
import { catOf } from '../src/systems/collection.js';
import * as SC from '../src/world/scenes.js';

test('02/12 (patch 0.5.0) : centre-ville agrandi, mairie au centre, fontaine devant, promenade', () => {
  const L = SC.LAYOUTS.town; assert.equal(L[0].length, SC.TOWN_W); assert.equal(L.length, SC.TOWN_H);
  const W = SC.TOWN_B.W, F = SC.TOWN_B.F; assert.equal(L[W.y][W.x], 'W'); assert.equal(L[F.y][F.x], 'F'); assert.ok(F.y > W.y, 'fontaine devant la mairie');
  assert.ok(Math.abs(W.x + W.w / 2 - SC.TOWN_W / 2) < 3, 'mairie au milieu');
  assert.equal(L[SC.TOWN_RING.cy | 0][Math.round(SC.TOWN_RING.cx - SC.TOWN_RING.r)], '.', 'promenade ronde');
  assert.ok(SC.TOWN_B.E.x > SC.TOWN_W / 2 && SC.TOWN_B.K.x > SC.TOWN_W / 2 && SC.TOWN_B.E.y > W.y, 'shérif et prison en bas à droite');
  assert.ok(SC.TOWN_B.J.x < SC.TOWN_W / 2 && SC.TOWN_B.G.x < SC.TOWN_W / 2, 'artisanat à gauche'); assert.ok(SC.TOWN_B.M.y < SC.TOWN_STREET[0], 'marchés en haut');
});
test('02/12 (patch 0.5.0) : concours de saison — on dépose, le jury juge au changement de saison', () => {
  const { g, S } = makeGame({ state: { money: 0, season: 0, year: 1, day: 3 } });
  const C = concours(g); const best = Object.keys(ITEMS).filter(id => catOf(id) === C.cat).sort((a, b) => ITEMS[b].p - ITEMS[a].p)[0];
  S.inv[best] = 2; assert.ok(deposit(g, best)); assert.equal(S.inv[best], 1); assert.equal(C.mine, best);
  S.season = 1; mairieNewDay(g); assert.ok(C.judged); assert.equal(S.mairie.rubans.length, 1); assert.ok(S.money > 0);
});
test('02/12 (patch 0.5.0) : grand projet — on apporte les ressources, il s’achève', () => {
  const { g, S } = makeGame({ state: { money: 0 } }); const p = PROJETS[0];
  for (const id of Object.keys(p.need)) S.inv[id] = 999;
  for (const [id, n] of Object.entries(p.need)) assert.equal(giveProjet(g, p.id, id, 1e9), n);
  assert.ok(projetDone(S, p.id)); assert.equal(S.money, p.reward); assert.equal(records(S).projets, 1);
});
