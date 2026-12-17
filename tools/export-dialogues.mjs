// Exporte toutes les répliques des PNJ dans docs/DIALOGUES.md, avec 🆕 sur celles pas encore validées.
// Validées = présentes dans tools/dialogues_valides.txt (une réplique par ligne).
// Usage : node tools/export-dialogues.mjs            → écrit le fichier et affiche le nombre de 🆕
//         node tools/export-dialogues.mjs --valider  → marque toutes les répliques actuelles comme validées
// Écrit aussi docs/DIALOGUES_NOUVELLES.md : seulement les 🆕 (c'est ce fichier qu'on envoie à l'utilisateur).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { NPCS, INTRO_LINES, GHOST_LINES, INTRO_MYST, DREAMS, CRAFT_LINES, FETE, FRANCK_JEU, JADE_BYNOU } from '../src/data/npcs.js';
import { BYNOU_LINES } from '../src/systems/bynou.js';
import { VETO_LINES } from '../src/systems/veto.js';
import { WISHES } from '../src/systems/wishes.js';
import { TROLL_LINES } from '../src/systems/gforet.js';
import { NIGHT_TIP } from '../src/systems/camp.js';
import { EXAMINE } from '../src/data/examine.js';
// 20/11 : aussi les textes de quêtes et de tuto (courrier, conseils, messages à l'écran)
import { QUESTS } from '../src/systems/quests.js';
import { SEED_MAIL, TUTO, TISANE_MAIL, ROUKY_MAIL, MONSTRES_MAIL, FORGE_MAIL } from '../src/systems/mail.js';
import { JOJO_KEY } from '../src/systems/wild.js';
import { IGOR_FORGE, IGOR_FOUR } from '../src/systems/forge.js';
import { LETTER } from '../src/systems/golgolas.js';
import { readdirSync } from 'node:fs';
import { COUPS } from '../src/data/coupsdemain.js';
import { textHash } from '../src/core/hash.js';

const VALID = new URL('./dialogues_valides.txt', import.meta.url), OUT = new URL('../docs/DIALOGUES.md', import.meta.url), NEW_OUT = new URL('../docs/DIALOGUES_NOUVELLES.md', import.meta.url);
const valid = new Set(existsSync(VALID) ? readFileSync(VALID, 'utf8').split('\n').filter(Boolean) : []);
const all = [];
for (const n of Object.values(NPCS)) {
  const add = (where, t) => all.push({ npc: n.name, where, t });
  (n.welcomeLines || []).forEach(t => add('accueil', t));
  (n.arrival || []).forEach(t => add('accueil (il somnolait devant la cabane)', t));
  (n.clinic || []).forEach(t => add('à la clinique (après un malaise)', t));
  (n.chest || []).forEach(t => add('quête du coffre', t));
  (n.ask || []).forEach(t => add('quête du four : demande', t));
  if (n.reminder) add('quête du four : rappel', n.reminder);
  (n.thanks || []).forEach(t => add('quête du four : merci', t));
  (n.clinicRepos || []).forEach(t => add('à la clinique, appelée pendant son jour de repos', t));
  (n.clinicNuit || []).forEach(t => add('à la clinique, appelée la nuit', t));
  if (n.welcomeEnd) { add('accueil (réponse du joueur)', n.welcomeEnd.t); add('accueil', n.welcomeEnd.r); }
  (n.story || []).forEach(l => add(`histoire ${l.h} ♥`, l.t));
  (n.topics || []).forEach(tp => { add('sujet (joueur)', tp.t); tp.lines.forEach(t => add('sujet', t)); });
  (n.questions || []).forEach(q => { add(`question ${q.h} ♥`, q.q); q.a.forEach(a => { add(`réponse du joueur (${a.pts > 0 ? '+' : ''}${a.pts})`, a.t); add('réaction', a.r); }); });
  (n.chat || []).forEach(t => add('conversation', t));
  for (const k of ['already', 'night', 'thanks']) if (typeof n[k] === 'string') add(k === 'already' ? 'cadeau : déjà offert' : k, n[k]);
  // 20/11 : toutes les autres répliques (quêtes : étal de Suzie, chaudron de Remy, os de Rox…), repérées automatiquement
  const DONE = new Set(['welcomeLines', 'arrival', 'clinic', 'chest', 'ask', 'reminder', 'thanks', 'clinicRepos', 'clinicNuit', 'welcomeEnd', 'story', 'topics', 'questions', 'chat', 'react', 'already', 'night', 'traits', 'name', 'title', 'id', 'de', 'color', 'voice', 'home']);
  const QUETE = { etal: 'quête « Le premier étal »', etalFin: 'quête « Le premier étal » : première vente', chaudron: 'quête « La cuisine du chef »' };
  for (const [k, v] of Object.entries(n)) {
    if (DONE.has(k)) continue;
    const lines = typeof v === 'string' ? [v] : Array.isArray(v) && v.every(x => typeof x === 'string') ? v : [];
    for (const t of lines) if (t.length > 12 && / /.test(t)) add(QUETE[k] || k, t);
  }
}
// 23/11 : la fête d'accueil chez le Maire (invitation, refus, accueil, chifoumi, ce que dit chacun avant et pendant la fête)
{ const nm = id => (Object.values(NPCS).find(n => n.id === id) || { name: id }).name;
  for (const k of ['invite', 'refuse', 'sleep']) for (const t of FETE[k]) all.push({ npc: 'Le héros (fête d’accueil)', where: k, t });
  for (const k of ['fetch', 'welcome']) for (const t of FETE[k]) all.push({ npc: 'Manu (fête d’accueil)', where: k, t });
  for (const [k, t] of Object.entries(FETE.chifoumi)) all.push({ npc: 'Habitants (chifoumi à la fête)', where: k, t });
  for (const [id, t] of Object.entries(FETE.avant)) all.push({ npc: nm(id), where: 'avant la fête', t });
  for (const [id, t] of Object.entries(FETE.lines)) all.push({ npc: nm(id), where: 'à la fête', t }); }
