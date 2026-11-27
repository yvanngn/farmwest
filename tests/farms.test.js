import { test } from 'node:test';
import { QUARRY_DOOR_S, QUARRY_H } from '../src/world/scenes.js';
import assert from 'node:assert/strict';
import { makeGame, seq } from './helpers.js';
import { act } from '../src/systems/actions.js';
import { neighborLot } from '../src/systems/farms.js';
import { setFarmLot, isSolid } from '../src/world/map.js';

test('19/11 : nouvelle disposition des fermes (principale au nord de la place, 3 fermes à l’ouest)', () => {
  assert.equal(neighborLot(0, 'W'), 2); assert.equal(neighborLot(2, 'N'), 3); assert.equal(neighborLot(2, 'S'), 1); assert.equal(neighborLot(1, 'E'), null, 'à l’est de la ferme du Sud-Ouest : la place');
  const { g, S } = makeGame({ state: { farmLot: 0, scene: 'farm', x: 1.6, y: 27.5 } }); setFarmLot(0);
  assert.equal(isSolid(S, 0, 27), false, 'passage dans la falaise à l’ouest (au milieu)');
  assert.equal(act(g, 0, 27), 'door'); assert.equal(S.scene, 'farm:2');
  assert.equal(act(g, 15, 0), 'door'); assert.equal(S.scene, 'farm:3');
  assert.equal(act(g, 71, 27), 'door'); assert.equal(S.scene, 'carriere', 'à l’est de la ferme du Nord-Ouest : la carrière (26/11 : ferme voisine en 48 × 36)');
  assert.equal(act(g, QUARRY_DOOR_S, QUARRY_H - 1), 'door'); assert.equal(S.scene, 'farm', 'au sud de la carrière : ma ferme');
  S.scene = 'farm:2'; assert.equal(act(g, 16, 53), 'door'); assert.equal(S.scene, 'farm:1');
  assert.equal(act(g, 71, 27), 'door'); assert.equal(S.scene, 'place');
  assert.equal(act(g, 0, 8), 'door'); assert.equal(S.scene, 'farm:1');
  S.scene = 'farm:1'; act(g, 0, 27); assert.equal(S.scene, 'farm:1', 'pas de sortie à l’ouest');
  setFarmLot(1); S.farmLot = 1; S.scene = 'farm'; assert.equal(isSolid(S, 0, 18), true, 'ferme du Sud-Ouest : falaise à l’ouest');
  setFarmLot(0);
});
test('19/11 : seule la ferme principale a une cabane ; ailleurs un tas de planches qui coûte le double', async () => {
  const { needOf, isPlankPile } = await import('../src/systems/repair.js');
  const { REPAIRS } = await import('../src/data/repairs.js');
  const { LAYOUTS } = await import('../src/world/scenes.js');
  assert.equal(isPlankPile({ farmLot: 0 }), false); assert.equal(isPlankPile({ farmLot: 2 }), true);
  assert.equal(needOf({ farmLot: 3 }, 'house').wood, REPAIRS.house.need.wood * 2);
  assert.equal(needOf({ farmLot: 3 }, 'grange').wood, REPAIRS.grange.need.wood);
  assert.ok(LAYOUTS['farm:0'].join('').includes('H')); for (const l of [1, 2, 3]) assert.ok(!LAYOUTS['farm:' + l].join('').includes('H') && LAYOUTS['farm:' + l].join('').includes('K'));
});


// 22/11 : de l'arrivée (devant la ferme) jusqu'à la carrière au nord, le chemin central est libre : ni étang, ni portail,
// ni barrière en travers ; et la barrière du nord n'est pas dessinée sur le passage.
import { blocked as _blocked } from '../src/systems/movement.js';
import { isFarmFence as _ff, setFarmLot as _sl } from '../src/world/map.js';
import { defaultState as _ds } from '../src/core/state.js';
test('ferme principale : chemin libre de la sortie sud à la carrière', () => {
  _sl(0); const S = _ds(); S.scene = 'farm'; S.farmLot = 0;
  for (let y = 35.7; y > 0.3; y -= .2) assert.ok(!_blocked(S, 16.5, y), 'bloqué en y = ' + y.toFixed(1));
  for (const x of [15, 16, 17]) assert.equal(_ff(x, 0), false, 'barrière sur le passage en x = ' + x);
});

