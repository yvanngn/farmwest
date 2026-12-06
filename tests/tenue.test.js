// 06/12 : moteur des tenues (chantier atelier, lot 1) : pièces, gestes, ancien format.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normTenue, tenueKey, planTenue, rangeeGeste, recolorTenue, piecesUrls, TENUE_PIECES, GESTE_OUTIL, MANNEQUINS, MANNEQUIN } from '../src/render/tenue.js';
import { SHEETS } from '../src/render/sheets.gen.js';

test('ancien format chapeau / outil → pièces, pièces inconnues ou mal placées retirées', () => {
  assert.deepEqual(normTenue({ chapeau: 'paille', outil: 'aucun' }).pieces, { tete: 'paille' });
  assert.deepEqual(normTenue({ outil: 'epee' }).pieces, { main: 'epee' });
  assert.deepEqual(normTenue({ pieces: { tete: 'epee', main: 'zzz' } }).pieces, {});
  assert.equal(normTenue(null).base, MANNEQUIN);
});

test('même tenue, même clé (ancien et nouveau format)', () => {
  assert.equal(tenueKey({ chapeau: 'bonnet', outil: 'hache' }), tenueKey({ pieces: { tete: 'bonnet', main: 'hache' } }));
  assert.notEqual(tenueKey({ pieces: { main: 'hache' } }), tenueKey({ pieces: { main: 'pioche' } }));
});

test('plan : 5 cases par rangée, outil caché de dos et derrière le corps de profil', () => {
  const S0 = SHEETS[MANNEQUIN], P = planTenue({ pieces: { tete: 'paille', main: 'pioche' } }, S0, 6);
  assert.equal(P.length, 30);
  const face = P.find(c => c.r === 0), dos = P.find(c => c.r === 1), prof = P.find(c => c.r === 2);
  assert.deepEqual(face.dev.map(i => i.k), ['paille', 'pioche']);
  assert.deepEqual(dos.dev.map(i => i.k), ['paille']);
  assert.deepEqual(prof.arr.map(i => i.k), ['pioche']);
  assert.equal(P.find(c => c.r === 3).geste, 'haut_bas');
  assert.ok(P.every(c => Array.isArray(c.a)));
});

test('rangée d\'un geste : seulement s\'il est dessiné', () => {
  const S = { gestes: { marche: 0, haut_bas: 3 } };
  assert.equal(rangeeGeste(S, 'haut_bas', 2), 5);
  assert.equal(rangeeGeste(S, 'cote', 0), null);
  assert.equal(rangeeGeste({}, 'marche', 1), 1);
});

test('chaque outil a son geste, chaque mannequin sa planche', () => {
  for (const [k, p] of Object.entries(TENUE_PIECES)) if (p.slot === 'main') assert.ok(GESTE_OUTIL[k], k);
  for (const k of Object.keys(MANNEQUINS)) assert.ok(SHEETS[k] && SHEETS[k].accroches, k);
  assert.deepEqual(piecesUrls({ pieces: { tete: 'paille' } }), []);
});

test('recoloration : garde les ombres de la zone', () => {
  const d = new Uint8ClampedArray([100, 100, 100, 255, 50, 50, 50, 255]), z = new Uint8ClampedArray([3, 0, 0, 255, 3, 0, 0, 255]);
  const o = recolorTenue(d, z, { haut: '#804020' });
  assert.ok(o[0] > o[4]);
  assert.equal(o[3], 255);
});
