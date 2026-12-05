import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGame, seq } from './helpers.js';
import { act } from '../src/systems/actions.js';
import { pickFish, zoneAt, fishTick, hook, nibbling, BITE_WINDOW, WAIT } from '../src/systems/fishing.js';
import { coldTick } from '../src/systems/cold.js';
import { FISH, EAU_DOUCE } from '../src/data/fish.js';
import { ITEMS } from '../src/data/items.js';
import { SCENES, LAYOUTS } from '../src/world/scenes.js';
import { isPond } from '../src/world/map.js';
import { donnerPoissons, poissonsSerie } from '../src/systems/rouky.js';
import { questProgress } from '../src/systems/quests.js';

const pond = () => { for (let y = 0; y < 36; y++) for (let x = 0; x < 48; x++) if (isPond(x, y)) return [x, y]; };

test('04/12 : chaque eau a ses poissons, chaque saison les siens, et un poisson cher et très rare', () => {
  for (const z of ['etang', 'riviere', 'lac', 'mer', 'port']) {
    const ici = FISH.filter(f => f.zones.includes(z));
    for (let s = 0; s < 4; s++) assert.ok(ici.filter(f => f.seasons.includes(s)).length >= 2, `${z}, saison ${s}`);
    assert.ok(ici.some(f => f.w <= .6 && f.p >= 220), `${z} : un poisson rare et cher`);
  }
  for (const f of FISH) { assert.ok(ITEMS[f.id].eat.e > 0 && ITEMS[f.id].eat.h > 0, f.id + ' se mange'); assert.equal(f.serie, 1); }
  assert.ok(FISH.filter(f => f.zones.some(z => EAU_DOUCE.includes(z))).every(f => f.zones.every(z => EAU_DOUCE.includes(z))), 'pas de poisson de mer en eau douce');
  const S = { season: 3, minute: 1300 };
  assert.equal(pickFish(S, 'lac', .999).id, 'lotte_bleue', 'la nuit en hiver, au lac gelé');
  S.minute = 200; assert.equal(pickFish(S, 'etang', .5), null, 'rien à 3h du matin');
  assert.equal(zoneAt({ scene: 'port' }, ...(() => { const L = LAYOUTS.port; for (let y = 0; y < L.length; y++) { const x = L[y].indexOf('w'); if (x >= 0) return [x, y]; } })()), 'port');
  assert.equal(zoneAt({ scene: 'town' }, ...(() => { const L = LAYOUTS.town; for (let y = 0; y < L.length; y++) { const x = L[y].indexOf('w'); if (x >= 0) return [x, y]; } })()), 'riviere');
});

test('04/12 : pêche façon WoW — attendre que le bouchon plonge, ferrer dans la seconde : plus on est rapide, plus il est gros', () => {
  const [px, py] = pond();
  const { g, S, clock } = makeGame({ rnd: seq(.1), state: { tools: { rod: 1 }, sel: 'rod', season: 0, minute: 600, inv: {} } });
  assert.equal(zoneAt(S, px, py), 'etang');
  assert.equal(act(g, px, py), 'cast'); const F = g.fishing; assert.equal(F.phase, 'wait');
  assert.ok(F.bite - F.t0 >= WAIT[0] && F.bite - F.t0 <= WAIT[1], 'attente de 4 à 13 s');
  clock.t = F.bite + 1; assert.equal(fishTick(g), 'bite');
  clock.t = F.bite + 50; assert.equal(act(g, px, py), 'win');
  const id = Object.keys(S.fishLog)[0], f = FISH.find(x => x.id === id);
  assert.equal(S.inv[id], 1); assert.ok(S.fishLog[id].best >= f.size[0] + .9 * (f.size[1] - f.size[0]), 'ferré très vite : un gros');
  assert.equal(questProgress(S, 'premierpoisson').cur, 1, 'quête « Mon premier poisson »');
});

test('04/12 : trop tôt (fausse touche, attente) ou trop tard = poisson perdu', () => {
  const [px, py] = pond();
  const { g, clock } = makeGame({ rnd: seq(.1), state: { tools: { rod: 1 }, sel: 'rod', season: 0, minute: 600 } });
  act(g, px, py); g.fishing.nibbles = [g.fishing.t0 + 2000]; clock.t = g.fishing.t0 + 2100;
  assert.ok(nibbling(g.fishing, clock.t)); assert.equal(hook(g), 'early'); assert.equal(g.fishing, null);
  act(g, px, py); clock.t = g.fishing.bite + 1; fishTick(g);
  clock.t += BITE_WINDOW + 10; assert.equal(fishTick(g), 'miss'); assert.equal(g.fishing, null);
});

test('04/12 : la collection de Rouky — une petite pochette (30 $) par nouvelle sorte, une seule fois', () => {
  const { g, S } = makeGame({ state: { tools: { rod: 1 }, inv: { gardon: 2, carpe: 1 }, money: 0 } });
  const lignes = []; assert.equal(donnerPoissons(g, l => lignes.push(...l)), 2);
  assert.equal(S.inv.petite_pochette, 2); assert.equal(S.inv.gardon, 1);
  assert.equal(donnerPoissons(g, () => {}), 0, 'déjà donné');
  assert.ok(poissonsSerie().length >= 30);
});

test('montagne gelée (au bout de la longue route, à l’est de la place) : grotte fermée, et le froid fait baisser la vie sans manteau', () => {
  assert.ok(SCENES.route.doors.some(d => d.to === 'montagne') && SCENES.rondpoint.doors.some(d => d.to === 'route'));
  assert.ok(!SCENES.quartier.doors.some(d => d.to === 'montagne'));
  assert.ok(SCENES.town.doors.some(d => d.to === 'route_plage') && SCENES.route_plage.doors.some(d => d.to === 'plage'), 'la cabane du pêcheur est au sud du centre-ville, par une route');
  const { g, S } = makeGame({ state: { scene: 'montagne', hp: 100, inv: {} } });
  let gy, gx; LAYOUTS.montagne.forEach((r, y) => { const x = r.indexOf('G'); if (x >= 0) { gx = x; gy = y; } });
  assert.equal(act(g, gx, gy), 'locked');
  for (let i = 0; i < 10; i++) coldTick(g, 1); assert.equal(S.hp, 90);
  S.inv.manteau = 1; coldTick(g, 5); assert.equal(S.hp, 90, 'au chaud avec le manteau');
});
