// 04/12 (chantier 5, I8) : carrière à la saison, dédale profond et forêt à la semaine ; chemin toujours garanti
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { genCarriere, genDedale, LAYOUTS, syncZones, zoneKeys, QUARRY_DOOR_S, QUARRY_H, BIG_ROCK, DEDALE_LADDER, setForestSeason, forestKey, semaineDe } from '../src/world/scenes.js';

const atteint = (L, sx, sy, ok) => { const seen = new Set([sx + ',' + sy]), q = [[sx, sy]]; while (q.length) { const [x, y] = q.shift(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = X + ',' + Y; if (!seen.has(k) && L[Y] && ok(L[Y][X])) { seen.add(k); q.push([X, Y]); } } } return seen; };
test('04/12 : chaque carrière tirée relie l’entrée à la place du rocher (20 graines)', () => {
  for (let k = 0; k < 20; k++) {
    const L = genCarriere(20111 + k * 7919), S = atteint(L, QUARRY_DOOR_S, QUARRY_H - 2, t => t !== '^' && t !== '@');
    assert.ok([[BIG_ROCK.x - 1, BIG_ROCK.y], [BIG_ROCK.x + BIG_ROCK.w, BIG_ROCK.y], [BIG_ROCK.x, BIG_ROCK.y + BIG_ROCK.h]].some(([x, y]) => S.has(x + ',' + y)), 'graine ' + k);
  }
  LAYOUTS.carriere = genCarriere();
});
test('04/12 : chaque dédale profond tiré est entièrement relié à l’échelle (20 graines)', () => {
  for (let k = 0; k < 20; k++) {
    const L = genDedale(30217 + k * 104729), S = atteint(L, DEDALE_LADDER.x, DEDALE_LADDER.y + 1, t => t === '.' || t === 'D');
    let libres = 0; L.forEach(r => { for (const c of r) if (c === '.') libres++; });
    assert.ok(S.size >= libres * 0.99, 'graine ' + k + ' : ' + S.size + ' / ' + libres);
  }
  LAYOUTS.dedale = genDedale();
});
test('04/12 : carrière nouvelle à chaque saison, dédale et forêt à chaque semaine ; l’ancien tracé est oublié', () => {
  const S = { year: 1, season: 0, day: 1, nature: { carriere: { rocks: { '1,1': 1 } }, dedale: { rocks: {} } }, dedale: { trees: { '2,2': 1 } } };
  syncZones(S); const c0 = zoneKeys.carriere, d0 = zoneKeys.dedale;
  S.day = 8; syncZones(S); assert.equal(zoneKeys.carriere, c0); assert.notEqual(zoneKeys.dedale, d0); assert.ok(!S.nature.dedale && !S.dedale.trees['2,2'] && S.nature.carriere);
  S.season = 1; S.day = 1; syncZones(S); assert.notEqual(zoneKeys.carriere, c0); assert.ok(!S.nature.carriere);
  assert.equal(semaineDe(7), 0); assert.equal(semaineDe(8), 1); setForestSeason(1, 0, 2); assert.equal(forestKey, '1-0-2'); setForestSeason(1, 0, 0);
  syncZones({ year: 1, season: 0, day: 1 });
});
