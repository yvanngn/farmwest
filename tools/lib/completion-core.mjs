// 04/12 (chantier 4, lot U5) : la partie de docs/COMPLETION.md tirée des données du jeu (quêtes, outils, bâtiments, animaux,
// poissons, métiers), pour qu'elle ne prenne plus de retard. Écrite entre <!-- auto:debut --> et <!-- auto:fin --> par
// tools/completion.mjs ; tests/completion.test.js vérifie qu'elle est à jour. Rien ici n'est chargé par le jeu.
import { QUESTS } from '../../src/systems/quests.js';
import { OUTILS_TXT } from '../../src/data/outils.js';
import { BUILDINGS } from '../../src/data/buildings.js';
import { ANIMALS } from '../../src/data/animals.js';
import { FISH } from '../../src/data/fish.js';
import { JOBS } from '../../src/data/jobs.js';

const net = t => String(t).replace(/\s+/g, ' ').trim();
const nomOutil = t => t.split(' :')[0];
const prix = n => n.toLocaleString('fr-FR').replace(/ /g, ' ');
export function genCompletion() {
  const Q = Object.entries(QUESTS).filter(([id]) => !/^week1_|^daily|^req_/.test(id));
  const ligneQ = ([, q]) => `- [ ] **${net(q.n)}** : ${q.steps.map(s => net(s.t)).join(' · ')}`;
  const L = ['<!-- auto:debut : généré par node tools/completion.mjs depuis les données du jeu, ne pas modifier à la main -->', '',
    '## Quêtes principales', ...Q.filter(([, q]) => q.main).map(ligneQ), '',
    '## Quêtes secondaires', ...Q.filter(([, q]) => !q.main).map(ligneQ), '- [ ] Quêtes du jour du panneau · demandes de fabrication (une par habitant et par semaine)', '',
    '## Outils', `- [ ] ${Object.values(OUTILS_TXT.aide).map(nomOutil).join(' · ')}`, '- [ ] Minage niveau 10 · Bûcheron niveau 10', '',
    '## Bâtiments et animaux',
    `- [ ] ${Object.values(BUILDINGS).filter(b => b && b.n && b.cost).map(b => `${b.n} (${b.cost.money ? prix(b.cost.money) + ' $' : 'bois et pierres'}${b.lvl ? ', niveau ' + b.lvl : ''})`).join(' · ')}`,
    `- [ ] Un animal de chaque espèce : ${Object.values(ANIMALS).map(a => `${a.n}${a.buy ? ' (' + prix(a.buy) + ' $' + (a.max ? ', ' + a.max + ' au plus' : '') + ')' : ''}`).join(' · ')}`, '',
    '## Pêche', `- [ ] Les ${FISH.length} poissons : ${FISH.map(f => f.n).join(' · ')}`, '',
    '## Métiers', `- [ ] Chaque métier au niveau 10 : ${Object.values(JOBS).map(j => j.n).join(' · ')}`, '',
    '<!-- auto:fin -->'];
  return L.join('\n');
}
export function remplacerAuto(md) {
  const a = md.indexOf('<!-- auto:debut'), b = md.indexOf('<!-- auto:fin -->');
  if (a < 0 || b < 0) throw new Error('marqueurs auto absents de docs/COMPLETION.md');
  return md.slice(0, a) + genCompletion() + md.slice(b + '<!-- auto:fin -->'.length);
}
