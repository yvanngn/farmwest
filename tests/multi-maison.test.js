import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { receiveFarm } from '../src/systems/farmview.js';
import { isSolid } from '../src/world/map.js';
import { SCENES } from '../src/world/scenes.js';
import { MOUND_LOOT, pickLoot } from '../src/systems/mounds.js';
import { ITEMS } from '../src/data/items.js';
import { defaultState as newState } from '../src/core/state.js';

// 27/11 (nuit, demande de l'utilisateur) : ce qui marche en solo marche chez un voisin.
test('27/11 (nuit) : chez un voisin, ses meubles bloquent le passage et on accède à son étage et à sa cave', () => {
  const { g } = makeGame({ state: { farmLot: 0 } });
  receiveFarm(g, { lot: 2, data: { home: { lvl: 10, rooms: [] }, furni: { maison: [{ id: 'x', x: 3, y: 5, r: 0 }] } } });
  const d = SCENES['maison@2'].doors.map(o => o.to);
  assert.ok(d.includes('maison_etage@2') && d.includes('maison_cave@2'), 'escaliers vers son étage et sa cave');
  assert.ok(SCENES['maison_etage@2'].doors[0].to === 'maison@2' && SCENES['maison_cave@2'].dark);
});
test('27/11 (nuit) : meuble d’un voisin = case pleine', async () => {
  const { FURN } = await import('../src/data/furniture_data.js');
  const id = Object.keys(FURN).find(k => !FURN[k].walk);
  const { g } = makeGame({ state: { farmLot: 0 } });
  receiveFarm(g, { lot: 3, data: { home: { lvl: 1, rooms: [] }, furni: { maison: [{ id, x: 4, y: 5, r: 0 }] } } });
  assert.equal(isSolid({ ...g.S, scene: 'maison@3' }, 4, 5), true);
});
test('27/11 (nuit) : pépite d’or rare (3 %) dans les tas, vendue 100 $ ; départ à 200 $', () => {
  assert.equal(ITEMS.pepite.p, 100);
  assert.ok(MOUND_LOOT.some(([id, p]) => id === 'pepite' && p <= .05));
  assert.equal(Math.round(MOUND_LOOT.reduce((a, [, p]) => a + p, 0) * 100), 100);
  assert.equal(pickLoot(.999), 'pepite');
  assert.equal(newState().money, 200);
});
test('27/11 (nuit) : en mode labour, la zone du joystick laisse passer le doigt (seul le cercle reste un joystick)', async () => {
  const { readFileSync } = await import('node:fs');
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8'), m = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(css, /body\.labour #joyZone \{ pointer-events: none \}/); assert.match(css, /body\.labour #stick \{ pointer-events: auto/);
  assert.match(m, /classList\.toggle\('labour', g\.tillMode\)/);
});
test('27/11 (nuit) : chez un voisin, mes outils restent les miens (pas les siens)', async () => {
  const { farmView } = await import('../src/systems/farmview.js');
  const { g } = makeGame({ state: { farmLot: 0, tools: { shovel: 1 } } });
  receiveFarm(g, { lot: 1, data: { tools: { axe: 1 }, objs: {} } });
  g.S.scene = 'farm:1';
  const V = farmView(g); assert.equal(V.tools.shovel, 1); assert.ok(!V.tools.axe);
});
