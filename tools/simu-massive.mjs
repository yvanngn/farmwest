// 04/12 (chantier 2, lot E2) : simulations massives avec le robot joueur (vrais systèmes du jeu, tools/lib/joueur-core.mjs).
// Des centaines de parties (profils × graines), réparties sur les cœurs du processeur. Rien n'est changé dans le jeu.
// Sortie : docs/EQUILIBRAGE-MASSIF.md (constats) + docs/equilibrage/massif-<date>.json (tout, pour comparer).
// Lancer : node tools/simu-massive.mjs [parties par profil=50] [jours=120] [profils=tranquille,moyen,acharne,decouvreur]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync, mkdirSync } from 'node:fs';

if (!isMainThread) {
  const { playGame } = await import('./lib/joueur-core.mjs');
  for (const job of workerData.jobs) {
    let r, err = null;
    try { r = playGame({ days: job.days, seed: job.seed, profil: job.profil }); } catch (e) { err = String(e && e.stack || e).split('\n').slice(0, 3).join(' ← '); }
    parentPort.postMessage(err ? { ...job, err } : {
      ...job, crashes: r.crashes.length, crash1: r.crashes[0] || null, econ: r.econ, fights: r.fights, animals: (r.S.animals || []).length, coop: !!(r.S.built && r.S.built.coop), museum: (r.S.museum && r.S.museum.given.length) || 0, monsters: (r.S.stats && r.S.stats.monsters) || 0,
      days: r.log.map(l => ({ d: l.day, lvl: l.lvl, money: l.money, earned: l.earned, spent: l.spent, outAt: l.outAt, eatE: l.eatE || 0, food: l.food || 0, news: l.news, act: l.actMin })),
      steps: r.qDone, final: { money: r.S.money, xp: r.S.pxp || 0, wood: r.inv('wood'), stone: r.inv('stone') },
    });
  }
  process.exit(0);
}

const N = +(process.argv[2] || 50), DAYS = +(process.argv[3] || 120), PROFILS = (process.argv[4] || 'tranquille,moyen,acharne,decouvreur').split(',');
const REAL = { tranquille: 2, moyen: 4, acharne: 8, decouvreur: 4 };   // journées de jeu par jour réel (même hypothèse que PROFILS du moteur)
const jobs = PROFILS.flatMap(p => Array.from({ length: N }, (_, i) => ({ profil: p, seed: 1000 + i * 7919, days: DAYS })));
const W = Math.max(1, Math.min(availableParallelism(), 16)), t0 = Date.now(), res = [];
await Promise.all(Array.from({ length: W }, (_, w) => new Promise((ok, ko) => {
  const mine = jobs.filter((_, i) => i % W === w); if (!mine.length) return ok();
  const wk = new Worker(new URL(import.meta.url), { workerData: { jobs: mine } });
  wk.on('message', m => { res.push(m); if (res.length % 20 === 0) process.stdout.write(`\r${res.length}/${jobs.length} parties`); });
  wk.on('error', ko); wk.on('exit', ok);
})));
const secs = ((Date.now() - t0) / 1000).toFixed(0);
console.log(`\r${res.length} parties en ${secs} s (${W} cœurs)`);

// ── Agrégats ──
const q = (a, p) => { const s = a.filter(x => x != null).sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : null; };
const med = a => q(a, .5), fmt3 = a => { const m = med(a); return m == null ? '—' : `${m} (${q(a, .1)}–${q(a, .9)})`; };
const hh = m => m == null ? '—' : `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, '0')}`;
const by = Object.fromEntries(PROFILS.map(p => [p, res.filter(r => r.profil === p && !r.err)]));
const out = { date: new Date().toISOString(), N, DAYS, profils: {} };
const L = [`# Simulations massives — ${new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}`, '',
  `\`node tools/simu-massive.mjs ${N} ${DAYS}\` : **${res.length} parties** (${PROFILS.length} profils × ${N}), ${DAYS} jours chacune, jouées par le robot avec les vrais systèmes du jeu (${secs} s).`,
  'Chiffres : médiane (10 % – 90 % des parties). Une journée de jeu ≈ 15 min réelles. **Rien n\'a été changé dans le jeu.**', '',
  '> Le robot ne joue pas encore tout le jeu : pas de pêche dans les parties neuves (la lettre de Rouky exige d’avoir l’os, que la quête seule fait apparaître : `debut.js` / `mounds.js`), chez Merlin seul le Roi des slimes est régulièrement battu (ni Golem ni Reine araignée), pas de virevoltants (fibre) ni de batée, ni mini-jeux et activités annexes (saloon, train, parc, zoo, école, pistage, grattage, duels, meubles, chevaux) : voir `tools/lib/joueur-core.mjs`. Un « creux » peut donc venir du robot autant que du jeu : chaque constat est à lire avec cette limite.', ''];
