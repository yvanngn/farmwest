import { agenda, completion, objectif } from '../systems/agenda.js';
import { defis } from '../systems/defis.js';
import { DEFI_TXT } from '../data/agenda.js';
import { suiviHistoire } from '../systems/agenda.js';   // 25/12 : journal des histoires
import { AGENDA_TXT as AGT } from '../data/agenda.js';
import { combatLvl, bonusDef } from '../systems/combatlvl.js';   // 24/12
import '../systems/quests.js';   // en premier : quests.js et fil.js s'importent l'un l'autre
import { JOURNAL, JOURNAL_TXT } from '../data/fil.js';
import { pagesLues } from '../systems/fil.js';
import { gazetteOn, coupures } from '../systems/gazette.js';
import { GAZETTE, GAZETTE_X, GAZETTE_SORTES, GAZETTE_LINES, COUPURES } from '../data/gazette.js';
import { equipDef } from '../systems/equip.js';
import { heroAtk } from '../systems/battle.js';
import { playerRows } from '../systems/players.js';
import { MANUEL } from '../data/manuel.gen.js';
import { aideVisible } from '../data/aide-deblocage.js';   // 04/12 (U5) : onglet ❓ Aide
import { museumCount, museum } from '../systems/museum.js';
import { COLLECTIONS, RELICS } from '../data/relics.js';   // 05/12 : carnet du musée
import { statLines } from '../systems/stats.js';
import { seasonSeeds } from '../data/veggies.js';
import { bioParts } from '../data/bios.js';
import { genre } from '../core/genre.js';
import { TIPS } from '../data/tips.js';
import { FISH, ZONE_NAMES } from '../data/fish.js';
import { deployTent } from '../systems/camp.js';
import { buyFaucille, faucilleEnVente, FAUCILLE_PRIX } from '../systems/debut.js';   // 18/12 (13 h 41) : faucille vendue chez Igor
import { DEBUT_TXT } from '../data/debut.js';
// Menu : sac, fabrication, boutique, forge, marché, liens.
import { $ } from './dom.js';
import { iconHTML } from './icons.js';
import { CFG } from '../config.js';
import { ITEMS } from '../data/items.js';
import { ANIMALS } from '../data/animals.js';
import { RECIPES } from '../data/recipes.js';
import { TOOLS } from '../data/items.js';
import { BUILDINGS } from '../data/buildings.js';
import { SHOPS, SELL_RATE } from '../data/shops.js';
import { FIL } from '../data/fil.js';
import { QUESTS, questProgress, filEtat } from '../systems/quests.js';
import { inBook, sideCount, canGiveBack, giveBack } from '../systems/offres.js';
import { OFFRE_TXT, LIVRE_MAX } from '../data/offres.js';
import { journal, setJournalTab, storySoFar } from '../systems/journal.js';
import { xpBar } from '../systems/level.js';
import { SLOTS, equipped, equippable, equip, unequip } from '../systems/equip.js';
import { isUnlocked } from '../systems/market.js';
import { canRepairBench, repairBench } from '../systems/economy.js';
import { etatSucces, FAMILLES } from '../systems/succes.js';   // 04/12
import { MSG as MSGS, fill as mfill } from '../data/messages.js';
import { peutConstruireCuisine, construireCuisine, CUISINE_COUT } from '../systems/cuisine.js';   // 04/12
import { WORKBENCH } from '../data/buildings.js';
import { craftHand, canCraftHand } from '../systems/cooking.js';
import { buyPattern, hasPattern } from '../systems/pots.js';
import { PATTERNS, POT_RECIPES } from '../data/patterns.js';
import { JOBS } from '../data/jobs.js';
import { jobXp, jobLevel, jobNext } from '../systems/jobs.js';
import { HAND_RECIPES, RECIPE_CATS } from '../data/recipes.js';
import { recipeOpen, level, levelOf } from '../systems/level.js';
import { CATS, catOf, seenItem, avgPrice, collectionCount } from '../systems/collection.js';
import { COLLECTION_TEXTS as CTX } from '../data/collectiontexts.js';
let colCat = 'tout';   // 01/12 : onglet de la collection
import { repLevel, repXp, repNext, standCap, STAND_MAX } from '../systems/stand.js';
import { ETAL_TEXTS as ETX, fill as efill } from '../data/etaltexts.js';
import { build, canBuild, canBuyAnimal, homeCount, buy, buyAnimal, buyBag, bagCost, buyStack, stackCost, STACKS, canCraft, craft } from '../systems/economy.js';
import { consume, toggleQuick } from '../systems/player.js';
import { SHEETS } from '../render/sheets.gen.js';   // 04/12 : planches en fichiers WebP (sheets.js = source des outils)
import { dollPortrait } from '../render/paperdoll.js';
import { folkPortrait } from '../render/folk.js';
import { startPlace } from '../systems/furniture.js';
import { planchePortrait } from '../render/sprites.js';
import { hearts, POINTS_PER_HEART } from '../systems/social.js';
import { ITEMS as ALL_ITEMS } from '../data/items.js';
import { slots, usedSlots, stackSize } from '../systems/inventory.js';
import { canUpgrade, upgradeTool, miningLevel, nextXp, toolTier, hasTool, skillLevel, agriOk } from '../systems/skills.js';
import { NEED, SKILL_NAMES, SKILL_MAX } from '../data/tools.js';
import { VEINS } from '../data/nature.js';

