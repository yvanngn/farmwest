// 04/12 (chantier 4, lot U5) : la liste de complétion suit les données du jeu (quêtes, outils, bâtiments, animaux, poissons, métiers)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { remplacerAuto } from '../tools/lib/completion-core.mjs';

test('04/12 : docs/COMPLETION.md est à jour (sinon : node tools/completion.mjs)', () => {
  const md = readFileSync(new URL('../docs/COMPLETION.md', import.meta.url), 'utf8');
  assert.equal(remplacerAuto(md), md, 'liste de complétion en retard sur les données : lancer node tools/completion.mjs');
});

test('04/12 : l’onglet ❓ Aide suit docs/MANUEL.md (sinon : node tools/manuel-jeu.mjs)', async () => {
  const { genManuelJeu } = await import('../tools/manuel-jeu.mjs');
  const md = readFileSync(new URL('../docs/MANUEL.md', import.meta.url), 'utf8'), gen = readFileSync(new URL('../src/data/manuel.gen.js', import.meta.url), 'utf8');
  assert.equal(genManuelJeu(md), gen, 'manuel du jeu en retard : lancer node tools/manuel-jeu.mjs');
  assert.ok(!/mode god/i.test(gen), 'le mode god n’est pas dans l’aide du joueur');
});

test('04/12 : l’aide s’ouvre petit à petit (nouvelle partie : l’essentiel ; partie d’avant : tout)', async () => {
  const { aideVisible, RUBRIQUES_AIDE } = await import('../src/data/aide-deblocage.js');
  const { MANUEL } = await import('../src/data/manuel.gen.js'); const { defaultState, migrate } = await import('../src/core/state.js');
  for (const d of RUBRIQUES_AIDE) assert.ok(MANUEL.some(x => x.t.startsWith(d)), 'rubrique inconnue dans le manuel : ' + d);
  const neuf = defaultState(), ouv = MANUEL.filter(x => aideVisible(neuf, x.t)).map(x => x.t);
  assert.ok(ouv.includes('Commandes') && ouv.includes('La ferme') && !ouv.some(t => /zoo|caverne|musée|Golgolas/i.test(t)), ouv.join(', '));
  neuf.vus.zoo = 1; assert.ok(aideVisible(neuf, 'Le zoo (niveau 12)'));
  const vieux = migrate({ name: 'x' }); assert.ok(MANUEL.every(x => aideVisible(vieux, x.t) || /plusieurs|Duel|Équipement|Ressources|Petits|Combat|poulailler|alchimie|Pêche|Niveaux|Habitants|fêtes|année/.test(x.t)));
});
