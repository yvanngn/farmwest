// 04/12 (chantier 4 « ergonomie », lot U1) : le tutoriel vérifié. Le robot joueur (vrais systèmes du jeu, sans navigateur) joue
// les 3 premières semaines avec plusieurs profils et graines ; on écoute tout ce que le jeu lui dit (conseils, messages) et on
// regarde, pour chaque « première fois » :
//   - OUTILS : chaque outil obtenu a-t-il eu son conseil (tooltuto) ?
//   - SEMAINE DU MAIRE : chaque objectif des 7 lettres est-il atteint, quel jour, par quelle part des parties ? (jamais = bloquant ?)
//   - QUÊTES PRINCIPALES : étapes atteintes et jour ; étape qui traîne bien plus que les autres (mur) ;
//   - CONSEILS : textes qui ne parlent que du doigt (✋, glisser, rester appuyé) sans dire quoi faire au clavier et à la souris.
// Sortie : docs/TUTORIEL.md. Rien ici n'est chargé par le jeu. Usage : node tools/tuto.mjs [parties par profil] [jours]
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { playGame } from './lib/joueur-core.mjs';
import { ROOT } from './lib/chrome.mjs';
import { WEEK1, goalsOf } from '../src/systems/week1.js';
import { OUTILS_TXT } from '../src/data/outils.js';
import { toolsOwned, nextToolTuto } from '../src/systems/tooltuto.js';
import { QUESTS, questVisible, questProgress } from '../src/systems/quests.js';
import { MSG } from '../src/data/messages.js';

const N = +process.argv[2] || 5, JOURS = +process.argv[3] || 21, PROFILS = ['tranquille', 'moyen', 'decouvreur'];
const parties = [];
for (const profil of PROFILS) for (let seed = 1; seed <= N; seed++) {
  const P = { profil, seed, conseils: [], outils: {}, buts: {}, etapes: {} };
  playGame({ days: JOURS, seed, profil,
    ecoute: g => g.bus.on('say', d => { if (d && d.name === 'Conseil') P.conseils.push({ j: 0, t: (d.lines || []).join(' ') }); }),
    chaqueJour: (g, j) => {
      const S = g.S;
      for (const id of toolsOwned(S)) P.outils[id] ??= { j, tuto: false };
      for (let id; (id = nextToolTuto(S));) if (P.outils[id]) P.outils[id].tuto = true;   // ce que fait la boucle du jeu (main.js) : un conseil par nouvel outil
      for (const id of Object.keys(S.tools || {})) if (!['hand', 'hidden'].includes(id) && S.tools[id] > 0 && !OUTILS_TXT.aide[id]) (P.sansAide ||= new Set()).add(id);
      for (const id of Object.keys(S.toolTuto || {})) if (P.outils[id]) P.outils[id].tuto = true;
      for (let i = 0; i < WEEK1.length; i++) goalsOf(S, i).forEach((x, k) => { if (x.ok) P.buts[i + '.' + k] ??= j; });
      for (const id of Object.keys(QUESTS)) { if (!QUESTS[id].main || !questVisible(S, id)) continue; const { done } = questProgress(S, id); QUESTS[id].steps.forEach((st, k) => { if (done[k]) P.etapes[id + '.' + k] ??= j; }); }
    } });
  parties.push(P); process.stdout.write('.');
}
console.log('');

const med = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const pct = (n, d) => Math.round(100 * n / d) + ' %';
const L = ['# Tutoriel vérifié (chantier 4, lot U1)', '', `Généré par \`node tools/tuto.mjs ${N} ${JOURS}\` le ${new Date().toLocaleDateString('fr-FR')} : le robot joueur (vrais systèmes du jeu), ${PROFILS.length} profils × ${N} parties × ${JOURS} jours.`, 'Limite : le robot lit chaque dialogue jusqu’au bout et connaît le jeu ; il mesure ce qui est **faisable** et **quand**, pas ce qu’un joueur comprend. Le profil « découvreur » ignore les quêtes exprès : un objectif à 67 % = fait par les deux autres profils.', ''];
const pb = [];

