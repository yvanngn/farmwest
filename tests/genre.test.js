// 23/11 : les textes s'accordent au genre du héros.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { genre } from '../src/core/genre.js';
const H = { look: { body: 'h' } }, F = { look: { body: 'f' } };
test('genre : marques entre parenthèses et {masculin|féminin}', () => {
  assert.equal(genre('Tu es fatigué(e) et prêt(e) ?', H), 'Tu es fatigué et prêt ?');
  assert.equal(genre('Tu es fatigué(e) et prêt(e) ?', F), 'Tu es fatiguée et prête ?');
  assert.equal(genre('Bien reposé(e) ! Heureux(se) ?', F), 'Bien reposée ! Heureuse ?');
  assert.equal(genre('{Le nouvel habitant|La nouvelle habitante} est là.', F), 'La nouvelle habitante est là.');
  assert.equal(genre('{Le nouvel habitant|La nouvelle habitante} est là.', H), 'Le nouvel habitant est là.');
  assert.equal(genre('Rien à accorder (touche la tente)', F), 'Rien à accorder (touche la tente)');
  assert.equal(genre('Un travailleur(euse) ?', F), 'Un travailleuse ?');
});

test('25/11 : Harry accorde « débutant » au genre du héros', async () => {
  const { genre } = await import('../src/core/genre.js');
  const t = 'Joli travail, pour un(e) débutant(e).';
  assert.equal(genre(t, { look: { body: 'h' } }), 'Joli travail, pour un débutant.');
  assert.equal(genre(t, { look: { body: 'f' } }), 'Joli travail, pour une débutante.');
  assert.equal(genre('{un bon trésorier|une bonne trésorière}', { look: { body: 'f' } }), 'une bonne trésorière');
});
