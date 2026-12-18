// 18/12 (décisions de l'utilisateur) : début au rythme du joueur, coup parfait, chariot spécial.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeGame, ramasse } from './helpers.js';
import { CFG } from '../src/config.js';
import { WEEK1, W, week1Tick, readWeek1, week1Rewards, CABANE_NEED, debut2 } from '../src/systems/week1.js';
import { debutTick, pickVisible, remyOpen, NUDGE_DAYS, buyFaucille, FAUCILLE_PRIX } from '../src/systems/debut.js';
import { openMailbox, levelMails } from '../src/systems/mail.js';
import { fieldToolAt } from '../src/systems/repair.js';
import { FIELD_TOOLS, REPAIRS } from '../src/data/repairs.js';
import { pickupAt, PICKUPS } from '../src/systems/grange.js';
import { igorTick } from '../src/systems/igorvisit.js';
import { cuistotTalk } from '../src/systems/resto.js';
import { hitObject } from '../src/systems/resources.js';
import { releaseHit, sparkOn, PARFAIT } from '../src/systems/parfait.js';
import { placeChariot, hitChariot, perduLibre, perduTalk } from '../src/systems/chariots.js';
import { CHARIOT_STEPS } from '../src/data/chariots.js';
import { PERDUS, PERDU_ARGENT, DEBUT_TXT } from '../src/data/debut.js';
import { talk } from '../src/systems/social.js';

const PICK = FIELD_TOOLS.find(t => t.tool === 'pick');
const lire = g => { week1Tick(g); return openMailbox(g); };

test('18/12 : lettres du Maire — chacune le matin qui suit la réussite de la précédente', () => {
  const { g, S } = makeGame({ state: { day: 1, tools: {}, inv: {} } });
  assert.ok(week1Tick(g)); assert.ok(debut2(S)); assert.equal(lire(g), 'semaine');
  assert.ok(!WEEK1[0].goals.some(x => /pioche/.test(x.t)), 'plus de pioche au départ');
  S.day = 4; assert.equal(week1Tick(g), false, 'pas de 2e lettre tant que la 1re n’est pas réussie');
  S.tent = { x: 1, y: 1 }; S.tools = { axe: 1 }; S.quests = { fete: { attended: true } }; assert.equal(week1Rewards(g), 1);
  assert.equal(week1Tick(g), false, 'pas le jour même'); S.day = 5; assert.ok(week1Tick(g), 'le lendemain matin');
  assert.equal(WEEK1.length, 7); assert.deepEqual(CABANE_NEED, REPAIRS.house.need);
  assert.ok(/vente/.test(WEEK1[1].goals.map(x => x.t).join()) && /pioche/.test(WEEK1[2].goals[0].t) && /panneau/.test(WEEK1[3].goals[0].t));
  assert.ok(/6 habitants/.test(WEEK1[4].goals[0].t) && /marteau/.test(WEEK1[5].goals[0].t) && /grange/.test(WEEK1[6].goals[0].t));
  assert.ok(!WEEK1.some(L => L.goals.some(x => /Remy|chaudron/.test(x.t))), 'Remy et le chaudron sortent de la semaine');
});

test('18/12 : la pioche apparaît contre la grange le lendemain de la première vente', () => {
  const { g, S, toasts } = makeGame({ state: { day: 2, tools: { axe: 1 } } }); W(S);
  assert.equal(fieldToolAt(S, PICK.x, PICK.y), null); assert.ok(!pickVisible(S));
  S.stand = { lots: [], offers: [], log: [{ id: 'wood' }] }; debutTick(g); assert.equal(S.debut.pickDay, 2);
  assert.equal(fieldToolAt(S, PICK.x, PICK.y), null, 'pas le jour même');
  S.day = 3; debutTick(g); assert.ok(fieldToolAt(S, PICK.x, PICK.y)); assert.ok(toasts().some(t => /grange/.test(t)));
  const vieux = makeGame({ state: { tools: {}, week1: { start: 1, got: 1, read: 1, base: {}, done: [] } } });
  assert.ok(fieldToolAt(vieux.S, PICK.x, PICK.y), 'vieille partie : la pioche est là dès le début');
});

