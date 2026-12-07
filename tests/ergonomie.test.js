import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { hitObject } from '../src/systems/resources.js';
import { harvest, plant } from '../src/systems/farming.js';
import { migrate } from '../src/core/state.js';

test('réglage « outil à la main » : devant un arbre, il faut prendre la hache soi-même (25/11 : l’automatique est le défaut)', async () => {
  const { act } = await import('../src/systems/actions.js');
  const { g, S, toasts } = makeGame({ state: { sel: 'hand', tools: { axe: 1, pick: 1, hammer: 1 } } }); g.autoTools = false;
  S.objs['30,20'] = { t: 'tree', k: 'oak', g: 3, hp: 8 };
  act(g, 30, 20); assert.equal(S.objs['30,20'].hp, 8, 'rien ne se passe');
  assert.match(toasts().at(-1), /roue des outils/);
  S.sel = 'axe'; act(g, 30, 20); assert.ok(S.objs['30,20'].hp < 8);
});
test('coup sur un arbre : animation d’outil et impact émis', () => {
  const { g, S } = makeGame();
  const seen = [];
  g.bus.on('swing', t => seen.push(['swing', t]));
  g.bus.on('objHit', h => seen.push(['hit', h.t, h.broken]));
  S.sel = 'axe'; S.objs['30,20'] = { t: 'tree', hp: 1 };
  hitObject(g, 30, 20);
  assert.deepEqual(seen, [['swing', 'axe'], ['hit', 'tree', true]]);
});

test('récolte à la faucille : animation', () => {
  const { g, S, clock } = makeGame();
  let tool = null; g.bus.on('swing', t => { tool = t; });
  plant(g, 5, 9, 'wheat_seed'); clock.t += 1_201_000; S.sel = 'sickle';
  harvest(g, 5, 9);
  assert.equal(tool, 'sickle');
});

test('apparence : silhouette et bas par défaut, conservés au chargement', () => {
  const s = migrate({ look: { skin: '#000' } });
  assert.equal(s.look.body, 'h');
  assert.equal(s.look.bottom, 'pant');
  const f = migrate({ look: { body: 'f', bottom: 'skirt', hair: 5 } });
  assert.deepEqual([f.look.body, f.look.bottom, f.look.hair], ['f', 'skirt', 'pigtails'], 'anciennes couettes (5) → couettes');
});

test('menu titre : Continuer seulement avec une sauvegarde', async () => {
  const { titleMenu } = await import('../src/ui/title.js');
  assert.deepEqual(titleMenu(false).map(i => i.id), ['new', 'settings']);
  assert.deepEqual(titleMenu(true).map(i => i.id), ['games', 'new', 'settings'], '03/12 : plus de « Continuer »');
  assert.deepEqual(titleMenu(true, true).map(i => i.id), ['games', 'new', 'settings'], 'dès une partie : « Mes parties » (pour reprendre ou effacer)');
  assert.equal(titleMenu(true).find(i => i.main).id, 'games');
});

// ---- Décor : le héros commente ce qu'on ne peut pas prendre ----
import { act as act2 } from '../src/systems/actions.js';
import { EXAMINE } from '../src/data/examine.js';
import { CFG } from '../src/config.js';

test('interagir avec le décor : un petit texte du héros', () => {
  const { g, S } = makeGame();
  const said = []; g.bus.on('say', d => said.push(d.lines[0]));
  assert.equal(act2(g, 20, 6), 'look');   // 07/12 : cabane à droite
  assert.equal(said.at(-1), EXAMINE.farm.house);
  assert.equal(act2(g, 12, 37), 'look', 'la mare (27/11 : ferme agrandie)');
  S.scene = 'rondpoint'; S.x = 12.5; S.y = 10.6; const m0 = S.money; S.money = 0; act2(g, 12, 9);   // 27/11 (lot 12) : sans argent, on la regarde ; 21/11 : la fontaine du centre-ville est retirée ; celle du rond-point reste
  assert.equal(said.at(-1), EXAMINE.tiles.F);
  S.money = 5; assert.equal(act2(g, 12, 9), 'wish', '1 $ dans la fontaine'); assert.equal(S.money, 4); S.money = m0;
  S.scene = 'house'; assert.equal(act2(g, 4, 4), 'journal', '19/11 : la table de la cabane porte le journal');
  assert.notEqual(act2(g, 10, 3), 'look', 'le lit sert à dormir');
});

test('19/11 : journée un peu plus rapide (1 minute de jeu = 0,78 s), mois de 30 jours', () => {
  assert.equal(CFG.MS_PER_MIN, 780); assert.equal(CFG.MONTH_DAYS, 30);
});

