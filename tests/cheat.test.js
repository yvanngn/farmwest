import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { ADMIN, isTester, teleport, cheat, spawnIn } from '../src/systems/admin.js';
import { enterScene } from '../src/systems/actions.js';
import { SCENES } from '../src/world/scenes.js';
import { isSolid } from '../src/world/map.js';

// 25/11 (demande de l'utilisateur) : menu de test réservé au joueur Yvan (en mode test).
test('25/11 : menu de test — seulement pour Yvan en mode test ; téléportation partout sur une case libre', () => {
  assert.ok(isTester({ name: 'Yvan' }) && isTester({ name: ' yvan ' }) && !isTester({ name: 'Lou' }));
  const lou = makeGame({ state: { name: 'Lou' } }).g; ADMIN.on = true;
  try {
    assert.equal(teleport(lou, 'wild', enterScene), false, 'Lou : non'); assert.equal(cheat(lou, 'money'), null);
    const { g } = makeGame({ state: { name: 'Yvan', money: 0 } });
    for (const sc of Object.keys(SCENES)) { const p = spawnIn(g.S, sc); assert.equal(isSolid({ ...g.S, scene: sc }, Math.floor(p.x), Math.floor(p.y)), false, sc); }
    assert.ok(teleport(g, 'wild', enterScene)); assert.equal(g.S.scene, 'wild');
    cheat(g, 'money'); assert.equal(g.S.money, 1000); cheat(g, 'level'); assert.ok(g.S.pxp > 0);
    ADMIN.on = false; assert.equal(teleport(g, 'zoo', enterScene), false, 'hors mode test : non');
  } finally { ADMIN.on = false; }
});