// Outils
L.push('## Outils : un conseil à chaque nouvel outil', '', '| Outil | Obtenu (parties) | Jour médian | Conseil donné |', '|---|---|---|---|');
for (const id of Object.keys(OUTILS_TXT.aide)) {
  const ps = parties.filter(p => p.outils[id]), tuto = ps.filter(p => p.outils[id].tuto).length;
  L.push(`| ${id} | ${pct(ps.length, parties.length)} | ${med(ps.map(p => p.outils[id].j)) ?? '—'} | ${ps.length ? pct(tuto, ps.length) : '—'} |`);
  if (ps.length && tuto < ps.length) pb.push([3, `Outil ${id} : obtenu sans conseil dans ${ps.length - tuto} partie(s)`]);
}
const sansAide = new Set(parties.flatMap(p => [...(p.sansAide || [])]));
if (sansAide.size) pb.push([3, `Outils sans texte d’aide (donc sans conseil) : ${[...sansAide].join(', ')}`]);
// Semaine du Maire
L.push('', '## Semaine du Maire : chaque objectif', '', '| Lettre | Objectif | Atteint | Jour médian |', '|---|---|---|---|');
WEEK1.forEach((Lt, i) => Lt.goals.forEach((x, k) => {
  const js = parties.map(p => p.buts[i + '.' + k]).filter(v => v != null);
  L.push(`| ${i + 1} | ${x.t} | ${pct(js.length, parties.length)} | ${med(js) ?? '—'} |`);
  if (!js.length) pb.push([3, `Semaine du Maire, lettre ${i + 1} : « ${x.t} » jamais atteint (bloquant, ou hors de portée du robot ?)`]);
  else if (js.length < parties.length * 0.5) pb.push([2, `Semaine du Maire, lettre ${i + 1} : « ${x.t} » atteint dans ${pct(js.length, parties.length)} des parties seulement`]);
}));
// Quêtes principales
L.push('', '## Quêtes principales : étapes', '', '| Quête | Étape | Atteinte | Jour médian |', '|---|---|---|---|');
for (const id of Object.keys(QUESTS)) {
  const q = QUESTS[id]; if (!q.main) continue;
  let prev = null;
  q.steps.forEach((st, k) => {
    const js = parties.map(p => p.etapes[id + '.' + k]).filter(v => v != null), m = med(js);
    L.push(`| ${q.n} | ${st.t} | ${pct(js.length, parties.length)} | ${m ?? '—'} |`);
    if (m != null && prev != null && m - prev >= 7) pb.push([2, `Quête « ${q.n} » : « ${st.t} » arrive ${m - prev} jours après l’étape d’avant (mur ?)`]);
    if (m != null) prev = m;
  });
}
// Conseils au doigt seulement
const textes = [...Object.values(OUTILS_TXT.aide)];
const walk = o => { if (typeof o === 'string') textes.push(o); else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
walk(MSG);
const doigt = /appuie sur ✋|reste appuyé|glisse le doigt|\btouche (l’écran|un|une|le|la)\b/i, clavier = /clavier|souris|cliqu|clic|Espace|Entrée/i;
const seuls = [...new Set(textes.filter(t => doigt.test(t) && !clavier.test(t)))];
L.push('', '## Conseils qui ne parlent que du doigt', '', `${seuls.length} textes disent « appuie sur ✋ », « glisse le doigt »… sans dire quoi faire à la souris ou au clavier. Au clavier, l’action ✋ se fait avec **Espace** (main.js).`, '', ...seuls.slice(0, 40).map(t => '- ' + t.replace(/\s+/g, ' ').slice(0, 160)));
if (seuls.length) pb.push([2, `${seuls.length} conseils ne parlent que du doigt`]);

pb.sort((a, b) => b[0] - a[0]);
L.splice(5, 0, '## Problèmes', '', ...(pb.length ? pb.map(([g, t]) => `- ${'●'.repeat(g)} ${t}`) : ['Aucun.']), '');
writeFileSync(join(ROOT, 'docs/TUTORIEL.md'), L.join('\n') + '\n');
console.log(`${parties.length} parties, ${pb.length} problèmes → docs/TUTORIEL.md`);
