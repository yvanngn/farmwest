// 04/12 (chantier qualité, lot Q4) : robot « joueur ». Il joue une vraie partie, dans Node, avec les vrais systèmes du jeu :
// mêmes fonctions que les boutons et gestes du joueur (tente, couper, casser, réparer, parler, vendre, dormir…), mêmes
// règles (énergie, outils, niveaux, délais entre deux coups). Il ne marche pas : il se place à côté de sa cible (les trajets
// sont vérifiés par tests/acces.test.js). Les dialogues sont lus jusqu'au bout (comme si l'on touchait la bulle).
// But : finir la semaine du Maire, retaper la cabane et la grange, aider Remy, vendre à l'étal… et signaler ce qui bloque.
// Lancer : node tools/joueur.mjs [jours=10] [graine=1]   → docs/JOUEUR.md (+ code de sortie 1 si une quête est bloquée ou si le jeu plante)
import { writeFileSync } from 'node:fs';
import { CFG } from '../src/config.js';
import { createGame } from '../src/core/game.js';
import { defaultState } from '../src/core/state.js';
import { genObjects } from '../src/world/map.js';
import { tickTime } from '../src/systems/time.js';
import * as T from '../src/systems/time.js';
import { QUESTS, questProgress, questVisible } from '../src/systems/quests.js';
import { NPCS } from '../src/data/npcs.js';
import { FIELD_TOOLS } from '../src/data/repairs.js';
import { registerNPC, talk } from '../src/systems/social.js';
import { igorTick } from '../src/systems/igorvisit.js';
import { week1Tick, week1Rewards, readWeek1, week1Unread } from '../src/systems/week1.js';
import { questXpTick, seedQuestXp } from '../src/systems/level.js';
import { standTick, listItem } from '../src/systems/stand.js';
import { etalTick } from '../src/systems/etal.js';
import { feteTick, feteDue } from '../src/systems/fete.js';
import { deployTent, sleepTent } from '../src/systems/camp.js';
import { openMailbox } from '../src/systems/mail.js';
import { pickFieldTool, contribute, isRepaired, needOf, repairState } from '../src/systems/repair.js';
import { hitObject } from '../src/systems/resources.js';
import { ensureNature, hitNature } from '../src/systems/nature.js';
import { pickDrops } from '../src/systems/inventory.js';
import { enterScene } from '../src/systems/actions.js';
import { spawnIn } from '../src/systems/admin.js';
import { repairOven, cuistotTalk } from '../src/systems/resto.js';
import { PICKUPS, grangeAction, BREAK_TOOL } from '../src/systems/grange.js';
import { tileAt } from '../src/world/scenes.js';
import { dailyQuest, deliverDaily } from '../src/systems/daily.js';
import { gift } from '../src/systems/social.js';
import { add } from '../src/systems/inventory.js';
import { craftHand, pickBush } from '../src/systems/cooking.js';
import { placePot, cookPot, usePot } from '../src/systems/pots.js';
import { BUSHES } from '../src/data/recipes.js';
import { FETE_FROM } from '../src/systems/fete.js';

const DAYS = +(process.argv[2] || 10), SEED = +(process.argv[3] || 1);
let seed = SEED; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const clock = { t: 1e12 };

