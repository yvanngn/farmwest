// 04/12 (chantier qualité, Q3) : tests directs du journal et des troncs qui barrent la forêt (ils n'en avaient pas).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { logActivity, setJournalTab, journal, JOURNAL_MAX, journalHook } from '../src/systems/journal.js';
import { chopForestBlocker, chopGforetBlocker, forestOpen, gforetOpen, FOREST_TREE_HP } from '../src/systems/blockers.js';

test('journal : garde les 200 dernières activités, sans doublon immédiat, onglet gardé', () => {
  const S = { season: 0, day: 1, year: 1, minute: 600 };
  assert.ok(logActivity(S, 'Bonjour')); assert.ok(!logActivity(S, 'Bonjour'), 'doublon immédiat ignoré'); assert.ok(!logActivity(S, '  '));
  for (let i = 0; i < JOURNAL_MAX + 30; i++) logActivity(S, 'act ' + i);
  assert.equal(journal(S).log.length, JOURNAL_MAX); assert.equal(journal(S).log.at(-1).t, 'act ' + (JOURNAL_MAX + 29));
  assert.equal(setJournalTab(S, 'quests'), 'quests'); assert.equal(setJournalTab(S, 'nimporte'), 'quests');
});
test('journal incomplet (sauvegarde abîmée) : les bulles d’info ne plantent plus', () => {
  const S = { journal: {} }; assert.doesNotThrow(() => logActivity(S, 'Salut'));
  assert.equal(S.journal.log.length, 1); assert.equal(S.journal.tab, 'journal');
  const { g } = makeGame({ state: { journal: { tab: 'social' } } }); journalHook(g);
  assert.doesNotThrow(() => g.bus.emit('toast', 'Un message'));
  assert.equal(g.S.journal.log.length, 1); assert.equal(g.S.journal.tab, 'social');
});
test('arbre de la forêt : sans hache → bloqué ; avec la hache → coups jusqu’à l’ouverture, puis plus rien', () => {
  const { g, S, clock } = makeGame({ state: { sel: 'hand', energy: 100, skills: { mining: { xp: 0 }, wood: { xp: 1e6 } } } });
  assert.equal(chopForestBlocker(g, 40, 20), 'blocked'); assert.ok(!forestOpen(S));
  S.sel = 'axe'; let r, n = 0;
  while ((r = chopForestBlocker(g, 40, 20)) !== 'open' && n < 100) { n++; clock.t += 1000; }
  assert.equal(r, 'open'); assert.ok(forestOpen(S)); assert.ok(n <= FOREST_TREE_HP);
  assert.ok((S.drops || []).some(d => d.id === 'wood'), 'du bois tombe');
  assert.equal(chopForestBlocker(g, 40, 20), 'open', 'un arbre déjà tombé ne se recoupe pas');
});
test('arbre de la grande forêt : même règle, indépendant du premier', () => {
  const { g, S, clock } = makeGame({ state: { sel: 'axe', energy: 100, skills: { mining: { xp: 0 }, wood: { xp: 1e6 } } } });
  let r, n = 0; while ((r = chopGforetBlocker(g, 10, 2)) !== 'open' && n < 100) { n++; clock.t += 1000; }
  assert.equal(r, 'open'); assert.ok(gforetOpen(S)); assert.ok(!forestOpen(S));
});
