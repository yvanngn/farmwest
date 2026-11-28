// Interrogation du service commun : seules les différences sont diffusées, les retours à l'origine aussi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { suivreTextesCommuns } from '../server/textesCommuns.js';

const reponses = [];
const faux = async () => ({ ok: true, json: async () => reponses.shift() });

test('la première lecture ne diffuse rien, les suivantes diffusent les seules différences', async () => {
  reponses.push({ 'npc.a.chat': ['Un.'] }, { 'npc.a.chat': ['Un.'], 'npc.b.name': 'Bob' });
  const vus = [];
  const s = suivreTextesCommuns({ base: 'x', diffuser: (k, v) => vus.push([k, v]), fetch: faux });
  await s.interroger();
  assert.deepEqual(vus, []);
  await s.interroger();
  assert.deepEqual(vus, [['npc.b.name', 'Bob']]);
  assert.deepEqual(s.instantane(), { 'npc.a.chat': ['Un.'], 'npc.b.name': 'Bob' });
});

test('un retour à l’origine (absent du service) est diffusé avec la valeur null', async () => {
  reponses.push({ 'npc.a.chat': ['Un.'] }, {});
  const vus = [];
  const s = suivreTextesCommuns({ base: 'x', diffuser: (k, v) => vus.push([k, v]), fetch: faux });
  await s.interroger(); await s.interroger();
  assert.deepEqual(vus, [['npc.a.chat', null]]);
});

test('une erreur du service n’efface pas l’instantané', async () => {
  const s = suivreTextesCommuns({ base: 'x', diffuser: () => {}, fetch: async () => ({ ok: false, status: 503 }) });
  await assert.rejects(s.interroger(), /503/);
  assert.deepEqual(s.instantane(), {});
});
