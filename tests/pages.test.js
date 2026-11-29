// 29/11 : le livre de la cabane et ses 100 pages égarées (2 % par tas creusé, une page ne se retrouve qu'une fois).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { PAGES_TOTAL, PAGES_CHANCE, PAGES_TEXTES } from '../src/data/pages.js';
import { startPages, rollPage, pagesCount, pagesDone, pagesOn } from '../src/systems/pages.js';
import { QUESTS, questVisible } from '../src/systems/quests.js';
import { buildRegistry } from '../src/systems/texts.js';

test('pages : la quête démarre au livre, 2 % par tas, jamais deux fois la même, jusqu’à 100', () => {
  assert.equal(PAGES_TEXTES.length, PAGES_TOTAL); assert.equal(PAGES_CHANCE, 0.02);
  const { g, S } = makeGame({ state: { scene: 'farm' } });
  g.rnd = () => 0; assert.equal(rollPage(g), -1, 'avant d’avoir ouvert le livre : rien');
  assert.equal(startPages(g), true); assert.equal(startPages(g), false); assert.ok(pagesOn(S)); assert.ok(questVisible(S, 'pages'));
  g.rnd = () => 0.5; assert.equal(rollPage(g), -1, 'pas de chance : 50 % > 2 %');
  const seen = new Set(); let t = 0;
  g.rnd = () => (t++ % 2 === 0 ? 0.01 : ((t * 37) % 100) / 100);   // un tirage chanceux, puis le choix de la page
  for (let i = 0; i < 400 && !pagesDone(S); i++) { const n = rollPage(g); if (n >= 0) { assert.ok(!seen.has(n), 'page déjà trouvée : ' + n); seen.add(n); } }
  assert.equal(pagesCount(S), PAGES_TOTAL); assert.equal(seen.size, PAGES_TOTAL); assert.equal(rollPage(g), -1, 'plus rien à trouver');
});
test('pages : les 100 textes sont dans l’éditeur', () => {
  assert.ok(buildRegistry().some(e => e.key === 'txt.PAGES_TEXTES' && e.kind === 'list'));
  assert.ok(QUESTS.pages);
});