const JTABS = { journal: '📝 Activités', quests: '⭐ Quêtes en cours', social: '💞 Liens', histoire: '📖 Histoire' };   // 19/11 : onglets du journal
const TABS = { sac: 'Sac', journal: '📓 Journal', equip: '🎽 Équipement', poissons: '🐟 Poissons', metiers: '🧑‍🔧 Métiers', forge: 'Forge', social: 'Liens', recettes: '📜 Recettes', joueurs: '👥 Joueurs', aide: '❓ Aide', reglages: '⚙ Réglages' };   // 20/11 : les réglages (et la sauvegarde) passent dans le menu   // 19/11 : recettes et quêtes ont leur bouton près de l'action
// 25/11 (demande de l'utilisateur) : au début, on cache du menu ce qui ne sert pas encore et qui perturbe : la pêche (sans
// canne), l'équipement (sans rien à porter) et la forge / compétences (avant le niveau 3).
export function tabShown(S, k) {
  if (k === 'poissons') return !!(S.tools && S.tools.rod) || Object.keys(S.fishLog || {}).length > 0;
  if (k === 'equip') return Object.values(S.equip || {}).some(Boolean) || Object.keys(S.inv || {}).some(id => ITEMS[id] && ITEMS[id].equip && S.inv[id] > 0);
  if (k === 'pages') return gazetteOn(S) || pagesLues(S).length > 0;
  if (k === 'musee') return levelOf(S.pxp || 0) >= 8 || !!(S.museum && (S.museum.found.length || S.museum.given.length));   // 05/12 : le musée ouvre au niveau 8   // 29/11 : le livre de la cabane
  if (k === 'forge') return levelOf(S.pxp || 0) >= 3;
  if (k === 'aide' || k === 'carte' || k === 'reglages' || k === 'textes' || k === 'quests' || k === 'histoire' || k === 'journal' || k === 'social' || k === 'jour' || k === 'collections') return true;
  if (k === 'joueurs') return !!(S.game && S.game.mode === 'multi');   // 26/11 : qui joue dans la partie
  return true;
}
// 26/11 (refonte validée par l'utilisateur) : un seul menu, en 4 rubriques, chacune en tuiles. Le journal y est fondu
// (« Carnet ») : plus de menu dans le menu. Les écrans eux-mêmes (views) ne changent pas.
export const GROUPS = [
  { id: 'sac', n: '🎽 Équipement', items: [['equip', '🎽', 'Équipement']] },   // 27/11 (nuit) : plus de « Sac » ici, il est dans le bouton 🎒
  { id: 'fab', n: '🛠️ Fabriquer', items: [['recettes', '📕', 'Grimoire'], ['forge', '🔨', 'Forge']] },
  // 25/12 (l'utilisateur : « trop de menus, simplifier au max ») : le Carnet en 4 onglets ; tout ce qui se collectionne ou se relit est dans « Collections »
  { id: 'carnet', n: '📓 Carnet', items: [['jour', '📋', 'Aujourd’hui'], ['quests', '❗', 'Quêtes'], ['social', '💞', 'Habitants'], ['collections', '🗃️', 'Collections']] },
  { id: 'partie', n: '⚙ Paramètres', items: [['reglages', '⚙', 'Réglages'], ['aide', '❓', 'Aide'], ['metiers', '🧑‍🔧', 'Métiers'], ['joueurs', '👥', 'Joueurs'], ['textes', '✏️', 'Textes']] }   // 04/12 (U5) : ❓ Aide = le manuel du joueur
];
// 27/11 (lot 3, [32]) : recettes connues rangées par métier (un marque-page par métier qui a au moins une recette).
export function grimoire(S) {
  const jobOf = id => POT_RECIPES[id] && !HAND_RECIPES[id] ? 'cuisinier' : (HAND_RECIPES[id].job || 'cuisinier');
  const known = [...(S.recipes || []).filter(id => (HAND_RECIPES[id] && id !== 'campfire') || POT_RECIPES[id]),   // 20/11 : plus de feu de camp
    ...Object.keys(HAND_RECIPES).filter(id => HAND_RECIPES[id].libre && !(S.recipes || []).includes(id) && (recipeOpen(S, HAND_RECIPES[id]) || (HAND_RECIPES[id].unique && S[HAND_RECIPES[id].unique])))];   // 26/12 : recettes sans plan, dès qu'elles s'ouvrent
  return { jobOf, known, jobs: Object.keys(JOBS).filter(j => known.some(id => jobOf(id) === j)) };
}
export const SOUS_COLLECTIONS = [['poissons', '🐟', 'Poissons'], ['musee', '🏛️', 'Musée'], ['collection', '🗃️', 'Objets'], ['succes', '🏆', 'Succès'], ['pages', '📄', 'Pages et gazette'], ['histoire', '📖', 'Histoire vécue'], ['journal', '📝', 'Activités'], ['stats', '📊', 'Statistiques']];   // 25/12
export const groupOf = t => SOUS_COLLECTIONS.some(([k]) => k === t) ? 'carnet' : (GROUPS.find(G => G.items.some(([k]) => k === t)) || GROUPS[0]).id;
export const tilesOf = (S, gid) => (GROUPS.find(G => G.id === gid) || GROUPS[0]).items.filter(([k]) => tabShown(S, k));
const TITLES = { musee: '🏛️ Musée', succes: '🏆 Succès', collection: '🗃️ Collection', pages: '📰 Journal et gazette', social: '💞 Liens', trollShop: '🧌 Le troll des bois', stats: '📊 Statistiques', saloonShop: '🍹 Saloon Baloon', recettes: '📕 Grimoire', quests: '❗ Quêtes', poissons: '🐟 Carnet de pêche', market: '🏪 Marché', general: '🌱 Magasin général de Michou', carpenter: '🪚 Charpentier', workshop: '🛠️ Établi', animals: '🐾 Marchand d\'animaux', bakery: '🥖 Boulangerie', igorShop: '⚒️ Boutique d’Igor', butcher: '🥩 Boucherie', fishmonger: '🐟 Poissonnerie' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const it = id => ITEMS[id] || { n: id, i: '❔', p: 0 };

export function createMenu(g, opts) {
  const { online, audio } = opts;
  let tab = 'sac', recCat = 'feu', recPage = 0, jmode = false;
  const card = (h, cls = '') => `<div class="card ${cls}">${h}</div>`;
  // grille d'achat d'un commerce (×1 et ×5)
  const shopGrid = (S, id) => '<div class="grid">' + [...SHOPS[id].sells, ...(SHOPS[id].seasonal ? seasonSeeds(S.season || 0) : [])].filter(k => isUnlocked(S, k) && agriOk(S, ITEMS[k])).map(k => {   // 27/11 : + graines de saison
    const x = it(k);
    return card(`<div class="t">${iconHTML(k)} <b>${x.n}</b></div><div>${x.buy} $${x.eat ? ' · se mange' : ''}</div><div class="row" style="margin:0"><button data-buy="${k}" ${S.money >= x.buy ? '' : 'disabled'}>Acheter</button><button data-buy5="${k}" ${S.money >= x.buy * 5 ? '' : 'disabled'}>×5</button></div>`); }).join('') + '</div>';
  // 25/12 (l'utilisateur : rien qu'on ne puisse pas encore faire) : un patron n'est en vente qu'une fois ses ingrédients déjà eus, sauf ceux que la boutique vend elle-même
  const patronUtile = (S, shop, p) => { const r = p.pot ? POT_RECIPES[p.recipe] : HAND_RECIPES[p.recipe], vend = (SHOPS[shop] && SHOPS[shop].sells) || [];
    return !S.seen || !r || Object.keys(r.in || {}).every(i => S.seen[i] || (S.inv && S.inv[i] > 0) || vend.includes(i) || (i === 'fish' && Object.keys(S.seen).some(k => ITEMS[k] && ITEMS[k].fishItem))); };
  const patternGrid = (S, shop) => { const ps = Object.entries(PATTERNS).filter(([, p]) => p.shop === shop && p.recipe !== 'chaudron' && (hasPattern(S, Object.keys(PATTERNS).find(k => PATTERNS[k] === p)) || patronUtile(S, shop, p)));   // 20/11 : le chaudron vient de Remy
    if (!ps.length) return '';
    return '<h3>📜 Patrons</h3><div class="grid">' + ps.map(([id, p]) => { const r = p.pot ? POT_RECIPES[p.recipe] : HAND_RECIPES[p.recipe], o = it(r.out), own = hasPattern(S, id);
      return card(`<div class="t">📜 <b>${p.n}</b></div><div>${o.i} ${o.n} : ${Object.entries(r.in).map(([k, n]) => `${iconHTML(k)}${n}`).join(' ')}</div><div>${p.price} $ · ${JOBS[p.job].i} ${JOBS[p.job].n}${p.pot ? ' · chaudron 🍲' : ''}</div>${own ? '<small>✅ Déjà appris</small>' : p.soon ? '<button disabled>⏳ Bientôt</button>' : p.lvl && level(S) < p.lvl ? `<button disabled>🔒 Niveau ${p.lvl}</button>` : `<button data-pattern="${id}" ${S.money >= p.price ? '' : 'disabled'}>Acheter le patron</button>`}`); }).join('') + '</div>'; };
  const faucilleCard = S => faucilleEnVente(S) ? '<div class="grid">' + card(`<div class="t">🔪 <b>${DEBUT_TXT.faucilleShop}</b></div><div>${FAUCILLE_PRIX} $ · ${DEBUT_TXT.faucilleInfo}</div><div class="row" style="margin:0"><button data-faucille="1" ${S.money >= FAUCILLE_PRIX ? '' : 'disabled'}>${DEBUT_TXT.acheter}</button></div>`) + '</div>' : '';   // 18/12
  const sellBtn = shop => `<p class="row" style="margin:4px 0"><button data-sellto="${shop}">💰 Vendre ici (${SELL_RATE.shop * 100} % du prix)</button></p>`;   // 20/11
  const views = {
    aide: S => { const ouv = MANUEL.filter(x => aideVisible(S, x.t)), n = MANUEL.length - ouv.length;   // 04/12 : l'aide s'ouvre au fil de la découverte
      return `<div class="manuel">${ouv.map(x => `<details class="card"><summary><b>${x.t}</b></summary>${x.h}</details>`).join('')}${n ? `<p class="info">🔒 ${n} rubrique${n > 1 ? 's' : ''} s’ouvriront au fil de tes découvertes.</p>` : ''}</div>`; },   // 04/12 (U5) : manuel du joueur (docs/MANUEL.md, tools/manuel-jeu.mjs)
    joueurs: S => `<p class="info">👥 Les joueurs de la partie${S.game && S.game.code ? ' (code ' + esc(S.game.code) + ')' : ''}. Dernière connexion : dernière sauvegarde.</p><div id="plList"><p class="info">⏳ Chargement…</p></div>`,
    trollShop: S => `<p class="info">Le troll a étalé sa marchandise sur une souche. Il ne repassera pas avant un moment…</p>${shopGrid(S, 'troll')}`,   // 27/11 (lot 9)
    saloonShop: S => `<p class="info">Les boissons d’Ed : elles rendent de l’énergie. Le coca donne en plus un coup de vitesse (+50 %) pendant 5 minutes.</p>${shopGrid(S, 'saloon')}`,   // 25/11
    igorShop: S => `<p class="info">Patrons et outils du forgeron.</p>${sellBtn('forge')}${faucilleCard(S)}${patternGrid(S, 'forge')}${shopGrid(S, 'forge')}`,
    bakery: S => `<p class="info">Farine et patrons : le pain se prépare au chaudron.</p>${sellBtn('bakery')}${patternGrid(S, 'bakery')}${shopGrid(S, 'bakery')}`,
    butcher: S => `<p class="info">De la bonne viande pour vos futurs plats.</p>${sellBtn('butcher')}${patternGrid(S, 'butcher')}${shopGrid(S, 'butcher')}`,
    fishmonger: S => `<p class="info">Arrivage du jour.</p>${sellBtn('fishmonger')}${patternGrid(S, 'fishmonger')}${shopGrid(S, 'fishmonger')}`,
    poissons(S) {
      const L = S.fishLog || {}, got = FISH.filter(f => L[f.id]).length, SAI = ['Printemps', 'Été', 'Automne', 'Hiver'], hh = m => `${Math.floor(m / 60) % 24}h`;
      const when = w => `${SAI[w.season]} j${w.day}, an ${w.year || 1}, ${hh(w.minute)} · ${ZONE_NAMES[w.zone] || w.zone}`;
      return `<p class="info">Carnet de pêche : ${got}/${FISH.length} espèces.</p><div class="fish-list">` + FISH.map(f => { const e = L[f.id];
        return e ? `<div class="fish-row"><span class="fi">${f.i}</span><div><b>${f.n}</b> <small>×${e.n} · record ${e.best} cm · ${f.p} $</small>
          <small>Où : ${f.zones.map(z => ZONE_NAMES[z]).join(', ')} · ${f.seasons.map(s => SAI[s]).join(', ')} · de ${hh(f.from)} à ${hh(f.to)}</small>
          <small>1re prise : ${when(e.first)}${e.last && e.n > 1 ? ` · dernière : ${when(e.last)}` : ''}</small></div></div>`
          : `<div class="fish-row inconnu"><span class="fi">❔</span><div><b>???</b> <small>On dit qu'il vit dans ${f.zones.map(z => ZONE_NAMES[z]).join(' ou ')}.</small></div></div>`; }).join('') + '</div>';
    },
    collection(S) {   // 01/12 (demande de l'utilisateur) : objets trouvés, les autres en ombre ; prix moyen et nombre vendus
      const ids = Object.keys(ITEMS).filter(id => colCat === 'tout' || catOf(id) === colCat), all = Object.keys(ITEMS).length;
      const tabs = '<div class="tabs col-tabs">' + ['tout', ...CATS].map(c => `<button data-colcat="${c}" class="${c === colCat ? 'on' : ''}">${CTX.cats[c]}</button>`).join('') + '</div>';
      const cells = ids.map(id => { const ok = seenItem(S, id), e = (S.sold || {})[id], av = avgPrice(S, id);
        return ok ? `<div class="col-cell" title="${esc(ITEMS[id].n)}">${iconHTML(id)}<b>${esc(ITEMS[id].n)}</b><small>${e ? efill(CTX.vendus, { n: e.n }) + ' · ' + efill(CTX.prixMoyen, { v: av }) : CTX.jamaisVendu}</small></div>`
          : `<div class="col-cell ombre" title="${esc(CTX.inconnu)}">${iconHTML(id)}<b>???</b><small>${CTX.inconnu}</small></div>`; }).join('');
      return `<p class="info">${CTX.info} <b>${efill(CTX.compte, { n: collectionCount(S), total: all })}</b></p>${tabs}<div class="col-grid">${cells}</div>`;
    },
    musee(S) {   // 05/12 (0.7.4) : carnet du musée, par collection
      const M = museum(S);
      return `<p class="info">${CTX.museeInfo} <b>${M.given.length} / ${Object.keys(RELICS).length}</b></p>` + COLLECTIONS.map(c => {
        const n = c.items.filter(([id]) => M.given.includes(id)).length;
        return card(`<div class="t">${c.i} <b>${esc(c.n)}</b> <small>${n} / ${c.items.length}</small></div><div class="col-grid">` + c.items.map(([id, nom, ic]) => {
          const don = M.given.includes(id), vu = M.found.includes(id);
          return `<div class="col-cell${don ? '' : ' ombre'}" title="${esc(don || vu ? nom : CTX.inconnu)}">${don || vu ? iconHTML(id) : '❔'}<small>${esc(don ? nom : vu ? CTX.museeTrouve : CTX.inconnu)}</small></div>`; }).join('') + '</div>');
      }).join('');
    },
    succes(S) {   // 04/12 (demande de l'utilisateur) : succès et trophées, par famille
      const E = etatSucces(S), n = E.filter(s => s.ok).length;
      return `<p class="info">${esc(mfill(MSGS.succes.info, { n, total: E.length }))}</p>` + Object.entries(FAMILLES).map(([f, titre]) => `<h3>${titre}</h3><div class="grid">` + E.filter(s => s.f === f).map(s =>
        card(`<div class="t">${s.ok ? s.i : '🔒'} <b>${esc(s.n)}</b>${s.ok ? ' ✔' : ''}</div><div><small>${esc(s.d)}</small></div>${s.ok ? '' : `<div class="xp"><span>${s.cur.toLocaleString('fr-FR')} / ${s.but.toLocaleString('fr-FR')}</span><div class="bar"><i style="width:${Math.round(100 * s.cur / s.but)}%;background:linear-gradient(90deg,#c99a3a,#ffdf8a)"></i></div></div>`}`)).join('') + '</div>').join('');
    },
    jour(S) {   // 25/12 : « Aujourd'hui » : le carnet du jour, la quête suivie, les défis de la semaine
      const A = agenda(S, g.now()).filter(t => !t.startsWith('🎯')), D = defis(S), c = completion(S), q = objectif(S);
      return (q ? `<p class="info">▶ <b>${esc(q)}</b></p>` : '') + `<h3>${esc(AGT.titre)}</h3><ul class="vie">${A.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`
        + `<h3>${esc(DEFI_TXT.titre)}</h3><ul class="vie">${D.map(d => `<li>${d.fini ? '✔' : '🎯'} ${esc(d.t)} — ${d.fait} / ${d.but} (+${d.prix} $)</li>`).join('')}</ul>`
        + `<p class="info">${esc(mfill(AGT.complet, c))}</p>`;
    },
    collections(S) {   // 25/12 : tout ce qui se collectionne ou se relit, en tuiles
      return `<div class="m-tiles">${SOUS_COLLECTIONS.filter(([k]) => tabShown(S, k)).map(([k, i, n]) => `<button data-goto="${k}" class="m-tile"><big>${i}</big>${n}</button>`).join('')}</div>`;
    },
    stats(S) {   // 27/11 (lot 3, [8], demande de l'utilisateur) : statistiques
      const FI = Object.fromEntries(FISH.map(f => [f.id, f])), rn = id => (ITEMS[id] ? ITEMS[id].i + ' ' + ITEMS[id].n : id);
      const rl = repLevel(S), rx = repXp(S), rn2 = repNext(S), rp = Math.round(100 * rx / rn2), full = standCap(S) >= STAND_MAX;   // 01/12 (patch 0.4.0) : réputation de l'étal (affichée ici seulement)
      const rep = `<div class="xp"><b>${efill(ETX.reputation, { niv: rl })}</b><span>${full ? 'max' : rx + ' / ' + rn2} XP</span><div class="bar"><i style="width:${full ? 100 : rp}%;background:linear-gradient(90deg,#c99a3a,#ffdf8a)"></i></div><small>${efill(ETX.reputationInfo, { places: standCap(S) })}</small></div>`;
      return rep + '<div class="stats">' + statLines(S, { ITEMS, FISH: FI, museumCount: museum(S).found.length, recipeName: rn }).map(([k, v]) => `<div class="stat-row"><b>${k}</b><span>${esc(String(v))}</span></div>`).join('') + '</div>';
    },
    recettes(S) {   // 27/11 (lot 3, [32], demande de l'utilisateur) : le grimoire — on le feuillette comme un livre ; un marque-page par
      // métier, qui n'apparaît qu'avec la première recette apprise de ce métier ; vide au début, sans marque-page.
      const { jobOf, known, jobs } = grimoire(S);
      if (!jobs.length) return '<div class="grimoire vide"><div class="page"><p class="g-titre">📕 Grimoire</p><p class="info">Les pages sont blanches… Chaque recette apprise (patrons des boutiques, plats découverts au chaudron) viendra s’écrire ici.</p></div></div>';
      if (!jobs.includes(recCat)) { recCat = jobs[0]; recPage = 0; }
      const list = known.filter(id => jobOf(id) === recCat), PER = 4, pages = Math.max(1, Math.ceil(list.length / PER)); recPage = Math.min(recPage, pages - 1);
      const entry = id => { const pot = !!POT_RECIPES[id] && !HAND_RECIPES[id], r = pot ? POT_RECIPES[id] : HAND_RECIPES[id];
        const btn = pot ? '<small>🍲 au chaudron</small>' : r.unique && S[r.unique] ? `<small>${esc(MSGS.inventory.dejaPorte)}</small>` : recipeOpen(S, r) ? `<button data-hcraft="${id}" ${canCraftHand(S, id) ? '' : 'disabled'}>Fabriquer</button>` : `<button disabled>🔒 Niveau ${r.lvl}</button>`;
        return `<div class="g-rec"><div class="t">${iconHTML(r.out)} <b>${it(r.out).n}</b> ×${r.q}</div><div>${Object.entries(r.in).map(([k, n]) => `${iconHTML(k)}${n}${pot ? '' : ` <small>(${S.inv[k] || 0})</small>`}`).join(pot ? ' + ' : ' ')}</div>${btn}</div>`; };
      const shown = list.slice(recPage * PER, recPage * PER + PER), half = Math.ceil(shown.length / 2);
      const marks = '<div class="g-marks">' + jobs.map(j => `<button data-rcat="${j}" class="g-mark${j === recCat ? ' on' : ''}" title="${JOBS[j].n}">${JOBS[j].i}<span>${JOBS[j].n}</span></button>`).join('') + '</div>';
      return `<div class="grimoire">${marks}<div class="g-livre"><div class="page">${shown.slice(0, half).map(entry).join('')}</div><div class="page">${shown.slice(half).map(entry).join('')}</div></div>`
        + `<div class="g-nav"><button data-rpage="-1" ${recPage ? '' : 'disabled'}>◀</button><small>${JOBS[recCat].i} ${JOBS[recCat].n} · page ${recPage + 1} / ${pages}</small><button data-rpage="1" ${recPage < pages - 1 ? '' : 'disabled'}>▶</button></div></div>`;
    },
    sac(S) {
      const ids = Object.keys(S.inv);
      return `<p class="info">${usedSlots(S)}/${slots(S)} cases utilisées · ${stackSize(S)} objets max par case</p>` + (ids.length ? '<div class="grid">' + ids.map(id => card(`<div class="t">${iconHTML(id)} <b>${it(id).n}</b></div><div>×${S.inv[id]} · ${Math.ceil(S.inv[id] / stackSize(S))} case(s) · ${it(id).p}$/u</div>${it(id).eat ? `<button data-use="${id}">Utiliser</button>` : it(id).tent ? `<button data-deploy="${id}" class="primaire">⛺ Déployer</button>` : it(id).furni ? `<button data-furni="${id}" class="primaire">🪑 Poser</button>` : ''}<button data-quick="${id}" class="mini">${(S.quick || []).includes(id) ? '★ Retirer de la barre' : '☆ Barre rapide'}</button>`)).join('') + '</div>' : 'Sac vide.');
    },
    workshop(S) { return '<p class="info">Ton établi, à la maison. D\'autres plans viendront plus tard.</p>' + views.craft(S); },
    craft(S) {
      return '<div class="grid">' + RECIPES.map((r, i) => card(`<div class="t">${iconHTML(r.out)} <b>${it(r.out).n}</b> ×${r.q}</div><div>${Object.entries(r.in).map(([k, n]) => `${iconHTML(k)}${n} <small>(${S.inv[k] || 0})</small>`).join(' ')}</div>${recipeOpen(S, r) ? `<button data-craft="${i}" ${canCraft(S, r) ? '' : 'disabled'}>Fabriquer</button>` : `<button disabled>🔒 Niveau ${r.lvl}</button>`}${r.furni ? '<small>🪑 meuble à poser chez toi</small>' : ''}`)).join('') + '</div>';   // 27/11 (soir) : recettes verrouillées par le niveau (meubles)
    },
    forge(S) {   // 20/11 : plus d'amélioration d'outils : les compétences (minage, bûcheron) débloquent les passages et les gros obstacles
      const bar = sk => { const xp = ((S.skills || {})[sk] || { xp: 0 }).xp, lv = skillLevel(S, sk), nx = nextXp(xp), pct = nx ? Math.round(xp / nx * 100) : 100;
        return `<div class="xp"><b>${SKILL_NAMES[sk]} niveau ${lv}${lv >= SKILL_MAX ? ' (max)' : ''}</b><span>${xp}${nx ? ' / ' + nx : ''} XP</span><div class="bar"><i style="width:${pct}%;background:linear-gradient(90deg,#c99a3a,#ffdf8a)"></i></div></div>`; };
      const row = (t, sk, n) => `<li>${skillLevel(S, sk) >= n ? '✅' : '🔒'} ${t} — ${sk === 'wood' ? 'bûcheron' : 'minage'} ${n}</li>`;
      return bar('mining') + bar('wood') + bar('farm') + '<p class="info">Plus d’amélioration d’outils : ce sont tes compétences qui comptent. Casse des cailloux et coupe des arbres pour progresser (niveau 10 au maximum).</p><ul class="reqs">'
        + row('Arbre tombé qui barre la forêt', ...NEED.forestTree) + row('Gros cailloux de la carrière', ...NEED.boulder)
        + Object.entries(NEED.vein).filter(([v]) => v !== 'tin').map(([v, n]) => row(VEINS[v].n, 'mining', n)).join('') + '</ul>';
    },
    carpenter(S) {
      const why = { money: "Pas assez d'argent", wood: 'Pas assez de bois', stone: 'Pas assez de pierre', level: 'Niveau insuffisant' };
      return sellBtn('carpenter') + patternGrid(S, 'carpenter') + '<p class="info">Les bâtiments se construisent au nord de l\'enclos, sur leur emplacement balisé.</p><div class="grid">' + Object.entries(BUILDINGS).map(([id, b]) => {
        const r = canBuild(S, id), c = b.cost;
        return card(`<div class="t">${b.i} <b>${b.n}</b></div><div>Pour les ${b.for} · ${b.cap} places</div>`
          + (S.built && S.built[id] ? '<div>Construit ✔</div>'
            : `<div>${c.money} $${c.wood ? ` · ${c.wood} 🪵 <small>(${S.inv.wood || 0})</small>` : ''}${c.stone ? ` · ${c.stone} 🪨 <small>(${S.inv.stone || 0})</small>` : ''}${b.lvl ? ` · niveau ${b.lvl}` : ''}</div><button data-build="${id}" ${r.ok ? '' : 'disabled'}>Construire</button>${r.ok ? '' : `<small>${why[r.why] || ''}</small>`}`));
      }).join('') + (() => {
        const r = canRepairBench(S), c = WORKBENCH.cost;
        return card(`<div class="t">${WORKBENCH.i} <b>${WORKBENCH.n}</b></div><div>L'établi de ta maison, pour fabriquer des objets</div>`
          + (S.workbench ? '<div>Réparé ✔</div>' : `<div>${c.money} $ · ${c.wood} 🪵 · ${c.stone} 🪨</div><button data-bench="1" ${r.ok ? '' : 'disabled'}>Réparer</button>${r.ok ? '' : `<small>${why[r.why] || ''}</small>`}`));
      })() + (() => {   // 04/12 : la cuisine western (cabane retapée)
        const r = peutConstruireCuisine(S), c = CUISINE_COUT, why = { cabane: 'Retape d’abord la cabane', money: "Pas assez d'argent", wood: 'Pas assez de bois', stone: 'Pas assez de pierre', tissu: 'Pas assez de tissu' };
        return card(`<div class="t">🍳 <b>Cuisine western</b></div><div>Dans la cabane : un fourneau (plats plus rapides, plus d’énergie) et de grands placards pour la nourriture</div>`
          + (S.cuisine ? '<div>Construite ✔</div>' : `<div>${c.money} $ · ${c.wood} 🪵 · ${c.stone} 🪨 · ${c.tissu} 🧵 <small>(${S.inv.tissu || 0})</small></div><button data-cuisine="1" ${r.ok ? '' : 'disabled'}>Construire</button>${r.ok ? '' : `<small>${why[r.why] || ''}</small>`}`));
      })() + '</div>';
    },
    animals(S) {
      return sellBtn('feed') + shopGrid(S, 'feed') + '<h3>🐾 Animaux</h3><div class="grid">' + Object.entries(ANIMALS).filter(([id]) => isUnlocked(S, id)).map(([id, a]) => {
        const r = canBuyAnimal(S, id), home = a.home && BUILDINGS[a.home];
        const why = { home: `Il faut d'abord ${home ? home.un : ''} (charpentier)`, full: home ? home.plein : '', money: "Pas assez d'argent", max: 'Pas plus pour l’instant' };
        return card(`<div class="t">${a.i} <b>${a.n}</b></div><div>${a.buy} $${a.prod ? ` · ${iconHTML(a.prod)} tous les ${a.every} j` : ' · compagnon'}</div>`
          + (home ? `<small>${home.i} ${home.n} : ${homeCount(S, a.home)}/${home.cap}</small>` : '<small>Vit en liberté</small>')
          + `<button data-animal="${id}" ${r.ok ? '' : 'disabled'}>Acheter</button>${r.ok ? '' : `<small>${why[r.why]}</small>`}`);
      }).join('') + '</div>' + (['rabbit', 'pig', 'sheep'].some(k => !isUnlocked(S, k)) ? '<p class="info">D\'autres animaux arriveront avec la caravane 🐪 (panneau d\'affichage).</p>' : '');
    },
    general(S) { return views.market(S); },   // 27/11 (lot 4, [6]) : le magasin général de Michou (avant : la halle)
    market(S) {
      const players = opts.market ? '<div id="pm"><p class="info">Chargement…</p></div>' : '<p class="info">Hors ligne : le marché entre joueurs a besoin de la connexion.</p>';
      return `<h3>${SHOPS.stall.i} ${SHOPS.stall.n}</h3>${sellBtn('stall')}${patternGrid(S, 'stall')}${shopGrid(S, 'stall')}<h3>👥 Entre joueurs</h3><p class="info">Vendez vos produits aux autres joueurs, ou achetez les leurs. Les demandes du village sont sur le panneau d'affichage, à côté.</p>${players}`;
    },
    metiers(S) {
      return '<p class="info">Tout le monde peut pratiquer tous les métiers. On gagne de l’expérience en fabriquant (patrons achetés dans les magasins) et en cuisinant au chaudron.</p><div class="grid">' + Object.entries(JOBS).map(([id, j]) => {
        const xp = jobXp(S, id), l = jobLevel(xp), nx = jobNext(xp);
        return card(`<div class="t">${j.i} <b>${j.n}</b></div><div>Niveau ${l}/10</div><div class="bar"><i style="width:${nx ? Math.min(100, xp / nx * 100) : 100}%"></i></div><small>${nx ? `${xp}/${nx} XP` : 'Niveau max'}</small>`); }).join('') + '</div>';
    },
    quests(S) {
      const dn = (S.year - 1) * 120 + S.season * 30 + S.day;
      const one = id => {
        const { q, done, cur } = questProgress(S, id);
        // 23/11 : seulement les 3 prochaines étapes (les faites sont résumées, les suivantes cachées)
        const todo = q.steps.map((st, i) => i).filter(i => !done[i]), shown = todo.slice(0, 3), ndone = done.filter(Boolean).length, more = todo.length - shown.length;
        return card(`<div class="t" style="font-size:1.1em">${q.i} <b>${q.n}</b></div><ol class="etapes">`
          + (ndone ? `<li class="fait">✔ ${ndone} étape${ndone > 1 ? 's' : ''} faite${ndone > 1 ? 's' : ''}</li>` : '')
          + shown.map(i => { const st = q.steps[i]; return `<li class="${i === cur ? 'encours' : 'avenir'}">${i === cur ? '▸ ' : ''}${esc(genre(st.t, g.S))}${st.locked && i === cur ? ' <small>(bientôt)</small>' : ''}</li>`; }).join('')
          + (more > 0 ? `<li class="avenir"><small>… et ${more} étape${more > 1 ? 's' : ''} de plus</small></li>` : '') + '</ol>' + (canGiveBack(S, id) ? `<button data-qrend="${id}">${OFFRE_TXT.rendre}</button>` : ''));
      };
      const ids = Object.keys(QUESTS).filter(id => inBook(S, id) && (dn >= (QUESTS[id].from || 0) || Object.keys(S.quests?.[id] || {}).length))
        .sort((a, b) => (QUESTS[b].order || 0) - (QUESTS[a].order || 0));   // « Premiers pas » en tête
      // 25/11 (demande de l'utilisateur) : trois onglets — principales, secondaires (mis en avant s'il y en a en cours), terminées
      const fini = id => questProgress(S, id).cur >= QUESTS[id].steps.length;
      // 26/11 (demande de l'utilisateur) : plus de « principales / secondaires » : une seule liste « En cours » (l'histoire en tête)
      const cours = [...ids.filter(id => QUESTS[id].main && !fini(id)), ...ids.filter(id => !QUESTS[id].main && !fini(id))], over = ids.filter(fini);
      const F = filEtat(S), ch = cours.filter(id => QUESTS[id].fil), filCarte = `<div class="qfil"><h3>${FIL.histoire} <small>${F.fait} / ${F.total}</small></h3>${ch.map(one).join('') || (F.attend || F.bientot ? card(`<div class="t">📖 <b>${FIL.suiteTitre}</b></div><p class="info">${F.attend ? FIL.suite.replace('{n}', F.attend) : FIL.bientot}</p>`) : '')}<h3>${FIL.autres}</h3></div>`;   // 17/12 : le fil rouge en tête
      const doneCard = id => card(`<div class="t">${QUESTS[id].i} <b>${QUESTS[id].n}</b> <small>✔ terminée</small></div>`);
      const pane = (k, list, f) => `<div class="qp qp-${k}">${list.map(f).join('') || '<p class="info">Aucune pour l’instant.</p>'}</div>`;
      const tab = (k, t, n, hot, on) => `<input type="radio" name="qtab" id="qt-${k}"${on ? ' checked' : ''}><label for="qt-${k}" class="${hot ? 'hot' : ''}">${t}${n ? ` <b>${n}</b>` : ''}</label>`;
      const barre = (t, n, tot, k) => `<div class="carnet"><span>${t}</span><progress max="${tot}" value="${n}"></progress><b>${n} / ${tot}</b><button data-carnet="${k}">${CTX.ouvrir}</button></div>`;   // 05/12 (0.7.4) : carnets mis en avant
      const fl = S.fishLog || {}, carnets = card(`<div class="t"><b>${CTX.carnets}</b></div>`
        + (S.tools && S.tools.rod || Object.keys(fl).length ? barre(CTX.carnetPeche, FISH.filter(f => fl[f.id]).length, FISH.length, 'poissons') : '')
        + (level(S) >= 8 || museum(S).found.length ? barre(CTX.carnetMusee, museum(S).given.length, Object.keys(RELICS).length, 'musee') : '')
        + barre(CTX.carnetCollection, collectionCount(S), Object.keys(ITEMS).length, 'collection'));
      return carnets + `<div class="qtabs">${tab('main', '📜 En cours', cours.length, false, true)}${tab('over', '✔ Terminées', over.length, false, false)}`
        + `<p class="info">${OFFRE_TXT.place.replace('{n}', sideCount(S)).replace('{max}', LIVRE_MAX)}</p>${filCarte}${pane('main', cours.filter(id => !QUESTS[id].fil), one)}${pane('over', over, doneCard)}</div>`;
    },
    equip(S) {   // 19/11 : équipement
      const slots = Object.entries(SLOTS).map(([k, n]) => { const id = equipped(S, k), it = id && ALL_ITEMS[id];
        return card(`<div class="t">${n}</div>${it ? `<div>${iconHTML(id)} <b>${it.n}</b>${it.speed ? ` <small>· vitesse × ${it.speed}</small>` : ''}${it.atk ? ` <small>· ⚔️ +${it.atk}</small>` : ''}${it.def ? ` <small>· 🛡️ +${it.def}</small>` : ''}</div><button data-unequip="${k}">Retirer</button>` : '<small>Rien</small>'}`); }).join('');
      const bag = equippable(S).map(id => card(`<div class="t">${iconHTML(id)} <b>${ALL_ITEMS[id].n}</b></div><small>${SLOTS[ALL_ITEMS[id].equip]}${ALL_ITEMS[id].atk ? ` · ⚔️ +${ALL_ITEMS[id].atk}` : ''}${ALL_ITEMS[id].def ? ` · 🛡️ +${ALL_ITEMS[id].def}` : ''}</small><button data-equip="${id}">Équiper</button>`)).join('');
      const tot = `<p class="info">🎖️ Niveau de combat ${combatLvl(S)}/10 · ❤️ ${S.maxHp} PV · ⚔️ Attaque ${heroAtk(S)} · 🛡️ Défense ${equipDef(S) + bonusDef(S)}${S.magie && S.magie.on ? ` · 💧 Mana ${S.magie.mana}/${S.magie.max}` : ''}</p>`;   // 14/12 : le total
      return `<p class="info">Ce que tu portes. Les objets équipés quittent le sac.</p>${tot}<div class="grid">${slots}</div><h3>Dans le sac</h3>${bag ? `<div class="grid">${bag}</div>` : '<p class="info">Aucun objet à équiper.</p>'}`;
    },
    journal(S) {   // 19/11 : les 200 dernières activités, les plus récentes en haut
      const L = journal(S).log;
      return `<p class="info">📓 Les ${L.length} dernières activités (200 au plus).</p><ul class="journal">` + L.slice().reverse().map(e => `<li><small>${esc(e.w)}</small> ${esc(e.t)}</li>`).join('') + '</ul>' + (L.length ? '' : '<p class="info">Rien encore… La page est blanche.</p>');
    },
    pages(S) {   // 17/12 : le journal de Mélody et la gazette
      const J = pagesLues(S), f = coupures(S).slice().sort((a, b) => a - b), connu = !!(S.quests && S.quests.ghost && S.quests.ghost.compris);
      const jour = J.length ? `<h3>${connu ? JOURNAL_TXT.onglet : JOURNAL_TXT.anonyme} <small>${J.length} / ${JOURNAL.length}</small></h3>` + J.map(p => card(`<div>« ${esc(p.t)} »</div>`)).join('') : '';
      return jour + `<h3>📰 La Gazette de Farmwest <small>${f.length} / ${COUPURES}</small></h3>` + (f.map(i => { const X = GAZETTE_X[i] || { k: 'annonce' }; return card(`<div class="t"><b>${GAZETTE_SORTES[X.k]}</b>${X.k === 'carte' && (S.gazette.tresors || []).includes(i) ? ' ✔' : ''}</div><div>${esc(GAZETTE[i])}</div>`); }).join('') || `<p class="info">${esc(GAZETTE_LINES.vide)}</p>`);
    },
    histoire(S) {
      const H = storySoFar(S);
      return '<p class="info">📖 Ce que tu as vécu à Farmwest jusqu’ici.</p>' + (H.map(c => card(`<div class="t">${c.i} <b>${esc(c.n)}</b>${c.fini ? ' ✔' : ''}</div><ol class="etapes">${c.steps.map(t => `<li class="fait">${esc(t)}</li>`).join('')}</ol>`)).join('') || '<p class="info">Ton histoire ne fait que commencer.</p>');
    },
    social(S) {
      const ids = Object.keys(S.social);
      // fiche de chaque habitant : cœurs, goûts découverts par degré, ce qu'on sait de sa vie
      const fiche = id => {
        const n = g.npcs[id], r = S.social[id]; if (!n) return '';
        const h = hearts(r), pts = Math.max(0, r.points);
        const life = (r.seen || []).map(i => n.story && n.story[i] ? `<li>${esc(n.story[i].t)}</li>` : '').join('');
        const pp = n.look && (planchePortrait(n.look) || folkPortrait(n.look) || dollPortrait(n.look)), Z = 2;   // 22/11 : portrait pris dans la planche de l'habitant (sinon dessiné par le code)
        const pic = pp ? `<div class="portrait" style="width:${pp.w * Z}px;height:${pp.h * Z}px;background:url(${pp.url}) 0 0/100% 100% no-repeat;image-rendering:pixelated"></div>` : '';
        return card(`<div class="pnj"><div class="tete">${pic}<div class="nom" style="color:${n.color}">${esc(n.name)}</div></div>
          <div>${'❤️'.repeat(h) + '🤍'.repeat(Math.max(0, 10 - h))}</div>
          <small>${pts % POINTS_PER_HEART}/${POINTS_PER_HEART} vers le prochain cœur · aujourd'hui : ${r.talked ? '💬 ✔' : '💬 —'}</small>
          ${life ? `<h4>Ce que je sais ${n.de || 'de lui'}</h4><ul class="vie">${life}</ul>` : ''}
          ${(H => !H ? '' : `<h4>${esc(AGT.histTitre)}</h4><ul class="vie">${H.faites.map(t => `<li>${esc(mfill(AGT.histFaite, { titre: t }))}</li>`).join('')}<li>${esc(!H.suite ? AGT.histFin : H.suite.enCours ? mfill(AGT.histEnCours, { titre: H.suite.titre }) : mfill(AGT.histSuite, { h: H.suite.h }))}</li></ul>`)(suiviHistoire(S, id))}
          ${(b => b.length ? `<h4>📖 Sa bio</h4><ul class="vie">${b.map(t => `<li>${esc(genre(t, S))}</li>`).join('')}</ul>` : '')(bioParts(id, h))}</div>`);   // 27/11 (lot 3, [27]) : un morceau de bio par cœur
      };
      // 27/11 (soir, demande de l'utilisateur) : une grille de portraits (bien visible sur téléphone) ; toucher un portrait ouvre sa fiche
      if (socialSel && ids.includes(socialSel)) return `<button data-pnj="" class="pnj-back">◀ Tous les habitants</button>` + fiche(socialSel);
      const met = ids.filter(id => g.npcs[id] && S.social[id] && (S.social[id].talks || S.social[id].points)).sort(   // 18/12 (l'utilisateur) : seulement les habitants déjà rencontrés
        (a, b) => S.social[b].points - S.social[a].points);
      const tile = id => { const n = g.npcs[id], r = S.social[id], h = hearts(r), pp = n.look && (planchePortrait(n.look) || folkPortrait(n.look) || dollPortrait(n.look));
        return `<button class="pnj-tile" data-pnj="${id}">${pp ? `<span class="pnj-pic" style="background-image:url(${pp.url});aspect-ratio:${pp.w}/${pp.h}"></span>` : '<span class="pnj-pic vide">?</span>'}<b style="color:${n.color}">${esc(n.name)}</b><span class="pnj-coeurs"><i style="width:${h * 10}%"></i></span><small>❤️ ${h}/10${r.talked ? ' · 💬' : ''}</small></button>`; };
      return '<h3>Habitants</h3>' + (met.length ? `<div class="pnj-grid">${met.map(tile).join('')}</div>` : "<p class=\"info\">Aucun habitant pour l'instant.</p>")
        + '<h3>Joueurs en ligne</h3>' + (Object.values(g.others).map(o => esc(o.name)).join('<br>') || `<p class="info">${online() ? "Personne d'autre." : 'Hors ligne.'}</p>`)
        + '<h3>Animaux</h3>' + (S.animals.map(a => `${ANIMALS[a.type].i} ${ANIMALS[a.type].n} : ${'❤️'.repeat(Math.round(a.love / 20)) || '🤍'} (${a.love}/100)`).join('<br>') || '<p class="info">Aucun animal.</p>');
    }
  };

  async function renderPlayers() {
    const box = $('#pm'); if (!box || !opts.market) return;
    const S = g.S, [list, mine] = await Promise.all([opts.market.list(), opts.market.mine()]);
    if ((tab !== 'market' && tab !== 'general') || !$('#pm')) return;
    const own = Object.keys(S.inv).filter(id => ITEMS[id]);
    const form = own.length ? `<div class="vente"><select id="mkItem">${own.map(id => `<option value="${id}">${iconHTML(id)} ${it(id).n} (${S.inv[id]})</option>`).join('')}</select><input id="mkQty" type="number" min="1" value="1" inputmode="numeric" aria-label="Quantité"><input id="mkPrice" type="number" min="1" value="10" inputmode="numeric" aria-label="Prix unitaire"><button data-mksell="1">Mettre en vente</button></div>` : '';
    const others = list.filter(l => l.seller_id !== opts.market.uid);
    const offers = others.length ? '<div class="grid">' + others.map(l => card(`<div class="t">${iconHTML(l.item)} <b>${l.qty} ${it(l.item).n}</b></div><div>${esc(l.seller_name)}</div><div>${l.price}$/u · ${l.qty * l.price}$</div><button data-mkbuy="${l.id}" ${S.money >= l.qty * l.price ? '' : 'disabled'}>Acheter</button>`)).join('') + '</div>' : '<p class="info">Aucune annonce pour le moment.</p>';
    const sold = mine.filter(m => m.status === 'sold' && !m.claimed).reduce((n, m) => n + m.qty * m.price, 0);
    const mineHtml = mine.filter(m => m.status === 'open').map(m => card(`<div class="t">${iconHTML(m.item)} ${m.qty} ${it(m.item).n}</div><div>${m.price}$/u</div><button data-mkcancel="${m.id}">Retirer</button>`)).join('');
    box.innerHTML = form + '<h4>Annonces</h4>' + offers + '<h4>Mes ventes</h4>' + (mineHtml ? `<div class="grid">${mineHtml}</div>` : '<p class="info">Aucune annonce en cours.</p>') + `<button data-mkclaim="1" ${sold ? 'class="primaire"' : ''}>Encaisser${sold ? ' ' + sold + '$' : ''}</button>`;
    box.onclick = async e => {
      const d = e.target.dataset;
      if (d.mksell) await opts.market.sell($('#mkItem').value, +$('#mkQty').value, +$('#mkPrice').value);
      else if (d.mkbuy) await opts.market.buy(list.find(l => l.id === d.mkbuy));
      else if (d.mkcancel) await opts.market.cancel(mine.find(l => l.id === d.mkcancel));
      else if (d.mkclaim) await opts.market.claim();
      else return;
      render();
    };
  }

  // 26/11 (demande de l'utilisateur) : les joueurs de la partie (en ligne ou non), leur ferme, argent, XP, niveau, dernière connexion
  async function renderGamePlayers() {
    const box = document.getElementById('plList'); if (!box) return;
    let rows = null; try { rows = opts.gamePlayers ? await opts.gamePlayers() : null; } catch { rows = null; }
    if (!document.getElementById('plList')) return;
    if (!rows) { box.innerHTML = '<p class="info">Liste indisponible hors ligne.</p>'; return; }
    const L = playerRows(rows, g.S, g.others, Date.now());
    box.innerHTML = L.map(p => card(`<div class="pl-row"><b>${p.online ? '🟢' : '⚪'} ${esc(p.name)}${p.self ? ' (toi)' : ''}</b><small>${esc(p.farm)}</small>
      <div class="pl-stats"><span>💰 ${p.money == null ? '—' : p.money + ' $'}</span><span>⭐ Niv. ${p.level == null ? '—' : p.level}</span><span>✨ ${p.pxp == null ? '—' : p.pxp + ' XP'}</span><span>🕒 ${esc(p.seen)}</span></div></div>`)).join('');
  }
  let socialSel = null;   // 27/11 (soir) : fiche ouverte dans « Liens »
  const handlers = {
    qrend: id => giveBack(g, id),   // 17/12
    colcat: v => { colCat = v; },
    carnet: v => go(v),   // 05/12 : ouvrir un carnet depuis les quêtes   // 01/12 : onglets de la collection
    pnj: id => { socialSel = id || null; },
    furni: id => { if (startPlace(g, id)) close(); },   // 27/11 (soir) : poser un meuble chez soi
    use: id => consume(g, id), quick: id => toggleQuick(g, id),   // 25/11 : barre rapide
    // 27/11 (lot 1 du patch 0.3.0) : le commentaire ci-dessus avalait la suite de la ligne : acheter un patron (Harry), fabriquer,
    // déployer la tente, acheter au magasin… ne faisaient plus rien. Une poignée par ligne désormais.
    deploy: () => { if (deployTent(g)) $('#ovBag').classList.remove('on'); }, craft: i => craft(g, +i), hcraft: id => craftHand(g, id), rcat: c => { recCat = c; recPage = 0; }, rpage: d => { recPage = Math.max(0, recPage + +d); }, buy: id => buy(g, id), faucille: () => buyFaucille(g), pattern: id => buyPattern(g, id), buy5: id => buy(g, id, 5), animal: id => buyAnimal(g, id),
    sellto: s => { document.getElementById('ovBag').classList.remove('on'); g.bus.emit('open', 'sellTo:' + s); }, equip: id => equip(g, id), unequip: k => unequip(g, k),
    bag: () => buyBag(g), bench: () => repairBench(g), cuisine: () => construireCuisine(g), build: id => build(g, id), stack: () => buyStack(g), up: id => upgradeTool(g, id)
  };
  let selG = null;   // 27/11 (nuit) : rubrique ouverte sans écran (ex. « Partie » en solo : Carte et Réglages sont des boutons d'action)
  function render() {
    const gid = selG || groupOf(tab), dots = opts.dots ? opts.dots() : {};
    $('#tabs').innerHTML = `<div class="m-seg">${GROUPS.filter(G => tilesOf(g.S, G.id).length).map(G => { const nw = tilesOf(g.S, G.id).some(([k]) => (k === 'quests' && dots.quests) || (dots.tiles || []).includes(k));
      return `<button data-g="${G.id}" class="${G.id === gid ? 'on' : ''}${nw ? ' m-new' : ''}">${G.n}${nw ? '<i class="m-dot">✨</i>' : ''}</button>`; }).join('')}</div>`
      + `<div class="m-tiles">${tilesOf(g.S, gid).map(([k, i, n]) => { const nw = (k === 'quests' && dots.quests) || (dots.tiles || []).includes(k);   // 27/11 (lot 2, [14]) : ce qui est nouveau est mis en évidence
        return `<button data-t="${k}" class="m-tile${k === tab ? ' on' : ''}${nw ? ' m-new' : ''}"><big>${i}</big>${n}${nw ? '<i class="m-dot">✨</i>' : ''}</button>`; }).join('')}</div>`;
    const G = g.S.game, code = G && G.mode === 'multi' && G.code && !$('#tabs').hidden && gid === 'partie' ? `<p class="info code-partie">👥 Code pour rejoindre la partie : <b>${esc(G.code)}</b></p>` : '';
    const xb = xpBar(g.S), prof = !$('#tabs').hidden ? `<div class="profil"><b>${esc(g.S.name)}</b><span>Niv. ${xb.level}</span><div class="bar xp" title="${xb.need ? xb.cur + ' / ' + xb.need + ' XP' : 'Niveau maximum'}"><i style="width:${Math.round(xb.p * 100)}%"></i></div><small>${xb.need ? xb.cur + ' / ' + xb.need + ' XP' : 'max'}</small></div>` : '';   // 19/11 : nom et XP passent dans le menu
    const tip = tipNow && ['journal', 'quests', 'social', 'histoire'].includes(tab) ? `<p class="info astuce">💡 ${esc(genre(tipNow, g.S))}</p>` : '';
    $('#tabBody').innerHTML = prof + code + tip + (selG && selG !== groupOf(tab) ? '' : views[tab](g.S));
    if (tab === 'market' || tab === 'general') renderPlayers();
    if (tab === 'joueurs') renderGamePlayers();
  }
  $('#tabs').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; audio.play('ui');
    if (b.dataset.g) { const first = tilesOf(g.S, b.dataset.g)[0]; if (!first) return;
      if (b.dataset.g === 'partie' || first[0] === 'reglages') { selG = b.dataset.g; render(); return; }   // on montre les tuiles, sans ouvrir la carte d'office
      selG = null; go(first[0]); return; }
    if (b.dataset.t) go(b.dataset.t);
  };
  function go(t) {
    if (t === 'reglages') { close(); g.bus.emit('open', 'settings'); return; }
    if (t === 'carte') { close(); g.bus.emit('openMap'); return; }
    if (t === 'textes') { close(); g.bus.emit('open', 'texts'); return; }   // 28/11 : éditeur des textes (mot de passe de l'éditeur seulement, sans mode god)
    selG = null; tab = t; if (['journal', 'quests', 'social', 'histoire'].includes(t)) setJournalTab(g.S, t);
    if (opts.seenTile) opts.seenTile(t);   // 27/11 (lot 2, [14]) : la tuile ouverte n'est plus « nouvelle »
    render();
  }
  $('#tabBody').addEventListener('click', e => {
    { const b = e.target.closest('[data-goto]'); if (b) { audio.play('ui'); go(b.dataset.goto); return; } }   // 25/12 : tuiles de « Collections »
    for (const k in handlers) { const v = e.target.dataset[k]; if (v != null) { handlers[k](v); render(); return; } }
  });
  const close = () => $('#ovBag').classList.remove('on');
  $('#bClose').onclick = close;
  // 26/11 : tiroir — glisser vers le bas (sur la poignée ou le titre) le ferme
  { let y0 = null; const head = $('#ovBag .panel');
    head.addEventListener('pointerdown', e => { if (e.target.closest('.m-grip, #menuTitle')) y0 = e.clientY; });
    head.addEventListener('pointerup', e => { if (y0 != null && e.clientY - y0 > 60) close(); y0 = null; });
    head.addEventListener('pointercancel', () => { y0 = null; }); }
  // seul = ouvert depuis un lieu (halle du marché) : pas d'onglets
  let tipNow = null;   // 27/11 (nuit) : l'astuce du journal de la cabane
  function openJournal() { const L = TIPS.filter(Boolean); tipNow = L.length ? L[Math.floor(Math.random() * L.length)] : null; const jt = journal(g.S).tab; open(!jt || jt === 'quests' ? 'journal' : jt, false, true); }   // 26/11 : la table de la cabane ouvre le Carnet
  function open(t, seul, keepTip = false) {
    if (!keepTip) tipNow = null;
    selG = null; jmode = false; if (t) tab = t; else if (tab in TITLES || tab === 'carte' || tab === 'reglages') tab = 'sac';
    if (!seul && tab === 'sac') { const G = GROUPS.find(G => tilesOf(g.S, G.id).length && !['carte', 'reglages'].includes(tilesOf(g.S, G.id)[0][0])); tab = G ? tilesOf(g.S, G.id)[0][0] : 'quests'; }
    $('#tabs').hidden = !!seul; $('#ovBag').classList.toggle('seul', !!seul); $('#menuTitle').textContent = seul ? (TITLES[t] || '🏪') : '☰ Menu';
    if (opts.seenTile && (!seul || tab === 'quests')) opts.seenTile(tab);
    $('#ovBag').classList.add('on'); render();
  }
  return { openJournal, open };
}
