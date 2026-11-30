// 30/11 : prix des objets suivis dans le service commun : une seule interrogation côté serveur, seules les différences sont diffusées.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { suivreTextesCommuns } from '../textesCommuns.js';
test('prix : le suivi interroge /prix/<jeu> et ne diffuse que les changements', async () => {
  let rep = { berry: 9 }, appels = [], diff = [];
  const f = async url => { appels.push(url); return { ok: true, json: async () => rep }; };
  const s = suivreTextesCommuns({ base: 'http://x/api', chemin: 'prix', diffuser: (k, v) => diff.push([k, v]), fetch: f });
  await s.interroger(); assert.deepEqual(diff, [], 'la première lecture ne diffuse rien'); assert.deepEqual(s.instantane(), { berry: 9 });
  await s.interroger(); assert.deepEqual(diff, [], 'rien n’a changé : rien à diffuser');
  rep = { crab: 12 }; await s.interroger(); assert.deepEqual(diff.sort(), [['berry', null], ['crab', 12]]);
  assert.ok(appels.every(u => u === 'http://x/api/prix/farmwest'));
});
