// 19/12 : l'histoire de Manu, le Maire (ranch, offres de rachat, banque, dettes de Franck contre une somme énorme)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { manuTalk, offreTalk, dettesFranckEffacees } from '../src/systems/manu.js';

test('19/12 : histoire de Manu de 3 à 10 cœurs', () => {
  const said = [], S = { inv: {}, money: 0 }, g = { S, bus: { emit: () => {} } }, say = l => said.push(l);
  assert.equal(manuTalk(g, say, 2), false);
  assert.ok(manuTalk(g, say, 3)); assert.equal(manuTalk(g, say, 3), false, 'il attend l’enclos');
  S.manu.enclos = 1; assert.ok(manuTalk(g, say, 3)); assert.ok(S.manu.fait.ranch);
  assert.equal(offreTalk(g, say, 'ed'), false, 'pas encore de lettre');
  assert.ok(manuTalk(g, say, 5)); assert.equal(manuTalk(g, say, 5), false);
  assert.ok(offreTalk(g, say, 'ed')); assert.equal(offreTalk(g, say, 'ed'), false); assert.ok(offreTalk(g, say, 'michou'));
  assert.ok(manuTalk(g, say, 5)); assert.ok(S.manu.fait.offres);
  assert.ok(manuTalk(g, say, 8)); assert.ok(S.manu.fait.banque);
  assert.ok(manuTalk(g, say, 10)); assert.ok(manuTalk(g, say, 10), 'il redit le prix'); assert.ok(!dettesFranckEffacees(S));
  S.money = 60000; assert.ok(manuTalk(g, say, 10)); assert.equal(S.money, 10000); assert.ok(dettesFranckEffacees(S));
  assert.equal(manuTalk(g, say, 10), false);
});

test('19/12 : l’enclos du Maire se bâtit au marteau, les lettres se portent à Ed et Michou', async () => {
  const { enclosAt, hammerEnclos, enclosBati, clotureManu } = await import('../src/systems/manu.js');
  const { ENCLOS_MANU: E } = await import('../src/data/manu.js');
  const { isSolid } = await import('../src/world/map.js');
  const said = [], toasts = [], S = { inv: {}, money: 0, scene: 'ranch', objs: {} }, g = { S, bus: { emit: (k, v) => k === 'toast' && toasts.push(v) } }, say = l => said.push(l);
  assert.equal(enclosAt(S, E.x0, E.y0), false, 'pas de chantier avant la demande');
  manuTalk(g, say, 3); assert.ok(enclosAt(S, E.x0, E.y0)); assert.equal(enclosAt(S, E.x0 + 3, E.y0 + 3), false, 'seulement la clôture');
  assert.equal(hammerEnclos(g), false, 'sans matériaux'); Object.assign(S.inv, { wood: 200, stone: 120 });
  for (let k = 0; k < E.coups; k++) assert.ok(hammerEnclos(g));
  assert.ok(enclosBati(S)); assert.equal(S.inv.wood, undefined); assert.ok(isSolid(S, E.x0, E.y0), 'la clôture arrête'); assert.ok(!clotureManu(S, Math.round((E.x0 + E.x1) / 2), E.y1), 'le portail laisse passer');
  assert.ok(manuTalk(g, say, 3)); assert.ok(S.manu.fait.ranch);
  manuTalk(g, say, 5); assert.equal(S.inv.lettre_manu, 2);
  assert.ok(offreTalk(g, say, 'ed')); assert.equal(S.inv.lettre_manu, 1); assert.ok(offreTalk(g, say, 'michou')); assert.equal(S.inv.lettre_manu, undefined);
});
