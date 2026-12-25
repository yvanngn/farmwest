import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GROUPS, groupOf, tilesOf, tabShown, SOUS_COLLECTIONS } from '../src/ui/menu.js';
import { dots, initDots, seeQuests, seeMenu } from '../src/systems/uidots.js';

// 26/11 (refonte validée par l'utilisateur) : un menu en 4 rubriques ; 3 boutons à l'écran ; pastilles.
test('26/11 : menu en 4 rubriques — rien de perdu (tous les anciens onglets et le journal y sont)', () => {
  const all = [...GROUPS.flatMap(G => G.items.map(i => i[0])), ...SOUS_COLLECTIONS.map(i => i[0])];   // 25/12 : Carnet en 4 onglets, le reste dans « Collections »
  // 27/11 (nuit, demande de l'utilisateur) : « Sac » quitte le menu (il est dans le bouton 🎒)
  assert.ok(!all.includes('sac'));
  assert.ok(all.includes('quests'), '25/12 : les quêtes sont dans le Carnet (le bouton ❗ devient la ligne d’objectif)');
  for (const k of ['equip', 'recettes', 'forge', 'metiers', 'journal', 'social', 'histoire', 'poissons', 'joueurs', 'textes', 'reglages']) assert.ok(all.includes(k), k);
  assert.equal(new Set(all).size, all.length, 'pas de doublon'); assert.deepEqual(GROUPS.map(G => G.id), ['sac', 'fab', 'carnet', 'partie']);
  assert.equal(groupOf('histoire'), 'carnet'); assert.equal(groupOf('forge'), 'fab');
  const S = { game: { mode: 'solo' }, pxp: 0, inv: {}, tools: {} };
  assert.deepEqual(tilesOf(S, 'partie').map(t => t[0]), ['reglages', 'aide', 'metiers', 'textes'], 'solo : pas de Joueurs (25/12 : Métiers rangés ici)');
  assert.ok(!tabShown(S, 'poissons') && tabShown({ ...S, tools: { rod: 1 } }, 'poissons'));
});
test('26/11 : à l’écran ☰, ❗ et 🎒, recettes dans le menu (03/12 : la carte en haut, à côté du menu)', () => {
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8'), main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(css, /#bRecipes \{ display: none !important \}/); assert.match(css, /la carte en haut, à côté du menu/);
  assert.ok(main.includes("menu.open('quests', true);") && main.includes("g.bus.on('openMap', () => mapView.open())"));
});
test('26/11 : pastilles — ⭐ quand une quête avance, ☰ quand le menu a du nouveau ; disparaissent une fois vues', () => {
  const S = { quests: { a: { step: 1 } }, recipes: [] }, shown = ['sac', 'quests', 'recettes'];
  initDots(S, shown); assert.deepEqual(dots(S, shown), { quests: false, menu: false, tiles: [] }, 'au départ : rien de nouveau');
  S.quests.a.step = 2; assert.equal(dots(S, shown).quests, true); seeQuests(S); assert.equal(dots(S, shown).quests, false);
  S.recipes.push('pain'); assert.equal(dots(S, shown).menu, true); seeMenu(S, shown); assert.equal(dots(S, shown).menu, false);
  assert.equal(dots(S, [...shown, 'forge']).menu, true, 'une nouvelle rubrique');
});

test('27/11 (lot 2, [14]) : la pastille dit QUOI est nouveau ; la tuile reste en évidence jusqu’à ce qu’on l’ouvre', async () => {
  const { seeTile, newTiles } = await import('../src/systems/uidots.js');
  const S = { quests: {}, recipes: [], fishLog: {} }, shown = ['sac', 'recettes', 'quests'];
  initDots(S, shown);
  S.recipes.push('pain'); assert.deepEqual(dots(S, shown).tiles, ['recettes'], 'nouvelle recette → la tuile Recettes');
  const more = [...shown, 'poissons']; assert.deepEqual(dots(S, more).tiles, ['recettes', 'poissons'], 'nouvelle rubrique');
  seeTile(S, 'sac'); assert.deepEqual(dots(S, more).tiles, ['recettes', 'poissons'], 'ouvrir une autre tuile ne suffit pas');
  seeTile(S, 'recettes'); assert.deepEqual(dots(S, more).tiles, ['poissons']);
  S.fishLog.carpe = { n: 1 }; seeTile(S, 'poissons'); assert.equal(dots(S, more).menu, false);
  S.fishLog.truite = { n: 1 }; assert.deepEqual(newTiles(S, more), ['poissons'], 'nouveau poisson');
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'); assert.ok(main.includes("b.dataset.dot = ic"), 'l’icône va dans la pastille');
});