test('18/12 : Igor apporte le marteau à la 6e lettre, quand on a de quoi retaper la cabane', () => {
  const { g, S } = makeGame({ state: { day: 9, scene: 'farm', igorVisit: 'wait', tools: {}, inv: { wood: 40, stone: 15 } } }); W(S).read = 5;
  assert.equal(igorTick(g, false), false, 'avant la 6e lettre : rien');
  S.week1.read = 6; S.inv.stone = 10; assert.equal(igorTick(g, false), false, 'pas assez de pierres');
  S.inv.stone = 15; const said = []; g.bus.on('say', x => said.push(x)); assert.equal(igorTick(g, false), true);
  said[0].onEnd(); assert.equal(S.tools.hammer, 1);
});

test('18/12 : premier champ quand la cabane est retapée ; faucille achetée chez Igor (200 $), annoncée au premier blé mûr', () => {
  const { g, S, clock, toasts } = makeGame({ state: { pxp: 0, money: 0, tools: { shovel: 1 } } }); W(S);
  levelMails(g, 5); assert.ok(!S.mail.seeds && !S.mail.rouky, 'plus au niveau');
  S.repair = { house: { ...REPAIRS.house.need } }; debutTick(g); assert.ok(S.mail.seeds);
  assert.equal(openMailbox(g), 'seeds'); assert.ok(S.inv.wheat_seed > 0);
  S.plots = { '5,5': { crop: 'wheat', t0: clock.t - 1e9 } }; debutTick(g);
  assert.ok(!S.mail.faucille, 'plus par courrier'); assert.ok(toasts().some(t => /Igor/.test(t) && /faucille/.test(t)), 'un message dit qu’Igor en vend');
  assert.equal(FAUCILLE_PRIX, 200); assert.equal(buyFaucille(g), false, 'pas assez d’argent'); assert.ok(!S.tools.sickle);
  S.money = 250; assert.equal(buyFaucille(g), true); assert.equal(S.tools.sickle, 1); assert.equal(S.money, 50);
  assert.equal(buyFaucille(g), false, 'une seule');
  const P = PICKUPS.find(p => p.tool === 'sickle'); assert.equal(pickupAt(S, P.x, P.y), null, 'plus de faucille dans la grange');
});

test('18/12 : lettre de Rouky au premier os ; Hailey rappelle ce qui manque à chaque étape ; Remy après la première récolte de blé', () => {
  const { g, S } = makeGame({ state: { day: 1, tools: {} } }); week1Tick(g); readWeek1(g);
  S.inv.bone = 1; debutTick(g); assert.ok(S.mail.rouky);
  S.day = 1 + NUDGE_DAYS - 1; debutTick(g); assert.ok(!S.mail.hailey);
  S.day = 1 + NUDGE_DAYS; debutTick(g); assert.ok(S.mail.hailey, 'rien n’avance depuis 2 jours');
  const said = []; g.bus.on('say', x => said.push(x)); assert.equal(openMailbox(g), 'hailey'); assert.deepEqual(said.at(-1).lines, DEBUT_TXT.haileyEtapes[0]);
  S.day += 5; debutTick(g); assert.ok(S.mail.haileyRead, 'une seule lettre par étape');
  assert.equal(DEBUT_TXT.haileyEtapes.length, WEEK1.length, 'un texte par étape');
  // étape 2 (bois, voisins, étal) : réussie la 1re, lue la 2e, puis bloqué 2 jours
  S.tent = { x: 1, y: 1 }; S.tools = { axe: 1 }; S.quests = { fete: { attended: true } }; week1Rewards(g); S.day++; week1Tick(g); readWeek1(g);
  debutTick(g); assert.ok(S.mail.haileyRead, 'pas le jour même'); S.day += NUDGE_DAYS; debutTick(g); assert.ok(!S.mail.haileyRead);
  openMailbox(g); assert.deepEqual(said.at(-1).lines, DEBUT_TXT.haileyEtapes[1]);
  assert.ok(/40 bois/.test(DEBUT_TXT.haileyEtapes[5].join()) && /Igor/.test(DEBUT_TXT.haileyEtapes[5].join()));
  assert.ok(!remyOpen(S)); const n = { name: 'Remy', ask: ['a'], reminder: 'r' }; assert.equal(cuistotTalk(g, n), false, 'Remy n’en parle pas encore');
  S.week1.done = WEEK1.map((_, i) => i); S.day++; debutTick(g); assert.ok(!S.mail.remy, 'plus après la 7e lettre');
  S.stats = { ...(S.stats || {}), harvest: { wheat: 3 } }; debutTick(g); assert.ok(S.mail.remy, 'après la première récolte de blé');
  assert.equal(openMailbox(g), 'remy'); assert.ok(/farine/.test(said.at(-1).lines.join())); assert.ok(remyOpen(S)); assert.equal(cuistotTalk(g, n), true);
});

