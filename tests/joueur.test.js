// 04/12 (chantier qualité, Q4 ; revu au chantier 2) : le robot joueur (tools/joueur.mjs) joue 30 journées sur 3 parties avec les vrais
// systèmes du jeu. On vérifie ce qui ne dépend pas de ses arbitrages (pierres, nourriture…) : le jeu ne plante jamais, le début de
// la semaine du Maire (jours 1 à 5) se finit et la cabane est retapée. Les autres blocages restent dans docs/JOUEUR.md (analyse).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
for (const seed of [1, 4, 7]) test(`robot joueur, partie ${seed} : pas de plantage, semaine du Maire (jours 1-5) et cabane faites en 30 jours`, () => {
  spawnSync(process.execPath, ['tools/joueur.mjs', '30', String(seed)], { cwd: root, encoding: 'utf8' });
  const rep = readFileSync(new URL('../docs/JOUEUR.md', import.meta.url), 'utf8');
  assert.match(rep, /Plantages : 0\./, rep.slice(rep.indexOf('## Plantages'), rep.indexOf('## Plantages') + 2000));
  for (let d = 1; d <= 5; d++) assert.match(rep, new RegExp(`(La semaine du Maire — jour|Les lettres du Maire — n°) ${d} \\| ✅ finie`), "lettre " + d + " du Maire");
  assert.match(rep, /Chapitre 1 — La ferme dont personne ne voulait \| ✅ finie/);
});