test('27/11 (lot 1, bug [5]) : les boutons du menu (patron chez Harry, fabriquer, tente, acheter…) ont tous leur action', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../src/ui/menu.js', import.meta.url), 'utf8');
  const block = src.slice(src.indexOf('const handlers = {'), src.indexOf('};', src.indexOf('const handlers = {'))).replace(/\/\/[^\n]*/g, '');   // sans les commentaires
  for (const k of ['use', 'quick', 'deploy', 'craft', 'hcraft', 'rcat', 'buy', 'pattern', 'buy5', 'animal', 'sellto', 'equip', 'unequip', 'bag', 'bench', 'build', 'stack'])
    assert.match(block, new RegExp('\\b' + k + ': '), `action « ${k} » absente (avalée par un commentaire ?)`);
  const used = new Set([...src.matchAll(/data-([a-z0-9]+)="/g)].map(m => m[1]).filter(k => !['k', 'v', 'b', 't', 'g', 'id'].includes(k)));
  for (const k of used) if (/^(use|quick|deploy|craft|hcraft|rcat|buy|pattern|buy5|animal|sellto|equip|unequip|bag|bench|build|stack|up)$/.test(k)) assert.match(block, new RegExp('\\b' + k + ': '), k);
});

test('27/11 (lot 1, [26]) : le carnet des poissons reste caché tant qu’on n’a pas la canne à pêche', async () => {
  const { defaultState } = await import('../src/core/state.js');
  const S = defaultState(); assert.equal(tabShown(S, 'poissons'), false); assert.equal(tilesOf(S, 'carnet').some(t => t[0] === 'poissons'), false);
  S.tools = { ...S.tools, rod: 1 }; assert.equal(tabShown(S, 'poissons'), true);
});

test('27/11 (lot 3, [7]) : au comptoir, la fenêtre d’achat est seule (les rubriques du menu sont cachées)', () => {
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
  assert.match(css, /#tabs\[hidden\], #ovBag\.seul #tabs \{ display: none \}/);
});

test('27/11 (lot 3, [32]) : le grimoire — vide au début, un marque-page par métier dès sa première recette', async () => {
  const { grimoire } = await import('../src/ui/menu.js');
  assert.deepEqual(grimoire({ recipes: [] }).jobs, [], 'vide, sans marque-page');
  assert.deepEqual(grimoire({ recipes: ['chest'] }).jobs, ['charpentier']);
  const G = grimoire({ recipes: ['chest', 'tisane', 'campfire'] }); assert.deepEqual(G.jobs.sort(), ['alchimiste', 'charpentier']); assert.equal(G.known.includes('campfire'), false);
});

test('28/11 : la tuile « ✏️ Textes » est dans le menu (rubrique Partie) et toujours affichée', () => {
  assert.equal(groupOf('textes'), 'partie');
  assert.ok(tilesOf({ level: 1, quests: {}, inv: {}, flags: {} }, 'partie').some(t => t[0] === 'textes'));
});

test('01/12 : des baies devant soi passent avant l’arbre derrière (outil automatique et hache en main)', () => {
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.ok((main.match(/bushAt\(S, ft\.tx, ft\.ty\)/g) || []).length >= 4, 'aperçu, appui gardé, redirection et hache en main');
});

test('05/12 (0.7.4) : le carnet du musée apparaît au niveau 8 ou dès une pièce trouvée', async () => {
  const { tabShown } = await import('../src/ui/menu.js');
  assert.equal(tabShown({ pxp: 0, museum: { found: [], given: [] } }, 'musee'), false);
  assert.equal(tabShown({ pxp: 0, museum: { found: ['tb_joconde'], given: [] } }, 'musee'), true);
  assert.equal(tabShown({ pxp: 1e9, museum: { found: [], given: [] } }, 'musee'), true);
});

test('05/12 : l’XP et les niveaux s’affichent à part (pas dans la bulle d’info) ; rencontrer Hailey ne rapporte rien', async () => {
  const { gainPxp, questXpTick } = await import('../src/systems/level.js');
  const { QUESTS } = await import('../src/systems/quests.js');
  const ev = { toast: [], xpinfo: [] }, bus = { emit: (e, x) => { (ev[e] ||= []).push(x); }, on() {} };
  const g = { S: { pxp: 0, quests: { etal: { met: true } }, stand: { lots: [], log: [] } }, bus };
  questXpTick(g, { etal: QUESTS.etal }); assert.equal(g.S.pxp || 0, 0, 'pas d’XP pour la rencontre');
  gainPxp(g, 500, 'test'); assert.equal(ev.toast.length, 0); assert.ok(ev.xpinfo.some(e => e.big));
});
