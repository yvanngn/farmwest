// 17/12 : les coups de main (docs/COUPS-DE-MAIN.md) : liste complète, un par jour au plus, sans remise, jamais plus de deux jours sans,
// rien les jours de fête ni pendant une scène de l'histoire, lieux atteignables, routines jamais modifiées.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { makeGame } from './helpers.js';
import '../src/systems/actions.js';
import { COUPS, GESTES, COUP_LIEUX, COUP_PTS, COUP_MIN, COUPS_TXT } from '../src/data/coupsdemain.js';
import { tirerCoup, possibles, sejours, coupIci, coupTalk, coupDuJour, petiteMain, finirCoup, motDuPanneau, jourSansCoup, placeBynou, bynouTalk } from '../src/systems/coupsdemain.js';
import { bynouPos, BYNOU_HOME } from '../src/systems/bynou.js';
import { NPCS, OUT_FROM, OUT_TO } from '../src/data/npcs.js';
import { ITEMS } from '../src/data/items.js';
import { placeNPC, talk } from '../src/systems/social.js';
import { feteDuJour } from '../src/systems/fetes.js';
import { rollWeather } from '../src/systems/weather.js';
import { isSolid } from '../src/world/map.js';
import { SCENES, LAYOUTS } from '../src/world/scenes.js';
import { registry } from '../src/systems/texts.js';

const hasard = s => () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
function partie(graine = 5) {
  const { g, S, clock } = makeGame({ rnd: hasard(graine), state: { intro: { step: 'done', myst: 'done' }, quests: { etal: { met: true }, fete: { done: true }, lony: { niv9: 1, parle: true, asked: [], suivi: true, entre: true, etapes: 5 } }, flags: { foretTree: true }, golgo: { read: true }, mail: { merlinRead: true }, scene: 'farm', day: 2, minute: 360, weather: 'sun' } });
  for (const n of Object.values(NPCS)) { g.npcs[n.id] = { ...n }; S.social[n.id] = { points: 300, talks: 3, talked: false, seen: [], asked: [], presented: true, scenes: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }; }
  return { g, S, clock };
}
const place = (g, id) => placeNPC(g.npcs[id], g.S, OUT_FROM, OUT_TO);
// Impose un coup de main, à un moment où l'habitant y est.
function impose(g, id) { const S = g.S, k = possibles(S, g.npcs).find(x => x.c.id === id); assert.ok(k, id + ' possible'); S.coups = { vus: { [id]: 1 }, sans: 0, jour: (S.year - 1) * 120 + S.season * 30 + S.day, id, scene: k.scene, de: k.de, a: k.a, fait: false }; S.minute = k.de + 5; if (g.npcs[k.c.qui]) place(g, k.c.qui); return k; }

test('la liste : 5 par habitant (24) et 5 pour Bynou ; gestes, lieux et dessins connus', () => {
  assert.equal(COUPS.length, 125); assert.equal(new Set(COUPS.map(c => c.id)).size, 125);
  const par = {}; for (const c of COUPS) par[c.qui] = (par[c.qui] || 0) + 1;
  assert.equal(Object.keys(par).length, 25); assert.ok(Object.values(par).every(n => n === 5));
  const ecran = readFileSync('src/ui/coupjeux.js', 'utf8');
  for (const c of COUPS) {
    assert.ok(c.qui === 'bynou' || NPCS[Object.keys(NPCS).find(k => NPCS[k].id === c.qui)], c.id);
    assert.ok(c.g === 'course' || GESTES.includes(c.g), c.id + ' ' + c.g); assert.ok(ecran.includes(`    ${c.g}() {`), c.g);
    for (const l of c.ou) assert.ok(COUP_LIEUX[l] && SCENES[l], c.id + ' ' + l);
    for (const t of ['mot', 'dit', 'aide', 'fin']) assert.ok(c[t] && c[t].length > 4, c.id + ' ' + t);
    for (const d of JSON.stringify(c.p).match(/"[dix]:\w+"/g) || []) { const k = d.slice(3, -1); assert.ok(d[1] === 'i' ? ITEMS[k] : d[1] === 'd' ? existsSync(`assets/decors/${k}.webp`) : ecran.includes(`  ${k}: [`), c.id + ' ' + d); }
    if (c.g === 'choisir') for (const q of c.p.tours) assert.ok(q.q && q.c.length === 3 && new Set(q.c).size === 3);
  }
  const cles = new Set(registry().map(e => e.key)); for (const t of ['mot', 'dit', 'aide', 'fin']) assert.ok(cles.has('txt.COUPS.chef1.' + t), 'modifiable dans l’éditeur');
  assert.ok(/Stella/.test(COUPS.find(c => c.id === 'jade5').dit));
});

