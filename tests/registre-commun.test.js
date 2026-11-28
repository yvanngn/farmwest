// Adaptation au moteur d'éditeur commun : registre complet, clés uniques, et aller-retour d'une modification.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registreCommun, appliquerModifs } from '../src/systems/registreCommun.js';
import { registry } from '../src/systems/texts.js';

test('le registre commun couvre tous les textes, sans clé en double', () => {
  const r = registreCommun();
  assert.equal(r.length, registry().length);
  assert.equal(new Set(r.map(e => e.cle)).size, r.length, 'clés uniques');
  assert.ok(r.every(e => e.salle && e.categorie), 'chaque texte a une salle et une catégorie');
});

test('le texte d’origine du registre est celui des données au démarrage', () => {
  const premier = registry().find(e => e.key.startsWith('npc.') && e.kind === 'str');
  const entree = registreCommun().find(e => e.cle === premier.key);
  assert.deepEqual(entree.defaut, JSON.parse(premier.base));
});

test('une modification du service commun est réappliquée puis retirée', () => {
  const e = registry().find(e => e.key.startsWith('npc.') && e.kind === 'str');
  const origine = e.get();
  assert.equal(appliquerModifs({ [e.key]: 'Texte modifié.' }), 1);
  assert.equal(e.get(), 'Texte modifié.');
  appliquerModifs({ [e.key]: null });
  assert.equal(e.get(), origine);
});
