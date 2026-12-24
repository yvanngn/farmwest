// 25/12 (demande de l'utilisateur) : UN SEUL endroit pour savoir quelles histoires existent. Écrit docs/HISTOIRES.md d'après le code :
// pour chaque habitant, ses scènes de cœurs (data/heartscenes.js), ses histoires en étapes (data/*.js qui exportent *ETAPES),
// les discussions spéciales branchées dans systems/social.js et les quêtes qui lui rapportent de l'amitié (data/amitie.js).
// Lancer : node tools/histoires.mjs (tests/histoires.test.js refuse un fichier en retard).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const R = new URL('..', import.meta.url).pathname;
export async function construire() {
  const { NPCS } = await import(join(R, 'src/data/npcs.js'));
  const autres = await import(join(R, 'src/world/agrandir-npcs.js')).catch(() => ({}));
  const { HEART_SCENES } = await import(join(R, 'src/data/heartscenes.js'));
  const { QUETE_AMI } = await import(join(R, 'src/data/amitie.js'));
  const noms = {}; for (const f of ['src/data/npcs.js', 'src/world/agrandir-npcs.js']) for (const [, id, n] of readFileSync(join(R, f), 'utf8').matchAll(/id: '([a-z0-9_]+)', name: '([^']+)'/g)) noms[id] ||= n;
  const social = readFileSync(join(R, 'src/systems/social.js'), 'utf8'), talk = {};
  for (const [, id, fn] of social.matchAll(/id === '([a-z0-9_]+)' && ([a-zA-Z0-9]+)\(/g)) (talk[id] ||= new Set()).add(fn);
  const etapes = {};   // fichier de données → habitants cités par les discussions qui l'importent (approché : nom du fichier)
  for (const f of readdirSync(join(R, 'src/data')).filter(f => f.endsWith('.js'))) { const t = readFileSync(join(R, 'src/data', f), 'utf8'); const m = [...t.matchAll(/export const ([A-Z0-9_]*ETAPES)\s*=\s*\[([\s\S]*?)\n\];/g)];
    for (const [, nom, corps] of m) etapes[f.replace('.js', '')] = { nom, h: [...corps.matchAll(/\bh: (\d+)/g)].map(x => +x[1]), titres: [...corps.matchAll(/titre: '([^']+)'/g)].map(x => x[1]) }; }
  const LIEN = { chef: ['manu'], cocher: ['ed'], ed: ['ed2'], cuistot: ['remy'], mineur: ['simplet'], luna: ['lunafranck'], franck: ['lunafranck'], jade: ['famille'], suzie: ['famille'], jojo: ['jojo'], harry: ['harry'], sara: ['sara'], hailey: ['hailey'], myst: ['myst'], igor: ['igor'] };
  const quetes = {}; for (const [q, id] of Object.entries(QUETE_AMI)) (quetes[id] ||= []).push(q);
  const L = ['# Histoires des habitants', '', '**Le seul endroit à vérifier** avant de proposer ou d’écrire une histoire (décision de l’utilisateur, 25/12). Fichier généré par `node tools/histoires.mjs` d’après le code : ne pas le modifier à la main.', '',
    'Une histoire peut prendre trois formes : **scènes de cœurs** (`src/data/heartscenes.js`, une scène par palier), **histoire en étapes** (`src/data/<nom>.js` qui exporte `…ETAPES`, avec son `src/systems/<nom>.js`), **discussions spéciales** branchées dans `src/systems/social.js`. Les quêtes qui lui rapportent de l’amitié viennent de `src/data/amitie.js`.', '',
    '| Habitant | Scènes de cœurs | Histoire en étapes | Discussions spéciales | Quêtes | Rien encore |', '|---|---|---|---|---|---|'];
  const sans = [];
  for (const id of Object.keys(noms)) {
    const hs = (HEART_SCENES[id] || []).map(s => s.h + ' ' + (s.title || '')).join(' · '), et = (LIEN[id] || []).filter(f => etapes[f]).map(f => `${f}.js : ` + etapes[f].h.map((h, i) => h + ' ' + (etapes[f].titres[i] || '')).join(' · ')).join('<br>');
    const tk = [...(talk[id] || [])].join(', '), qu = (quetes[id] || []).join(', '), rien = !hs && !et && !tk && !qu;
    if (rien) sans.push(noms[id]);
    L.push(`| ${noms[id]} (\`${id}\`) | ${hs || '—'} | ${et || '—'} | ${tk || '—'} | ${qu || '—'} | ${rien ? '✅ libre' : ''} |`);
  }
  L.push('', `**Sans aucune histoire (${sans.length})** : ${sans.join(', ') || 'aucun'}.`, '', 'Une histoire « en étapes » d’un habitant qui a aussi des scènes de cœurs doit les compléter sans les contredire : relire les deux.');
  return L.join('\n') + '\n';
}
if (process.argv[1] && process.argv[1].endsWith('histoires.mjs')) { writeFileSync(join(R, 'docs/HISTOIRES.md'), await construire()); console.log('docs/HISTOIRES.md écrit'); }
