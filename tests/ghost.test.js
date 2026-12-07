import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { ghostTick, ghostVisible, ghostQ } from '../src/systems/ghost.js';
import { questVisible, questProgress } from '../src/systems/quests.js';
import { GHOST } from '../src/data/npcs.js';

test('04/12 : hululements les premières nuits, puis le gémissement mène au cimetière (plus de fantôme sur la ferme)', () => {
  const { g, S } = makeGame({ state: { scene: 'farm', day: 1, minute: 1000, x: 5.5, y: 5.5 } });
  assert.equal(ghostTick(g), null, 'pas avant la nuit');
  S.minute = GHOST.from; assert.equal(ghostTick(g), 'n1'); assert.equal(ghostTick(g), null, 'une fois par nuit');
  S.day = 2; assert.equal(ghostTick(g), 'n2');
  S.day = 3; assert.equal(ghostTick(g), 'n3'); assert.ok(!ghostVisible(S), 'il est au cimetière, pas sur la ferme');
  assert.equal(questVisible(S, 'ghost'), false, 'la quête se lance en le voyant');
});
test('04/12 : quête du fantôme : le voir, Ghostbuster d’Igor (niveau 6), lui parler, l’indice de Rouky, l’abri, le squelette, le mausolée', async () => {
  const F = await import('../src/systems/fantome.js'), { LEVELS } = await import('../src/systems/level.js');
  const { g, S } = makeGame({ state: { scene: 'cimetiere', day: 5, minute: 1300, x: 20.5, y: 9.5, money: 2000, pxp: 0, tools: { pick: 1, hammer: 1 }, inv: { iron_ore: 5, stone: 30, ruby: 3, emerald: 2 } } });
  assert.equal(F.fantomeTick(g), 'vu'); assert.ok(questVisible(S, 'ghost'));
  assert.equal(F.parlerFantome(g), 'sourd', 'sans Ghostbuster, il n’entend pas');
  const igor = { name: 'Igor' }; assert.equal(F.igorGhostbuster(g, igor), false, 'pas avant le niveau 6');
  S.pxp = LEVELS[6]; assert.ok(F.igorGhostbuster(g, igor)); assert.equal(S.inv.ghostbuster, 1);
  assert.equal(F.parlerFantome(g), 'histoire'); assert.ok(F.sujetFantome(S, 'luna'), 'les rumeurs s’ouvrent');
  let dit = null; F.rumeur(g, 'rouky', l => { dit = l; }); assert.ok(ghostQ(S).indice);
  ghostQ(S).abriPaye = true; S.money -= 1000; S.scene = 'plage'; S.energy = 1000;
  assert.ok(F.abriSolide(S, F.ABRI.x, F.ABRI.y));
  for (let i = 0; i < F.ABRI.coups; i++) F.fantomeAct(g, F.ABRI.x, F.ABRI.y);
  assert.ok(ghostQ(S).abriCasse && S.inv.squelette === 1 && !F.abriSolide(S, F.ABRI.x, F.ABRI.y));
  S.scene = 'cimetiere'; const xp = S.pxp; assert.equal(F.parlerFantome(g), 'rendu'); assert.ok(S.pxp > xp);
  assert.equal(F.parlerFantome(g), 'rester'); S.scene = 'quartier'; S.inv = { wood: 200, stone: 300 };
  assert.equal(F.fantomeAct(g, F.MAUSOLEE.x, F.MAUSOLEE.y), 'mausoleeBati'); assert.ok(F.fantomeIci(S), 'il vit devant son mausolée');
  assert.equal(questProgress(S, 'ghost').cur, 7);
});

// 07/12 (soir, l'utilisateur) : 20 tombes en pierre ou en bois, une épitaphe chacune ; panneau du sentier plus haut
test('cimetière : tombes en pierre et en bois, une épitaphe par tombe ; panneau du sentier au-dessus de l’embranchement', async () => {
  const F = await import('../src/systems/fantome.js');
  const { TOMBES, SENTIER_PANNEAU, LAYOUTS } = await import('../src/world/scenes.js');
  const { MSG } = await import('../src/data/messages.js');
  assert.equal(TOMBES.length, 20); assert.ok(TOMBES.some(t => t.k === 'bois') && TOMBES.some(t => t.k === 'pierre'));
  assert.equal(MSG.fantome.epitaphes.length, TOMBES.length, 'une épitaphe différente par tombe');
  for (const t of TOMBES) assert.equal(LAYOUTS.cimetiere[t.y][t.x], 'g', 'tombe sur l’herbe, pas sur l’allée');
  const toasts = []; const g = { S: { scene: 'cimetiere', minute: 600, quests: {}, inv: {} }, bus: { emit: (e, x) => e === 'toast' && toasts.push(x) } };
  assert.equal(F.fantomeAct(g, TOMBES[3].x, TOMBES[3].y), 'tombe'); assert.equal(toasts[0], MSG.fantome.epitaphes[3]);
  const P = SENTIER_PANNEAU[0]; assert.equal(LAYOUTS.sentier[P.y][P.x], 'P'); assert.ok(P.y < 6, 'au-dessus de l’embranchement (rangées 6 à 9)');
});
