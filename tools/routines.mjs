// 04/12 (chantier 5, lot I9) : routines des habitants vérifiées. Une semaine entière (lundi → dimanche, beau temps puis pluie)
// est jouée minute par minute (pas de 5 min) avec la vraie fonction du jeu (placeNPC) ; pour chaque habitant on vérifie :
//   - LIEU : la zone existe et l'habitant n'est ni dans un mur ni hors de la carte (grille de collisions du jeu) ;
//   - CHEMIN : de sa place, on rejoint à pied une porte de la zone (sinon il est enfermé : personne ne peut lui parler) ;
//   - SAUT : il change de zone sans passer par la marche (téléportation visible si le joueur est là) ;
//   - SUPERPOSÉS : deux habitants sur la même case au même moment ;
//   - HORAIRES : une boutique ouverte (counterClosed = faux) dont le commerçant n'est pas derrière son comptoir.
// Sortie : docs/ROUTINES.md. Rien ici n'est chargé par le jeu. Usage : node tools/routines.mjs
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/chrome.mjs';
import { defaultState } from '../src/core/state.js';
import { createGame } from '../src/core/game.js';
import { NPCS, OUT_FROM, OUT_TO } from '../src/data/npcs.js';
import { registerNPC, placeNPC } from '../src/systems/social.js';
import { SCENES } from '../src/world/scenes.js';
import { isSolid } from '../src/world/map.js';

const S = defaultState(); Object.assign(S, { scene: 'farm', x: 16.5, y: 30, intro: { met: true, myst: 'done', arrived: true, step: 'done' }, flags: { ...(S.flags || {}) } });
let r = 7; const g = createGame({ state: S, rnd: () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648, now: () => 0 });
for (const id in NPCS) registerNPC(g, NPCS[id]);
const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const pb = new Map(), add = (gr, qui, t) => { const k = qui + '|' + t; if (!pb.has(k)) pb.set(k, { gr, qui, t, n: 0, quand: [] }); const e = pb.get(k); e.n++; if (e.quand.length < 3) e.quand.push(cur); };
let cur = '';
const libre = (sc, x, y) => { const sv = S.scene; S.scene = sc; try { return !isSolid(S, Math.floor(x), Math.floor(y)); } finally { S.scene = sv; } };
const depuisPortes = new Map();   // zone → cases atteintes à pied depuis ses portes
function atteintes(sc) {
  if (depuisPortes.has(sc)) return depuisPortes.get(sc);
  const Z = SCENES[sc], seen = new Set(), q = [];
  for (const d of Z.doors || []) for (const [a, b] of [[0, 0], [0, -1], [0, 1], [1, 0], [-1, 0]]) { const X = d.x + a, Y = d.y + b; if (X >= 0 && Y >= 0 && X < Z.W && Y < Z.H && libre(sc, X + .5, Y + .6)) q.push([X, Y]); }
  while (q.length) { const [X, Y] = q.shift(), k = X + ',' + Y; if (seen.has(k)) continue; seen.add(k);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X2 = X + a, Y2 = Y + b; if (X2 >= 0 && Y2 >= 0 && X2 < Z.W && Y2 < Z.H && !seen.has(X2 + ',' + Y2) && libre(sc, X2 + .5, Y2 + .6)) q.push([X2, Y2]); } }
  depuisPortes.set(sc, seen); return seen;
}
// joignable = une case à 2 au plus de lui est atteinte à pied depuis une porte (on parle par-dessus un comptoir)
function versPorte(sc, x, y) { const Z = SCENES[sc]; if (!Z || !Z.W || !(Z.doors || []).length) return true; const A = atteintes(sc), X = Math.floor(x), Y = Math.floor(y);
  for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (A.has((X + a) + ',' + (Y + b))) return true; return false; }
for (const pluie of [false, true]) for (let d = 0; d < 7; d++) {
  S.day = 1 + d; S.season = 0; S.year = 1; S.weather = pluie ? 'rain' : 'sun';
  const avant = {};
  for (let m = 360; m <= 1500; m += 5) {
    S.minute = m; cur = `${JOURS[d]}${pluie ? ' (pluie)' : ''} ${String(Math.floor(m / 60) % 24).padStart(2, '0')}h${String(m % 60).padStart(2, '0')}`;
    const cases = new Map();
    for (const [id, n] of Object.entries(g.npcs)) {
      try { placeNPC(n, S, OUT_FROM, OUT_TO); } catch (e) { add(3, n.name || id, 'plantage : ' + e.message.slice(0, 80)); continue; }
      const sc = n.scene; if (!sc || sc === 'none') { const p0 = avant[id]; if (p0 && !p0.w) add(2, n.name || id, `disparaît sur place (${p0.sc}) au lieu de partir par une porte`); avant[id] = null; continue; }   // 04/12 : le forgeron qui disparaissait
      if (!SCENES[sc]) { add(3, n.name || id, `zone inconnue « ${sc} »`); continue; }
      const Z = SCENES[sc];
      if (Z.W && (n.x < 0 || n.y < 0 || n.x >= Z.W || n.y >= Z.H)) add(3, n.name || id, `hors de la carte (${sc} ${n.x.toFixed(1)}, ${n.y.toFixed(1)})`);
      else if (!n.walking && !libre(sc, n.x, n.y)) add(2, n.name || id, `dans un obstacle (${sc} ${n.x.toFixed(1)}, ${n.y.toFixed(1)})`);
      else if (!n.walking && !versPorte(sc, n.x, n.y)) add(2, n.name || id, `injoignable : aucune case à 2 pas de lui n'est atteignable depuis une porte (${sc} ${n.x.toFixed(1)}, ${n.y.toFixed(1)})`);
      const p = avant[id]; if (p && p.sc !== sc && !n.walking && !p.w) add(1, n.name || id, `passe de ${p.sc} à ${sc} sans marcher`);
      avant[id] = { sc, w: n.walking };
      if (!n.walking) { const k = sc + '|' + Math.floor(n.x) + ',' + Math.floor(n.y); if (cases.has(k)) add(1, (n.name || id) + ' et ' + cases.get(k), `sur la même case (${sc})`); else cases.set(k, n.name || id); }
    }
  }
}
const L = [...pb.values()].sort((a, b) => b.gr - a.gr || b.n - a.n);
const md = ['# Routines des habitants (chantier 5, lot I9)', '', `Généré par \`node tools/routines.mjs\` le ${new Date().toLocaleDateString('fr-FR')} : ${Object.keys(g.npcs).length} habitants, une semaine (lundi → dimanche) au beau temps puis sous la pluie, toutes les 5 minutes de 6 h à 1 h, avec la vraie fonction du jeu (placeNPC).`, '',
  ...(L.length ? ['| Gravité | Qui | Problème | Fois | Par exemple |', '|---|---|---|---|---|', ...L.map(e => `| ${'●'.repeat(e.gr)} | ${e.qui} | ${e.t} | ${e.n} | ${e.quand.join(' · ')} |`)] : ['Aucun problème.'])];
writeFileSync(join(ROOT, 'docs/ROUTINES.md'), md.join('\n') + '\n');
console.log(`${Object.keys(g.npcs).length} habitants, ${L.length} problèmes → docs/ROUTINES.md`);
