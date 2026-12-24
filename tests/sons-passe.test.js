import { test } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { pickTrack } from '../src/audio/settings.js';
test('24/12 : thèmes combat, montagne, cimetière', () => {
  const S = { scene: 'mont_sentier', minute: 600, season: 0 };
  assert.equal(pickTrack(S), 'montagne'); assert.equal(pickTrack({ ...S, scene: 'cimetiere' }), 'cimetiere'); assert.equal(pickTrack(S, 'combat'), 'combat');
});
test('24/12 : tout son demandé par le jeu existe', () => {
  const a = readFileSync('src/audio/audio.js', 'utf8'), manque = [];
  const noms = new Set(execSync("grep -rhoE \"emit\\('sfx', '[a-zA-Z_]+'\" src", { encoding: 'utf8' }).match(/'[a-zA-Z_]+'$/gm).map(x => x.slice(1, -1)));
  for (const n of noms) if (!new RegExp('\\b' + n + ': t =>').test(a)) manque.push(n);
  assert.deepEqual(manque, []);
});