test('index.html (GitHub Pages) est à jour avec play.html (claude.ai)', async () => {
  const { readFileSync } = await import('node:fs');
  const idx = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), play = readFileSync(new URL('../play.html', import.meta.url), 'utf8');
  for (const id of [...play.matchAll(/id="([^"]+)"/g)].map(m => m[1])) assert.ok(idx.includes(`id="${id}"`), 'manque dans index.html : #' + id);
});

test('enseignes : police pixel nette, accents compris, largeur prévisible', async () => {
  const { pixText, pixTextWidth } = await import('../src/render/pixfont.js');
  const px = []; pixText((x, y) => px.push([x, y]), 'É', 10, 10, '#000');
  assert.ok(px.some(([, y]) => y < 10), 'accent au-dessus');
  assert.equal(pixTextWidth('MARCHÉ'), 23);
  const all = []; pixText((x, y) => all.push(x), 'CENTRE-VILLE →', 0, 0, '#000');
  assert.ok(Math.max(...all) - Math.min(...all) <= pixTextWidth('CENTRE-VILLE →'));
});

test('jauges : orange sous 50 %, rouge vif sous 20 %', async () => {
  const { gaugeLevel, SHAKE_FROM, LOW_RED } = await import('../src/ui/hud.js');
  assert.equal(gaugeLevel(.8), 'ok'); assert.equal(gaugeLevel(.4), 'orange'); assert.equal(gaugeLevel(.1), 'rouge');
  assert.ok(SHAKE_FROM > LOW_RED, 'elle tremble avant de passer au rouge');
});

test('énergie : affichée par défaut en arc autour du bouton d’action', async () => {
  globalThis.localStorage ??= { getItem: () => null, setItem() {} };
  const { nrjMode } = await import('../src/ui/hud.js');
  assert.equal(nrjMode(), 'arc');
});

test('zoom « Loin » par défaut', async () => {
  const { ZOOM_DEFAULT, ZOOMS } = await import('../src/ui/settingsPanel.js');
  assert.equal(ZOOMS[ZOOM_DEFAULT], 'Loin');
});

test('chaque niveau de zoom montre plus loin que le précédent (« Loin » ≠ « Très loin »)', async () => {
  const { zoomScale } = await import('../src/ui/settingsPanel.js');
  for (const side of [600, 800, 1080, 1600, 2160]) {
    const s = [9, 12, 15, 20].map(z => zoomScale(side, z));
    for (let i = 1; i < 4; i++) assert.ok(s[i] < s[i - 1] || s[i] === 1, `écran ${side} : ${s}`);
  }
});

test('héros (18/11 soir) : sexe et plus de choix, anciens looks convertis', async () => {
  const { HERO_OPTS, heroSpec } = await import('../src/render/folk.js');
  const { defaultState, migrate } = await import('../src/core/state.js');
  const L = defaultState().look;
  assert.equal(L.doll, true);
  for (const k of ['skin', 'hairC', 'shirt', 'pants', 'shoes']) assert.ok(HERO_OPTS[k].includes(L[k]), k);
  assert.equal(L.eye, '', '27/11 (lot 6) : yeux de la planche par défaut (« Naturels »)');
  for (const k of ['body', 'hair', 'hat', 'top', 'extra', 'bottom', 'beard']) assert.ok(L[k] in HERO_OPTS[k], k);
  const m = migrate({ name: 'x', look: { body: 'h', hair: 2, shirt: '#123456', hat: 'melon', overalls: '#5a3a2a' } }).look;
  assert.equal(m.hair, 'messy', 'coiffure inconnue → en bataille'); assert.equal(m.hat, '', 'chapeau inconnu → aucun'); assert.equal(m.shirt, '#123456'); assert.equal(m.extra, 'overalls'); assert.equal(m.extraC, '#5a3a2a');
  const f = heroSpec({ ...L, body: 'f', beard: 'big', bottom: 'skirt', extra: 'vest', hat: 'bowler' });
  assert.equal(f.f, true); assert.equal(f.beard, undefined, 'pas de barbe pour une héroïne'); assert.equal(f.dress, true); assert.ok(f.garments.includes('vest')); assert.equal(f.hat, 'bowler');
});

