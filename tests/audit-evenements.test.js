// 14/12 : audit des évènements (fêtes sur 3 ans) et des mini-jeux (milliers de parties au hasard, sans plantage ni valeur absurde)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { FETES, feteDuJour, feteEnCours, tirage, scenesDe, decors, casesLibres, placeFete, participants, petitLot, ouvrirPochette, cacheJade } from '../src/systems/fetes.js';
import { SCENES, tileAt, SOLID_TILES } from '../src/world/scenes.js';
import { dayEvents } from '../src/systems/calendar.js';
import { gratter, tirerGain } from '../src/systems/grattage.js';
import { throwCoin, WISH_PRICE } from '../src/systems/wishes.js';
import { handValue, roundResult } from '../src/systems/saloon.js';
import { newMatch, step, MAP_IDS } from '../src/systems/brawl.js';
import { beats, CHIFOUMI } from '../src/systems/fete.js';

const libre = (sc, x, y) => { const t = tileAt(sc, Math.floor(x), Math.floor(y)); return t != null && !SOLID_TILES.includes(t); };

test('audit : chaque fête prête tombe une fois par an, sur des scènes existantes, habitants et décors sur des cases libres', () => {
  for (let year = 1; year <= 3; year++) for (const [id, F] of Object.entries(FETES)) {
    if (!F.pret) continue;
    const S = { year, season: F.saison, day: F.jour, minute: F.de + 30, scene: F.scene, quests: {}, inv: {}, money: 0 };
    assert.equal(feteDuJour(S), id, id + ' an ' + year); assert.equal(feteEnCours(S), id);
    S.minute = F.a; assert.equal(feteEnCours(S), null, id + ' finie à l’heure'); S.minute = F.de + 30;
    for (const sc of scenesDe(id)) { assert.ok(SCENES[sc], id + ' : scène ' + sc); assert.ok(casesLibres(sc).length > 20, id + ' : place dans ' + sc); }
    tirage(S, id, participants({}, S));
    for (const d of decors(S, id, casesLibres(F.scene))) assert.ok(libre(F.scene, d.x, d.y), id + ' : décor sur une case pleine');
    for (const h of [...participants({}, S), 'chef']) { const p = placeFete(S, h, {}); if (p) assert.ok(SCENES[p.scene] && libre(p.scene, p.x, p.y), `${id} an ${year} : ${h} posé sur une case pleine (${p.scene} ${p.x},${p.y})`); }
    if (id === 'fleurs') { const j = cacheJade(S); assert.ok(libre(j.scene, j.x, j.y), 'cachette de Jade'); }
  }
});

test('audit : le calendrier de chaque jour des 3 premières années se calcule', () => {
  const S = { year: 1, season: 0, day: 1, minute: 600, quests: {}, inv: {} };
  for (let y = 1; y <= 3; y++) for (let s = 0; s < 4; s++) for (let d = 1; d <= 30; d++) assert.ok(Array.isArray(dayEvents(S, s, d, y)), `${y}/${s}/${d}`);
});

test('audit : mini-jeux joués au hasard des milliers de fois', () => {
  const { g, S } = makeGame({ state: {} });
  // grattage : gain entier positif, l'argent ne devient jamais négatif
  for (let i = 0; i < 3000; i++) { const v = tirerGain(); assert.ok(Number.isInteger(v) && v >= 0, 'gain ' + v); }
  S.inv.ticket_gratter = 500; S.money = 0; for (let i = 0; i < 500; i++) assert.ok(gratter(g) >= 0); assert.ok(!S.inv.ticket_gratter && S.money >= 0);
  // fontaine aux vœux : ne prend que ce qu'on a
  S.money = WISH_PRICE * 3 + WISH_PRICE / 2; let n = 0; while (throwCoin(g)) n++; assert.equal(n, 3); assert.ok(S.money >= 0);
  // black jack : valeurs de main cohérentes (as à 1 ou 11)
  const cartes = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  for (let i = 0; i < 3000; i++) { const h = Array.from({ length: 2 + (Math.random() * 4 | 0) }, () => cartes[Math.random() * 13 | 0]); const v = handValue(h); assert.ok(v >= 2 && v <= 52, 'main ' + h + ' = ' + v); roundResult(h, h); }
  // chifoumi : chaque coup bat exactement un autre
  const coups = [0, 1, 2]; assert.ok(CHIFOUMI.length); for (const a of coups) assert.equal(coups.filter(b => beats(a, b)).length, 1, 'chifoumi ' + a);
  // petits lots et pochettes
  for (let i = 0; i < 200; i++) petitLot(g); S.inv.pochette_surprise = 50; for (let i = 0; i < 50; i++) ouvrirPochette(g);
  // Farm Ball : chaque carte, en solo, à deux et en duel, 60 s de jeu au hasard
  for (const m of MAP_IDS) for (const o of [{}, { duo: true }, { duel: true }]) {
    const G = newMatch(m, Math.random, o);
    for (let t = 0; t < 1200; t++) { const i = { x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, shoot: Math.random() < .1, kick: Math.random() < .05 }; step(G, 0.05, i, i); }
    for (const b of G.bots || G.players || []) assert.ok(Number.isFinite(b.x) && Number.isFinite(b.y), m + ' : position');
  }
});
