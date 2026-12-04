// 04/12 (chantier qualité, lot Q2) : sauvegardes anciennes ou abîmées → le jeu tient-il ?
// Dans Node, sans navigateur : pour chaque variante d'une sauvegarde (un champ absent = partie d'avant ce champ,
// un champ vidé, un champ à null), on charge par migrate(), puis on joue 10 journées (temps qui passe + nuits).
// Signale : exception (avec la pile), valeur NaN / Infinity apparue dans la sauvegarde, sauvegarde non sérialisable.
// Lancer : node tools/fuzz-sauvegarde.mjs [jours=10]   → docs/FUZZ-SAUVEGARDE.md
import { writeFileSync, readFileSync } from 'node:fs';
import { CFG } from '../src/config.js';
import { createGame } from '../src/core/game.js';
import { defaultState, migrate } from '../src/core/state.js';
import { genObjects } from '../src/world/map.js';
import { tickTime, newDay } from '../src/systems/time.js';

const DAYS = +(process.argv[2] || 10);
let seed = 42; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const clone = o => JSON.parse(JSON.stringify(o));

// sauvegarde de référence : partie neuve arrivée à la ferme, puis 5 jours joués
function played() {
  const S = defaultState(); Object.assign(S, { name: 'Fuzz', scene: 'farm', x: 16.5, y: 30, treeSeed: 7, intro: { met: true, myst: 'done', arrived: true, step: 'done' } });
  S.objs = genObjects(7);
  const g = createGame({ state: S, rnd, now: () => 1e12 });
  for (let d = 0; d < 5; d++) { tickTime(g, 60_000); newDay(g, true); }
  return clone(g.S);
}

function badValues(o, path = 'S', out = [], depth = 0) {
  if (depth > 8 || out.length > 5) return out;
  if (typeof o === 'number' && !Number.isFinite(o)) out.push(path + ' = ' + o);
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) badValues(v, path + (Array.isArray(o) ? `[${k}]` : '.' + k), out, depth + 1);
  return out;
}

function run(raw) {
  const err = []; let S;
  try { S = migrate(clone(raw)); } catch (e) { return { err: ['migrate : ' + stack(e)] }; }
  if (!S) return { err: ['migrate a renvoyé null'] };
  const g = createGame({ state: S, rnd, now: () => 1e12 });
  for (let d = 0; d < DAYS && err.length < 2; d++) {
    try { for (let h = 0; h < 6; h++) tickTime(g, 90_000); } catch (e) { err.push(`jour ${d + 1}, temps qui passe : ` + stack(e)); }
    try { newDay(g, true); } catch (e) { err.push(`jour ${d + 1}, nuit : ` + stack(e)); }
  }
  try { JSON.stringify(g.S); } catch (e) { err.push('sauvegarde non sérialisable : ' + e.message); }
  return { err, bad: badValues(g.S) };
}
const stack = e => (e && e.stack ? e.stack.split('\n').slice(0, 3).map(s => s.trim()).join(' ← ').replace(/file:\/\/\S*?\/farmwest\//g, '') : String(e));

const base = played();
const variants = [['partie neuve (defaultState)', defaultState()], ['partie jouée 5 jours', base], ['sauvegarde vide {}', {}]];
for (const k of Object.keys(base)) {
  if (['v'].includes(k)) continue;
  const a = clone(base); delete a[k]; variants.push([`sans « ${k} » (partie d'avant ce champ)`, a]);
  const v = base[k];
  if (v && typeof v === 'object') { const b = clone(base); b[k] = Array.isArray(v) ? [] : {}; variants.push([`« ${k} » vide`, b]); }
  const c = clone(base); c[k] = null; variants.push([`« ${k} » à null`, c]);
}

// champs créés à la volée (liste de tools/audit-code.mjs) : présents mais vides ou d'un autre type
try {
  const A = JSON.parse(readFileSync(new URL('../docs/audit-auto.json', import.meta.url), 'utf8'));
  for (const { field } of A.lostFields || []) for (const [lab, v] of [['{}', {}], ['[]', []], ['0', 0]]) { const a = clone(base); a[field] = clone(v); variants.push([`« ${field} » = ${lab} (champ créé à la volée)`, a]); }
} catch { /* lancer d'abord node tools/audit-code.mjs */ }

const fails = [];
for (const [name, raw] of variants) { const r = run(raw); if (r.err.length || (r.bad && r.bad.length)) fails.push({ name, ...r }); }
// regroupe par message d'erreur (une même cause touche souvent plusieurs variantes)
const groups = new Map();
for (const f of fails) for (const m of [...f.err, ...(f.bad || []).map(b => 'valeur invalide : ' + b)]) { const key = m.replace(/jour \d+, /, ''); if (!groups.has(key)) groups.set(key, []); if (!groups.get(key).includes(f.name)) groups.get(key).push(f.name); }
const L = [`# Sauvegardes anciennes ou abîmées — ${new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}`, '',
  `\`node tools/fuzz-sauvegarde.mjs\` : ${variants.length} variantes (champ absent, vidé, à null) chargées par \`migrate()\` puis ${DAYS} journées jouées dans Node. Version de sauvegarde ${CFG.VERSION}.`, '',
  `**${fails.length} variantes posent problème, ${groups.size} causes distinctes.** « À null » est un cas extrême (sauvegarde abîmée) ; « sans … » correspond à une vraie partie ancienne.`, ''];
for (const [m, names] of [...groups].sort((a, b) => b[1].length - a[1].length)) L.push(`- **${m}**`, `  - ${names.length} variante(s) : ${names.slice(0, 6).join(' ; ')}${names.length > 6 ? ' ; …' : ''}`);
writeFileSync(new URL('../docs/FUZZ-SAUVEGARDE.md', import.meta.url), L.join('\n') + '\n');
console.log(L.slice(4).join('\n').slice(0, 6000));
