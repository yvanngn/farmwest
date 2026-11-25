import { test } from 'node:test';
import assert from 'node:assert/strict';

test('26/11 : quêtes principales et secondaires réunies dans une seule liste « En cours »', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../src/ui/menu.js', import.meta.url), 'utf8');
  assert.ok(src.includes('📜 En cours') && !src.includes('📋 Secondaires'));
});
