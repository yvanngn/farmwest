import { test } from 'node:test';
import * as SC from '../src/world/scenes.js';   // 01/12 : le centre-ville a changé d'échelle : on ne code plus ses coordonnées en dur
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import * as __fsMod from 'node:fs'; globalThis.__fs = __fsMod;
import { registerNPC, talk, gift, hearts, socialNewDay } from '../src/systems/social.js';
import { add } from '../src/systems/inventory.js';

const NPC = { id: 'test', name: 'Testeur', dialog: ['Bonjour'], loves: ['egg'], x: 10, y: 10 };

test('parler : +20 une seule fois par jour', () => {
  const { g, S } = makeGame();
  registerNPC(g, NPC);
  talk(g, 'test'); talk(g, 'test');
  assert.equal(S.social.test.points, 20);
  socialNewDay(S);
  talk(g, 'test');
  assert.equal(S.social.test.points, 40);
});

test('cadeau aimé +80, un par jour', () => {
  const { g, S } = makeGame({ state: { inv: { egg: 2 } } });
  registerNPC(g, NPC);
  assert.equal(gift(g, 'test', 'egg', add), 'adore');
  assert.equal(gift(g, 'test', 'egg', add), false);
  assert.equal(S.social.test.points, 80);
  assert.equal(S.inv.egg, 1);
});

test('cœurs : 250 points = 1 cœur', () => {
  assert.equal(hearts({ points: 520 }), 2);
  assert.equal(hearts({ points: -10 }), 0);
});

// ---- Lot 6 : Luna ----
import { LUNA, OUT_FROM, OUT_TO } from '../src/data/npcs.js';
import { placeNPC, POINTS_PER_HEART, answer, GIFT_PTS } from '../src/systems/social.js';
import { act } from '../src/systems/actions.js';
import { isSolid } from '../src/world/map.js';

function withLuna(state = {}) {
  const t = makeGame({ state: { minute: 1030, scene: 'quartier', ...state } });   // 02/12 : de 10 h à 16 h, Luna est au guichet de la mairie
  registerNPC(t.g, LUNA); placeNPC(t.g.npcs.luna, t.S, OUT_FROM, OUT_TO);
  const said = []; t.g.bus.on('say', d => said.push(...d.lines));
  return { ...t, said };
}

test('Luna : sa vie se dévoile une réplique par jour, et seulement avec assez d’amitié', () => {
  const { g, S, said } = withLuna();
  S.social.luna.asked = LUNA.questions.map(q => q.id); // pas de question pour ce test
  talk(g, 'luna');
  assert.equal(said[0], LUNA.story[0].t);
  assert.equal(talk(g, 'luna'), 'already', '19/11 : une seule discussion par jour'); assert.equal(said.length, 1);
  for (let d = 0; d < 5; d++) { socialNewDay(S); talk(g, 'luna'); }
  assert.deepEqual(S.social.luna.seen, [0, 1, 2], 'sans cœur, seulement les 3 premières');
  assert.ok(LUNA.chat.every(t => said.includes(t)), 'ses conversations, chacune une fois');
  assert.equal(said.at(-1), LUNA.attente || 'Rien de neuf aujourd’hui !', '27/11 : plus rien à dire → phrase d’attente');
  S.social.luna.points = 2 * POINTS_PER_HEART; socialNewDay(S); talk(g, 'luna');
  assert.equal(said.at(-1), LUNA.story[3].t, 'au premier cœur : son ancien métier');
});

test('Luna : une question une discussion sur trois ; la réponse change un peu l’amitié, une seule fois', () => {
  const { g, S, said } = withLuna();
  const asks = []; g.bus.on('say', d => d.choices && LUNA.questions.some(q => q.q === d.lines[0]) && asks.push(d));
  talk(g, 'luna'); socialNewDay(S); talk(g, 'luna'); socialNewDay(S); talk(g, 'luna');
  assert.equal(asks.length, 1);
  assert.equal(asks[0].lines[0], LUNA.questions[0].q);
  const before = S.social.luna.points;
  asks[0].onChoose(0);
  assert.equal(S.social.luna.points, before + 12);
  assert.equal(said.at(-1), LUNA.questions[0].a[0].r);
  assert.equal(answer(g, 'luna', 'terre', 0), false, 'pas deux fois');
});

