// 04/12 (chantier qualité, lot Q4) : robot « joueur ». Il joue une vraie partie, dans Node, avec les vrais systèmes du jeu :
// mêmes fonctions que les boutons et gestes du joueur (tente, couper, casser, réparer, parler, vendre, dormir…), mêmes
// règles (énergie, outils, niveaux, délais entre deux coups). Il ne marche pas : il se place à côté de sa cible (les trajets
// sont vérifiés par tests/acces.test.js). Les dialogues sont lus jusqu'au bout (comme si l'on touchait la bulle).
// But : finir la semaine du Maire, retaper la cabane et la grange, aider Remy, vendre à l'étal… et signaler ce qui bloque.
// Lancer : node tools/joueur.mjs [jours=10] [graine=1] [profil=moyen]   → docs/JOUEUR.md (+ code de sortie 1 si une quête est bloquée ou si le jeu plante)
import { writeFileSync } from 'node:fs';
import { QUESTS, questProgress, questVisible } from '../src/systems/quests.js';
import { playGame, HISTOIRES } from './lib/joueur-core.mjs';

const DAYS = +(process.argv[2] || 10), SEED = +(process.argv[3] || 1);
const PROFIL = process.argv[4] || 'moyen';   // tranquille | moyen | acharne | decouvreur (tools/lib/joueur-core.mjs)
const { g, toasts, crashes, log, qDone, STRATS, day, inv } = playGame({ days: DAYS, seed: SEED, profil: PROFIL });

// ── Rapport ──
const served = new Set(STRATS.flatMap(s => s.serves));
const covers = k => served.has(k) || [...served].some(p => p.endsWith('*') && k.startsWith(p.slice(0, -1)));
const rows = [];
let blocked = 0;
for (const id of Object.keys(QUESTS)) {
  const q = QUESTS[id]; if (!q.main) continue;
  const vis = questVisible(g.S, id), { done } = questProgress(g.S, id);
  const first = q.steps.findIndex((s, i) => !done[i]), k = first >= 0 ? id + '.' + q.steps[first].id : null;
  const active = k && STRATS.some(s => s.serves.includes(k) && s.lastEffect != null && day() - s.lastEffect <= 2);   // une action utile à cette étape a eu un effet ces 2 derniers jours
  const state = !vis ? 'pas encore visible' : first < 0 ? '✅ finie' : !covers(k) ? 'pas jouée par le robot' : active ? '⏳ en cours' : '⛔ BLOQUÉE';
  if (state.includes('BLOQUÉE')) blocked++;
  rows.push(`| ${q.n} | ${state} | ${q.steps.map((s, i) => (done[i] ? '✅' : '·') + ' ' + s.t.slice(0, 40) + (qDone[id + '.' + s.id] ? ` (j${qDone[id + '.' + s.id]})` : '')).join('<br>')} |`);
}
const refus = {}; for (const { t } of toasts) if (/^(Il faut|Il te faut|Il me faudrait|Ma |🚧|Sac plein|Trop fatigué|⛺ Pose)/.test(t)) refus[t] = (refus[t] || 0) + 1;
const L = [`# Robot joueur — ${new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}`, '',
  `\`node tools/joueur.mjs ${DAYS} ${SEED}\` : partie neuve, ${DAYS} journées jouées par le robot avec les vrais systèmes du jeu.`, '',
  `**Quêtes principales bloquées : ${blocked}.** Plantages : ${crashes.length}. Fin : jour ${day()}, ${g.S.money} $, ${inv('wood')} bois, ${inv('stone')} pierres, XP ${g.S.pxp || 0}.`,
  '', '« Bloquée » = le robot sait jouer l\'étape qui coince et rien n\'avance depuis 3 jours : à regarder. « En cours » = ça avance (lentement parfois). « Pas jouée » = le robot ne sait pas encore la jouer (stratégie à ajouter dans tools/joueur.mjs).', '',
  '| Quête | État | Étapes (jour où le robot l\'a faite) |', '|---|---|---|', ...rows, '', '## Journées', ...log.map(l => `- j${l.day}${l.focus ? ' [🎯 ' + l.focus + ']' : ''} : ${l.did.join(', ') || '—'} → ${l.wood} bois, ${l.stone} pierres, ${l.money} $, énergie ${l.energy}`)];
// 22/12 : histoires des habitants (étapes faites, première étape qui manque et ce qu'elle demande)
{ const H = HISTOIRES.map(([k, E]) => { const st = g.S[k] || {}, f = st.fait || {}, faites = E.filter(e => f[e.id]).length, e = E.find(e => !f[e.id]);
    return `| ${k} | ${faites} / ${E.length} | ${e ? `${e.titre || e.id} (${e.h} ❤️)${e.demande ? ' — demande ' + Object.entries(e.demande).map(([i, n]) => n + ' ' + i).join(', ') : ''}${e.jeu ? ' — petit jeu' : ''}` : '✅ finie'} |`; });
  L.splice(L.indexOf('## Journées'), 0, '## Histoires des habitants', '', '| Habitant | Étapes | Ce qui manque |', '|---|---|---|', ...H, ''); }
// 22/12 : les liens (cœurs de chaque habitant, scènes vues)
{ const R = Object.entries(g.S.social || {}).map(([id, r]) => [g.npcs[id] ? g.npcs[id].name : id, Math.floor((r.points || 0) / 250), r.talks || 0]).sort((a, b) => b[1] - a[1]);
  L.splice(L.indexOf('## Journées'), 0, '## Liens (cœurs à la fin)', '', '| Habitant | ❤️ | Discussions |', '|---|---|---|', ...R.map(([n, h, t]) => `| ${n} | ${h} | ${t} |`), ''); }
if (crashes.length) L.push('', '## Plantages', ...crashes.slice(0, 15).map(c => `- j${c.day}, ${c.what} : \`${c.err}\``));
if (Object.keys(refus).length) L.push('', '## Refus du jeu (messages)', ...Object.entries(refus).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([t, n]) => `- ${n} × « ${t} »`));
writeFileSync(new URL('../docs/JOUEUR.md', import.meta.url), L.join('\n') + '\n');
console.log(L.slice(4, 5).join('\n')); console.log(rows.filter(r => /BLOQUÉE|finie|en cours/.test(r)).map(r => r.split('|').slice(1, 3).join('→')).join('\n'));
if (crashes.length) console.log(crashes.slice(0, 5).map(c => `j${c.day} ${c.what}: ${c.err}`).join('\n'));
process.exit(blocked || crashes.length ? 1 : 0);