test('25/11 : en multijoueur, ferme tirée au hasard parmi les libres ; en solo, la ferme principale', async () => {
  const { homeLot } = await import('../src/systems/intro.js');
  const solo = makeGame({ rnd: seq(0.9) }).g; solo.S.game = { mode: 'solo' };
  assert.equal(homeLot(solo), 0, 'solo : ferme principale');
  const { g } = makeGame({ rnd: seq(0.9) }); g.S.game = { mode: 'multi' }; g.others = { a: { farmLot: 0, name: 'A' } };
  const lot = homeLot(g); assert.notEqual(lot, 0, 'jamais une ferme prise'); assert.equal(lot, 3, 'tirage : la dernière des fermes libres (1, 2, 3) avec 0,9');
  g.rnd = seq(0); assert.equal(homeLot(g), 1);
});

// 26/11 (bug du multijoueur) : la ferme d'un voisin a la même taille et la même forme que chez son propriétaire : les deux
// joueurs sont aux mêmes coordonnées et se voient.
test('26/11 : ferme d’un voisin = même forme que chez lui (48 × 36, mêmes sorties, même arrivée)', async () => {
  const { SCENES, LAYOUTS } = await import('../src/world/scenes.js'), { arrival } = await import('../src/systems/farms.js');
  const { CFG } = await import('../src/config.js');
  for (const l of [0, 1, 2, 3]) { assert.equal(SCENES['farm:' + l].W, CFG.W); assert.equal(SCENES['farm:' + l].H, CFG.H); assert.equal(LAYOUTS['farm:' + l].length, CFG.H); }
  const own = { farmLot: 2 }, visitor = { farmLot: 0 };
  for (const d of ['N', 'S', 'E', 'W']) assert.deepEqual(arrival(own, 2, d), arrival(visitor, 2, d), 'même point d’arrivée ' + d);
  assert.equal(LAYOUTS['farm:2'][37][11], 'w', 'l’étang au même endroit (27/11 : ferme 72 × 54)');
});

// 25/11 (demande de l'utilisateur) : à plusieurs, on choisit sa ferme ; une fois prise, elle est à soi, les autres ne
// peuvent plus la prendre. Un faux serveur applique la même règle que server/db.js (claimLot).
function fakeLots(owners = {}) {
  const lots = { ...owners };   // lot → { uid, name }
  return uid => ({
    list: async () => Object.entries(lots).map(([lot, o]) => ({ lot: +lot, name: o.name })),
    claim: async lot => { const mine = Object.entries(lots).find(([, o]) => o.uid === uid); if (mine) return { lot: +mine[0], mine: true };
      if (lots[lot]) throw new Error('Cette ferme est déjà prise par ' + lots[lot].name + '.'); lots[lot] = { uid, name: uid }; return { lot, mine: false }; }
  });
}
const tick = () => new Promise(r => setTimeout(r, 0));
async function introAt(lotApi, said) {
  const { g } = makeGame({ state: { farmLot: null, game: { mode: 'multi', id: 'p' }, intro: { step: 'choix' } } });
  g.lotApi = lotApi; g.bus.on('say', m => said.push(m));
  const { introTick } = await import('../src/systems/intro.js');
  return { g, introTick };
}
test('25/11 : à plusieurs, on choisit sa ferme parmi les libres et elle nous est attribuée', async () => {
  const srv = fakeLots({ 0: { uid: 'u1', name: 'Cloud' } }), said = [];
  const { lotChoices, claimFarm, choosing } = await import('../src/systems/intro.js');
  assert.deepEqual(lotChoices([{ lot: 0, name: 'Cloud' }]).map(l => l.owner), ['Cloud', null, null, null]);
  const { g } = await introAt(srv('u2'), said); assert.ok(choosing(g));
  const intro = await import('../src/systems/intro.js'); intro.skipIntro(g); await tick();
  const ask = said.at(-1); assert.deepEqual(ask.choices, ['🏡 Ferme du Sud-Ouest', '🏡 Ferme de l’Ouest', '🏡 Ferme du Nord-Ouest'], 'la ferme de Cloud n’est pas proposée');
  assert.ok(ask.lines.some(l => l.includes('Cloud')), 'on dit à qui elle est');
  ask.onChoose(1); await tick(); assert.equal(g.S.farmLot, 2); assert.equal(choosing(g), false);
  // un 3e joueur ne peut plus prendre la ferme de l'Ouest, ni celle de Cloud
  const said3 = [], { g: g3 } = await introAt(srv('u3'), said3);
  assert.equal(await claimFarm(g3, 2), null); assert.equal(g3.S.farmLot, null, 'déjà prise : refusée');
  assert.equal(await claimFarm(g3, 0), null); await tick();
  assert.deepEqual(said3.at(-1).choices, ['🏡 Ferme du Sud-Ouest', '🏡 Ferme du Nord-Ouest'], 'on repropose seulement les fermes libres');
  assert.equal(await claimFarm(g3, 3), 3); assert.equal(g3.S.farmLot, 3);
  assert.equal(await claimFarm(g3, 1), 3, 'on garde sa ferme : on ne change pas ensuite');
});
test('25/11 : en solo, pas de choix (ferme principale)', async () => {
  const { g } = makeGame({ state: { farmLot: null, game: { mode: 'solo' }, intro: { step: 'choix' } } });
  const { skipIntro, choosing } = await import('../src/systems/intro.js'); g.lotApi = fakeLots()('u');
  assert.equal(choosing(g), false); skipIntro(g); assert.equal(g.S.farmLot, 0);
});

