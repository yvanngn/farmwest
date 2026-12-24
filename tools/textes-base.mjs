// 24/12 (demande de l'utilisateur) : récupérer les textes tels qu'ils sont en base (validations et corrections faites dans le jeu)
// et relire l'ensemble : textes à valider, manques, doublons, incohérences, fautes probables.
// node tools/textes-base.mjs            → lit le serveur (wss://zedtk.com/farmwest/ws, fonction ouverte texts_get)
// node tools/textes-base.mjs base.json  → lit un fichier déjà récupéré (l'Action « textes » le fournit : la séance n'a pas accès au VPS)
// Écrit docs/TEXTES-BASE.json (copie de la base) et docs/TEXTES-RELECTURE.md (le rapport).
import { readFileSync, writeFileSync } from 'node:fs';
const ROOT = new URL('..', import.meta.url).pathname;
const URL_WS = process.env.FARMWEST_WS || 'wss://zedtk.com/farmwest/ws';

async function depuisServeur() {
  return await new Promise((ok, ko) => {
    const ws = new WebSocket(URL_WS), t = setTimeout(() => { ws.close(); ko(new Error('pas de réponse du serveur')); }, 15000);
    ws.onopen = () => ws.send(JSON.stringify({ t: 'req', id: 1, fn: 'texts_get', args: {} }));
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.t === 'res' && m.id === 1) { clearTimeout(t); ws.close(); m.ok ? ok(m.data || {}) : ko(new Error(m.error)); } };
    ws.onerror = () => { clearTimeout(t); ko(new Error('connexion impossible à ' + URL_WS)); };
  });
}

const fichier = process.argv[2];
const base = fichier ? JSON.parse(readFileSync(fichier, 'utf8')) : await depuisServeur();
writeFileSync(ROOT + 'docs/TEXTES-BASE.json', JSON.stringify(base, null, 1));

const T = await import('../src/systems/texts.js');
const { NPCS } = await import('../src/data/npcs.js');
T.applyAll(base, NPCS);
const reg = T.registry();

// toutes les lignes, avec leur clé et leur groupe
const lignes = [];
for (const e of reg) { if (!T.checkable(e)) continue; [].concat(e.get()).forEach((t, i) => { if (typeof t === 'string' && t.trim()) lignes.push({ key: e.kind === 'list' ? e.key + '[' + i + ']' : e.key, group: e.group, t, neuf: T.isNewText(t), corrige: base[e.key] !== undefined }); }); }

// 1. à valider
const neufs = lignes.filter(l => l.neuf);
// 2. doublons (même texte à deux endroits)
const par = new Map(); for (const l of lignes) { const k = l.t.trim().toLowerCase().replace(/\s+/g, ' '); if (k.length < 12) continue; (par.get(k) || par.set(k, []).get(k)).push(l); }
const doublons = [...par.values()].filter(L => L.length > 1);
// 3. fautes et incohérences probables (règles du projet : tutoiement, genre, espaces, variables)
const REGLES = [
  [/(?<!-)\bvous\b|\bvotre\b|\bvos\b/i, 'vouvoiement (tout le monde se tutoie)'],
  [/\b(tu es|t'es|t’es|tu as l'air|tu as l’air|tu sembles|te voilà|tu te sens|tu restes|tu étais|tu seras|tu vis)\s+(bien |très |un peu |trop |encore |déjà )?(fatigué|prêt|content|perdu|arrivé|endormi|venu|seul|sûr|certain|heureux|débutant|nouveau|beau|courageux|malin|fort)\b(?![(|e])/i, 'accord au masculin seul pour le héros (écrire « fatigué(e) » ou {masculin|féminin})'],
  [/  +/, 'espace en double'],
  [/\s[,.]/, 'espace avant une virgule ou un point'],
  [/[^\s\u00a0!?][!?;:](?![/\d)])/, 'pas d\'espace avant ! ? ; :'],
  [/\{[^}|]*$|^[^{]*\}/, 'accolade non fermée'],
  [/\.\.(?!\.)/, 'deux points de suite (« .. » au lieu de « … » ou « . »)'],
  [/\b(\w{3,}) \1\b/i, 'mot répété'],
  [/🆕/, '🆕 dans le texte du jeu'],
  [/\b(a|à) cause que\b|\bmalgré que\b|\bsi j'aurais\b/i, 'tournure fautive'],
  [/[a-zà-ÿ]\.[A-ZÀ-Ý]/, 'pas d\'espace après un point'],
];
const fautes = []; for (const l of lignes) for (const [re, nom] of REGLES) if (re.test(l.t) && !/^https?:/.test(l.t)) fautes.push({ ...l, nom });
// 4. manques : habitants avec peu de répliques, champs vides
const resume = T.summary(), peu = resume.filter(r => r.low || !r.presentation);
const vides = reg.filter(e => T.checkable(e) && e.kind === 'str' && !String(e.get() || '').trim()).map(e => e.key);

const cut = s => s.length > 140 ? s.slice(0, 137) + '…' : s;
let md = `# Relecture des textes (base du jeu + code)\n\nGénéré par \`node tools/textes-base.mjs\` le ${new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}.\n\n`;
md += `- ${lignes.length} lignes en tout, ${lignes.filter(l => l.corrige).length} corrigées dans le jeu, **${neufs.length} encore à valider (🆕)**.\n- ${doublons.length} doublons, ${fautes.length} fautes ou incohérences probables, ${peu.length} habitants avec peu de répliques, ${vides.length} champs vides.\n\n`;
md += `## Fautes et incohérences probables\n\n` + (fautes.map(f => `- **${f.nom}** — ${f.group} · \`${f.key}\` : « ${cut(f.t)} »`).join('\n') || 'Aucune.') + '\n\n';
md += `## Doublons\n\n` + (doublons.map(L => `- « ${cut(L[0].t)} » : ${L.map(l => '`' + l.key + '`').join(', ')}`).join('\n') || 'Aucun.') + '\n\n';
md += `## Manques\n\n` + (peu.map(r => `- ${r.name} : ${r.presentation ? '' : 'pas de présentation, '}${r.chat} conversations, ${r.story} étapes d'histoire`).join('\n') || 'Aucun.') + '\n' + (vides.length ? '\nChamps vides : ' + vides.map(k => '`' + k + '`').join(', ') + '\n' : '') + '\n';
const grp = new Map(); for (const l of neufs) (grp.get(l.group) || grp.set(l.group, []).get(l.group)).push(l);
md += `## Encore à valider (🆕), par groupe\n\n` + [...grp].sort((a, b) => b[1].length - a[1].length).map(([g, L]) => `- ${g || 'Autres'} : ${L.length}`).join('\n') + '\n';
writeFileSync(ROOT + 'docs/TEXTES-RELECTURE.md', md);
console.log(md.split('\n').slice(0, 5).join('\n'));