// ── Partie neuve, juste après l'intro (comme « Passer l'intro ») ──
const S = defaultState(); S.name = 'Robot'; S.treeSeed = SEED * 7919; S.objs = genObjects(S.treeSeed);
Object.assign(S, { scene: 'farm', x: 16.5, y: 30, intro: { met: true, myst: 'done', arrived: true, step: 'done' } });
const g = createGame({ state: S, rnd, now: () => clock.t });
for (const id in NPCS) registerNPC(g, NPCS[id]);
seedQuestXp(g.S, QUESTS);
// Dialogues : lus jusqu'au bout tout de suite (onEnd), sans boucle infinie
const toasts = [], crashes = [];
let sayDepth = 0;
g.bus.on('say', d => { if (sayDepth > 5) return; sayDepth++; try { d && d.onEnd && d.onEnd(); } finally { sayDepth--; } });
g.bus.on('toast', t => toasts.push({ day: day(), t: String(t) }));
g.enterScene = (to, sp) => enterScene(g, to, sp || spawnIn(g.S, to));
const day = () => T.dayIndex(g.S);
const safe = (what, f) => { try { return f(); } catch (e) { crashes.push({ day: day(), what, err: (e.stack || String(e)).split('\n').slice(0, 3).join(' ← ').replace(/file:\/\/\S*?\/farmwest\//g, '') }); return false; } };

// une action du joueur prend un peu de temps réel (geste, délai entre deux coups) : l'horloge du jeu avance avec
function pass(ms = 700) {
  clock.t += ms;
  safe('temps', () => tickTime(g, ms));
  // ce que la boucle du jeu fait 4 fois par seconde (main.js, hudT)
  safe('igor', () => igorTick(g, false)); safe('semaine', () => { week1Tick(g); week1Rewards(g); });
  safe('xp quêtes', () => questXpTick(g, QUESTS)); safe('étal', () => { standTick(g); etalTick(g); }); safe('fête', () => feteTick(g));
}
const go = (scene) => { if (g.S.scene !== scene) safe('changer de zone : ' + scene, () => enterScene(g, scene, spawnIn(g.S, scene))); pass(300); };   // point d'arrivée de la zone (comme la téléportation du mode test)
const at = (x, y) => { g.S.x = x + .5; g.S.y = y + 1.4; };   // juste en dessous de la case visée (portée des outils)
const tired = () => g.S.energy < 6;
function collect() {   // ramasser ce qui est tombé dans la zone
  clock.t += 2000;
  for (const d of [...(g.S.drops || [])]) if ((d.scene || 'farm') === (g.S.scene || 'farm')) { g.S.x = d.x + .5; g.S.y = d.y + .5; safe('ramasser', () => pickDrops(g, d.x, d.y)); }
}
const need = id => { if (isRepaired(g.S, id)) return { wood: 0, stone: 0 }; const n = needOf(g.S, id) || {}, r = repairState(g.S, id); return { wood: Math.max(0, (n.wood || 0) - (r.wood || 0)), stone: Math.max(0, (n.stone || 0) - (r.stone || 0)) }; };
const inv = id => g.S.inv[id] || 0;
const potToMake = () => (g.S.recipes || []).includes('chaudron') && !(g.S.pots || []).length && !inv('chaudron');
const wantWood = () => need('house').wood + need('grange').wood + (g.S.resto && g.S.resto.oven ? 0 : 15) + (potToMake() ? 5 : 0) + 5;
const wantStone = () => need('house').stone + need('grange').stone + (g.S.resto && g.S.resto.oven ? 0 : 30) + (potToMake() ? 10 : 0) + 5;

// ── Stratégies : chacune dit si elle a quelque chose à faire, puis le fait (une petite étape) ──
const STRATS = [
  { n: 'courrier', serves: ['champ.courrier', 'golgolas.lettre', 'forge.lettre', 'monstres.lettre'],
    want: () => g.S.scene === 'farm' && (week1Unread(g.S) || !g.didMail), run: () => { g.didMail = true; safe('boîte aux lettres', () => openMailbox(g)); safe('lettre du Maire', () => readWeek1(g)); pass(); } },
  { n: 'tente', serves: ['debut.tente', 'semaine1.g0'], want: () => inv('tent') > 0 && !g.S.tent, run: () => { go('farm'); g.S.x = 5.5; g.S.y = 10.4; safe('tente', () => deployTent(g)); pass(); } },   // devant la cabane (TENT_ZONE, camp.js)
  { n: 'outils au sol', serves: ['debut.pioche', 'debut.hache', 'semaine1.g1'], want: () => FIELD_TOOLS.some(t => !(g.S.tools || {})[t.tool]), run: () => {
    go('farm'); for (const t of FIELD_TOOLS) if (!(g.S.tools || {})[t.tool]) { at(t.x, t.y); safe('outil au sol', () => pickFieldTool(g, t.x, t.y)); pass(); } } },
  { n: 'fête du Maire', serves: ['fete.aller', 'fete.saluer', 'fete.partir', 'semaine1.g2'], want: () => feteDue(g.S), run: () => {
    go('ranch'); for (let i = 0; i < 6; i++) { const id = Object.keys(g.npcs)[i]; safe('parler à la fête', () => talk(g, id)); pass(); } go('farm'); } },
  { n: 'parler aux habitants', serves: ['semaine2.g2'], want: () => (g.talkedDay !== day()), run: () => {
    g.talkedDay = day(); for (const id of Object.keys(g.npcs).slice(0, 4)) { safe('parler', () => talk(g, id)); pass(); } } },
  // on utilise d'abord ce qu'on a (réparer coûte peu d'énergie), puis on va chercher la suite
  { n: 'réparer cabane et grange', serves: ['cabane.cabane', 'debut.grange', 'semaine7.g0', 'semaine7.g1'], want: () => (g.S.tools || {}).hammer && ['house', 'grange'].some(id => !isRepaired(g.S, id) && (inv('wood') > 0 && need(id).wood || inv('stone') > 0 && need(id).stone)) && g.S.energy > 1, run: () => {
    go('farm'); g.S.sel = 'hammer';
    const keep = { stone: (g.S.resto && g.S.resto.oven ? 0 : 30) + (potToMake() ? 10 : 0), wood: (g.S.resto && g.S.resto.oven ? 0 : 15) + (potToMake() ? 5 : 0) };   // on garde de quoi faire le four et le chaudron
    const hide = k => { const n = Math.min(inv(k), keep[k]); g.S.inv[k] = inv(k) - n; return n; }, hidden = { stone: hide('stone'), wood: hide('wood') };
    try { for (const id of ['house', 'grange']) for (let i = 0; i < 300 && !isRepaired(g.S, id) && !tired(); i++) { const r = safe('réparer', () => contribute(g, id)); pass(400); if (!r) break; } }
    finally { for (const k in hidden) g.S.inv[k] = inv(k) + hidden[k]; } } },
  { n: 'bois', serves: ['cabane.cabane', 'debut.grange', 'semaine2.g0', 'semaine7.g0', 'semaine7.g1'], want: () => (g.S.tools || {}).axe && inv('wood') < wantWood() && !tired(), run: () => {
    go('farm'); g.S.sel = 'axe'; let cut = 0;
    for (const k of Object.keys(g.S.objs)) {   // on enchaîne les arbres adultes ; un arbre refusé est réessayé demain
      if (inv('wood') >= wantWood() || tired() || cut >= 6) break;
      const o = g.S.objs[k]; if (!o || o.t !== 'tree' || (o.g != null && o.g < 3) || g.blockedObj?.[k] === day()) continue;
      const [x, y] = k.split(',').map(Number); at(x, y);
      for (let i = 0; i < 20 && g.S.objs[k] && !tired(); i++) { const r = safe('couper', () => hitObject(g, x, y)); if (r === false) { if (!tired()) (g.blockedObj ||= {})[k] = day(); break; } pass(); }
      if (!g.S.objs[k]) cut++;
    }
    collect(); if (!cut) return 'rien à couper'; } },
  { n: 'pierres (carrière)', serves: ['cabane.cabane', 'debut.grange', 'semaine2.g1', 'debut.four', 'semaine4.g1'], want: () => (g.S.tools || {}).pick && inv('stone') < wantStone() && !tired(), run: () => {
    go('carriere'); safe('carrière', () => ensureNature(g, 'carriere')); g.S.sel = 'pick'; let broke = 0;
    const N = (g.S.nature || {}).carriere;
    for (const [k, o] of Object.entries((N && N.rocks) || {})) {   // on enchaîne les cailloux ; un caillou trop dur (niveau de minage) est sauté
      if (inv('stone') >= wantStone() || tired() || broke >= 8) break;
      if (o.border || o.t === 'vein' || g.blockedRock?.[k] === day()) continue;
      const [x, y] = k.split(',').map(Number); at(x, y);
      for (let i = 0; i < 20 && N.rocks[k] && !tired(); i++) { const r = safe('casser', () => hitNature(g, x, y)); if (r === false) { if (!tired()) (g.blockedRock ||= {})[k] = day(); break; } pass(); }
      if (!N.rocks[k]) broke++;
    }
    collect(); go('farm'); if (!broke) return 'plus de cailloux cassables'; } },
  { n: 'four de Remy', serves: ['debut.four', 'semaine4.g0', 'semaine4.g1'], want: () => !(g.S.resto && g.S.resto.knife) && ((g.S.tools || {}).hammer && inv('wood') >= 15 && inv('stone') >= 30 || (g.S.resto && g.S.resto.oven) || !(g.S.resto && g.S.resto.asked)), run: () => {
    go('resto'); const n = g.npcs.cuistot;
    if (g.S.resto && g.S.resto.oven) { safe('le dire à Remy', () => cuistotTalk(g, n)); pass(); go('farm'); return; }   // four réparé : on va le lui dire (il donne le couteau)
    safe('parler à Remy', () => cuistotTalk(g, n)); pass();
    if ((g.S.tools || {}).hammer && inv('wood') >= 15 && inv('stone') >= 30) { g.S.sel = 'hammer'; safe('réparer le four', () => repairOven(g)); pass(); safe('le dire à Remy', () => cuistotTalk(g, n)); pass(); }
    go('farm'); } },
  { n: 'outils de la grange', serves: ['semaine7.g1', 'champ.outils', 'debut.grange'], want: () => isRepaired(g.S, 'grange') && PICKUPS.some(p => !(g.S.tools || {})[p.tool]), run: () => {
    go('grange');   // les tunnels : on casse planches (hache) et éboulis (pioche), puis on prend la faucille et la pelle
    for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) if (BREAK_TOOL[tileAt('grange', x, y)]) { at(x, y); safe('grange', () => grangeAction(g, x, y)); }
    for (const p of PICKUPS) { at(p.x, p.y); safe('prendre un outil', () => grangeAction(g, p.x, p.y)); pass(); }
    go('farm'); } },
  { n: 'demande du panneau', serves: ['semaine3.g0'], want: () => { const q = safe('', () => dailyQuest(g)); return q && !q.done && inv(q.item) >= q.qty; }, run: () => {
    go('place'); safe('remettre la demande', () => deliverDaily(g)); pass(); go('farm'); } },
  { n: 'cadeau', serves: ['semaine5.g0'], want: () => !g.giftDay || g.giftDay !== day(), run: () => {
    g.giftDay = day(); const item = ['flower', 'wood', 'stone'].find(i => inv(i) > 0); if (!item) return 'rien à offrir';
    for (const id of Object.keys(g.npcs)) if (safe('offrir', () => gift(g, id, item, add))) break; pass(); } },
  { n: 'baies', serves: ['semaine6.g1', 'cuisine.cuire'], want: () => Math.max(inv('berry'), inv('mure')) < 4 && (g.S.recipes || []).includes('chaudron') && g.berryDay !== day(), run: () => {
    g.berryDay = day(); go('farm'); for (const [x, y] of BUSHES) { at(x, y); safe('cueillir', () => pickBush(g, x, y)); pass(300); } collect(); } },   // les baies tombent au sol
  { n: 'chaudron', serves: ['semaine6.g0', 'semaine6.g1', 'cuisine.fabriquer', 'cuisine.poser', 'cuisine.cuire'], want: () => (g.S.recipes || []).includes('chaudron') && (!(g.S.pots || []).length || (Math.max(inv('berry'), inv('mure')) >= 4 && !(g.S.pots || []).some(p => p.cook))) && g.potDay !== day(), run: () => {
    g.potDay = day(); go('farm');
    if (!(g.S.pots || []).length) { if (!inv('chaudron')) safe('fabriquer le chaudron', () => craftHand(g, 'chaudron'));
      if (inv('chaudron')) { let ok = false; for (let y = 10; y < 26 && !ok; y++) for (let x = 8; x < 26 && !ok; x++) { if (g.S.objs[x + ',' + y]) continue; g.S.x = x + .5; g.S.y = y + 1.5; ok = !!safe('poser le chaudron', () => placePot(g, x, y)); } } }   // première case d'herbe libre près de la cabane
    const pot = (g.S.pots || [])[0], b = inv('berry') >= 4 ? 'berry' : 'mure'; if (pot && inv(b) >= 4) {   // confiture : 4 baies (data/patterns.js)
      g.S.x = pot.x + .5; g.S.y = pot.y + 1.4; safe('cuire', () => cookPot(g, pot, { [b]: 4 })); }
    pass(); } },
  { n: 'reprendre au chaudron', serves: ['semaine6.g1', 'cuisine.cuire'], want: () => (g.S.pots || []).some(p => p.cook) && g.takeDay !== day(), run: () => {
    g.takeDay = day(); go('farm'); for (const p of g.S.pots) if (p.cook) { g.S.x = p.x + .5; g.S.y = p.y + 1.4; safe('reprendre le plat', () => usePot(g, p)); pass(); } } },
  { n: 'vendre à l’étal', serves: ['etal.vendre', 'etal.vendu', 'agri.vendre', 'chezsoi.etal'], want: () => !g.soldDay || day() - g.soldDay >= 2, run: () => {
    go('place'); pass(); const id = ['flower', 'wood', 'stone'].find(i => inv(i) > 0); if (!id) return 'rien à vendre';
    g.soldDay = day(); safe('mettre en vente', () => listItem(g, id, 1, 1)); pass(); go('farm'); } },
];

// ── Une journée : on fait ce qui reste à faire jusqu'à la fatigue ou au soir, puis on dort ──
const log = [], qDone = {};
const snapQuests = () => { for (const id of Object.keys(QUESTS)) { if (!questVisible(g.S, id)) continue; const { done } = questProgress(g.S, id); QUESTS[id].steps.forEach((s, i) => { const k = id + '.' + s.id; if (done[i] && !qDone[k]) qDone[k] = day(); }); } };
for (let d = 0; d < DAYS; d++) {
  const today = day(), did = [];
  // une stratégie qui ne fait rien avancer deux fois de suite est laissée de côté jusqu'au lendemain
  const key = () => JSON.stringify([g.S.inv, g.S.tools, g.S.tent, g.S.repair, g.S.resto, g.S.quests, g.S.week1, g.S.stand && g.S.stand.lots, g.S.scene === 'farm' ? 0 : 1]);
  const stuck = {};
  for (let step = 0; step < 120 && g.S.minute < 23 * 60; step++) {
    // bois ou pierres d'abord ? celle dont il manque proportionnellement le plus (l'énergie ne suffit pas pour tout)
    const order = inv('stone') / Math.max(1, wantStone()) < inv('wood') / Math.max(1, wantWood()) ? [...STRATS].sort((a, b) => (b.n.startsWith('pierres') ? 1 : 0) - (a.n.startsWith('pierres') ? 1 : 0)) : STRATS;
    const s = order.find(s => (stuck[s.n] || 0) < 2 && safe('choix ' + s.n, () => s.want()));
    if (!s) break;
    const k0 = key(), r = safe(s.n, () => s.run());
    if (key() === k0 || typeof r === 'string') stuck[s.n] = (stuck[s.n] || 0) + 1; else { stuck[s.n] = 0; s.lastEffect = today; }
    did.push(s.n + (typeof r === 'string' ? ` (${r})` : (stuck[s.n] >= 2 ? ' (sans effet)' : '')));
    snapQuests();
  }
  if (process.env.DEBUGDAY && +process.env.DEBUGDAY === today) console.log('j' + today, 'minute', g.S.minute, 'énergie', g.S.energy, 'stuck', JSON.stringify(stuck), STRATS.map(s => s.n + ':' + safe('', () => s.want())).join(' | '));
  // le soir : si la fête du Maire n'a pas encore eu lieu, on attend 18 h au lieu de se coucher (sinon jamais de fête)
  if (!(g.S.quests && g.S.quests.fete && g.S.quests.fete.done)) { go('farm'); for (let i = 0; i < 200 && g.S.minute < FETE_FROM; i++) pass(30_000); }
  if (feteDue(g.S)) STRATS.find(s => s.n === 'fête du Maire').run();
  go('farm'); const before = day();
  safe('dormir', () => g.S.tent ? sleepTent(g) : T.sleep(g));
  if (day() === before) { g.S.minute = CFG.BED_LIMIT - 1; for (let i = 0; i < 20 && day() === before; i++) pass(60_000); }   // pas pu dormir : la nuit tombe d'elle-même
  snapQuests();
  log.push({ day: today, did: [...new Set(did)], wood: inv('wood'), stone: inv('stone'), money: g.S.money, energy: Math.round(g.S.energy), level: g.S.pxp });
}

if (process.env.DEBUG) { console.log('baies', inv('berries'), 'mûres', inv('mures'), 'pots', JSON.stringify(g.S.pots), 'recettes', g.S.recipes); console.log(toasts.filter(t => /baie|chaudron|🍲|mûre|cuis/i.test(t.t)).slice(-12).map(t => 'j' + t.day + ' ' + t.t).join('\n')); console.log('outils', g.S.tools, 'énergie', g.S.energy, 'bois voulu', wantWood(), 'pierres voulues', wantStone(), 'grange', need('grange'), 'repair', JSON.stringify(g.S.repair));
  const trees = Object.values(g.S.objs).filter(o => o && o.t === 'tree'); console.log('arbres', trees.length, 'adultes', trees.filter(o => o.g == null || o.g >= 3).length);
  const N = (g.S.nature || {}).carriere; console.log('carrière', N && Object.values(N.rocks || {}).map(o => (o.border ? 'b' : '') + o.t).reduce((a, x) => (a[x] = (a[x] || 0) + 1, a), {}));
  for (const s of STRATS) console.log(s.n, safe('', () => s.want())); }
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
  '| Quête | État | Étapes (jour où le robot l\'a faite) |', '|---|---|---|', ...rows, '', '## Journées', ...log.map(l => `- j${l.day} : ${l.did.join(', ') || '—'} → ${l.wood} bois, ${l.stone} pierres, ${l.money} $, énergie ${l.energy}`)];
if (crashes.length) L.push('', '## Plantages', ...crashes.slice(0, 15).map(c => `- j${c.day}, ${c.what} : \`${c.err}\``));
if (Object.keys(refus).length) L.push('', '## Refus du jeu (messages)', ...Object.entries(refus).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([t, n]) => `- ${n} × « ${t} »`));
writeFileSync(new URL('../docs/JOUEUR.md', import.meta.url), L.join('\n') + '\n');
console.log(L.slice(4, 5).join('\n')); console.log(rows.filter(r => /BLOQUÉE|finie|en cours/.test(r)).map(r => r.split('|').slice(1, 3).join('→')).join('\n'));
if (crashes.length) console.log(crashes.slice(0, 5).map(c => `j${c.day} ${c.what}: ${c.err}`).join('\n'));
process.exit(blocked || crashes.length ? 1 : 0);