test('18/12 : coup parfait — relâcher pendant l’étincelle : +1 bois, son à part, pas d’XP en plus ; rester appuyé : normal', () => {
  const ms0 = CFG.HIT_MS; CFG.HIT_MS = 650;
  try {
    const run = parfait => {
      const { g, S, clock, sounds } = makeGame({ rnd: () => 0 }); S.objs['5,5'] = { t: 'tree', k: 'oak', hp: 2 }; S.tools = { axe: 1 }; S.sel = 'axe';
      g.actDown = clock.t; assert.equal(hitObject(g, 5, 5), true); assert.ok(g.spark, 'étincelle avant le dernier coup');
      clock.t += 650 * PARFAIT.debut - 50; assert.ok(!sparkOn(g), 'pas encore');
      clock.t += 100; assert.ok(sparkOn(g));
      const xp = JSON.stringify([S.pxp, S.skills]);
      if (parfait) assert.equal(releaseHit(g, s => hitObject(g, s.x, s.y)), true);
      else { clock.t += 700; assert.equal(releaseHit(g, s => hitObject(g, s.x, s.y)), false); g.lastHit = null; hitObject(g, 5, 5); }
      ramasse(g); return { wood: S.inv.wood || 0, sons: sounds(), xp, S };
    };
    const a = run(true), b = run(false);
    assert.equal(a.wood, b.wood + 1); assert.ok(a.sons.includes('parfait') && !b.sons.includes('parfait'));
    assert.deepEqual(JSON.stringify([a.S.pxp, a.S.skills]), JSON.stringify([b.S.pxp, b.S.skills]), 'pas d’XP en plus');
    const { g, S } = makeGame(); S.objs['5,5'] = { t: 'tree', k: 'oak', hp: 2 }; S.tools = { axe: 1 }; S.sel = 'axe'; g.actDown = null;
    hitObject(g, 5, 5); assert.equal(g.spark, null, 'sans appui maintenu : pas d’étincelle');
  } finally { CFG.HIT_MS = ms0; }
});

test('18/12 : chariot spécial — un objet perdu dans la caisse, rendu à son habitant (75 $, pas d’amitié)', () => {
  const { g, S } = makeGame({ rnd: () => 0 }); S.tools = { hammer: 1 }; S.sel = 'hammer';
  const C = placeChariot(g, 'route_ville'); assert.ok(C.perdu && PERDUS[C.perdu]);
  S.scene = C.scene; for (let i = 0; i < 200 && S.chariots.length; i++) hitChariot(g, C.x, C.y);
  ramasse(g); const id = C.perdu, to = PERDUS[id].to; assert.equal(S.inv[id], 1);
  assert.notEqual(perduLibre(S), id, 'jamais deux fois le même en même temps');
  S.social[to] = S.social[to] || { points: 0, talks: 0 }; const avant = S.social[to].points, m0 = S.money || 0; const said = [];
  assert.equal(perduTalk(g, to, (l, x) => said.push(l)), true); assert.ok(!S.inv[id]); assert.equal(S.social[to].points, avant, 'plus d’amitié'); assert.equal(S.money, m0 + PERDU_ARGENT); assert.equal(PERDU_ARGENT, 75); assert.ok(S.perdus[id]);
  assert.equal(perduTalk(g, to, () => {}), false); assert.ok(CHARIOT_STEPS.length);
  const r = makeGame({ rnd: () => .99 }); assert.ok(!placeChariot(r.g, 'route_ville').perdu, 'rare');
  assert.equal(typeof talk, 'function');
});
