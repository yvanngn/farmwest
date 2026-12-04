import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { makeGame } from './helpers.js';
import { standNewDay, ensureMarket } from '../src/systems/stand.js';
import { animalsNewDay } from '../src/systems/animals.js';

// 04/12 (chantier qualité, Q2) : une sauvegarde ancienne ou abîmée ne doit jamais bloquer le passage au jour suivant.
test('04/12 : sauvegardes anciennes ou abîmées : 10 journées jouées sans plantage ni NaN (tools/fuzz-sauvegarde.mjs)', () => {
  const root = new URL('..', import.meta.url).pathname;
  execFileSync(process.execPath, ['tools/fuzz-sauvegarde.mjs', '4'], { cwd: root, stdio: 'pipe' });
  const rep = readFileSync(new URL('../docs/FUZZ-SAUVEGARDE.md', import.meta.url), 'utf8');
  assert.match(rep, /\*\*0 variantes posent problème/, rep.slice(0, 3000));
});
test('04/12 : étal incomplet (stand {} / etal {}) : la nuit passe et les champs sont complétés', () => {
  const { g, S } = makeGame({ state: { stand: {}, etal: {} } });
  assert.doesNotThrow(() => standNewDay(g));
  assert.doesNotThrow(() => ensureMarket(g));
  assert.ok(Array.isArray(S.stand.lots) && Array.isArray(S.stand.pending) && Array.isArray(S.etal.dem));
});
test('04/12 : animaux absents (null) : la nuit passe', () => {
  assert.doesNotThrow(() => animalsNewDay({ animals: null }));
});
