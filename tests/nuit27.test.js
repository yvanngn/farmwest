import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { act } from '../src/systems/actions.js';
import { charStats, CHAR_IDS } from '../src/systems/brawlchars.js';
import { RUN_MULT } from '../src/systems/movement.js';
import { buildRegistry } from '../src/systems/texts.js';

// 27/11 (nuit, demandes de l'utilisateur)
test('27/11 (nuit) : au quartier, toucher l’herbe ne parle plus de hache (les arbres de la ferme restent sur la ferme)', () => {
  const { g, toasts } = makeGame({ state: { scene: 'quartier', x: 12.5, y: 12.5, objs: { '13,12': { t: 'tree', hp: 5 } }, sel: 'hand' } });
  act(g, 13, 12);
  assert.ok(!toasts().some(t => /hache/.test(t)), toasts().join(' | '));
});
test('27/11 (nuit) : Farm Ball — fiche de chaque personnage (vie, vitesse, dégâts, portée entre 0 et 1)', () => {
  for (const id of CHAR_IDS) { const s = charStats(id); for (const k of ['vie', 'vitesse', 'degats', 'portee']) assert.ok(s[k] > 0 && s[k] <= 1, id + ' ' + k); }
  assert.equal(charStats('igor').vie, 1, 'Igor a le plus de vie');
});
test('27/11 (nuit) : course un peu plus rapide ; astuces, échange et Farm Ball dans l’éditeur des textes', () => {
  assert.equal(RUN_MULT, 1.8);
  const groups = new Set(buildRegistry().map(e => e.group));
  for (const gname of ['Astuces du jeu', 'Échange entre joueurs', 'Farm Ball', 'Scènes de cœurs (💡 à valider)', 'Anniversaires']) assert.ok(groups.has(gname), gname);
});