test('cadeaux par degrés : adore +80, aime +45, neutre +20, n’aime pas −20, déteste −40 ; le goût est découvert', () => {
  const { g, S } = withLuna({ inv: { carrot_seed: 1, bread: 1, egg: 1, stone: 1, slime: 1 } });
  const r = S.social.luna, pts = [];
  for (const it of ['carrot_seed', 'bread', 'egg', 'stone', 'slime']) { const p0 = r.points; r.gifted = false; gift(g, 'luna', it, add); pts.push(r.points - p0); }
  assert.deepEqual(pts, [80, 45, 20, -20, -40]);
  assert.deepEqual(r.known, { carrot_seed: 'adore', bread: 'aime', egg: 'neutre', stone: 'naime', slime: 'deteste' });
  assert.equal(GIFT_PTS.aime, 45);
});

test('Luna : l’IA a remplacé son poste (2 cœurs), sa ferme et l’argent ensuite', () => {
  const tiers = LUNA.story.map(l => l.h);
  assert.deepEqual(tiers, [0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
  assert.match(LUNA.story[5].t, /IA/);
  assert.match(LUNA.story[7].t, /ferme/);
  assert.match(LUNA.story[9].t, /argent/);
});

test('Luna : parler au bouton d’action, offrir l’objet tenu (un cadeau par jour)', () => {
  const { g, S, said } = withLuna({ inv: { bread: 2 }, sel: 'hand' });
  const n = g.npcs.luna, tx = Math.floor(n.x), ty = Math.floor(n.y - .3);
  assert.equal(act(g, tx, ty), 'talk');
  S.sel = 'bread';
  assert.equal(act(g, tx, ty), 'gift');
  assert.equal(S.inv.bread, 1);
  assert.equal(said.at(-1), LUNA.react.aime, 'elle aime le pain');
  act(g, tx, ty);
  assert.equal(said.at(-1), LUNA.already);
  assert.equal(S.inv.bread, 1);
});

test('Luna : dehors le jour devant sa maison (quartier), chez elle le soir ; sa maison est solide', () => {
  const { g, S } = withLuna();
  assert.equal(g.npcs.luna.scene, 'quartier');
  S.minute = 1200; placeNPC(g.npcs.luna, S, OUT_FROM, OUT_TO);
  assert.equal(g.npcs.luna.scene, 'luna');
  assert.equal(isSolid(S, 7, 4), true);
  S.minute = 600; S.social.luna.points = 1250; assert.equal(act(g, 8, 5), 'door');
  assert.equal(S.scene, 'luna');
});

// ---- Lot 11 : Franck ----
import { FRANCK } from '../src/data/npcs.js';
import { questProgress } from '../src/systems/quests.js';

// 25/11 (l'utilisateur) : Franck n'est plus le voisin timide : c'est le coursier de nuit, très dépensier, qui joue au saloon.
test('25/11 : Franck est le coursier de nuit ; plus de quête « Aider Franck à sortir »', async () => {
  const { QUESTS } = await import('../src/systems/quests.js');
  assert.ok(!QUESTS.franck, 'quête retirée');
  assert.ok(FRANCK.traits.includes('Coursier de nuit') && !FRANCK.traits.includes('Timide'));
  assert.ok(!FRANCK.shy && !FRANCK.walks, 'plus de sorties « timides »');
  assert.ok(FRANCK.story.some(l => /coursier|ventes/i.test(l.t)), 'il dit qu’il apporte l’argent des ventes');
  const fs = await import('node:fs'), night = fs.readFileSync(new URL('../src/ui/night.js', import.meta.url), 'utf8');
  assert.match(night, /Franck, le coursier de nuit, est passé/);
});

test('maison de Franck à côté de celle de Luna, on y entre par sa porte', () => {
  const { g, S } = makeGame({ state: { minute: 600, scene: 'quartier' } });
  assert.equal(isSolid(S, 9, 13), true);
  S.social.franck = { points: 1250 }; assert.equal(act(g, 10, 14), 'door');
  assert.equal(S.scene, 'franck');
});

// ---- Dialogues à choix (comme Witch'rok) et Manuel ----
import { CHEF } from '../src/data/npcs.js';

test('parler : la réplique du jour en tête, puis les sujets et « Rien. »', () => {
  const { g, S } = withLuna();
  S.social.luna.asked = LUNA.questions.map(q => q.id);
  const all = []; g.bus.on('say', d => all.push(d));
  talk(g, 'luna');
  assert.equal(all[0].choices.at(-1), 'Rien.');
  assert.equal(all[0].choices[0], LUNA.topics[0].t);
  assert.equal(all[0].choices.length, 3, 'le sujet sur l’argent attend 3 cœurs ; lot 9 : « Une demande ? » avant « Rien. »');
  assert.equal(all[0].choices[1], '🛠️ Une demande ?');
  all[0].onChoose(0);
  assert.deepEqual(all.at(-1).lines, LUNA.topics[0].lines);
  const n = all.length; all[0].onChoose(2); assert.equal(all.length, n, '« Rien. » ferme la discussion');
});

test('Manuel, le chef du village : élu à l’unanimité, il aime ses villageois', () => {
  assert.equal(CHEF.name, 'Manuel');
  assert.ok(CHEF.story.some(l => /unanimité/.test(l.t)));
  assert.ok(CHEF.story.some(l => /villageois/.test(l.t)));
});

test('16/11 : on entre dans toutes les maisons, Myst compris', () => {
  const { g, S } = makeGame({ state: { minute: 600, scene: 'quartier' } });
  assert.equal(act(g, 10, 14), 'door'); assert.equal(S.scene, 'franck');
  S.scene = 'quartier'; assert.equal(act(g, 5, 26), 'door'); assert.equal(S.scene, 'myst');
});


test('Manu, le Maire : la journée sur la place, le soir dans sa maison du ranch', async () => {
  const { CHEF: C } = await import('../src/data/npcs.js');
  const { registerNPC: reg } = await import('../src/systems/social.js');
  const { g, S } = makeGame({ state: { minute: OUT_FROM - 10 } });
  reg(g, C); const n = g.npcs.chef;
  placeNPC(n, S, OUT_FROM, OUT_TO); assert.equal(n.scene, 'ranch_maison', 'le matin, chez lui au ranch');
  S.minute = OUT_FROM + 60; placeNPC(n, S, OUT_FROM, OUT_TO); assert.equal(n.scene, 'town'); assert.deepEqual([n.x, n.y], [C.day.x, C.day.y]);
  S.minute = OUT_TO + 50; placeNPC(n, S, OUT_FROM, OUT_TO); assert.equal(n.scene, 'ranch_maison', 'le soir, il rentre au ranch');   // 07/12 : trajet de routine de 45 min au plus
});


test('16/11 : routine de Hailey — clinique le jour, déjeuner variable, repos 1 jour sur 7', async () => {
  const { HAILEY } = await import('../src/data/npcs.js');
  const { routinePlace } = await import('../src/systems/social.js');
  const at = (day, minute) => routinePlace(HAILEY, { year: 1, season: 0, day, minute });
  assert.equal(at(1, 380), 'maison'); assert.equal(at(1, 600), 'clinique'); assert.equal(at(1, 1430), 'maison');
  const lunch = new Set([1, 2, 3, 4, 5, 6].map(d => at(d, 740)));
  assert.ok(lunch.size >= 2, 'le déjeuner change selon le jour');
  assert.equal(at(7, 600), 'maison', 'jour de repos : grasse matinée'); assert.equal(at(7, 900), 'foret');
});

test('16/11 : le bar d’Ed au centre-ville et la maison à étages de sa famille', async () => {
  const { registerNPC: reg } = await import('../src/systems/social.js');
  const { ED, SUZIE, JADE } = await import('../src/data/npcs.js');
  const { g, S } = makeGame({ state: { minute: 900, scene: 'town', day: 2 } });   // 07/12 : un mardi (le lundi, Ed se repose)
  reg(g, ED); reg(g, SUZIE); reg(g, JADE);
  placeNPC(g.npcs.ed, S, OUT_FROM, OUT_TO); assert.equal(g.npcs.ed.scene, 'bar', 'Ed travaille au bar l’après-midi');
  placeNPC(g.npcs.jade, S, OUT_FROM, OUT_TO); assert.equal(g.npcs.jade.scene, 'ecole', '06/12 : à 15 h, Jade est à l’école');
  S.minute = 1200; placeNPC(g.npcs.jade, S, OUT_FROM, OUT_TO); assert.equal(g.npcs.jade.scene, 'ed_etage', 'le soir, chez elle');
  assert.equal(act(g, SC.TOWN_B.R.x + 2 * SC.TOWN_X2, SC.TOWN_B.R.y + SC.TOWN_B.R.h - 1), 'door'); assert.equal(S.scene, 'bar');
  S.scene = 'quartier'; assert.equal(act(g, 34, 14), 'door'); assert.equal(S.scene, 'ed');
  { const p = SC.agT('ed', 7, 2); assert.equal(act(g, p.x, p.y), 'door'); } assert.equal(S.scene, 'ed_etage', 'l’escalier mène à l’étage (08/12 : maison agrandie)');
  S.minute = 1460; placeNPC(g.npcs.ed, S, OUT_FROM, OUT_TO); assert.equal(g.npcs.ed.scene, 'ed', 'le soir, chez lui');   // 07/12 : trajet au pas (au plus 45 min) depuis 23 h 30
});

test('Farmwest lot 1 : portes battantes en entrant au saloon', () => {
  const { g, S } = makeGame({ state: { minute: 900, scene: 'town' } });
  const sfx = []; g.bus.on('sfx', s => sfx.push(s));
  act(g, SC.TOWN_B.R.x + 2 * SC.TOWN_X2, SC.TOWN_B.R.y + SC.TOWN_B.R.h - 1); assert.equal(S.scene, 'bar'); assert.ok(sfx.includes('saloon'));
});

test('Farmwest lot 5 : restaurant, four du cuistot en panne → réparé au marteau → couteau', async () => {
  const { CUISTOT } = await import('../src/data/npcs.js');
  const { registerNPC: reg, talk: tk } = await import('../src/systems/social.js');
  const { OVEN_COST } = await import('../src/systems/resto.js');
  const { g, S } = makeGame({ state: { minute: 600, scene: 'town', tools: { hammer: 1 }, inv: { stone: 40, wood: 20 } } });
  assert.equal(act(g, SC.TOWN_B.Y.x + 2 * SC.TOWN_X2, SC.TOWN_B.Y.y + SC.TOWN_B.Y.h - 1), 'door'); assert.equal(S.scene, 'resto');
  reg(g, CUISTOT); placeNPC(g.npcs.cuistot, S, OUT_FROM, OUT_TO); assert.equal(g.npcs.cuistot.scene, 'resto');
  const said = []; g.bus.on('say', d => said.push(d));
  tk(g, 'cuistot'); assert.ok(said.at(-1).lines.some(l => /30 pierres et 15 bois/.test(l)));
  g.autoTools = false; S.sel = 'hand'; assert.equal(act(g, 9, 2), 'need', 'à la main : il faut le marteau');
  g.autoTools = true; assert.equal(act(g, 9, 2), 'fixed', '25/11 : le marteau est pris tout seul'); assert.equal(S.sel, 'hammer'); assert.equal(S.inv.stone, 40 - OVEN_COST.stone); assert.equal(S.inv.wood, 20 - OVEN_COST.wood);
  S.social.cuistot.talked = false; tk(g, 'cuistot'); said.at(-1).onEnd();
  assert.ok(S.tools.knife, 'le couteau en récompense'); assert.ok(S.resto.knife);
  const before = { ...S.tools }; S.social.cuistot.talked = false; tk(g, 'cuistot'); assert.deepEqual(S.tools, before, 'pas deux couteaux');
});

test('essai : orbitNPC fait le tour de la fontaine et donne le bon sens de marche', async () => {
  const { orbitNPC } = await import('../src/systems/social.js');
  const n = { orbit: { scene: 'town', cx: 16.5, cy: 7.6, rx: 2.5, ry: 2.2, period: 14 } };
  orbitNPC(n, 0); assert.equal(n.scene, 'town'); assert.ok(Math.abs(n.x - 19) < 1e-9); assert.equal(n.dir, 0, 'à droite de la fontaine il descend');
  orbitNPC(n, 7); assert.ok(Math.abs(n.x - 14) < 1e-9); assert.equal(n.dir, 1, 'à gauche il remonte');
  orbitNPC(n, 3.5); assert.equal(n.dir, 2); orbitNPC(n, 10.5); assert.equal(n.dir, 3); assert.ok(n.walking);
});

// 22/11 : un PNJ arrêté, ou à qui l'on parle, reste en pose neutre, même quand il se tourne.
import { npcPose } from '../src/systems/social.js';
test('PNJ : pose neutre à l\'arrêt et pendant la discussion', () => {
  const n = { id: 'luna', x: 5, y: 5, walking: true, dir: 0 };
  npcPose(n, 0); n.x += .1; assert.notEqual(npcPose(n, 100), 0, 'il marche quand il avance');
  assert.equal(npcPose(n, 400), 0, 'arrêté (walking resté vrai) : pose neutre');
  n.x += .1; assert.equal(npcPose(n, 450, 'luna'), 0, 'on lui parle : pose neutre');
  n.dir = 2; assert.equal(npcPose(n, 500, 'luna'), 0, 'il se tourne vers nous : toujours la pose neutre');
  n.x += .1; assert.notEqual(npcPose(n, 550, 'manu'), 0, 'on parle à un autre : il continue de marcher');
  n.walking = false; n.x += .1; assert.equal(npcPose(n, 600), 0);
});

// 24/11 (demande de l'utilisateur) : un habitant immobile ne tourne plus la tête quand le héros lui tourne autour ;
// il ne regarde le héros que pendant la discussion.
test('24/11 : un habitant immobile ne suit pas le héros du regard, seulement quand on lui parle', async () => {
  const { restDir, shownDir, talk } = await import('../src/systems/social.js');
  const { g, S } = makeGame(); registerNPC(g, LUNA);
  const id = 'luna', n = g.npcs[id]; placeNPC(n, S, OUT_FROM, OUT_TO);
  const dirs = new Set();
  for (const [dx, dy] of [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) { S.scene = n.scene; S.x = n.x + dx; S.y = n.y + dy; placeNPC(n, S, OUT_FROM, OUT_TO); dirs.add(n.dir); }
  assert.deepEqual([...dirs], [restDir(n)], 'même orientation quel que soit le côté du héros');
  S.x = n.x - 1.5; S.y = n.y; talk(g, id);
  assert.equal(shownDir(g, id, n), 2, 'pendant la discussion, il regarde le héros (à sa gauche)');
  g.talkWith = null; assert.equal(shownDir(g, id, n), n.dir, 'après, il reprend sa pose');
});

test('24/11 : le bouton d’action fait avancer une bulle, une fois par appui', () => {
  const fs = globalThis.__fs;
  const main = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'), ctl = fs.readFileSync(new URL('../src/ui/controls.js', import.meta.url), 'utf8');
  assert.match(main, /if \(dialog\.isOpen\) \{ actHeldDlg = true; if \(first\) dialog\.advance\(\); return; \}/);
  assert.match(ctl, /onAct\(true\);.*setInterval\(\(\) => onAct\(false\)/);
});

test('25/11 : Jojo, le shérif, devant son bureau au centre-ville, et invité à la fête', async () => {
  const { JOJO, NPCS } = await import('../src/data/npcs.js'), { SPOTS } = await import('../src/systems/fete.js'), { CAST } = await import('../src/render/folk.js');
  assert.equal(NPCS.jojo, JOJO); assert.ok((Array.isArray(CAST) ? CAST.some(c => c.id === 'jojo') : !!CAST.jojo), 'apparence « pixel moderne »');
  assert.ok(JOJO.traits.some(t => /veuf/i.test(t)) && JOJO.traits.some(t => /tireur/i.test(t)));
  const { g, S } = makeGame({ state: { minute: 1110, scene: 'town' } }); registerNPC(g, JOJO);   // 27/11 : à 18 h 30, son bureau est fermé : il est devant
  placeNPC(g.npcs.jojo, S, OUT_FROM, OUT_TO);
  assert.equal(g.npcs.jojo.scene, 'town');
  S.minute = 700; placeNPC(g.npcs.jojo, S, OUT_FROM, OUT_TO); assert.equal(g.npcs.jojo.scene, 'shop_sheriff', 'dans son bureau aux heures d’ouverture'); assert.ok(!isSolid(S, Math.floor(JOJO.day.x), Math.floor(JOJO.day.y)));
  assert.ok(SPOTS.jojo, 'il vient à la fête');
});

test('27/11 (lot 3, [27]) : bios — un morceau par cœur, un fichier, une case par cœur pour chaque habitant ; vide = rien', async () => {
  const { BIOS, bioParts } = await import('../src/data/bios.js'), { NPCS } = await import('../src/data/npcs.js');
  for (const id in NPCS) { assert.ok(Array.isArray(BIOS[id]), id); assert.equal(BIOS[id].length, 10, id); }
  assert.deepEqual(bioParts('luna', 10), [], 'textes vides pour ce patch : rien n’est affiché');
  BIOS.luna[0] = 'Un'; BIOS.luna[2] = 'Trois';
  assert.deepEqual(bioParts('luna', 1), ['Un']); assert.deepEqual(bioParts('luna', 3), ['Un', 'Trois']); assert.deepEqual(bioParts('luna', 0), []);
  BIOS.luna[0] = ''; BIOS.luna[2] = '';
});

test('27/11 (soir) : chacun commence par sa présentation, chaque réplique une seule fois, puis sa phrase d’attente', async () => {
  const { registry } = await import('../src/systems/texts.js'); registry();
  const { g, S, said } = withLuna(); S.social.luna.asked = LUNA.questions.map(q => q.id);
  talk(g, 'luna'); assert.equal(said[0], LUNA.presentation);
  const seen = new Set([said[0]]);
  for (let d = 0; d < 30; d++) { socialNewDay(S); talk(g, 'luna'); const t = said.at(-1); if (t !== LUNA.attente) { assert.ok(!seen.has(t), 'jamais deux fois : ' + t); seen.add(t); } }
  assert.equal(said.at(-1), LUNA.attente);
});
