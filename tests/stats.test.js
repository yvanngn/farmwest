import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { bump, statsTick, statLines, stats } from '../src/systems/stats.js';
import { add } from '../src/systems/inventory.js';
import { newDay } from '../src/systems/time.js';
import { gift, registerNPC } from '../src/systems/social.js';
import { arcadeEnd } from '../src/systems/brawl.js';
import { tabShown, tilesOf } from '../src/ui/menu.js';

test('27/11 (lot 3, [8]) : statistiques — chaque compteur avance, tout est dans S.stats', () => {
  const { g, S } = makeGame({ state: { money: 100 } });
  add(g, 'wood', 5); add(g, 'stone', 2); assert.equal(stats(S).wood, 5); assert.equal(stats(S).stone, 2);
  newDay(g, true); assert.equal(stats(S).nights, 1); newDay(g, false); assert.equal(stats(S).nights, 1, 'nuit dehors : pas comptée');
  arcadeEnd(g, { over: 'win' }); arcadeEnd(g, { over: 'lose' }); assert.equal(stats(S).ballWin, 1); assert.equal(stats(S).ballLose, 1);
  bump(g, 'harvest', 1, 'wheat'); bump(g, 'harvest', 1, 'wheat'); assert.equal(stats(S).harvest.wheat, 2);
  statsTick(g, 1000); S.money += 50; statsTick(g, 1000); S.money -= 30; statsTick(g, 1000);
  assert.equal(stats(S).earned, 50, 'gains vus par la boucle'); assert.equal(stats(S).spent, 30); assert.equal(stats(S).playMs, 3000);
  const L = statLines(S); assert.equal(L.length, 15); assert.ok(L.some(([k, v]) => /Nuits/.test(k) && v === 1));
  assert.ok(tabShown(S, 'stats') && tilesOf(S, 'carnet').some(t => t[0] === 'stats'), 'menu → Carnet → 📊 Statistiques');
});

test('27/11 (lot 3, [8]) : un cadeau offert compte', () => {
  const { g, S } = makeGame({ state: { inv: { berry: 1 } } }); registerNPC(g, { id: 'test', name: 'Test', taste: { adore: ['berry'] }, look: {}, day: { x: 1, y: 1 } });
  gift(g, 'test', 'berry', add); assert.equal(stats(S).gifts, 1);
});
