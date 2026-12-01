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

test('25/11 : pas de coup dans le vide (rien devant : pas d’animation d’outil)', async () => {
  const fs = await import('node:fs'), main = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.ok(!/emit\('swing', S\.sel\)/.test(main), 'le bouton ne lance plus l’animation sans cible');
});

test('25/11 : barre rapide — on choisit ses objets ; toucher un plat le mange, une graine se prend en main', async () => {
  const { toggleQuick, useQuick, QUICK_MAX } = await import('../src/systems/player.js');
  const { g, S } = makeGame({ state: { inv: { confiture_baies: 2, wheat_seed: 5 }, energy: 20, quick: [] } });
  assert.ok(toggleQuick(g, 'confiture_baies')); assert.ok(toggleQuick(g, 'wheat_seed')); assert.deepEqual(S.quick, ['confiture_baies', 'wheat_seed']);
  assert.equal(useQuick(g, 'confiture_baies'), 'eat'); assert.equal(S.inv.confiture_baies, 1); assert.ok(S.energy > 20);
  assert.equal(useQuick(g, 'wheat_seed'), 'hold'); assert.equal(S.sel, 'wheat_seed');
  assert.equal(useQuick(g, 'wheat_seed'), 'hold'); assert.equal(S.sel, 'hand', 'retoucher : on le repose');
  toggleQuick(g, 'wheat_seed'); assert.deepEqual(S.quick, ['confiture_baies']);
  for (let i = 0; i < QUICK_MAX + 2; i++) S.quick.length < QUICK_MAX && S.quick.push('x' + i);
  assert.equal(toggleQuick(g, 'stone'), false, 'barre pleine');
});

test('27/11 (lot 2, [23]) : deux éléments proches → l’outil de celui qui est DEVANT le personnage', async () => {
  const { frontTarget } = await import('../src/systems/reach.js'), { ensureMounds } = await import('../src/systems/mounds.js');
  // en forêt : un trou devant, un caillou sur le côté → la pelle (et pas la pioche)
  const { g, S } = makeGame({ state: { scene: 'foret', tools: { hammer: 1, shovel: 1, pick: 1, axe: 1, knife: 1 }, sel: 'hand', inv: {}, dir: 3 } });
  const M = ensureMounds(S, 'foret'), [mx, my] = Object.keys(M.at || M)[0].split(',').map(Number);
  S.x = mx - 1 + .5; S.y = my + .8; S.nature = { ...(S.nature || {}), foret: { day: null, flowers: { [`${mx - 1},${my - 1}`]: 'paquerette' }, rocks: { [`${mx - 1},${my + 1}`]: { t: 'rock', hp: 3 } } } };
  const ok = (x, y) => !!autoTool(g, x, y), ft = { tx: mx, ty: my };
  const t = frontTarget(S, ft, ok); assert.deepEqual([t.tx, t.ty], [mx, my]); assert.equal(autoTool(g, t.tx, t.ty), 'shovel');
  // à la carrière : une fleur devant, un caillou sur le côté → le couteau
  const b = makeGame({ state: { scene: 'carriere', tools: { hammer: 1, pick: 1, knife: 1 }, sel: 'hand', inv: {}, dir: 1, x: 20.5, y: 20.8 } });
  b.S.nature = { carriere: { day: 999999, flowers: { '20,19': 'paquerette' }, rocks: { '21,20': { t: 'rock', hp: 3 } } } };
  const okb = (x, y) => !!autoTool(b.g, x, y), f = frontTarget(b.S, { tx: 20, ty: 19 }, okb); assert.deepEqual([f.tx, f.ty], [20, 19]); assert.equal(autoTool(b.g, f.tx, f.ty), 'knife');
});

test('27/11 (lot 2, [31]) : cueillir au couteau joue le geste du couteau', async () => {
  const { cueillir } = await import('../src/systems/nature.js');
  const { g } = makeGame({ state: { tools: { hammer: 1, knife: 1 } } }), sw = []; g.bus.on('swing', t => sw.push(t));
  cueillir(g, 3, 3, ''); assert.deepEqual(sw, ['knife']);
});

test('01/12 : un arbre vu de biais (0,85 case de côté) est quand même visé', async () => {
  const { frontTarget } = await import('../src/systems/reach.js');
  const { g, S } = makeGame({ state: { scene: 'farm', tools: { axe: 1 }, sel: 'axe', dir: 0 } });
  S.objs = { '20,23': { t: 'tree', hp: 8 } }; S.x = 20.5 + .85; S.y = 21.9; S.dir = 0;   // dir 0 = vers le bas
  const t = frontTarget(S, { tx: 21, ty: 22 }, (x, y) => !!autoTool(g, x, y));
  assert.ok(t && t.tx === 20 && t.ty === 23, JSON.stringify(t));
});

test('01/12 : un arbre tout contre le héros, de côté (plus de 1,1 case de l’axe), est frappé ; jamais dans le dos', async () => {
  const { frontTarget } = await import('../src/systems/reach.js');
  const { g, S } = makeGame({ state: { scene: 'farm', tools: { axe: 1 }, sel: 'axe', dir: 3 } });
  S.objs = { '30,30': { t: 'tree', hp: 8 } }; S.x = 30.25; S.y = 32.0; S.dir = 3;   // regarde à droite, l'arbre est juste à côté, un peu en haut
  const t = frontTarget(S, { tx: 32, ty: 29 }, (x, y) => !!autoTool(g, x, y));
  assert.ok(t && t.tx === 30 && t.ty === 30, JSON.stringify(t));
});
