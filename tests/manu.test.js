// 19/12 : l'histoire de Manu, le Maire (ranch, offres de rachat, banque, dettes de Franck contre une somme énorme)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { manuTalk, offreTalk, dettesFranckEffacees } from '../src/systems/manu.js';

test('19/12 : histoire de Manu de 3 à 10 cœurs', () => {
  const said = [], S = { inv: {}, money: 0 }, g = { S, bus: { emit: () => {} } }, say = l => said.push(l);
  assert.equal(manuTalk(g, say, 2), false);
  assert.ok(manuTalk(g, say, 3)); assert.equal(manuTalk(g, say, 3), false, 'il attend les matériaux');
  Object.assign(S.inv, { wood: 200, stone: 120 }); assert.ok(manuTalk(g, say, 3)); assert.ok(S.manu.fait.ranch); assert.equal(S.inv.wood, undefined);
  assert.equal(offreTalk(g, say, 'ed'), false, 'pas encore de lettre');
  assert.ok(manuTalk(g, say, 5)); assert.equal(manuTalk(g, say, 5), false);
  assert.ok(offreTalk(g, say, 'ed')); assert.equal(offreTalk(g, say, 'ed'), false); assert.ok(offreTalk(g, say, 'michou'));
  assert.ok(manuTalk(g, say, 5)); assert.ok(S.manu.fait.offres);
  assert.ok(manuTalk(g, say, 8)); assert.ok(S.manu.fait.banque);
  assert.ok(manuTalk(g, say, 10)); assert.ok(manuTalk(g, say, 10), 'il redit le prix'); assert.ok(!dettesFranckEffacees(S));
  S.money = 60000; assert.ok(manuTalk(g, say, 10)); assert.equal(S.money, 10000); assert.ok(dettesFranckEffacees(S));
  assert.equal(manuTalk(g, say, 10), false);
});
