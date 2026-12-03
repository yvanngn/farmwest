import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// 26/11 (demande de l'utilisateur : jeu qui ne répond plus, appli qui ne s'ouvre pas sur un autre téléphone).
const ROOT = new URL('..', import.meta.url).pathname, read = f => readFileSync(join(ROOT, f), 'utf8');
const files = d => readdirSync(join(ROOT, d)).flatMap(f => statSync(join(ROOT, d, f)).isDirectory() ? files(join(d, f)) : f.endsWith('.js') ? [join(d, f)] : []);

test('26/11 : pas de fonction trop récente pour les vieux téléphones (le jeu ne démarrerait pas)', () => {
  const BAD = [/\bstructuredClone\(/, /\.findLast(Index)?\(/, /\.to(Sorted|Reversed|Spliced)\(/, /\.at\(-?\d/, /Object\.hasOwn\(/, /Array\.fromAsync/, /\bObject\.groupBy\(/, /\.with\(\d/];
  const hits = [];
  for (const f of [...files('src'), 'sw.js']) { const t = read(f); for (const re of BAD) if (re.test(t)) hits.push(f + ' : ' + re); }
  assert.deepEqual(hits, []);
});
test('26/11 : la boucle du jeu continue même si une image plante (elle redemande l’image suivante d’abord)', () => {
  const m = read('src/main.js'), loop = m.slice(m.indexOf('function loop(now) {'), m.indexOf('function frame(now) {'));
  assert.match(loop, /^function loop\(now\) \{\s*requestAnimationFrame\(loop\);/);
  assert.match(loop, /try \{ frame\(now\); \} catch \(e\) \{ reportError\(e/);
  assert.ok(!/requestAnimationFrame\(loop\)/.test(m.slice(m.indexOf('function frame(now) {'), m.indexOf('(async () => {'))), 'frame() ne relance pas la boucle elle-même');
  assert.ok(m.includes("addEventListener('error'") && m.includes("addEventListener('unhandledrejection'"), 'les erreurs sont notées, le jeu continue');
});
test('26/11 : un toucher qui arrive sur « window » (joystick) ne plante plus les bulles', () => {
  const d = read('src/ui/dialog.js'); assert.ok(d.includes('e.target instanceof Element'));
  // toute écoute globale qui lit e.target doit vérifier que c'est un élément
  for (const f of files('src/ui')) { const t = read(f); for (const m of t.matchAll(/^\s*addEventListener\('pointer\w+', (\w+) => \{([^\n]*)/gm)) if (/\.target\.(closest|contains)|\.contains\(\w+\.target\)/.test(m[2])) assert.fail(f + ' : e.target utilisé sans vérification'); }
});
test('26/11 : appli installée — le cache ne fait plus attendre indéfiniment un réseau faible', () => {
  const sw = read('sw.js'); assert.match(sw, /setTimeout\(\(\) => caches\.match/); assert.match(sw, /4000/);
});
test('26/11 : on ne relance pas deux fois une partie en retouchant le bouton pendant la connexion', () => {
  const m = read('src/main.js'); assert.match(m, /if \(starting\) return; starting = true;/);
});

test('03/12 (patch 0.6.0, lot 4) : cadence réduite (20 images/s au repos, 45 en mouvement au doigt) et moins de pixels', async () => {
  const { readFileSync: rf } = await import('node:fs');
  const m = rf(new URL('../src/main.js', import.meta.url), 'utf8'), r = rf(new URL('../src/render/renderer.js', import.meta.url), 'utf8');
  assert.match(m, /gap < 48/); assert.match(m, /TOUCH && gap < 21/); assert.match(r, /1\.6e6/);
});

test('03/12 (patch 0.6.0, lot 5) : émojis des boutons recadrés, émoji au-dessus de la tête dans une bulle', async () => {
  const { readFileSync: rf } = await import('node:fs');
  assert.match(rf(new URL('../css/style.css', import.meta.url), 'utf8'), /lot 5[^]*\.rond \{[^}]*line-height: 1/);
  assert.match(rf(new URL('../src/render/renderer.js', import.meta.url), 'utf8'), /l'émoji dans une bulle/);
});

test('03/12 : sur téléphone, barre au-dessus du clavier (copie du champ, Valider, fermer)', async () => {
  const { readFileSync: rf } = await import('node:fs');
  const k = rf(new URL('../src/ui/kbbar.js', import.meta.url), 'utf8');
  assert.match(k, /visualViewport/); assert.match(k, /key: 'Enter'/); assert.match(k, /instanceof HTMLElement/);
  assert.match(rf(new URL('../src/main.js', import.meta.url), 'utf8'), /initKbBar\(\)/);
});

test('03/12 : bouton 🗺️ à côté des quêtes ; smiley près d’un habitant ; plus de « Comment jouer »', async () => {
  const { readFileSync: rf } = await import('node:fs');
  assert.match(rf(new URL('../play.html', import.meta.url), 'utf8'), /id="bMap"/);
  const { nearNpc } = await import('../src/ui/emotes.js');
  const g = { S: { scene: 'place', x: 5, y: 5 }, npcs: { a: { scene: 'place', x: 6, y: 5 } } }; assert.ok(nearNpc(g));
  g.npcs.a.x = 20; assert.ok(!nearNpc(g));
  const { titleMenu } = await import('../src/ui/title.js'); assert.ok(!titleMenu(true).some(i => i.id === 'howto'));
});

test('03/12 : nom du héros vide au départ (plus de Cloud Jimny proposé) ; menu « ⚙ Paramètres » sans ouvrir les textes', async () => {
  const { readFileSync: rf } = await import('node:fs');
  assert.match(rf(new URL('../play.html', import.meta.url), 'utf8'), /id="iName"[^>]*value=""/);
  const m = rf(new URL('../src/ui/menu.js', import.meta.url), 'utf8');
  assert.match(m, /n: '⚙ Paramètres'/); assert.match(m, /b\.dataset\.g === 'partie'/);
});
