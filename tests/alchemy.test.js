import test from 'node:test'; import assert from 'node:assert';
import { lunaTalk, drinkPotion, buffTick, POTION_MS } from '../src/systems/alchemy.js';
import { levelMails, openMailbox } from '../src/systems/mail.js';
const mk = () => { const ev = []; return { S: { inv: {}, recipes: [], hp: 100, maxHp: 100 }, bus: { emit: (e, d) => { ev.push([e, d]); if (d && d.onEnd) d.onEnd(); } }, ev }; };
test('niveau 9 : courrier de Luna, recette, potions cumulables 15 min', () => {
  const g = mk(), n = { name: 'Luna' };
  assert.equal(lunaTalk(g, n), false);
  levelMails(g, 8); assert.ok(!g.S.mail.luna);
  levelMails(g, 9); let r; for (let i = 0; i < 9 && r !== 'luna'; i++) r = openMailbox(g); assert.equal(r, 'luna');
  assert.equal(lunaTalk(g, n), true); assert.ok(g.S.recipes.includes('potion_vie'));
  assert.equal(lunaTalk(g, n), false);
  drinkPotion(g, 'potion_vie'); drinkPotion(g, 'potion_vie');
  assert.equal(g.S.maxHp, 140); assert.equal(g.S.hp, 140);
  buffTick(g, POTION_MS - 1); assert.equal(g.S.maxHp, 140);
  buffTick(g, 2); assert.equal(g.S.maxHp, 100); assert.equal(g.S.hp, 100); assert.equal(g.S.buffs.length, 0);
});
