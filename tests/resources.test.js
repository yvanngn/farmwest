import { test } from 'node:test';
import assert from 'node:assert/strict';

test('26/11 : sans hache, le héros parle du Maire (plus de Myst)', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../src/systems/resources.js', import.meta.url), 'utf8');
  assert.ok(src.includes('Le Maire a parlé') && !src.includes('Myst a parlé'));
});