test('trois ans de tirages : un par jour au plus, jamais plus de deux jours sans, tous vus avant d’en revoir (sauf force majeure)', () => {
  const { g, S } = partie(11); const vus = new Map(); let sans = 0, tires = 0, forces = 0, avant = null, suite = 0;
  for (let y = 1; y <= 3; y++) for (let s = 0; s < 4; s++) for (let d = y === 1 && s === 0 ? 2 : 1; d <= 30; d++) {
    Object.assign(S, { year: y, season: s, day: d, minute: 360, weather: rollWeather(s, g.rnd()) }); const id = tirerCoup(g);
    if (jourSansCoup(S)) { assert.equal(id, null); assert.ok(feteDuJour(S)); continue; }   // jour de fête : rien, et il ne compte pas
    if (!id) { assert.ok(++sans <= 2, 'jamais trois jours sans'); continue; }
    const n = vus.get(id) || 0, min = Math.min(...COUPS.map(c => vus.get(c.id) || 0)); if (n > min) { forces++; assert.equal(sans, 2, 'un coup déjà vu ne revient que s’il n’y a rien d’autre après deux jours sans'); }
    vus.set(id, n + 1); sans = 0; tires++; assert.equal(tirerCoup(g), id, 'un seul tirage par jour');
    const c = COUPS.find(x => x.id === id); if (c.qui === avant) suite++; avant = c.qui;
    assert.ok(c.ou.includes(S.coups.scene) && S.coups.a - S.coups.de >= COUP_MIN);
  }
  assert.equal(vus.size, 125, 'on finit par tous les voir'); assert.ok(tires > 180 && forces < 25, tires + ' ' + forces); assert.ok(suite < 12, 'presque jamais deux fois de suite le même habitant');
});

test('rien avant la fête d’accueil, les jours de fête, pendant la fin de l’histoire ; pas d’habitant caché qu’on n’a pas rencontré', () => {
  for (const f of [S => { S.quests.fete = {}; }, S => { S.day = 28; }, S => { S.quests.ghost = { finJour: S.day }; }, S => { S.intro = { step: 'train' }; }]) {
    const { g, S } = partie(); f(S); S.coups.sans = 2; assert.equal(tirerCoup(g), null); assert.equal(S.coups.sans, 2, 'le jour ne compte pas'); }
  const { g, S } = partie(); for (const id of ['mineur', 'rouky', 'golgolas', 'merlin', 'lony']) S.social[id].talks = 0;
  assert.ok(possibles(S, g.npcs).every(k => !['mineur', 'rouky', 'golgolas', 'merlin', 'lony'].includes(k.c.qui)));
  S.weather = 'rain'; assert.ok(possibles(S, g.npcs).every(k => !k.c.sec), 'sous la pluie, rien dehors');
});

