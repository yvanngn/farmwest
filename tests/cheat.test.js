import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { ADMIN, isTester, teleport, cheat, spawnIn } from '../src/systems/admin.js';
import { enterScene } from '../src/systems/actions.js';
import { SCENES } from '../src/world/scenes.js';
import { isSolid } from '../src/world/map.js';

// 25/11 (demande de l'utilisateur) : menu de test réservé au joueur Yvan (en mode test).
test('27/11 : mode god — sur n’importe quel compte une fois le mot « yvan » tapé ; téléportation partout sur une case libre', () => {
  ADMIN.on = true;
  try {
    const { g } = makeGame({ state: { name: 'Yvan', money: 0 } });
    for (const sc of Object.keys(SCENES)) { const p = spawnIn(g.S, sc); assert.equal(isSolid({ ...g.S, scene: sc }, Math.floor(p.x), Math.floor(p.y)), false, sc); }
    assert.ok(teleport(g, 'wild', enterScene)); assert.equal(g.S.scene, 'wild');
    cheat(g, 'money'); assert.equal(g.S.money, 1000); cheat(g, 'level'); assert.ok(g.S.pxp > 0);
    ADMIN.on = false; assert.equal(teleport(g, 'zoo', enterScene), false, 'hors mode test : non');
  } finally { ADMIN.on = false; }
});
