// 06/12 (niveau 9, demande de l'utilisateur) : l'école, Mme Lilly Mytooth, Lony et Mister Bunny, le buisson, la maison de Lony.
import test from 'node:test'; import assert from 'node:assert/strict';
import { lonyLa, lonyQ, ecoleAct, ecoleTick, sujetLony, rumeurLony, lonyTalk, batirEtape, ecoleSolide, placeLony, BUISSON, ETAPES } from '../src/systems/ecole.js';
import { SCENES, LAYOUTS, TOWN_B, QUARTIER, doorAt, TOWN_X2 } from '../src/world/scenes.js';
import { NPCS } from '../src/data/npcs.js';
import { QUESTS, questProgress } from '../src/systems/quests.js';
const mk = (xp = 1e6) => { const out = []; return { out, S: { inv: {}, tools: {}, xp, pxp: xp, scene: 'town', minute: 700, day: 1, season: 0, year: 1, social: {} }, npcs: {}, rnd: () => .5, bus: { emit: (k, v) => out.push([k, v]) } }; };

test('l’école au centre-ville (10 h – 16 h), la maîtresse et Jade y sont ; maisons et buisson en place', () => {
  assert.ok(SCENES.ecole && LAYOUTS.ecole && SCENES.town.doors.some(d => d.to === 'ecole'));
  assert.ok(SCENES.quartier.doors.some(d => d.to === 'lilly') && SCENES.clairiere.doors.some(d => d.to === 'buisson'));
  assert.equal(NPCS.lilly.worker.scene, 'ecole'); assert.equal(NPCS.jade.worker.scene, 'ecole'); assert.equal(NPCS.lilly.home, 'lilly');
  const g = mk(); g.S.minute = 1000; assert.equal(ecoleAct(g, TOWN_B.Q.x + 2 * TOWN_X2, TOWN_B.Q.y + TOWN_B.Q.h - 1), 'closed', 'fermée après 16 h');
  g.S.minute = 700; assert.equal(ecoleAct(g, TOWN_B.Q.x + 2 * TOWN_X2, TOWN_B.Q.y + TOWN_B.Q.h - 1), null, 'ouverte : la porte normale');
  g.S.day = 6; assert.equal(ecoleAct(g, TOWN_B.Q.x + 2 * TOWN_X2, TOWN_B.Q.y + TOWN_B.Q.h - 1), 'closed', '07/12 : fermée le week-end (la maîtresse et les élèves sont dehors)'); g.S.day = 1;
  g.S.scene = 'clairiere'; assert.ok(ecoleSolide(g.S, BUISSON.x, BUISSON.y), 'le buisson est un décor plein dès le début');
  assert.equal(ecoleAct(g, BUISSON.x, BUISSON.y + 1), 'buisson', 'on ne peut pas encore y entrer');
});

test('Lony arrive le lendemain du niveau 9, puis la quête : parler, enquêter, le suivre, entrer, bâtir en 5 étapes', () => {
  const lo = mk(0); assert.equal(lonyLa(lo.S), false); assert.deepEqual(placeLony({ id: 'lony' }, lo.S), { scene: 'none' });
  const g = mk(); assert.equal(lonyLa(g.S), false, 'pas le jour même'); g.S.day = 2; assert.equal(lonyLa(g.S), true, 'le lendemain');
  assert.equal(placeLony({ id: 'lony' }, g.S), null, 'ensuite, son horaire normal (école, buisson)');
  assert.ok(lonyTalk(g, { name: 'Lony' })); assert.ok(QUESTS.lony.unlock(g.S));
  for (const id of ['luna', 'lilly', 'franck']) { assert.ok(sujetLony(g.S, id)); rumeurLony(g, id, () => {}); }
  assert.equal(questProgress(g.S, 'lony').cur, 2);
  g.S.scene = 'clairiere'; g.S.minute = 980; g.npcs.lony = { scene: 'clairiere' }; ecoleTick(g); assert.ok(lonyQ(g.S).suivi);
  assert.equal(ecoleAct(g, BUISSON.x, BUISSON.y + 1), null, 'la porte du buisson s’ouvre');
  assert.ok(doorAt('clairiere', BUISSON.x, BUISSON.y + 1));
  g.S.scene = 'buisson'; ecoleTick(g); assert.ok(lonyQ(g.S).entre);
  g.S.scene = 'quartier'; const L = QUARTIER.lony;
  assert.equal(ecoleAct(g, L.x, L.y), 'needHammer'); g.S.tools.hammer = true;
  assert.equal(batirEtape(g), 'missing');
  g.S.inv = { wood: 500, stone: 500 };
  for (let i = 0; i < ETAPES; i++) assert.equal(ecoleAct(g, L.x + 1, L.y + 1), 'lonyEtape');
  assert.equal(g.S.inv.wood || 0, 0); assert.equal(questProgress(g.S, 'lony').cur, 5);
  assert.ok(ecoleSolide(g.S, L.x, L.y)); assert.equal(placeLony({ id: 'lony' }, g.S), null); 
  const n = { id: 'lony' }; placeLony(n, g.S); assert.equal(n.home, 'lony', 'il vit dans sa maison');
  assert.equal(g.out.filter(([k, v]) => k === 'say' && v.name === 'Lony').length >= ETAPES, true, 'il raconte un bout de son histoire à chaque étape');
});
