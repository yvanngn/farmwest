// 22/12 (demande de l'utilisateur) : le robot joueur sur plusieurs parties, pour juger sur une moyenne et pas sur une seule partie.
// node tools/joueur-moyenne.mjs [parties=6] [jours=240] [profil=moyen]  → docs/JOUEUR-MOYENNE.md
import { writeFileSync } from 'node:fs';
import { QUESTS, questProgress, questVisible } from '../src/systems/quests.js';
import { playGame, HISTOIRES } from './lib/joueur-core.mjs';
const N = +(process.argv[2] || 6), DAYS = +(process.argv[3] || 240), PROFIL = process.argv[4] || 'moyen';
const mains = Object.keys(QUESTS).filter(id => QUESTS[id].main), finies = {}, hist = {}, plant = [];
let principaleFinie = 0;
for (let k = 1; k <= N; k++) {
  const { g, crashes } = playGame({ days: DAYS, seed: k, profil: PROFIL }); plant.push(crashes.length);
  let toutes = true;
  for (const id of mains) { const ok = questProgress(g.S, id).cur >= QUESTS[id].steps.length; /* une quête finie peut ne plus être affichée */ if (ok) finies[id] = (finies[id] || 0) + 1; else toutes = false; }
  if (toutes) principaleFinie++;
  for (const [h, E] of HISTOIRES) { const f = (g.S[h] && g.S[h].fait) || {}; (hist[h] ||= []).push(E.filter(e => f[e.id]).length + ' / ' + E.length); }
  process.stdout.write(`partie ${k}/${N}\r`);
}
const pc = n => Math.round(n / N * 100) + ' %';
const L = [`# Robot joueur — moyenne sur ${N} parties (${DAYS} jours, profil ${PROFIL})`, '', `Histoire principale entièrement finie : **${pc(principaleFinie)}** des parties. Plantages : ${plant.reduce((a, b) => a + b, 0)}.`, '',
  '| Quête principale | Finie dans |', '|---|---|', ...mains.map(id => `| ${QUESTS[id].n} | ${pc(finies[id] || 0)} |`), '',
  '| Habitant | Étapes faites, partie par partie |', '|---|---|', ...Object.entries(hist).map(([h, v]) => `| ${h} | ${v.join(' · ')} |`)];
writeFileSync(new URL('../docs/JOUEUR-MOYENNE.md', import.meta.url), L.join('\n') + '\n'); console.log(L.slice(2, 3).join('\n'));
