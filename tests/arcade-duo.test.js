import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newMatch, step, snapshot, applySnapshot, pickHost, WAIT_MS, FH, attack } from '../src/systems/brawl.js';

// 26/11 (demande de l'utilisateur) : Farm Ball à deux sur la borne — chaque joueur avec 2 bots ; l'hôte fait tourner le match.
const seeded = (s = 1) => () => (s = (s * 16807) % 2147483647) / 2147483647;
test('26/11 : à deux — le 2e joueur commande le premier rouge, ses 2 coéquipiers restent des bots', () => {
  const G = newMatch('prairie', seeded(), { duo: true });
  assert.deepEqual(G.bs.filter(b => b.human || b.human2).map(b => [b.id, b.team]), [[0, 0], [3, 1]], 'un humain par équipe');
  assert.equal(G.bs.filter(b => b.team === 1 && !b.human2).length, 2, 'deux bots avec lui');
  const y0 = G.bs[3].y; for (let i = 0; i < 20; i++) step(G, 1 / 30, {}, { mx: 0, my: 1 });
  assert.ok(G.bs[3].y > y0 + .5, 'il avance selon les gestes du 2e joueur');
  const solo = newMatch('prairie', seeded()); assert.equal(solo.bs.some(b => b.human2), false, 'en solo : que des bots en face');
});
test('26/11 : l’état envoyé au 2e joueur se recopie à l’identique (positions, ballon, score, tirs)', () => {
  const H = newMatch('canyon', seeded(3), { duo: true }), Gu = newMatch('canyon', () => .5, { duo: true });
  for (let i = 0; i < 90; i++) step(H, 1 / 30, { mx: .3, my: -1 }, { mx: -.2, my: 1 });
  attack(H, H.bs[0], 0, -1); H.score = [1, 0];
  assert.ok(applySnapshot(Gu, JSON.parse(JSON.stringify(snapshot(H)))), 'passe par le réseau (JSON)');
  for (let i = 0; i < 6; i++) { assert.ok(Math.abs(Gu.bs[i].x - H.bs[i].x) < .01 && Math.abs(Gu.bs[i].y - H.bs[i].y) < .01, 'joueur ' + i); }
  assert.ok(Math.abs(Gu.ball.x - H.ball.x) < .01); assert.deepEqual(Gu.score, [1, 0]); assert.equal(Gu.shots.length, H.shots.length);
  assert.ok(JSON.stringify(snapshot(H)).length < 1500, 'message léger');
});
test('26/11 : la victoire est vue du bon côté chez chacun', () => {
  const H = newMatch('ranch', seeded(), { duo: true }), Gu = newMatch('ranch', () => .5, { duo: true });
  H.ball.holder = null; H.ball.x = 7.5; H.ball.y = FH - .05; step(H, 1 / 30);   // but des rouges
  H.pause = 0; H.ball.holder = null; H.ball.x = 7.5; H.ball.y = FH - .05; step(H, 1 / 30);
  assert.equal(H.winner, 1); assert.equal(H.over, 'lose', 'l’hôte (bleu) a perdu');
  applySnapshot(Gu, snapshot(H)); assert.equal(Gu.over, 'win', 'le 2e joueur (rouge) a gagné');
});
test('26/11 : mise en relation — on rejoint celui qui attend depuis le plus longtemps ; égalité : le plus petit identifiant', () => {
  const now = 100000, L = { b: { since: now - 3000, t: now - 100 }, c: { since: now - 9000, t: now - 200 }, old: { since: now - 99999, t: now - WAIT_MS - 1 } };
  assert.equal(pickHost(L, 'a', now), 'c', 'c attend depuis plus longtemps ; « old » ne s’annonce plus');
  assert.equal(pickHost({ z: { since: 5, t: now }, y: { since: 5, t: now } }, 'a', now), 'y');
  assert.equal(pickHost({ a: { since: 1, t: now } }, 'a', now), null, 'jamais soi-même');
});
test('26/11 : match complet à deux (hôte + 2e joueur reliés par un faux réseau à 10 Hz, gestes retournés)', () => {
  const H = newMatch('canyon', seeded(9), { duo: true }), Gu = newMatch('canyon', () => .5, { duo: true });   // (chemin dégagé sous le 2e joueur)
  let net = [], guestIn = { mx: 0, my: 0 }, t = 0, last = -1;
  // le 2e joueur voit le terrain retourné : il pousse « vers le haut » de SON écran (my = -1) → envoyé retourné (my = +1)
  const y0 = H.bs[3].y;
  for (; t < 1.5 && H.winner == null; t += 1 / 30) {
    if (Math.floor(t * 10) !== last) { last = Math.floor(t * 10); net.push(JSON.stringify(snapshot(H))); guestIn = { mx: -0, my: -(-1) }; }
    step(H, 1 / 30, {}, guestIn);
    while (net.length) applySnapshot(Gu, JSON.parse(net.shift()));
  }
  assert.ok(Gu.bs[3].y > y0 + 1.5, 'le 2e joueur a bien avancé vers le but bleu (en bas du terrain) : ' + y0.toFixed(1) + ' → ' + Gu.bs[3].y.toFixed(1));
  assert.ok(Math.abs(Gu.bs[3].y - H.bs[3].y) < 1, 'chez lui, sa position suit celle de l’hôte');
});
