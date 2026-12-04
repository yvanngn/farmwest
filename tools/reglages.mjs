// 04/12 (chantier 2, lot E3) : propositions de réglages CHIFFRÉES. Chaque scénario est joué par le robot (vrais systèmes du jeu)
// sur les mêmes parties que le jeu actuel, avec des valeurs d'essai appliquées en mémoire (tools/lib/joueur-core.mjs,
// applyReglages) : rien n'est changé dans le jeu. Sortie : docs/PROPOSITIONS-REGLAGES.md.
// Lancer : node tools/reglages.mjs [parties par profil=12] [jours=120]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';

export const SCENARIOS = {
  actuel: { n: 'Jeu actuel', r: {} },
  energie: { n: 'Énergie max 100 → 150', r: { maxE: 150 } },
  nourriture: { n: 'Plats × 1,5 et buissons 3-5 baies (au lieu de 2-4)', r: { food: 1.5, berry: [3, 5] } },
  carriere: { n: 'Carrière : 6 cailloux par jour (au lieu de 1)', r: { quarry: 6 } },
  sac: { n: 'Sac de départ : 18 cases (au lieu de 12)', r: { slots: 18 } },
  monstres: { n: 'Monstres × 0,7 (points de vie et attaque)', r: { mobs: 0.7 } },
  niveaux: { n: 'XP des niveaux 6 à 10 × 0,75', r: { levels: 0.75 } },
  ensemble: { n: 'Ensemble modéré (énergie 130, plats × 1,5 et 3-5 baies, carrière 6/j, sac 16, monstres × 0,75, niveaux × 0,8)', r: { maxE: 130, food: 1.5, berry: [3, 5], quarry: 6, slots: 16, mobs: 0.75, levels: 0.8 } },
};

if (!isMainThread) {
  const { playGame } = await import('./lib/joueur-core.mjs');
  for (const j of workerData.jobs) {
    try {
      const r = playGame({ days: j.days, seed: j.seed, profil: j.profil, reglages: SCENARIOS[j.sc].r }), L = r.log;
      let streak = 0, c = 0; for (const d of L) { c = d.news.length ? 0 : c + 1; streak = Math.max(streak, c); }
      parentPort.postMessage({ ...j, lv: [5, 6, 7, 8, 9, 10].map(n => (L.find(d => d.lvl >= n) || {}).day ?? null), lvl: L.at(-1).lvl,
        empty: L.filter(d => !d.news.length).length, streak, news2: L.filter(d => d.day > 30).reduce((a, d) => a + d.news.length, 0),
        out: L.map(d => d.outAt).filter(x => x != null), eat: L.reduce((a, d) => a + (d.eatE || 0), 0) / L.length,
        earned: L.reduce((a, d) => a + d.earned, 0) / L.length, money: r.S.money, fights: r.fights.length, wins: r.fights.filter(f => f.how === 'win').length, crashes: r.crashes.length });
    } catch (e) { parentPort.postMessage({ ...j, err: String(e && e.stack || e).slice(0, 300) }); }
  }
  process.exit(0);
}

const N = +(process.argv[2] || 12), DAYS = +(process.argv[3] || 120), PROFILS = ['moyen', 'tranquille'];
const jobs = Object.keys(SCENARIOS).flatMap(sc => PROFILS.flatMap(p => Array.from({ length: N }, (_, i) => ({ sc, profil: p, seed: 1000 + i * 7919, days: DAYS }))));
const W = Math.max(1, Math.min(availableParallelism(), 16)), res = [], t0 = Date.now();
await Promise.all(Array.from({ length: W }, (_, w) => new Promise((ok, ko) => {
  const mine = jobs.filter((_, i) => i % W === w); if (!mine.length) return ok();
  const wk = new Worker(new URL(import.meta.url), { workerData: { jobs: mine } });
  wk.on('message', m => { res.push(m); if (res.length % 16 === 0) process.stdout.write(`\r${res.length}/${jobs.length}`); }); wk.on('error', ko); wk.on('exit', ok);
})));
console.log(`\r${res.length} parties en ${Math.round((Date.now() - t0) / 1000)} s`);
const med = a => { const s = a.filter(x => x != null).sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };
const pct = (a, f) => Math.round(100 * a.filter(f).length / Math.max(1, a.length));
const hh = m => m == null ? '—' : `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, '0')}`;
const L = [`# Propositions de réglages — ${new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}`, '',
  `\`node tools/reglages.mjs ${N} ${DAYS}\` : chaque scénario joué par le robot sur les **mêmes ${N} parties** par profil, ${DAYS} jours, avec des valeurs d'essai appliquées en mémoire. **Rien n'est changé dans le jeu** : chaque ligne est une proposition à accepter ou refuser.`, '',
  'Colonnes : jour médian où l\'on atteint le niveau (et part des parties qui l\'atteignent avant le jour ' + DAYS + ' pour le niveau 10) ; ennui = jours sans aucune nouveauté (sur ' + DAYS + ') et plus longue série ; énergie épuisée (heure médiane) ; énergie regagnée en mangeant par jour ; argent gagné par jour ; combats gagnés.', ''];
for (const p of PROFILS) {
  L.push(`## Profil ${p}`, '', '| Scénario | niv 5 | niv 7 | niv 8 | niv 9 | niv 10 (atteint) | Jours sans nouveauté | Plus longue série | Nouveautés après le j30 | Énergie épuisée | Mangé ⚡/j | $ / jour | Combats gagnés |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const [sc, S] of Object.entries(SCENARIOS)) {
    const R = res.filter(r => r.sc === sc && r.profil === p && !r.err); if (!R.length) continue;
    const lv = i => med(R.map(r => r.lv[i])) ?? '—';
    const wins = R.reduce((a, r) => a + r.wins, 0), fights = R.reduce((a, r) => a + r.fights, 0);
    L.push(`| ${sc === 'actuel' ? '**' + S.n + '**' : S.n} | ${lv(0)} | ${lv(2)} | ${lv(3)} | ${lv(4)} | ${lv(5)} (${pct(R, r => r.lv[5] != null)} %) | ${med(R.map(r => r.empty))} | ${med(R.map(r => r.streak))} j | ${med(R.map(r => r.news2))} | ${hh(med(R.flatMap(r => r.out)))} | ${Math.round(med(R.map(r => r.eat)))} | ${Math.round(med(R.map(r => r.earned)))} | ${fights ? Math.round(100 * wins / fights) + ' %' : '—'} |`);
  }
  L.push('');
}
const errs = res.filter(r => r.err || r.crashes); if (errs.length) L.push(`⚠️ ${errs.length} parties avec erreur ou plantage.`, '');
writeFileSync(new URL('../docs/PROPOSITIONS-REGLAGES.md', import.meta.url), L.join('\n') + '\n');
console.log('→ docs/PROPOSITIONS-REGLAGES.md');
