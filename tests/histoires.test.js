import { test } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { construire } from '../tools/histoires.mjs';
test('docs/HISTOIRES.md est à jour (node tools/histoires.mjs)', async () => {
  assert.equal(readFileSync(new URL('../docs/HISTOIRES.md', import.meta.url), 'utf8'), await construire());
});
