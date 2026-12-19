// 19/12 : décors de la montagne d'après la planche Gemini (tools/montagne-decors.py)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { DECORS } from '../src/render/decors.js';
test('19/12 : les 12 décors de la montagne existent en WebP et sont chargés', () => {
  for (const n of ['mt_sapin', 'mt_sapin2', 'mt_sapin_petit', 'mt_buisson', 'mt_rocher', 'mt_caillou', 'mt_pilier', 'mt_eboulis', 'mt_trou_peche', 'mt_belvedere', 'mt_panneau', 'mt_achillee']) {
    assert.ok(existsSync('assets/decors/' + n + '.webp'), n); assert.ok(DECORS.includes(n), n); }
});