test('26/11 : onglet 👥 Joueurs — ferme, argent, XP, niveau, dernière connexion ; « Ferme de X » sur la carte', async () => {
  const { playerRows, farmLabel, since } = await import('../src/systems/players.js'), { levelOf } = await import('../src/systems/level.js');
  assert.equal(farmLabel(2, 'Lou'), 'Ferme de Lou');
  const now = 1e12, rows = [{ name: 'Lou', lot: 2, money: 300, pxp: 500, seen: now - 3 * 3600e3 }, { name: 'Yvan', lot: 0, money: 10, pxp: 0, seen: now - 9e5 }, { name: 'Max', lot: null, money: null, pxp: null, seen: null }, { name: 'Ana', lot: 1, money: 5, pxp: 5, seen: now - 2 * 86400e3 }];
  const L = playerRows(rows, { name: 'Yvan', money: 999, pxp: 160 }, { x: { name: 'Ana' } }, now);
  assert.deepEqual(L.map(p => p.name), ['Yvan', 'Ana', 'Lou', 'Max'], 'moi, puis ceux en ligne');
  assert.equal(L[0].money, 999, 'mes chiffres à jour (pas la dernière sauvegarde)'); assert.equal(L[0].level, levelOf(160));
  assert.equal(L[1].seen, 'en ligne'); assert.equal(L[2].seen, 'il y a 3 h'); assert.equal(L[2].farm, 'Ferme de Lou'); assert.equal(L[3].farm, 'Ferme pas encore choisie');
  assert.equal(since(now - 2 * 86400e3, now), 'il y a 2 jours'); assert.equal(since(null, now), 'jamais');
  const { tabShown } = await import('../src/ui/menu.js').catch(() => ({}));
  if (tabShown) { assert.equal(tabShown({ game: { mode: 'solo' } }, 'joueurs'), false); assert.equal(tabShown({ game: { mode: 'multi' } }, 'joueurs'), true); }
});

test('26/11 : parcourir les parties à rejoindre — libellé clair avec le code unique', async () => {
  const { openGameLabel } = await import('../src/net/games.js');
  assert.equal(openGameLabel({ host: 'Lou', code: 'FERME-7K2Q', players: 2, max: 4, mine: false }), '👥 Partie de Lou · FERME-7K2Q · 2/4 joueurs');
  assert.match(openGameLabel({ host: 'Yvan', code: 'FERME-AB12', players: 1, max: 4, mine: true }), /déjà la tienne/);
  assert.match(openGameLabel({ host: 'Max', code: 'FERME-ZZ99', players: 1, max: 4 }), /1\/4 joueur\b/);
  const fs = await import('node:fs'), gp = fs.readFileSync(new URL('../src/ui/gamesPanel.js', import.meta.url), 'utf8');
  assert.ok(gp.includes("data-k=\"browse\"") && gp.includes('showBrowse'), 'un bouton pour voir les parties ouvertes');
});