test('les routines ne changent pas, et on peut rejoindre à pied chaque habitant là où il attend', () => {
  const { g, S } = partie(); for (const id in g.npcs) place(g, id); const copie = JSON.stringify(S), fait = new Set(); for (const id in g.npcs) sejours(g.npcs[id], S);
  assert.equal(JSON.stringify(S), copie, 'regarder la journée ne modifie pas la partie');
  for (const day of [2, 3, 6, 7, 8]) { S.day = day;
    for (const id in g.npcs) for (const s of sejours(g.npcs[id], S, 30)) {
      S.minute = s.de; place(g, id); S.minute = 360; assert.ok(g.npcs[id].scene === s.scene || id === 'franck', id);
      const cle = s.scene + s.x + s.y; if (fait.has(cle) || !COUPS.some(c => c.qui === id && c.ou.includes(s.scene))) continue; fait.add(cle);
      const lay = LAYOUTS[s.scene]; assert.ok(lay, s.scene); const T = { ...S, scene: s.scene, objs: {} };
      const W = lay[0].length, Ht = lay.length, vu = new Set(), q = [];   // de partout où l'on arrive, jusqu'à deux cases de lui (ou au comptoir)
      for (const sc in SCENES) for (const d of SCENES[sc].doors || []) if (d.to === s.scene && d.spawn) q.push([d.spawn.x | 0, d.spawn.y | 0]);
      for (const d of SCENES[s.scene].doors || []) for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) q.push([d.x + a, d.y + b]);
      let ok = false; for (let i = 0; i < q.length && !ok; i++) { const [x, y] = q[i], k = x + ',' + y; if (x < 0 || y < 0 || x >= W || y >= Ht || vu.has(k) || isSolid(T, x, y)) continue; vu.add(k);
        const dx = Math.abs(x + .5 - s.x), dy = Math.abs(y + .5 - s.y); ok = dx < 2.2 && dy < 2.2 || /^shop_|musee/.test(s.scene) && dx < 3.5 && dy < 4.5; q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
      assert.ok(ok, `${id} atteignable : ${s.scene} ${s.x},${s.y}`); } }
  for (const c of COUPS) if (c.place) { const p = placeBynou(c); assert.ok(p.x && !isSolid({ ...S, scene: p.scene, objs: {} }, Math.floor(p.x), Math.floor(p.y)), c.id); }
});

test('parler : il demande, on peut remettre à plus tard, un peu d’amitié en plus, sans énergie ni discussion du jour', () => {
  const { g, S, clock } = partie(); const k = impose(g, 'igor1'), dits = [], jeux = []; g.bus.on('say', e => dits.push(e)); g.bus.on('minijeu', e => jeux.push(e)); const e0 = S.energy;
  assert.ok(coupIci(g, 'igor')); assert.ok(petiteMain(g, 'igor')); assert.ok(!petiteMain(g, 'harry')); assert.equal(k.scene, 'shop_forge');
  assert.equal(talk(g, 'igor'), true); assert.deepEqual(dits[0].lines, [k.c.dit]); dits[0].onChoose(1); assert.equal(jeux.length, 0);
  assert.equal(coupTalk(g, 'igor', () => {}), false, 'pas maintenant : la conversation ordinaire reprend'); clock.t += 20000;
  assert.equal(talk(g, 'igor'), true); dits[1].onChoose(0); assert.equal(jeux[0].jeu, 'coup'); assert.equal(g.coupAvec, 'igor', 'il attend');
  jeux[0].onFin(false); assert.equal(g.coupAvec, null); assert.ok(coupIci(g, 'igor'), 'abandonner ne coûte rien');
  const p0 = S.social.igor.points; jeux[0].onFin(true); assert.equal(S.social.igor.points, p0 + COUP_PTS); assert.equal(S.social.igor.talked, false); assert.equal(S.energy, e0);
  assert.equal(coupDuJour(S), null); assert.equal(finirCoup(g, 'igor1'), false, 'une seule fois'); assert.equal(motDuPanneau(S, g.npcs).etat, 'fait');
});

test('le panneau dit qui, où et jusqu’à quelle heure ; le soir, c’est fini sans pénalité', () => {
  const { g, S } = partie(); const k = impose(g, 'suzie1'); const M = motDuPanneau(S, g.npcs); assert.equal(M.etat, 'ouvert'); assert.equal(M.nom, 'Suzie'); assert.match(M.lieu, /boulangerie, de \d+ h( \d+)? à \d+ h/);
  const p = S.social.suzie.points; S.minute = k.a; assert.equal(coupIci(g, 'suzie'), null); assert.equal(motDuPanneau(S, g.npcs).etat, 'fini'); assert.equal(S.social.suzie.points, p);
  S.day++; assert.equal(motDuPanneau(S, g.npcs), null); assert.ok(COUPS_TXT.titre);
});

test('Bynou : enfui en ville, puis de retour devant chez Ed ; la famille d’Ed y gagne', () => {
  const { g, S } = partie(); impose(g, 'bynou4'); const dits = [], jeux = []; g.bus.on('say', e => dits.push(e)); g.bus.on('minijeu', e => jeux.push(e));
  assert.equal(bynouPos(S, 0).scene, 'town'); assert.ok(bynouTalk(g)); dits[0].onChoose(0); jeux[0].onFin(true); assert.equal(bynouPos(S, 0).scene, BYNOU_HOME.scene); assert.equal(S.social.ed.points, 310);
});
