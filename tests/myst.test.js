// 20/12 : l'histoire de Myst (animaux blessés, adoption, flash-back jouable dans deux foyers ; cabinet à 10 cœurs)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mystTalk, mystTick, flashTick, enFlash, animauxIci, flashIci, mystAnimaux, setEnterScene } from '../src/systems/myst.js';
import { MYST_ANIMAUX, FLASH_CORVEES, FLASH_GENS } from '../src/data/myst.js';
import { VETO_HEARTS } from '../src/systems/veto.js';
import { SCENES } from '../src/world/scenes.js';
test('20/12 : Myst de 3 à 8 cœurs, flash-back compris', () => {
  const S = { inv: {}, scene: 'quartier', x: 5, y: 5 }, ev = [], g = { S, bus: { emit: (k, v) => ev.push(k) } }, said = [];
  setEnterScene((g2, to, sp) => { S.scene = to; S.x = sp.x; S.y = sp.y; });
  const say = (l, o) => { said.push(l); o && o.onEnd && o.onEnd(); };
  assert.equal(VETO_HEARTS, 10);
  assert.ok(mystTalk(g, say, 3)); assert.equal(mystTalk(g, say, 3), false);
  for (const a of MYST_ANIMAUX) { S.scene = a.sc; const [p] = animauxIci(S); S.x = p.x + .5; S.y = p.y + .6; assert.equal(mystTick(g), a.id); }
  assert.ok(mystTalk(g, say, 3)); assert.ok(S.myst.fait.animaux);
  assert.ok(mystTalk(g, say, 5)); assert.ok(mystAnimaux(S));
  S.scene = 'quartier'; assert.ok(mystTalk(g, say, 8)); assert.ok(enFlash(S)); assert.equal(S.scene, 'foyer_a'); assert.ok(SCENES.foyer_a && SCENES.foyer_b);
  for (let k = 0; k < FLASH_CORVEES.length; k++) { const [p] = flashIci(S); S.x = p.x + .5; S.y = p.y + .6; flashTick(g); }
  assert.equal(S.scene, 'foyer_b');
  for (let k = 0; k < FLASH_GENS.length; k++) { const [p] = flashIci(S); S.x = p.x + .5; S.y = p.y + .6; flashTick(g); }
  assert.ok(!enFlash(S)); assert.equal(S.scene, 'quartier'); assert.ok(ev.includes('flashback'));
  assert.ok(mystTalk(g, say, 8)); assert.ok(S.myst.fait.enfance);
});
