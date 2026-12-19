// 19/12 : histoires de Luna (télégraphe, terrain) et de Franck (rendez-vous derrière la banque, Manu, allié en combat)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lunaTalk, franckTalk, telegrapheTalk, lunaFranckTick, rdvSpot, rdvIci, franckAllie } from '../src/systems/lunafranck.js';
import { RDV } from '../src/data/lunafranck.js';
import { isSolid } from '../src/world/map.js';

test('19/12 : Luna répare son télégraphe, commande livrée le lendemain ; le télégramme donne l’indice à Franck', () => {
  const said = [], S = { inv: {}, money: 1000, day: 1, season: 0, year: 1, scene: 'farm', minute: 600 }, g = { S, bus: { emit: () => {} } }, say = (l, o) => said.push({ l, o });
  assert.equal(lunaTalk(g, say, 2), false);
  assert.ok(lunaTalk(g, say, 3)); assert.ok(lunaTalk(g, say, 5), 'elle demande du cuivre'); assert.equal(lunaTalk(g, say, 5), false);
  S.inv.copper_ore = 6; assert.ok(lunaTalk(g, say, 5)); assert.ok(S.luna.fait.repare);
  telegrapheTalk(g, say); said.at(-1).o.onChoose(0); assert.equal(S.money, 650); S.day++; lunaFranckTick(g); assert.equal(S.inv.ruby, 1);
  assert.ok(lunaTalk(g, say, 8)); assert.ok(S.franck.indice, 'le télégramme sert d’indice');
  assert.ok(lunaTalk(g, say, 10)); assert.ok(S.luna.fait.terrain);
  assert.ok(lunaTalk(g, say, 10), 'elle demande de l’aide pour sa maison'); Object.assign(S.inv, { wood: 120, stone: 60, iron_ore: 10, tissu: 6 }); assert.ok(lunaTalk(g, say, 10)); assert.ok(S.luna.fait.maison && !S.inv.wood);
});

test('19/12 : Franck — rendez-vous hebdomadaire derrière la banque, puis Manu, puis il devient allié', () => {
  const said = [], S = { inv: {}, day: 1, season: 0, year: 1, scene: 'town', minute: 600 }, g = { S, bus: { emit: () => {} } }, say = l => said.push(l);
  assert.ok(franckTalk(g, say, 3)); assert.ok(franckTalk(g, say, 5)); assert.ok(S.franck.indice);
  assert.equal(franckTalk(g, say, 8), false, 'il attend qu’on ait trouvé le papier');
  const p = rdvSpot(); assert.ok(!isSolid({ scene: 'town', objs: {} }, p.x, p.y), 'le rendez-vous est sur une case libre');
  S.x = p.x + .5; S.y = p.y + .6; assert.equal(rdvIci(S), false, 'pas le bon jour');
  while ((S.day - 1) % 7 !== RDV.jour) S.day++; S.minute = RDV.de + 10; assert.equal(lunaFranckTick(g), 'papier');
  assert.ok(franckTalk(g, say, 8)); assert.ok(franckTalk(g, say, 10)); assert.ok(franckAllie(S));
});