const errs = res.filter(r => r.err || r.crashes); if (errs.length) L.push(`⚠️ ${errs.length} parties avec plantage ou erreur (exemple : ${(errs[0].err || JSON.stringify(errs[0].crash1)).slice(0, 200)})`, '');

L.push('## Niveaux : jour où on l\'atteint', '', '| Profil | ' + Array.from({ length: 10 }, (_, i) => 'niv ' + (i + 1)).join(' | ') + ' | niveau au jour ' + DAYS + ' |', '|---|' + '---|'.repeat(11));
for (const p of PROFILS) {
  const R = by[p], row = Array.from({ length: 10 }, (_, i) => { const a = R.map(r => (r.days.find(d => d.lvl >= i + 1) || {}).d); const got = a.filter(x => x != null).length; return got < R.length / 2 ? `— (${Math.round(100 * got / R.length)} %)` : fmt3(a); });
  L.push(`| ${p} | ${row.join(' | ')} | ${fmt3(R.map(r => r.days.at(-1).lvl))} |`);
  out.profils[p] = { levels: row };
}
L.push('', '> En temps réel : diviser le jour par ' + PROFILS.map(p => `${REAL[p]} (${p})`).join(', ') + ' pour obtenir le nombre de jours réels.', '');

L.push('## Ennui : journées sans aucune nouveauté', '', 'Nouveauté = un outil, une recette (cuisine comprise), une zone, un objet jamais vu (cueillette, collection), un poisson, ou une étape de quête.', '', '| Profil | Jours sans nouveauté (sur ' + DAYS + ') | Plus longue série | Dernière nouveauté (jour) | Nouveautés jours 1-30 | jours 31-' + DAYS + ' |', '|---|---|---|---|---|---|');
for (const p of PROFILS) {
  const R = by[p], empty = R.map(r => r.days.filter(d => !d.news.length).length), streak = R.map(r => { let m = 0, c = 0; for (const d of r.days) { c = d.news.length ? 0 : c + 1; m = Math.max(m, c); } return m; });
  const last = R.map(r => (r.days.filter(d => d.news.length).at(-1) || {}).d), n1 = R.map(r => r.days.filter(d => d.d <= 30).reduce((a, d) => a + d.news.length, 0)), n2 = R.map(r => r.days.filter(d => d.d > 30).reduce((a, d) => a + d.news.length, 0));
  L.push(`| ${p} | ${fmt3(empty)} | ${fmt3(streak)} jours | ${fmt3(last)} | ${fmt3(n1)} | ${fmt3(n2)} |`);
}

L.push('', '## Énergie et argent', '', '| Profil | Énergie épuisée vers (heure) | Énergie regagnée en mangeant (/ jour) | Plats sur soi (médiane) | Gagné / jour (j 1-30) | Gagné / jour (j 31-' + DAYS + ') | Argent au jour 30 | Argent au jour ' + DAYS + ' |', '|---|---|---|---|---|---|---|---|');
for (const p of PROFILS) {
  const R = by[p], out1 = R.flatMap(r => r.days.map(d => d.outAt)), e1 = R.map(r => Math.round(r.days.filter(d => d.d <= 30).reduce((a, d) => a + d.earned, 0) / 30)), e2 = R.map(r => Math.round(r.days.filter(d => d.d > 30).reduce((a, d) => a + d.earned, 0) / Math.max(1, DAYS - 30)));
  L.push(`| ${p} | ${hh(med(out1))} (épuisée ${Math.round(100 * out1.filter(x => x != null).length / Math.max(1, out1.length))} % des jours) | ${fmt3(R.map(r => Math.round(r.days.reduce((a, d) => a + d.eatE, 0) / r.days.length)))} ⚡ | ${fmt3(R.map(r => med(r.days.map(d => d.food))))} | ${fmt3(e1)} $ | ${fmt3(e2)} $ | ${fmt3(R.map(r => (r.days.find(d => d.d >= 30) || {}).money))} $ | ${fmt3(R.map(r => r.final.money))} $ |`);
}

