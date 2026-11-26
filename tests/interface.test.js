import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GROUPS, groupOf, tilesOf, tabShown } from '../src/ui/menu.js';
import { dots, initDots, seeQuests, seeMenu } from '../src/systems/uidots.js';

// 26/11 (refonte validée par l'utilisateur) : un menu en 4 rubriques ; 3 boutons à l'écran ; pastilles.
test('26/11 : menu en 4 rubriques — rien de perdu (tous les anciens onglets et le journal y sont)', () => {
  const all = GROUPS.flatMap(G => G.items.map(i => i[0]));
  for (const k of ['sac', 'equip', 'recettes', 'forge', 'metiers', 'quests', 'journal', 'social', 'histoire', 'poissons', 'joueurs', 'carte', 'reglages']) assert.ok(all.includes(k), k);
  assert.equal(new Set(all).size, all.length, 'pas de doublon'); assert.deepEqual(GROUPS.map(G => G.id), ['sac', 'fab', 'carnet', 'partie']);
  assert.equal(groupOf('histoire'), 'carnet'); assert.equal(groupOf('forge'), 'fab');
  const S = { game: { mode: 'solo' }, pxp: 0, inv: {}, tools: {} };
  assert.deepEqual(tilesOf(S, 'partie').map(t => t[0]), ['carte', 'reglages'], 'solo : pas de Joueurs');
  assert.ok(!tabShown(S, 'poissons') && tabShown({ ...S, tools: { rod: 1 } }, 'poissons'));
});
test('26/11 : à l’écran, seulement ☰, ⭐ et 🎒 (carte et recettes passent dans le menu)', () => {
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8'), main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(css, /#bMap, #bRecipes \{ display: none !important \}/);
  assert.ok(main.includes("menu.open('quests');") && main.includes("g.bus.on('openMap', () => mapView.open())"));
});
test('26/11 : pastilles — ⭐ quand une quête avance, ☰ quand le menu a du nouveau ; disparaissent une fois vues', () => {
  const S = { quests: { a: { step: 1 } }, recipes: [] }, shown = ['sac', 'quests'];
  initDots(S, shown); assert.deepEqual(dots(S, shown), { quests: false, menu: false }, 'au départ : rien de nouveau');
  S.quests.a.step = 2; assert.equal(dots(S, shown).quests, true); seeQuests(S); assert.equal(dots(S, shown).quests, false);
  S.recipes.push('pain'); assert.equal(dots(S, shown).menu, true); seeMenu(S, shown); assert.equal(dots(S, shown).menu, false);
  assert.equal(dots(S, [...shown, 'forge']).menu, true, 'une nouvelle rubrique');
});
