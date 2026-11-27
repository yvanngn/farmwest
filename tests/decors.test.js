// 21/11 : chaque décor annoncé a son image ; la diligence a 4 images de trot par vue et sa roue à part.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { DECORS, COACH_VIEW, COACH_WHEELS, COACH_CELL, COACH_HFRAMES } from '../src/render/decors.js';
const size = f => { const b = readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
test('décors : une image par nom', () => { for (const n of DECORS) assert.ok(existsSync(`assets/decors/${n}.png`), n); });
test('diligence : 4 directions, bandes de 4 cases, roues dans la case du profil', () => {
  for (const d of ['droite', 'gauche', 'face', 'dos']) { const [w] = size(`assets/decors/${COACH_VIEW[d]}.png`); assert.equal(w % 4, 0, d); }
  const [w, h] = size('assets/decors/diligence_gauche.png'); assert.equal(w / 4, COACH_CELL);
  for (const [x, y, r] of COACH_WHEELS) assert.ok(x - r >= 0 && x + r <= COACH_CELL && y + r <= h);
});

test('27/11 : chez un voisin (house@1, grange@2…), l’intérieur se dessine avec le thème de la pièce d’origine', () => {
  const src = readFileSync(new URL('../src/render/interiors.js', import.meta.url), 'utf8');
  assert.ok(src.includes("THEME[name] || THEME[name.split('@')[0]] || THEME.house"));
});

test('diligence : caisse d\'une case et 8 images de trot du cheval (27/11, squelette)', () => {
  assert.deepEqual(size('assets/decors/diligence_caisse.png'), size('assets/decors/diligence_gauche.png').map((v, i) => i ? v : v / 4));
  const [w] = size('assets/decors/diligence_trot.png'); assert.equal(w % COACH_HFRAMES, 0);
});
