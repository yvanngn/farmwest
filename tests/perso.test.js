import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newMatch, step, KICK, STOP_V } from '../src/systems/brawl.js';
import { EMOTES } from '../src/ui/emotes.js';
import { HERO_SKIN, HERO_EYE } from '../src/data/look.js';

// 26/11 (demande de l'utilisateur).
test('26/11 : smileys lapin et chat ajoutés', () => {
  assert.ok(EMOTES.includes('🐰') && EMOTES.includes('🐱'));
});
test('26/11 : la bulle d’un smiley n’a plus de fond (seul le chat garde sa bulle)', () => {
  const r = readFileSync(new URL('../src/render/renderer.js', import.meta.url), 'utf8');
  const i = r.indexOf('const emo = [...b.t]'); const seg = r.slice(i, i + 700);
  assert.match(seg, /const emo = \[\.\.\.b\.t\]\.length <= 2/);
  assert.ok(seg.includes('if (emo) {') && /if \(emo\)[\s\S]*?return;/.test(seg), 'un smiley est dessiné puis on sort avant le rectangle');
});
test('26/11 : couleurs de peau et d’yeux proposées', () => {
  assert.ok(HERO_SKIN.length >= 4 && HERO_EYE.length >= 4);
  for (const c of [...HERO_SKIN, ...HERO_EYE]) assert.match(c, /^#[0-9a-f]{6}$/i);
});
test('26/11 : le ballon roule puis s’arrête en douceur (pas net ni à vitesse constante)', () => {
  const G = newMatch('prairie', () => .5);
  // on chasse les bots pour mesurer le ballon seul
  for (const b of G.bs) b.ko = 999;
  G.ball.holder = null; G.ball.x = 7.5; G.ball.y = 12.5; G.ball.vx = 0; G.ball.vy = -KICK;
  const speeds = []; let dist = 0, py = G.ball.y;
  for (let t = 0; t < 60; t++) { step(G, 1 / 30); const v = Math.hypot(G.ball.vx, G.ball.vy); speeds.push(v); dist += Math.abs(G.ball.y - py); py = G.ball.y; }
  assert.ok(dist > 2.5, 'il roule sur une bonne distance (' + dist.toFixed(1) + ')');
  // la vitesse décroît de façon monotone, puis tombe à 0
  for (let i = 1; i < speeds.length; i++) assert.ok(speeds[i] <= speeds[i - 1] + 1e-6, 'la vitesse ne remonte pas');
  assert.equal(speeds.at(-1), 0, 'finit par s’arrêter');
  const mid = speeds.findIndex(v => v > 0 && v < KICK * .5);
  assert.ok(mid > 3, 'ralentissement progressif, pas un arrêt net');
});