L.push('', '## Combats, animaux, musée (au jour ' + DAYS + ')', '', '| Profil | Combats | Gagnés | Perdus | Fuites | Ennemis par combat | Monstres battus | Poulailler bâti | Poules | Objets donnés au musée |', '|---|---|---|---|---|---|---|---|---|---|');
for (const p of PROFILS) { const R = by[p], F = R.flatMap(r => r.fights || []), n = h => F.filter(f => f.how === h).length;
  L.push(`| ${p} | ${F.length} | ${n('win')} | ${n('lose')} | ${n('fled')} | ${F.length ? (F.reduce((a, f) => a + (f.foes || 1), 0) / F.length).toFixed(1) : '—'} | ${fmt3(R.map(r => r.monsters))} | ${Math.round(100 * R.filter(r => r.coop).length / Math.max(1, R.length))} % | ${fmt3(R.map(r => r.animals))} | ${fmt3(R.map(r => r.museum))} |`); }
L.push('', '## Économie : rentabilité de chaque activité (profil moyen, sur ' + DAYS + ' jours, médiane des parties)', '', 'Gain = argent encaissé + valeur des objets obtenus (au prix du jeu). Les ventes de l\'étal sont payées la nuit (ligne « nuit »).', '', '| Activité | Gain / jour | dont argent | Énergie / jour | $ par ⚡ | $ par heure de jeu |', '|---|---|---|---|---|---|');
{ const R = by.moyen || by[PROFILS[0]], names = [...new Set(R.flatMap(r => Object.keys(r.econ || {})))], rows = [];
  for (const nm of names) { const E = R.map(r => (r.econ || {})[nm] || { money: 0, value: 0, energy: 0, min: 0 }), d = R[0] ? R[0].days.length : DAYS;
    const gain = med(E.map(e => (e.money + (e.value || 0)) / d)), money = med(E.map(e => e.money / d)), en = med(E.map(e => e.energy / d)), mins = med(E.map(e => e.min));
    const gainT = med(E.map(e => e.money + (e.value || 0))), enT = med(E.map(e => e.energy));
    if (Math.abs(gain) < 0.5 && en < 0.5) continue; rows.push([nm, gain, money, en, enT > 1 ? gainT / enT : null, mins > 30 ? gainT / (mins / 60) : null]); }
  for (const [nm, gain, money, en, pe, ph] of rows.sort((a, b) => b[1] - a[1])) L.push(`| ${nm} | ${Math.round(gain)} $ | ${Math.round(money)} $ | ${Math.round(en)} ⚡ | ${pe == null ? '—' : pe.toFixed(1)} | ${ph == null ? '—' : Math.round(ph)} |`); }
L.push('', '## Temps passé par activité (minutes de jeu par jour, médiane)', '');
const acts = [...new Set(res.flatMap(r => (r.days || []).flatMap(d => Object.keys(d.act))))];
L.push('| Activité | ' + PROFILS.join(' | ') + ' |', '|---|' + '---|'.repeat(PROFILS.length));
for (const a of acts.sort()) L.push(`| ${a} | ${PROFILS.map(p => { const v = med(by[p].map(r => r.days.reduce((s, d) => s + (d.act[a] || 0), 0) / r.days.length)); return v == null ? '—' : Math.round(v); }).join(' | ')} |`);

L.push('', '## Frise des déblocages (profil moyen) : jour médian de la 1re fois', '');
const R = by.moyen || by[PROFILS[0]], first = {};
for (const r of R) for (const d of r.days) for (const n of d.news) (first[n] ||= []).push(d.d);
const rows = Object.entries(first).filter(([, a]) => a.length >= R.length / 2).map(([k, a]) => [k, med(a), Math.round(100 * a.length / R.length)]).sort((a, b) => a[1] - b[1]);
for (const [lo, hi] of [[1, 7], [8, 30], [31, DAYS]]) {
  const part = rows.filter(([, d]) => d >= lo && d <= hi);
  L.push(`- **Jours ${lo} à ${hi}** (${part.length}) : ${part.map(([k, d]) => `${k.replace(/^(\w+):/, '$1 ')} (j${d})`).join(', ') || '—'}`);
}
out.timeline = rows; out.res = res.map(r => ({ profil: r.profil, seed: r.seed, err: r.err, crashes: r.crashes, final: r.final }));
mkdirSync(new URL('../docs/equilibrage/', import.meta.url), { recursive: true });
writeFileSync(new URL(`../docs/equilibrage/massif-${new Date().toISOString().slice(0, 10)}.json`, import.meta.url), JSON.stringify(out));
writeFileSync(new URL('../docs/EQUILIBRAGE-MASSIF.md', import.meta.url), L.join('\n') + '\n');
console.log('→ docs/EQUILIBRAGE-MASSIF.md');
