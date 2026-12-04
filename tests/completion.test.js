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
