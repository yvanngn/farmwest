// 04/12 (demande de l'utilisateur) : tous les messages à l'écran passent par le registre des textes (src/data/messages.js),
// modifiables dans l'éditeur. Un texte écrit en dur dans emit('toast' | 'say' | 'pop', …) est refusé.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
test('04/12 : aucun message écrit en dur dans src/systems ni src/ui (à mettre dans src/data/messages.js)', () => {
  const out = execFileSync(process.execPath, ['tools/textes-vers-registre.mjs'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8' });
  assert.match(out, /^0 textes à déplacer/, out);
});
test('04/12 : les messages sont dans le registre (éditeur), un groupe par système', async () => {
  const { registry } = await import('../src/systems/texts.js'), { MSG } = await import('../src/data/messages.js');
  const keys = new Set(registry().map(e => e.key));
  for (const [sys, o] of Object.entries(MSG)) for (const k of Object.keys(o)) assert.ok(keys.has(`txt.MSG_${sys}.${k}`), `${sys}.${k}`);
});