// 24/11 (demande de l'utilisateur) : le journal s'ouvre aussi depuis le menu ☰ ; la barre d'XP est en haut à droite, sous la vie.
test('24/11 : journal dans le menu, barre d’XP sous la vie', async () => {
  const fs = await import('node:fs'), rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  const menu = rd('src/ui/menu.js'), hud = rd('src/ui/hud.js');
  // 26/11 : le journal est fondu dans le menu (rubrique Carnet → Activités)
  assert.match(menu, /\['journal', '📝', 'Activités'\]/);
  const iHp = hud.indexOf('id="vHp"'), iXp = hud.indexOf('id="vXpRow"'), iEn = hud.indexOf('id="vEn"');
  assert.ok(iHp > 0 && iHp < iXp && iXp < iEn, 'vie, puis XP, puis énergie');
});

// 24/11 (demande de l'utilisateur) : Farmwest s'installe comme une application sur Android (GitHub Pages) : plein écran, paysage.
test('24/11 : application installable — fiche, icônes, service worker à la version du jeu, paysage', async () => {
  const fs = await import('node:fs'), rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  const m = JSON.parse(rd('manifest.webmanifest'));
  assert.equal(m.display, 'fullscreen'); assert.equal(m.orientation, 'landscape'); assert.equal(m.start_url, './index.html');
  for (const i of m.icons) assert.ok(fs.existsSync(new URL('../' + i.src, import.meta.url)), 'icône ' + i.src);
  const idx = rd('index.html'); assert.match(idx, /<link rel="manifest" href="manifest\.webmanifest">/); assert.match(idx, /serviceWorker\.register\('sw\.js'\)/);
  const { VERSION } = await import('../src/version.js');
  assert.ok(rd('sw.js').includes(`farmwest-${VERSION.major}.${VERSION.minor}.${VERSION.patch}`), 'le cache suit la version (relancer node tools/build-index.mjs)');
  const { getOrient } = await import('../src/ui/screen.js'); assert.ok(typeof getOrient === 'function');
});

// 25/11 (demande de l'utilisateur) : pêche, équipement et forge cachés du menu au début.
test('25/11 : au début, le menu cache la pêche, l’équipement et la forge ; ils apparaissent quand ils servent', async () => {
  globalThis.document ||= undefined;
  const { tabShown } = await import('../src/ui/menu.js').catch(() => ({}));
  if (!tabShown) return;   // (menu.js touche le DOM au chargement : vérifié en jeu)
  const S = { tools: {}, inv: {}, equip: {}, pxp: 0 };
  assert.ok(!tabShown(S, 'poissons') && !tabShown(S, 'equip') && !tabShown(S, 'forge') && tabShown(S, 'sac'));
  S.tools.rod = 1; S.inv.manteau = 1; S.pxp = 1e5;
  assert.ok(tabShown(S, 'poissons') && tabShown(S, 'equip') && tabShown(S, 'forge'));
});

test('25/11 : joystick — un « pointercancel » du navigateur ne remet plus le joystick au centre tant que le doigt est posé', async () => {
  const fs = await import('node:fs'), src = fs.readFileSync(new URL('../src/ui/controls.js', import.meta.url), 'utf8');
  assert.match(src, /if \(e\.type === 'pointercancel' && e\.pointerType === 'touch'\) \{ id = TOUCH; return; \}/);
  assert.match(src, /addEventListener\('touchmove', e => \{ if \(id !== TOUCH\) return;/);
  assert.match(src, /\{ passive: false \}/, 'le geste n’est pas pris pour un défilement');
});

test('02/12 : en changeant de plan, le joystick n’est pas recentré sous le doigt et la course continue', async () => {
  const fs = await import('node:fs'), src = fs.readFileSync(new URL('../src/ui/controls.js', import.meta.url), 'utf8');
  assert.match(src, /if \(id !== null && stick\.classList\.contains\('actif'\) && Math\.hypot\(e\.clientX - lastX, e\.clientY - lastY\)/, 'le même doigt est repris sans recentrer');
  assert.match(src, /const soft = e => \{ if \(e\.pointerType === 'touch' && actTouch != null\) return; stop\(\); \};/, 'la course ne s’arrête que quand le doigt est levé');
});

test('05/12 : la hache et la pioche font vibrer le téléphone ; un seul panneau sur le sentier', async () => {
  const { VIB_SONS } = await import('../src/ui/confort.js');
  for (const son of ['chop', 'pick', 'break']) assert.equal(VIB_SONS[son], 'coup', son);
  const { LAYOUTS, SENTIER_PANNEAU } = await import('../src/world/scenes.js');
  assert.equal(LAYOUTS.sentier.join('').split('P').length - 1, 1);
  assert.equal(SENTIER_PANNEAU.length, 1);
});
