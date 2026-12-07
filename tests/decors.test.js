// 21/11 : chaque décor annoncé a son image ; la diligence a 4 images de trot par vue et sa roue à part.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { DECORS, COACH_VIEW, COACH_WHEELS, COACH_CELL, COACH_HFRAMES } from '../src/render/decors.js';
import { readdirSync } from 'node:fs';
// 04/12 : décors en WebP sans perte : taille lue dans l'en-tête (VP8L sans perte, ou VP8X étendu)
const size = f => { const b = readFileSync(f), k = b.toString('ascii', 12, 16);
  if (k === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
  if (k === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  throw new Error('WebP non reconnu : ' + f); };
test('décors : une image par nom', () => { for (const n of DECORS) assert.ok(existsSync(`assets/decors/${n}.webp`), n); });
test('diligence : 4 directions, bandes de 4 cases, roues dans la case du profil', () => {
  for (const d of ['droite', 'gauche', 'face', 'dos']) { const [w] = size(`assets/decors/${COACH_VIEW[d]}.webp`); assert.equal(w % 4, 0, d); }
  const [w, h] = size('assets/decors/diligence_gauche.webp'); assert.equal(w / 4, COACH_CELL);
  for (const [x, y, r] of COACH_WHEELS) assert.ok(x - r >= 0 && x + r <= COACH_CELL && y + r <= h);
});

test('27/11 : chez un voisin (house@1, grange@2…), l’intérieur se dessine avec le thème de la pièce d’origine', () => {
  const src = readFileSync(new URL('../src/render/interiors.js', import.meta.url), 'utf8');
  assert.ok(src.includes("THEME[name] || THEME[name.split('@')[0]] || THEME.house"));
});

test('diligence : caisse d\'une case et 8 images de trot du cheval (27/11, squelette)', () => {
  assert.deepEqual(size('assets/decors/diligence_caisse.webp'), size('assets/decors/diligence_gauche.webp').map((v, i) => i ? v : v / 4));
  const [w] = size('assets/decors/diligence_trot.webp'); assert.equal(w % COACH_HFRAMES, 0);
});

// 04/12 (règle de l'utilisateur) : les décors sont en WebP SANS PERTE, jamais en PNG (−40 % à télécharger, pixels identiques).
// Un outil qui écrit un PNG dans assets/decors/ doit finir par : python3 -I tools/decors-webp.py
test('04/12 : décors uniquement en WebP sans perte (aucun PNG ni JPEG dans assets/decors/)', () => {
  const files = readdirSync('assets/decors');
  assert.deepEqual(files.filter(f => !f.endsWith('.webp')), [], 'lancer : python3 -I tools/decors-webp.py');
  for (const f of files) { const b = readFileSync('assets/decors/' + f), k = b.toString('ascii', 12, 16);
    assert.ok(k === 'VP8L' || (k === 'VP8X' && b.includes(Buffer.from('VP8L'))), f + ' : WebP avec perte (VP8) interdit'); }
});

// 07/12 (soir, l'utilisateur : décor disparu après un retour avec un réseau instable)
test('hors ligne : les images restent en cache d’une version à l’autre ; les décors manquants sont redemandés', async () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, /IMAGES = 'farmwest-images'/, 'un cache des images à part');
  assert.match(sw, /k !== CACHE && k !== IMAGES/, 'le cache des images n’est pas effacé à chaque version');
  assert.match(sw, /caches\.match\(r\)\.then\(c => c \|\| net\(\)/, 'image versionnée : d’abord le cache, sans réseau');
  const { retryDecors, missingDecors } = await import('../src/render/decors.js');
  assert.equal(typeof retryDecors, 'function'); assert.equal(missingDecors().length, DECORS.length, 'sans navigateur, rien n’est chargé : tout manque');
});
