// 27/11 (lot 5 du patch 0.3.0, [1], demande de l'utilisateur) : chaque chantier (cabane, grange, poulailler…) affiche, pour chaque
// matériau, ce qu'il faut en tout, ce qu'il reste à mettre et ce qu'on a sur soi — en solo comme à plusieurs. Logique pure.
import { COOP_NEED, coopSite } from './coopjob.js';
export function siteRows(need, have = {}, inv = {}) {
  return Object.entries(need).map(([k, n]) => { const put = Math.min(n, have[k] || 0); return { k, need: n, put, left: n - put, bag: inv[k] || 0 }; });
}
// Chantier du poulailler (Harry) tout près du joueur ? Renvoie ses lignes, sinon null.
export function coopNear(S) {
  const J = S.coopJob; if ((S.scene || 'farm') !== 'farm' || !J || J.done) return null;
  const c = coopSite(); if (S.x < c.x0 - 2 || S.x > c.x1 + 3 || S.y < c.y0 - 2 || S.y > c.y1 + 3) return null;
  return { n: 'Le poulailler', rows: siteRows(COOP_NEED, J, S.inv) };
}
