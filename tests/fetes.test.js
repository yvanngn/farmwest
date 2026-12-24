// 04/12 (patch 0.7) : les fêtes de l'année
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FETES, feteDuJour, feteEnCours, tirage, participants, noelResultat, halloweenDevine, plageResultat, ouvrirPochette, placeFete, regleDuMaire, decorsIci, JEUX_PRETS, NB_MONSTRES } from '../src/systems/fetes.js';

const jeu = (S = {}) => { const inv = {}; return { S: { year: 1, season: 3, day: 25, minute: 1000, money: 0, inv, scene: 'ranch', ...S }, rnd: Math.random, npcs: {}, bus: { emit() {} } }; };
test('04/12 : calendrier (Noël 25 hiver, Halloween 30 automne, plage 28 été) et heures', () => {
  assert.equal(feteDuJour({ season: 3, day: 25 }), 'noel'); assert.equal(feteDuJour({ season: 2, day: 30 }), 'halloween'); assert.equal(feteDuJour({ season: 1, day: 28 }), 'plage');
  assert.equal(feteEnCours({ season: 2, day: 30, minute: 600 }), null); assert.equal(feteEnCours({ season: 2, day: 30, minute: 1200 }), 'halloween');
  assert.equal(feteDuJour({ season: 0, day: 28 }), 'fleurs'); assert.deepEqual(FETES.fleurs.scenes, ['town', 'ranch', 'quartier']);
});
test('04/12 : le tirage change d’une année à l’autre mais reste le même pour tous la même année', () => {
  const P = participants(), a = tirage({ year: 1 }, 'noel'), b = tirage({ year: 1 }, 'noel');
  assert.deepEqual(a, b); assert.equal(a.jeux.length, 2); assert.ok(a.jeux.every(j => JEUX_PRETS.includes(j)));
  const ans = new Set([1, 2, 3, 4, 5, 6].map(y => tirage({ year: y }, 'noel').jeux.join())); assert.ok(ans.size > 1);
  const h = tirage({ year: 2 }, 'halloween', P); assert.equal(Object.keys(h.costumes).length, NB_MONSTRES); assert.equal(new Set(Object.values(h.costumes)).size, NB_MONSTRES);
  const p = tirage({ year: 3 }, 'plage'); assert.ok(p.concours.length >= 1 && p.concours.length <= 2);
});
test('07/12 : tous les habitants viennent aux fêtes (Lony seulement une fois arrivé) et à la fête d’accueil', async () => {
  const P = participants(null, { year: 1, season: 1, day: 28, xp: 0 });
  for (const id of ['hailey', 'suzie', 'sara', 'myst', 'jade', 'rouky', 'lilly', 'ed', 'ivan']) assert.ok(P.includes(id), id);
  assert.ok(!P.includes('lony') && !P.includes('chef'));
  assert.ok(placeFete({ year: 1, season: 1, day: 28, minute: 700, scene: 'plage' }, 'hailey'), 'Hailey à la fête de la plage');
  const { SPOTS } = await import('../src/systems/fete.js');
  for (const id of ['sara', 'gerald', 'mikou', 'michou', 'ivan', 'mary', 'lilly']) assert.ok(SPOTS[id], id + ' à la fête d’accueil');
});
test('04/12 : Noël : un petit lot par victoire, pochette et 100 $ contre tout le monde', () => {
  const g = jeu(), P = ['a', 'b'];
  assert.ok(noelResultat(g, 'a', true, P)); assert.equal(noelResultat(g, 'a', true, P), null, 'une fois par habitant');
  assert.equal(noelResultat(g, 'b', false, P), null); const r = noelResultat(g, 'b', true, P);
  assert.ok(r.pochette && g.S.inv.pochette_surprise === 1 && g.S.money === 100);
  const o = ouvrirPochette(g, () => 0); assert.equal(o.objets.length, 4); assert.equal(g.S.money, 200); assert.ok(!g.S.inv.pochette_surprise);
});
test('04/12 : Halloween : deviner qui est derrière le costume ; les 5 : pochette', () => {
  const g = jeu({ season: 2, day: 30, minute: 1200 }), C = { a: 'zombie', b: 'vampire' };
  assert.equal(halloweenDevine(g, 'a', 'b', C), 'faux'); assert.equal(halloweenDevine(g, 'a', 'a', C), 'grille', 'un seul essai par monstre');
  assert.equal(halloweenDevine(g, 'b', 'b', C), 'juste'); assert.equal(g.S.inv.bonbons, 1); assert.equal(halloweenDevine(g, 'b', 'b', C), 'deja');
  const g2 = jeu({ season: 2, day: 30, minute: 1200 }); halloweenDevine(g2, 'a', 'a', C); assert.equal(halloweenDevine(g2, 'b', 'b', C), 'tous'); assert.equal(g2.S.inv.pochette_surprise, 1);
});
test('04/12 : plage : une pochette par concours gagné ; habitants placés à la fête ; règle du Maire une fois ; décors', () => {
  const g = jeu({ season: 1, day: 28, minute: 700, scene: 'plage' });
  assert.ok(plageResultat(g, 'reflexe', true)); assert.ok(!plageResultat(g, 'reflexe', true));
  const p = placeFete(g.S, participants()[0]); assert.equal(p.scene, 'plage');
  assert.ok(regleDuMaire(g).length >= 2); assert.equal(regleDuMaire(g), null);
  assert.ok(decorsIci(g.S).length > 0);
  const n = jeu({ season: 3, day: 25, minute: 1000, scene: 'ranch' }); assert.ok(decorsIci(n.S).some(d => d.e === '🎄'));
});

