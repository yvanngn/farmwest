import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { ghostTick, ghostVisible, ghostQ, ghostNuit } from '../src/systems/ghost.js';
import { nuitEntendue } from '../src/systems/fil.js';
import { questVisible, questProgress } from '../src/systems/quests.js';
import { GHOST } from '../src/data/npcs.js';

test('04/12 : hululements les premières nuits, puis le gémissement mène au cimetière (plus de fantôme sur la ferme)', () => {
  const { g, S } = makeGame({ state: { scene: 'farm', day: 8, minute: 1000, x: 5.5, y: 5.5 } });
  assert.equal(ghostTick(g), null, 'pas avant la nuit');
  S.minute = GHOST.from; assert.equal(ghostTick(g), 'n1'); assert.equal(ghostTick(g), null, 'une fois par nuit');
  S.day = 9; assert.equal(ghostTick(g), 'n2');
  S.day = 10; assert.equal(ghostTick(g), 'n3'); assert.ok(!ghostVisible(S), 'il est au cimetière, pas sur la ferme');
});
test('17/12 : couché(e) avant 22 h, on entend quand même les pleurs (racontés au matin)', () => {
  const { g, S } = makeGame({ state: { scene: 'farm', day: 9, minute: 400 } });
  for (const [d, k] of [[9, 'n1'], [10, 'n2'], [11, 'n3']]) { S.day = d; ghostNuit(S); assert.equal(ghostTick(g), k); assert.equal(ghostTick(g), null); }
  S.day = 12; ghostNuit(S); assert.equal(ghostTick(g), null, 'plus rien ensuite'); assert.ok(nuitEntendue(S));
});
// 17/12 (histoire de l'utilisateur) : le fil rouge, 10 chapitres au rythme du joueur (18/12)
test('18/12 : Mélody — les 10 chapitres se suivent, un seul ouvert à la fois, jusqu’à la fin', async () => {
  const F = await import('../src/systems/fantome.js'), { LEVELS } = await import('../src/systems/level.js'), { talk, registerNPC, placeNPC, socialNewDay } = await import('../src/systems/social.js');
  const N = await import('../src/data/npcs.js'), { QUESTS, filEtat } = await import('../src/systems/quests.js'), { act } = await import('../src/systems/actions.js'), { aDire } = await import('../src/systems/fil.js');
  const { TRAPPES, CAVE, CAVE_COFFRE, CHAPITRES } = await import('../src/data/fil.js');
  const { g, S } = makeGame({ state: { scene: 'farm', day: 5, minute: 1300, money: 2000, pxp: 0, bed: true, igorVisit: 'done', tools: { pick: 1, hammer: 1 }, repair: { house: { wood: 0, stone: 0 }, grange: { wood: 0, stone: 0 } }, inv: {} } });
  const dits = []; g.bus.on('say', d => { dits.push(d); if (d.choices) d.onChoose && d.onChoose(0); else if (d.onEnd) d.onEnd(); });
  const perso = Object.values(N).filter(n => n && n.id && n.look && n.name); for (const n of perso) if (!['lony', 'merlin', 'redrhum'].includes(n.id)) registerNPC(g, n);
  const { JOURNAL } = await import('../src/data/fil.js'), { journalTick } = await import('../src/systems/fil.js');
  const lire = ch => { const sc = S.scene; for (const p of JOURNAL.filter(p => p.ch === ch)) { S.scene = p.scene; S.x = p.x + .5; S.y = p.y + .6; assert.equal(journalTick(g), p.id); assert.equal(journalTick(g), null); } S.scene = sc; };
  const ouverts = () => CHAPITRES.filter(c => questVisible(S, c.id) && questProgress(S, c.id).cur < QUESTS[c.id].steps.length).map(c => c.id);
  assert.deepEqual(ouverts(), ['cabane'], 'la cabane est la toute première quête'); S.repair.house = { wood: 99, stone: 99 }; ghostQ(S).n3 = 4; assert.deepEqual(ouverts(), ['cabane'], 'il reste la page à lire'); lire('cabane');
  const att = (ch, j) => { assert.deepEqual(ouverts(), [], 'pas encore ' + ch); assert.ok(filEtat(S).bientot || filEtat(S).attend); S.day += j; assert.deepEqual(ouverts(), [ch]); };
  att('fil2', 2);   // 18/12 : au rythme du joueur, quelques jours après la fin du chapitre précédent
  S.scene = 'cimetiere'; S.x = 20.5; S.y = 9.5; assert.equal(F.fantomeTick(g), 'vu'); assert.equal(F.parlerFantome(g), 'sourd'); assert.equal(aDire(S, 'jade'), null, 'pas avant le chapitre 3'); lire('fil2');
  att('fil3', 3); for (const id of ['jade', 'hailey', 'ed', 'harry']) { assert.equal(aDire(S, id), 'temoin', id); talk(g, id); } assert.equal(aDire(S, 'jojo'), null, 'deux de chaque suffisent'); lire('fil3');
  S.inv = { iron_ore: 5, stone: 30, ruby: 1, emerald: 1 }; ouverts(); S.day += 5; assert.deepEqual(ouverts(), [], 'le Ghostbuster demande le niveau 6'); assert.equal(filEtat(S).attend, 6); S.pxp = LEVELS[6]; assert.deepEqual(ouverts(), ['fil4']);
  assert.ok(F.igorGhostbuster(g, { name: 'Igor' })); assert.equal(F.parlerFantome(g), 'histoire'); lire('fil4');
  att('fil5', 7); for (const id of ['luna', 'mary', 'cuistot', 'suzie']) { assert.equal(aDire(S, id), 'indice', id); talk(g, id); } assert.ok(ghostQ(S).doute && !ghostQ(S).compris, 'l’enquête finit sur le doute'); lire('fil5');
  const { TRACES, LETTRE } = await import('../src/data/fil.js');
  att('dale', 7); for (const t of TRACES) { S.scene = t.scene; S.x = t.x + .5; S.y = t.y + .6; assert.equal(journalTick(g), t.id); } lire('dale');
  assert.equal(aDire(S, 'rouky'), null, 'Rouky attend son chapitre'); att('fil6', 7); talk(g, 'rouky'); assert.ok(ghostQ(S).abriPaye); assert.equal(S.money, 1000);
  S.scene = 'house'; assert.equal(act(g, TRAPPES.house.x, TRAPPES.house.y), 'trappe', 'fermée à clé'); S.scene = 'plage'; S.energy = 1000;
  for (let i = 0; i < F.ABRI.coups; i++) F.fantomeAct(g, F.ABRI.x, F.ABRI.y); assert.ok(ghostQ(S).malle && !S.inv.squelette && !F.abriSolide(S, F.ABRI.x, F.ABRI.y)); lire('fil6');
  att('preuve', 7); assert.equal(aDire(S, 'luna'), 'preuve'); talk(g, 'luna'); assert.ok(ghostQ(S).compris, 'la même écriture'); lire('preuve');
  S.scene = 'house'; assert.equal(act(g, TRAPPES.house.x, TRAPPES.house.y), 'trappe', 'pas encore'); att('pere', 7); S.scene = LETTRE.scene; S.x = LETTRE.x + .5; S.y = LETTRE.y + .6; assert.equal(journalTick(g), 'lettre'); lire('pere');
  att('fil7', 7); S.scene = 'house';
  assert.equal(act(g, TRAPPES.house.x, TRAPPES.house.y), 'cave'); assert.equal(S.scene, CAVE); assert.equal(act(g, CAVE_COFFRE.x, CAVE_COFFRE.y), 'reste'); assert.equal(S.inv.squelette, 1); lire('fil7'); assert.equal(act(g, CAVE_COFFRE.x, CAVE_COFFRE.y), 'caveVide');
  S.scene = 'cimetiere'; const xp = S.pxp; assert.equal(F.parlerFantome(g), 'rendu'); assert.ok(S.pxp > xp); assert.equal(F.parlerFantome(g), 'rester');
  S.scene = 'quartier'; S.inv = { wood: 200, stone: 300 }; for (let k = 1; k < F.MAUSOLEE.etapes; k++) assert.equal(F.fantomeAct(g, F.MAUSOLEE.x, F.MAUSOLEE.y), 'mausoleeEtape');   // 22/12 : en 4 étapes
  assert.equal(F.fantomeAct(g, F.MAUSOLEE.x, F.MAUSOLEE.y), 'mausoleeBati');
  assert.deepEqual(dits.slice(-4).map(d => d.name), [N.CHEF.name, N.ROUKY.name, '👻 Mélody', N.MYST.name], 'la scène de fin');
  for (const id in g.npcs) placeNPC(g.npcs[id], S, 480, 1140); const la = Object.values(g.npcs); assert.ok(la.every(n => n.scene === 'quartier'), 'tout le village est là'); assert.ok(new Set(la.map(n => n.x + ',' + n.y)).size > la.length * .6);
  assert.equal(filEtat(S).fait, 10); S.day++; placeNPC(g.npcs.ed, S, 480, 1140); assert.ok(F.fantomeIci(S), 'elle vit devant son mausolée');
});
test('17/12 : anciennes parties — l’ancienne quête du fantôme déjà avancée ne bloque pas le fil', async () => {
  const { initFil, ch3Fini } = await import('../src/systems/fil.js'); const { S } = makeGame(); S.quests = { ghost: { vu: true, sourd: true, parle: true, indice: true, abriPaye: true, abriCasse: true } }; S.inv.squelette = 1; initFil(S);
  const q = S.quests.ghost; assert.ok(ch3Fini(S) && q.compris && q.malle && q.cave && q.reste && q.doute && q.pere, 'les nouveaux chapitres dépassés comptent faits');
});
test('17/12 : la trappe et le coffret sont sur des cases libres et accessibles', async () => {
  const { TRAPPES, CAVE, CAVE_COFFRE, CAVE_SPAWN } = await import('../src/data/fil.js'), { applyHome } = await import('../src/systems/home.js'), { LAYOUTS } = await import('../src/world/scenes.js');
  applyHome({ home: { lvl: 10, rooms: Array(9).fill('carre') } }); for (const sc in TRAPPES) assert.equal(LAYOUTS[sc][TRAPPES[sc].y][TRAPPES[sc].x], '.', sc);
  applyHome({ home: { lvl: 1, rooms: [] } }); assert.equal(LAYOUTS[CAVE][CAVE_COFFRE.y][CAVE_COFFRE.x], '.'); assert.equal(LAYOUTS[CAVE][Math.floor(CAVE_SPAWN.y)][CAVE_SPAWN.x], '.');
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