for (const [k, t] of Object.entries(FRANCK_JEU)) all.push({ npc: 'Franck (black jack au saloon)', where: k, t });   // 23/11
for (const t of WISHES) all.push({ npc: 'La fontaine du rond-point', where: 'prédiction (1 $)', t });
for (const t of TROLL_LINES) all.push({ npc: 'Le troll des bois', where: 'grande forêt', t });
for (const t of BYNOU_LINES) all.push({ npc: 'Bynou, le chat de la famille d’Ed', where: 'caresse', t });
// 25/11 : la quête du cabinet vétérinaire de Myst
for (const [k, w] of [['ask', 'il en parle (5 ♥)'], ['thanks', 'le cabinet est bâti']]) for (const t of VETO_LINES[k]) all.push({ npc: 'Myst (quête du cabinet vétérinaire)', where: w, t });
for (const [k, v] of Object.entries(JADE_BYNOU)) for (const t of [].concat(v)) all.push({ npc: 'Jade (course après Bynou)', where: k, t });   // 24/11
for (const t of NIGHT_TIP) all.push({ npc: 'Conseil (à 18h)', where: 'nuit', t });
for (const t of Object.values(GHOST_LINES).flat()) all.push({ npc: 'Le héros (quête Ghostbuster)', where: 'nuit', t });
for (const [k, v] of Object.entries(INTRO_MYST)) for (const t of v) all.push({ npc: 'Manu, le Maire (accueil à la gare et en diligence : ' + k + ')', where: 'intro', t: typeof t === 'string' ? t : t.t });
for (const t of Object.values(CRAFT_LINES)) all.push({ npc: 'Tous les habitants (demandes de fabrication, lot 9)', where: 'demande', t });
for (const t of DREAMS) all.push({ npc: 'Le héros (rêves de la nuit, lot 8)', where: 'nuit', t });
for (const t of INTRO_LINES) all.push({ npc: 'Le héros (arrivée en train)', where: 'intro', t });
// 20/11 : quêtes (titres et étapes) et tutos
for (const [id, q] of Object.entries(QUESTS)) { all.push({ npc: 'Quêtes (journal)', where: `${q.main ? 'principale' : 'secondaire'} « ${q.n} » : titre`, t: q.n }); for (const st of q.steps) all.push({ npc: 'Quêtes (journal)', where: `« ${q.n} » : étape`, t: st.t }); }
for (const t of [...SEED_MAIL, ...TUTO]) all.push({ npc: 'Courrier (graines de blé et tuto du champ)', where: 'courrier', t });
// 25/11 : courriers des niveaux 2, 4, 5 et l'épée de Jojo
for (const [who, L] of [['Courrier du niveau 2 (tisane)', TISANE_MAIL], ['Courrier du niveau 4 (Rouky)', ROUKY_MAIL], ['Courrier du niveau 5 (le shérif)', MONSTRES_MAIL], ['Courrier du niveau 7 (Igor)', FORGE_MAIL]]) for (const t of L) all.push({ npc: who, where: 'courrier', t });
for (const c of COUPS) for (const k of ['mot', 'dit', 'aide', 'fin']) all.push({ npc: 'Coups de main', where: `${c.id} (${{ mot: 'panneau', dit: 'demande', aide: 'consigne', fin: 'merci' }[k]})`, t: c[k] });   // 17/12
for (const t of [...IGOR_FORGE, ...IGOR_FOUR]) all.push({ npc: 'Igor (la forge)', where: 'quête « La forge d’Igor »', t });
for (const t of JOJO_KEY) all.push({ npc: 'Jojo (épée et clé de la caverne)', where: 'quête « Des monstres à la caverne »', t });
for (const t of LETTER) all.push({ npc: 'Courrier (lettre de Golgolas)', where: 'courrier', t });
{ // conseils et messages écrits en dur dans le code : tip(g, 'id', '…') et emit('toast', '…') (texte fixe seulement)
  const files = ['systems', 'ui'].flatMap(d => readdirSync(new URL(`../src/${d}/`, import.meta.url)).filter(f => f.endsWith('.js')).map(f => [d, f])).concat([['', 'main.js']]);
  const seen = new Set(), tips = [], msgs = [];
  for (const [d, f] of files) {
    const src = readFileSync(new URL(`../src/${d ? d + '/' : ''}${f}`, import.meta.url), 'utf8');
    for (const m of src.matchAll(/tip\(g, '([^']+)', '((?:[^'\\]|\\.)*)'\)/g)) { const t = m[2].replace(/\\'/g, "'"); if (!seen.has(t)) { seen.add(t); tips.push({ npc: 'Tuto (conseils à l’écran)', where: `${f} : ${m[1]}`, t }); } }
    for (const m of src.matchAll(/emit\('toast', '((?:[^'\\]|\\.)*)'\)/g)) { const t = m[1].replace(/\\'/g, "'"); if (t.length > 20 && !seen.has(t) && !(f === 'cooking.js' && /feu|grill/i.test(t)) && !(f === 'cooking.js' && /Fabriqué/.test(t))) { seen.add(t); msgs.push({ npc: 'Messages à l’écran', where: f, t }); } }
  }
  const ti = all.findIndex(l => l.npc === 'Tuto (conseils à l’écran)'); all.splice(ti < 0 ? all.length : ti + 1 + all.filter(l => l.npc === 'Tuto (conseils à l’écran)').length - 1, 0, ...tips); all.push(...msgs);
}
for (const [k, t] of Object.entries(EXAMINE.farm)) all.push({ npc: 'Décor (le héros commente)', where: k, t });
for (const [k, t] of Object.entries(EXAMINE.tiles)) all.push({ npc: 'Décor (le héros commente)', where: k, t });
if (process.argv.includes('--valider')) {
  writeFileSync(VALID, [...new Set(all.map(l => l.t))].join('\n') + '\n');
  console.log(`${all.length} répliques marquées comme validées.`);
} else {
  let md = "# Dialogues de Farmwest\n\n🆕 = réplique pas encore validée. Corrige directement le texte, puis renvoie-le.\n", num = 0, nouv = 0, cur = '';
  for (const l of all) {
    if (l.npc !== cur) { md += `\n## ${l.npc}\n\n`; cur = l.npc; }
    const isNew = !valid.has(l.t); if (isNew) nouv++;
    md += `${++num}. *(${l.where})* ${l.t}${isNew ? ' 🆕' : ''}\n`;
  }
  writeFileSync(OUT, md);
  // 25/11 (règle de l'utilisateur) : pour la relecture, un fichier court avec SEULEMENT les répliques 🆕
  let nm = "# Nouvelles répliques de Farmwest (🆕 à relire)\n\nCorrige directement le texte, puis renvoie-le. Le numéro renvoie à docs/DIALOGUES.md.\n"; cur = ''; num = 0;
  for (const l of all) { num++; if (valid.has(l.t)) continue; if (l.npc !== cur) { nm += `\n## ${l.npc}\n\n`; cur = l.npc; } nm += `${num}. *(${l.where})* ${l.t}\n`; }
  writeFileSync(NEW_OUT, nm);
  console.log(`${num} répliques, dont ${nouv} 🆕 à valider → docs/DIALOGUES.md (et docs/DIALOGUES_NOUVELLES.md, les 🆕 seules)`);
}

// 27/11 (soir) : les empreintes des répliques validées vont dans le jeu (src/data/valides.js) : l'éditeur du mode god montre
// en évidence 🆕 tout ce qui n'est pas validé, et l'utilisateur valide à la main (sa validation est gardée en base).
{ const V = new Set(existsSync(VALID) ? readFileSync(VALID, 'utf8').split('\n').filter(Boolean) : []);
  writeFileSync(new URL('../src/data/valides.js', import.meta.url), '// Généré par tools/export-dialogues.mjs : empreintes (src/core/hash.js) des textes validés par l’utilisateur. Ne pas modifier à la main.\nexport const VALIDES = new Set(' + JSON.stringify([...V].map(textHash).sort()) + ');\n'); }
