// 30/11 : onglet Prix de l'éditeur commun : liste des objets, application et retour au prix d'origine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../src/data/items.js';
import { PRIX_ORIGINE, appliquerPrix, appliquerTousPrix, objetsPrix } from '../src/systems/prixCommun.js';

test('prix communs : tous les objets à prix sont listés, un prix modifié s’applique et se rétablit', () => {
  const liste = objetsPrix(); assert.ok(liste.length > 100);
  for (const o of liste) { assert.equal(typeof o.prix, 'number'); assert.ok(o.nom && o.icone, o.id); }
  const id = 'crab', orig = PRIX_ORIGINE[id]; assert.equal(ITEMS[id].p, orig);
  assert.equal(appliquerPrix(id, 77), true); assert.equal(ITEMS[id].p, 77);
  assert.equal(appliquerPrix(id, null), true); assert.equal(ITEMS[id].p, orig);
  assert.equal(appliquerTousPrix({ crab: 5, nexistepas: 3 }), 1); assert.equal(ITEMS.crab.p, 5); appliquerPrix('crab', null);
  assert.equal(appliquerPrix('nexistepas', 3), false);
});
