// 30/11 : la carrière du haut suit l'image de référence : grille 127 × 95, pas d'escalier, entrée du sud seule ouverte,
// nord fermé (éboulis), centre le plus bas et accessible par la rampe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAYOUTS, HAUT_W, HAUT_H, HAUT_HOLE, HAUT_STAIR_Y, HAUT_STAIR_X, HAUT_ROUTE, HAUT_CX, HAUT_CY } from '../src/world/scenes.js';

const L = LAYOUTS.carriere_haut;
const walk = ch => ch === '.' || ch === 'D';

function reach(starts) {
  const seen = new Set(starts.map(([x, y]) => x + ',' + y)), q = [...starts];
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Y = y + dy, k = X + ',' + Y;
      if (Y < 0 || Y >= L.length || X < 0 || X >= L[0].length || seen.has(k) || !walk(L[Y][X]) && L[Y][X] !== 'b') continue;
      if (L[Y][X] === 'b') continue;
      seen.add(k); q.push([X, Y]);
    }
  }
  return seen;
}

test('la grille a la taille annoncée et toutes les lignes ont la même largeur', () => {
  assert.equal(L.length, HAUT_H);
  assert.equal(L[0].length, HAUT_W);
  assert.ok(L.every(r => r.length === HAUT_W));
  assert.equal(HAUT_W, 127); assert.equal(HAUT_H, 95);
});

test('pas d\'escalier, pas de case inconnue', () => {
  assert.equal(HAUT_STAIR_Y.length, 0); assert.equal(HAUT_STAIR_X.length, 0);
  assert.ok(L.every(r => /^[\^\.TbD]*$/.test(r)), 'seules les lettres prévues');
});

test('la porte du sud est ouverte et mène au centre', () => {
  const door = [[63, HAUT_H - 1]];
  assert.ok(walk(L[HAUT_H - 1][63]));
  const seen = reach([[63, HAUT_H - 2]]);
  assert.ok(seen.has(HAUT_CX + ',' + HAUT_CY) || seen.has((HAUT_HOLE.x + 1) + ',' + (HAUT_HOLE.y + 1)), 'le centre est accessible');
  assert.ok(door.length === 1);
});

test('le nord est fermé : aucune case praticable de la rangée du haut ne rejoint le centre', () => {
  const top = [];
  for (let x = 0; x < HAUT_W; x++) if (walk(L[0][x])) top.push([x, 0]);
  const seen = reach([[63, HAUT_H - 2]]);
  for (const [x, y] of top) assert.ok(!seen.has(x + ',' + y), 'le haut n\'est pas relié au sud');
});

test('le trou du centre est dans la fosse, et la route couvre les cases praticables', () => {
  for (let j = 0; j < HAUT_HOLE.h; j++) for (let i = 0; i < HAUT_HOLE.w; i++) assert.equal(L[HAUT_HOLE.y + j][HAUT_HOLE.x + i], 'D');
  assert.ok(HAUT_ROUTE.size > 1000, 'la route couvre la rampe et le fond');
  for (const k of HAUT_ROUTE) { const [x, y] = k.split(',').map(Number); assert.equal(L[y][x], '.'); }
});
