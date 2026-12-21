// 22/12 : les lettres du Golden Richard se trouvent dans les petits tas (comme les autres objets du musée)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame } from './helpers.js';
import { rollRelic, murGolden } from '../src/systems/museum.js';
import { LETTRES } from '../src/data/golden.js';
import { RELICS } from '../src/data/relics.js';
test('une lettre trouvée dans un tas s’affiche ; le mur du musée les montre', () => {
  for (const l of LETTRES) assert.equal(RELICS[l.id].col, 'golden');
  const { g, S } = makeGame({ state: { pxp: 1e5 } }); const said = []; g.bus.on('say', s => said.push(s)); let k = 0;
  g.rnd = () => (k++ % 2 ? 0 : .001);
  let lettre = null; for (let n = 0; n < 200 && !lettre; n++) { const id = rollRelic(g); if (id && RELICS[id].col === 'golden') lettre = id; }
  assert.ok(lettre); assert.ok(said.some(s => s.lines.length >= 3));
  S.museum.given.push(lettre); assert.equal(murGolden(g), 'mur');
});
