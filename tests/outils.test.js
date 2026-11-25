// 25/11 (demande de l'utilisateur) : l'outil se choisit tout seul selon ce qu'on vise.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { autoTool, act } from '../src/systems/actions.js';

test('25/11 : arbre → hache, caillou → pioche, récolte mûre → faucille ; une graine en main reste en main', () => {
  const { g, S } = makeGame({ state: { scene: 'farm', tools: { hammer: 1, axe: 1, pick: 1, sickle: 1, shovel: 1 }, sel: 'hand', inv: { wheat_seed: 3 } } });
  S.objs = { '20,20': { t: 'tree', hp: 8 }, '21,20': { t: 'rock', hp: 6 } };
  assert.equal(autoTool(g, 20, 20), 'axe'); assert.equal(autoTool(g, 21, 20), 'pick');
  S.plots = { '22,20': { crop: 'wheat', t0: -1e12 } };
  assert.equal(autoTool(g, 22, 20), 'sickle');
  S.sel = 'wheat_seed'; assert.equal(autoTool(g, 30, 30), null, 'rien de reconnu : on garde la graine');
});

test('25/11 : en agissant, le bon outil est pris tout seul ; sans l’outil, on garde la main', () => {
  const { g, S } = makeGame({ state: { scene: 'farm', tools: { hammer: 1, pick: 1 }, sel: 'hand', energy: 100 } });
  S.objs = { '20,20': { t: 'rock', hp: 6 }, '21,20': { t: 'tree', hp: 8 } };
  act(g, 20, 20); assert.equal(S.sel, 'pick');
  act(g, 21, 20); assert.equal(S.sel, 'pick', 'pas de hache : on ne change rien (le jeu dit ce qui manque)');
  g.autoTools = false; S.sel = 'hammer'; act(g, 20, 20); assert.equal(S.sel, 'hammer', 'réglage « à la main » : on ne change rien');
});