test('04/12 : fête des fleurs : 100 trous (un seul gros lot), Jade cachée dans une des 3 zones, trouvée = pochette', async () => {
  const { trousFleurs, creuserTrou, cacheJade, jadeCachee, fetesTalk, etat } = await import('../src/systems/fetes.js');
  const g = jeu({ season: 0, day: 28, minute: 700, scene: 'ranch' }), T = trousFleurs(g.S);
  assert.equal(T.length, 100); assert.equal(T.filter(t => t.gros).length, 1); assert.deepEqual(T, trousFleurs(g.S), 'les mêmes toute la journée');
  const t = T.find(o => o.sc === 'ranch'); g.S.scene = 'ranch'; assert.ok(creuserTrou(g, t.x, t.y)); assert.equal(creuserTrou(g, t.x, t.y), null, 'un trou se fouille une fois');
  const gros = T.find(o => o.gros); g.S.scene = gros.sc; const m0 = g.S.money; assert.equal(creuserTrou(g, gros.x, gros.y), 'gros'); assert.ok(g.S.money > m0);
  const J = cacheJade(g.S); assert.ok(['town', 'ranch', 'quartier'].includes(J.scene)); assert.ok(jadeCachee(g.S, 'jade'));
  g.S.scene = J.scene; let dit = null; assert.ok(fetesTalk(g, 'jade', { scene: J.scene, name: 'Jade' }, l => { dit = l; }));
  assert.ok(etat(g.S, 'fleurs').jade && !jadeCachee(g.S, 'jade') && g.S.inv.pochette_surprise >= 1);
});

test('04/12 : ticket à gratter (10 $ chez Michou) et fléchettes au tirage de Noël', async () => {
  const { tirerGain, gratter, TICKET_LOTS } = await import('../src/systems/grattage.js');
  const { ITEMS } = await import('../src/data/items.js'); const { SHOPS } = await import('../src/data/shops.js');
  assert.equal(ITEMS.ticket_gratter.buy, 10); assert.ok(SHOPS.stall.sells.includes('ticket_gratter'));
  assert.ok(Math.abs(TICKET_LOTS.reduce((a, [, p]) => a + p, 0) - 1) < 1e-9);
  assert.equal(TICKET_LOTS.find(([v]) => v === 500)[1], .01, '500 $ : 1 %');
  let k = 3; const r = () => (k = (k * 9301 + 49297) % 233280) / 233280, vus = new Set();
  for (let i = 0; i < 5000; i++) vus.add(tirerGain(r)); assert.deepEqual([...vus].sort((a, b) => a - b), [0, 5, 10, 30, 50, 100, 500]);
  const g = { S: { money: 0, inv: { ticket_gratter: 1 } }, bus: { emit() {} } }; const v = gratter(g, () => .005);
  assert.equal(v, 500); assert.equal(g.S.money, 500); assert.equal(gratter(g), null, 'plus de ticket');
  assert.ok(JEUX_PRETS.includes('flechettes'));
});

test('24/12 : en solo, pas de défis de Noël contre les habitants (à plusieurs, oui)', async () => {
  const { fetesTalk, scenesDe } = await import('../src/systems/fetes.js');
  const { makeGame } = await import('./helpers.js');
  for (const mode of ['solo', 'multi']) {
    const { g, S } = makeGame({ state: { season: 3, day: 25, minute: 19 * 60, scene: 'town', game: { mode } } });
    const id = participants(g.npcs, S)[0], n = { ...g.npcs[id], scene: scenesDe('noel')[0] }; let dit = null;
    const r = fetesTalk(g, id, n, (l, o) => { dit = o; });
    if (mode === 'solo') assert.ok(!r || !(dit && dit.choices), 'pas de choix de jeu en solo'); else assert.ok(r && dit && dit.choices);
  }
});
