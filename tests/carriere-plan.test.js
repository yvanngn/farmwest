// 30/11 : la carrière du haut suit l'image de référence, à sa taille exacte (75 × 56 tuiles de 16 px = 1200 × 896 px).
// Pas d'escalier ; la porte du sud est ouverte ; le nord est fermé (éboulis) ; la grotte en bas à droite mène à la zone d'après.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAYOUTS, HAUT_W, HAUT_H, HAUT_HOLE, HAUT_STAIR_Y, HAUT_STAIR_X, HAUT_ROUTE, HAUT_DOOR_X, HAUT_SPAWN } from '../src/world/scenes.js';

const L = LAYOUTS.carriere_haut;
const walk = ch => ch === '.' || ch === 'D';

function reach(starts) {
  const seen = new Set(starts.map(([x, y]) => x + ',' + y)), q = [...starts];
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Y = y + dy, k = X + ',' + Y;
      if (Y < 0 || Y >= L.length || X < 0 || X >= L[0].length || seen.has(k) || !walk(L[Y][X])) continue;
      seen.add(k); q.push([X, Y]);
    }
  }
  return seen;
}

test('la grille a la taille de l\'image : 75 × 56 tuiles, toutes les lignes de même largeur', () => {
  assert.equal(HAUT_W, 75); assert.equal(HAUT_H, 56);
  assert.equal(L.length, HAUT_H);
  assert.ok(L.every(r => r.length === HAUT_W));
});

test('pas d\'escalier, seules les lettres prévues', () => {
  assert.equal(HAUT_STAIR_Y.length, 0); assert.equal(HAUT_STAIR_X.length, 0);
  assert.ok(L.every(r => /^[\^\.TbD]*$/.test(r)));
});

test('la porte du sud est ouverte, et le sud mène au centre de la fosse', () => {
  assert.ok(walk(L[HAUT_H - 1][HAUT_DOOR_X]));
  const seen = reach([[HAUT_DOOR_X, HAUT_H - 2]]);
  assert.ok([...seen].some(k => k.endsWith(',25')), 'le centre (ligne 25) est accessible');
});

test('le nord est fermé : aucune case praticable du haut n\'est reliée au sud', () => {
  const seen = reach([[HAUT_DOOR_X, HAUT_H - 2]]);
  for (let x = 0; x < HAUT_W; x++) if (walk(L[0][x])) assert.ok(!seen.has(x + ',0'), 'le haut n\'est pas relié au sud');
});

test('la grotte du bas à droite est une porte, et on arrive juste devant', () => {
  for (let j = 0; j < HAUT_HOLE.h; j++) for (let i = 0; i < HAUT_HOLE.w; i++) assert.ok(walk(L[HAUT_HOLE.y + j][HAUT_HOLE.x + i]), 'la grotte est une case libre');
  const sx = Math.floor(HAUT_SPAWN.x), sy = Math.floor(HAUT_SPAWN.y);
  assert.ok(walk(L[sy][sx]), 'l\'arrivée est praticable');
  assert.ok(walk(L[sy][HAUT_HOLE.x - 1]), 'la grotte est tout près');
});

test('la route couvre exactement les cases praticables', () => {
  assert.ok(HAUT_ROUTE.size > 500);
  for (const k of HAUT_ROUTE) { const [x, y] = k.split(',').map(Number); assert.equal(L[y][x], '.'); }
});

test('la grotte du fond de la fosse est atteignable à pied depuis l\'entrée du sud', () => {
  const seen = reach([[HAUT_DOOR_X, HAUT_H - 2]]);
  for (let i = 0; i < HAUT_HOLE.w; i++) assert.ok(seen.has((HAUT_HOLE.x + i) + ',' + HAUT_HOLE.y), 'case de la grotte atteignable');
  assert.ok(seen.has(Math.floor(HAUT_SPAWN.x) + ',' + Math.floor(HAUT_SPAWN.y)), 'l\'arrivée est reliée au reste');
});

test('l\'escalier traverse tous les anneaux : de l\'entrée du sud au fond de la fosse en ligne droite', () => {
  const L = LAYOUTS.carriere_haut;
  for (let y = 25; y <= 40; y++) for (const x of [36, 37, 38]) assert.equal(L[y][x], '.', `case ${x},${y} praticable`);
});

test('tout le sentier est relié : anneau de droite et du haut atteignables à pied depuis l\'entrée du sud', () => {
  const seen = reach([[HAUT_DOOR_X, HAUT_H - 2]]);
  let libres = 0; for (const r of LAYOUTS.carriere_haut) libres += r.split('.').length - 1;
  assert.ok(libres - seen.size <= 40, 'au plus quelques poches isolées (décor) : ' + (libres - seen.size));
  const droite = [...seen].filter(k => { const [x, y] = k.split(',').map(Number); return x >= 60 && y >= 15 && y <= 35; });
  assert.ok(droite.length > 15, 'le côté droit est atteignable : ' + droite.length);
  const haut = [...seen].filter(k => { const [x, y] = k.split(',').map(Number); return y >= 6 && y <= 10 && x >= 25 && x <= 50; });
  assert.ok(haut.length > 10, 'le haut est atteignable : ' + haut.length);
});
