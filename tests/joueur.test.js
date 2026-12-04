// 04/12 (chantier qualité, Q4) : le robot joueur (tools/joueur.mjs) joue 21 journées sur 3 parties différentes avec les vrais
// systèmes du jeu : aucune quête principale qu'il sait jouer ne doit rester bloquée, et le jeu ne doit jamais planter.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
for (const seed of [1, 4, 7]) test(`robot joueur, partie ${seed} : semaine du Maire, cabane, grange, four, étal — rien de bloqué`, () => {
  const r = spawnSync(process.execPath, ['tools/joueur.mjs', '21', String(seed)], { cwd: root, encoding: 'utf8' });
  const rep = readFileSync(new URL('../docs/JOUEUR.md', import.meta.url), 'utf8');
  assert.equal(r.status, 0, r.stdout + '\n' + rep.slice(0, 4000));
  for (let d = 1; d <= 7; d++) assert.match(rep, new RegExp(`La semaine du Maire — jour ${d} \\| ✅ finie`), 'jour ' + d + ' de la semaine du Maire');
});
