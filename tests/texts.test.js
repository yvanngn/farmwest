// 27/11 (soir) : textes du jeu modifiables depuis le jeu (mode god)
import test from 'node:test';
import assert from 'node:assert/strict';
import { registry, applyText, applyAll, summary, label, cleanValue } from '../src/systems/texts.js';
import { LUNA, INTRO_LINES } from '../src/data/npcs.js';
import { BIOS } from '../src/data/bios.js';
import { WISHES } from '../src/systems/wishes.js';

test('textes : registre (habitants, bio, goûts, hors habitants), modification en direct et retour à l’origine', () => {
  const R = registry(), keys = new Set(R.map(e => e.key));
  for (const k of ['npc.luna.presentation', 'npc.luna.chat', 'npc.luna.attente', 'npc.luna.taste.adore', 'npc.luna.name', 'bio.luna', 'txt.WISHES', 'txt.INTRO_LINES']) assert.ok(keys.has(k), k);
  assert.ok(!R.some(e => /\.look\.|\.color$|\.voice$/.test(e.key)), 'pas d’apparence');
  const copy = { luna: { ...LUNA } };
  applyText('npc.luna.chat', ['Salut !', 'Il fait beau.'], copy); assert.deepEqual(LUNA.chat, ['Salut !', 'Il fait beau.']);
  applyText('npc.luna.name', 'Lunaa', copy); assert.equal(copy.luna.name, 'Lunaa', 'la copie du jeu (g.npcs) suit');
  applyText('npc.luna.name', null, copy); assert.equal(LUNA.name, 'Luna');
  assert.equal(applyAll({ 'bio.luna': ['Née en ville'], 'txt.WISHES': ['Un vœu'], 'clé.inconnue': 'x' }), 2);
  assert.equal(BIOS.luna[0], 'Née en ville'); assert.deepEqual(WISHES, ['Un vœu']);
  for (const k of ['npc.luna.chat', 'bio.luna', 'txt.WISHES']) applyText(k, null);
  assert.ok(WISHES.length > 5 && INTRO_LINES.length >= 3);
  assert.equal(cleanValue('list', ['a', 3, 'b']).length, 2); assert.equal(cleanValue('str', 'x'.repeat(900)).length, 600);
  const S = summary(); assert.ok(S.find(s => s.id === 'luna').story > 5 && S.some(s => s.low));
  assert.match(label(R.find(e => e.key === 'npc.luna.chat')), /Conversations/);
});
