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

test('27/11 (soir) : textes nouveaux 🆕 — validés par la liste du dépôt, ou à la main en jeu, ou écrits par l’utilisateur', async () => {
  const { isNewText, markMine, setValidated, validatedList, newCount, applyAll, VALID_KEY } = await import('../src/systems/texts.js');
  const { WISHES } = await import('../src/systems/wishes.js');
  setValidated([]);
  const n0 = newCount(); assert.ok(n0 > 0, 'il y a des textes à valider');
  const { INTRO_LINES } = await import('../src/data/npcs.js'); assert.equal(isNewText(INTRO_LINES[0]), false, 'un texte déjà relu (liste du dépôt) n’est pas 🆕');
  const t = WISHES.find(isNewText); assert.ok(t, 'les prédictions de Claude sont 🆕');
  markMine(t); assert.equal(isNewText(t), false); assert.equal(newCount(), n0 - 1);
  const saved = validatedList(); setValidated([]); assert.ok(isNewText(t)); applyAll({ [VALID_KEY]: saved }); assert.equal(isNewText(t), false, 'validation gardée en base et rechargée');
  setValidated([]);
});

// 28/11 : tutoriel et explications modifiables dans l'éditeur
test('les textes de tutoriel (AIDE et conseils) sont dans le registre et modifiables', async () => {
  const { AIDE } = await import('../src/data/aide.js');
  const e = registry().find(x => x.key === 'txt.AIDE.plantTip'); assert.ok(e, 'AIDE.plantTip dans le registre');
  assert.equal(e.group, 'Tutoriel et explications');
  const old = AIDE.plantTip; applyText('txt.AIDE.plantTip', 'Nouveau texte de test'); assert.equal(AIDE.plantTip, 'Nouveau texte de test'); applyText('txt.AIDE.plantTip', old);
  assert.ok(registry().some(x => x.key === 'txt.NIGHT_TIP' && x.group === 'Tutoriel et explications'));
});
