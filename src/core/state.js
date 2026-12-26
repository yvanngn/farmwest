import { CFG } from '../config.js';
import { LEVELS } from '../systems/level.js';
import { intX2, CACHE_CHEST_AT, townFx, agC, townRecale, TOWN_STREET } from '../world/scenes.js';
import { cabX2 } from '../systems/home.js';

// État sauvegardé d'un joueur. Tout ce qui doit persister vit ici, rien d'autre.
export function defaultState() {
  return {
    v: CFG.VERSION, townX2: true, saloon2: true, housesX2: true, ecoleX2: true, intX2: true, cabX2: true, townSerre: true, townSerre2: true, townSerre3: true, maisonsPieces: true, remy: null, igor: null, ed: null, monture: null, grangeX2: true, magie: null, agenda: null, bagToile: null, blackjack: null, buffs: null, bynou: null, coopJob: null, cuisine: null, daily: null, dedale: null, equip: null, fetes: null, flags: null, force: null, forecast: null, foret: null, forge: null, furni: null, gforet: null, golgo: null, home: null, journal: null, mail: null, michouIn: null, mounds: null, museum: null, placards: null, placingF: null, quests: null, quickAuto: null, raoul: null, records: null, resto: null, stand: null, succes: null, toPlace: null, treeSeed: null, veto: null, week1: null, wishes: null, zones: null, zoo: null, ztrees: null,   /* 12/12 : champs créés à la volée par les systèmes (audit) : null = « pas encore créé » (chaque système fait S.x ||= …) */ boost: null, quick: [], name: 'Cloud Jimny',   // 25/11 : quick = barre rapide d'objets (mode outil automatique)
       // 25/11 : boost = coup de vitesse du coca { speed, left (ms) }
      bigRock: { hits: 0, letter: false, read: false, met: false },
      plage: { day: null, loot: {} },   // 29/11 : coquillages et crabes du jour sur la plage
      pages: { on: false, found: [] },   // 29/11 : les 100 pages égarées du livre de la cabane
      stair: { on: false, hits: Array(20).fill(0), paid: false },   // 29/11 : l'escalier de la carrière du haut (20 marches × 20 coups)   // lot 29 : l'énorme rocher de la carrière
      // nom par défaut (modifiable à la création)
    look: { doll: true, body: 'h', skin: '#f4c8a0', eye: '', hair: 'messy', hairC: '#8a4f28', beard: '', hat: '', hatC: '#8a4a26', top: 'plaid', shirt: '#c0342e', extra: 'overalls', extraC: '#3f62a8', scarf: '', bottom: 'pant', pants: '#4a6aaa', shoes: '#6a3e22', backpack: 0 },   // héros en poupée de sprites (src/render/heroDoll.js)   // hero : dessiné depuis la planche de sprites, recolorée selon la personnalisation   // planche docs/personnages-reference.jpg : salopette bleue, chemise à carreaux, sac à dos
    vus: { farm: 1 },   // 04/12 : lieux découverts (Aide progressive) ; une vieille partie reçoit { '*': 1 } (tout découvert)
    money: 200, energy: 100, maxE: 100, hp: 100, maxHp: 100, combat: { xp: 0 },   /* 24/12 : niveau de combat */
    debut: null, ed2: null, fossiles: null, fouille: null, franck: null, hailey: null, jade2: null, jojo: null, harry: null, sara: null, defis: null, vuLe: 0, zen: false, guide: null, pluieHier: false, sacCuir: 0, luna: null, manu: null, myst: null, perdus: null, piste: null, simplet: null, suzie: null,   /* 24/12 (audit) : états des histoires, créés à leur début */
    stats: { playMs: 0, dist: 0, harvest: {}, wood: 0, stone: 0, crafted: {}, monsters: 0, earned: 0, spent: 0, ballWin: 0, ballLose: 0, nights: 0 },   // 27/11 (lot 3) : statistiques (src/systems/stats.js)
    day: 1, season: 0, year: 1, minute: CFG.DAY_START, weather: 'sun',
    inv: { tent: 1 },   // 17/11 : seulement la tente au départ (plus de graines, de foin ni de sac à dos)
    sel: 'hand', invOrder: [], saleLog: [], chests: [], fishLog: {}, parc: {},   // poissons pêchés : { id: { n, best, first, last } }   // coffres posés { x, y, items }   // ordre des cases choisi par le joueur
    tent: null, bed: false, recipes: [], fires: [], bushes: {}, tips: {}, pots: [],   // recettes connues, feux posés, buissons cueillis (jour)          // tente posée {x,y} ; lit de la maison à construire
    x: 4.5, y: 7.6, dir: 3,          // Farmwest : on descend de la locomotive, sur le quai de la gare (scène « gare »)
    plots: {}, objs: null,
    animals: [],
    built: { coop: false, pigsty: false, kennel: false, barn: false },
    social: {}, savedAt: 0, rev: 0, base: 0,
    scene: 'gare', invSlots: CFG.INV_SLOTS, stackLvl: 0, rockQueue: [],
    village: { done: [], progress: 0 }, festival: null, caravan: { tokens: 0, unlocked: [] }, etal: null, seen: {}, sold: {}, mairie: null,   // 02/12 : la mairie (concours, projets, rubans)
      // 01/12 : collection (objets trouvés, ventes par objet)   // 01/12 (patch 0.4.0) : l'étal vivant (cours, demandes, réputation), créé à la première vente
    skills: { mining: { xp: 0 } }, jobs: {},   // métiers { forgeron: { xp } … }
    toolTuto: {},                    // 03/12 (patch 0.6.0, lot 6) : outils déjà expliqués (tuto)
    tools: { hammer: 1 },            // seulement le marteau au départ (réparations) ; les autres outils se trouvent
    intro: { met: true, myst: 'wait', arrived: false, step: 'voyage' },   // 27/11 (soir) : le voyage en train d'abord   // Farmwest : train → Myst → diligence → choix de la ferme   // arrivée en train ; Myst attend sur le quai et accueille le joueur
    repair: { house: { wood: 0, stone: 0 }, grange: { wood: 0, stone: 0 } },   // cabane et grange délabrées au début
    tilled: {},
    cachette: { told: false, open: false, taken: false },
    ui: {},                          // 26/11 : pastilles du menu (ce qu'on a déjà vu)   // 25/11 : la cachette de Manu
    farmLot: 0, game: null,          // partie en cours { id, code, mode: 'solo'|'multi' }                      // emplacement de ferme de ce joueur (multijoueur : un par joueur)
    hammerPlaced: false,             // 03/12 : (ancien) marteau posé au sol à l'arrivée
    axeHint: false,                  // 03/12 : rappel de la hache (jour 1, 14 h) déjà donné
    igorVisit: 'done',               // 03/12 : visite d'Igor au jour 2 (igorvisit.js) ; 'wait' dès la fin de l'intro d'une nouvelle partie
    drops: [],                       // objets posés au sol (sac plein)
    workbench: false,                // établi de la maison, à faire réparer par le charpentier
    wildOpen: false, seaOpen: false, rodFound: false, wild: null, nature: {}, rainbow: null,     // Caverne sombre (zone de combat), fermées au début                      // cases du champ bêchées (à la pelle)           // accueil du chef du village
    grange: { found: [], broken: [] },
    market: { slots: [] },
    lastDream: -1,                   // lot 8 : dernier rêve de la nuit (pas deux fois de suite le même)
    pxp: 0,                          // lot 8 : expérience du joueur (le niveau s'en déduit)
    craftQ: {},                      // lot 9 : demandes de fabrication de la semaine { habitant|'panneau': { week, item, qty, reward, done } }
    chariots: [], chariotVu: null, sacUp: 0,   // 17/12 : chariots cassés sur la carte, dernière zone, paliers du sac
    gazette: { on: false, found: [], tresors: [] }, primes: {}, prison: [], caveVu: [], caveBoss: {}, or: null,   // 17/12
    coups: { vus: {}, sans: 0, jour: 0, id: null },   // 17/12 : coups de main (déjà vus, jours sans, celui du jour)
    qacc: {}, qnon: {},                          // 17/12 : quêtes secondaires acceptées ; refus du jour par habitant
    xpQuests: null                   // lot 8 : quêtes et étapes qui ont déjà rapporté de l'XP (null = à initialiser)
  };
}

// Migration douce : les champs absents d'une vieille sauvegarde prennent la valeur par défaut.
// Ancien look (dessin par code) → poupée de sprites : on garde les couleurs proches et la coiffure si elle existe.
// 07/12 (soir, l'utilisateur) : le héros porte le nom tapé à la création ; le profil (« Qui joue ? ») ne sert que de secours.
export const heroName = (typed, profil) => String(typed || '').trim() || profil || '';
export function toDoll(L) {   // 18/11 (soir) : héros en « pixel moderne » (src/render/folk.js, HERO_OPTS) ; les anciens looks sont convertis
  const OLD = { 0: 'messy', 1: 'long', 3: 'bun', 4: 'braid', 5: 'pigtails' }, hair = typeof L.hair === 'string' ? L.hair : OLD[L.hair] || 'messy';
  return { doll: true, body: L.body === 'f' ? 'f' : 'h', skin: L.skin || '#f4c8a0', eye: L.eye ?? '', hair, hairC: L.hairC || '#8a4f28', beard: L.beard || '',
    hat: ['cowboy', 'paille', 'cap', 'flat', 'bowler'].includes(L.hat) ? L.hat : '', hatC: L.hatC || '#8a4a26',
    top: ['plaid', 'plain', 'knit', 'hoodie'].includes(L.top) ? L.top : (L.plaid === false ? 'plain' : 'plaid'), shirt: L.shirt || '#c0342e',
    extra: L.extra !== undefined ? L.extra : (L.overalls ? 'overalls' : ''), extraC: L.extraC || L.overalls || '#3f62a8', scarf: L.scarf || '',
    bottom: L.bottom === 'skirt' || L.bottom === 'robe' ? 'skirt' : 'pant', pants: L.pants || '#4a6aaa', shoes: L.shoes || '#6a3e22', backpack: 0,   // 27/11 (soir) : plus jamais de sac à dos
    ...((L.body === 'f' ? ['m', 'a'].includes(L.model) : ['v', 'r'].includes(L.model)) ? { model: L.model } : {}),
    ...(L.perso && typeof L.perso === 'object' ? { perso: JSON.parse(JSON.stringify(L.perso)) } : {}),   // 07/12 : personnage de l'atelier gardé (il était perdu au redémarrage)
    ...(L.avance ? { avance: true, ...(typeof L.build === 'string' ? { build: L.build } : {}) } : {}) };   // 07/12 : personnalisation avancée gardée aussi   // 03/12 : + r (ranchero), a (aventurière)   // 27/11 : modèle du héros (v : le vagabond) ou de l'héroïne (m : la mécano), gardé à la sauvegarde
}
export function migrate(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const s = Object.assign(defaultState(), raw);
  if (!raw.townX2) { if (raw.scene === 'town' && typeof s.x === 'number') { s.x *= 2; s.y *= 2; } s.townX2 = true; }   // 08/12 : centre-ville agrandi ×2 : le héros resté en ville est recalé
  if (!raw.housesX2 || !raw.ecoleX2) { if ([...(raw.housesX2 ? [] : ['luna', 'franck', 'hailey', 'myst', 'ed', 'ed_etage', 'remy', 'lilly', 'lony', 'sara', 'buisson']), 'ecole'].includes(raw.scene)) { s.x = 4; s.y = 6; } s.housesX2 = true; s.ecoleX2 = true; }   // 08/12 : maisons agrandies
  if (!raw.intX2) {   // 12/12 : boutiques, clinique, resto, ranch, bâtiments d'animaux, cachette doublés : le héros resté dedans et le coffre de la cachette sont recalés
    const p = intX2(raw.scene, s.x, s.y); if (p) { s.x = p.x; s.y = p.y; }
    if (s.cachette && s.cachette.chest && s.cachette.chest.x < 7 && s.cachette.chest.y < 6) { s.cachette = { ...s.cachette, chest: { ...s.cachette.chest, x: CACHE_CHEST_AT.x, y: CACHE_CHEST_AT.y } }; }
    s.intX2 = true;
  }
  if (s.equip && s.equip.accessoire === 'massue_troll' && !s.equip.arme) { s.equip.arme = 'massue_troll'; s.equip.accessoire = null; }   // 14/12 : la massue est une arme
  if (!raw.grangeX2) { const p = typeof s.scene === 'string' && s.scene.split('@')[0] === 'grange' && typeof s.x === 'number' ? agC('grange', { x: s.x, y: s.y }) : null; if (p) { s.x = p.x; s.y = p.y; } s.grangeX2 = true; }   // 14/12 : grange doublée
  if (!raw.townSerre) { if (raw.scene === 'town' && typeof s.x === 'number') s.x = 2 * townFx(s.x / 2); s.townSerre = true; }
  if (!raw.townSerre2) { if (raw.scene === 'town' && typeof s.x === 'number') Object.assign(s, townRecale(s.x, s.y)); s.townSerre2 = true; }
  if (!raw.maisonsPieces) { if (['hailey', 'franck', 'luna', 'myst', 'remy', 'lilly', 'lony', 'sara'].includes(raw.scene)) Object.assign(s, agC(raw.scene, { x: 6.5, y: 7.2 })); s.maisonsPieces = true; }   // 18/12 : maisons en plusieurs pièces
  if (!raw.townSerre3) { if (raw.townSerre2 && raw.scene === 'town') { s.x = 3.5; s.y = TOWN_STREET[0] + 1.5; } s.townSerre3 = true; }   // 18/12 (soir) : centre-ville resserré encore : on repart du bout de la grande rue   // 18/12 : centre-ville resserré encore   // 12/12 : centre-ville resserré
  if (!raw.saloon2) { if (raw.scene === 'bar') { s.x = 22; s.y = 23.8; } s.saloon2 = true; }   // 17/12 : saloon redessiné : le héros resté dedans est remis à l'entrée
  if (!raw.cabX2) { cabX2(s); s.cabX2 = true; }   // 12/12 : cabane doublée : le héros resté dedans et les meubles posés sont recalés
  if (!raw.vus) s.vus = { '*': 1 };   // 04/12 : partie d'avant l'Aide progressive : ses joueurs ont déjà exploré
  const d = defaultState();
  const base = { ...d.look }; if (raw.look && raw.look.extra === undefined) { delete base.extra; delete base.extraC; }   // ancien format : la salopette venait de look.overalls
  s.look = toDoll(Object.assign(base, raw.look || {}));   // le héros : poupée de sprites (choix ramenés aux options disponibles)
  // Avant le lot 8, on avait tous les outils et pas d'accueil : on garde ça pour les anciennes parties.
  s.tools = raw.tools ? { ...raw.tools } : { axe: 1, pick: 1, sickle: 1, sword: 1 };
  if (!s.tools.hammer && !s.hammerPlaced && s.igorVisit === 'done') s.tools.hammer = 1;   // tout le monde a un marteau (03/12 : sauf s'il est posé devant le héros à l'arrivée, intro.js)
  if (!raw.toolTuto) s.toolTuto = null;   // 03/12 (lot 6) : vieille partie : les outils déjà là ne seront pas réexpliqués (tooltuto.js)
  if (!raw.intro) s.intro = { met: true };
  // Avant la cabane à rafistoler : tout était déjà debout, Myst déjà passé.
  if (raw.bed === undefined) s.bed = true;   // anciennes parties : le lit existait déjà
  if (!raw.repair) { s.repair = { house: { wood: 100, stone: 50 }, grange: { wood: 150, stone: 80 } }; s.intro = { ...s.intro, myst: 'done', arrived: true }; }
  s.intro = { met: true, myst: 'done', arrived: true, ...s.intro };
  if (s.intro.myst === false || s.intro.myst === 'come') s.intro.myst = s.intro.myst === 'come' ? 'done' : 'sleep';
  if (s.objs) for (const k of Object.keys(s.objs)) { const [x, y] = k.split(',').map(Number); if ((y === 5 && x <= 43) || (x >= 39 && x <= 46 && y <= 6) || (y === 20 && x <= 15)) delete s.objs[k]; }   // (lot 8 : plus de gare à l'ouest, cette zone se remplit aussi)
  if (raw.workbench === undefined) s.workbench = true; // avant le lot 12, on fabriquait déjà
  // Avant le lot 9, tout le champ était déjà prêt.
  if (s.objs && !raw.quarry19) { for (const k in s.objs) if (['rock', 'rock_big', 'boulder'].includes(s.objs[k].t)) delete s.objs[k]; s.rockQueue = []; if (s.nature && s.nature.farm) s.nature.farm.rocks = {}; s.quarry19 = true; }   // 19/11 : cailloux de la ferme → carrière
  if (!raw.tilled) { s.tilled = {}; for (let y = 8; y <= 13; y++) for (let x = 4; x <= 13; x++) s.tilled[x + ',' + y] = 1; }
  if (!raw.grange) s.grange = { found: Object.keys(s.tools), broken: [] };
  s.skills = Object.assign(d.skills, raw.skills || {});
  // Avant le lot 7, tout était déjà disponible : on ne retire rien aux anciennes parties.
  if (!raw.caravan) s.caravan = { tokens: 0, unlocked: ['carrot_seed', 'corn_seed', 'rabbit', 'pig', 'sheep', 'forge_or'] };
  // Avant le lot 4, le poulailler existait d'office (et la bergerie si on avait des moutons).
  if (!raw.built) s.built = { coop: true, pigsty: false, barn: (raw.animals || []).some(a => a.type === 'sheep') };
  else s.built = Object.assign(d.built, raw.built);
  // Lot 8 : parties commencées avant l'XP → niveau 1, ou niveau 3 si la cabane est déjà retapée (on ne leur retire pas la forêt).
  if (raw.pxp === undefined && s.intro && s.intro.arrived) s.pxp = s.repair && s.repair.house && s.repair.house.wood >= 80 && s.repair.house.stone >= 30 ? LEVELS[3] : LEVELS[1];
  if (s.inv) delete s.inv.igor_bijou;   // 17/11 : quête du bijou d'Igor supprimée
  if (s.objs && !Object.values(s.objs).some(o => o && o.t === 'bigtree')) s.objs['6,30'] = { t: 'bigtree' };   // Farmwest : le grand arbre de la ferme
  for (const [o, n] of [['soupe_baies', 'confiture_baies'], ['soupe_mures', 'confiture_mures']]) if (s.inv && s.inv[o]) { s.inv[n] = (s.inv[n] || 0) + s.inv[o]; delete s.inv[o]; }   // 16/11 : soupes → confitures
  if (s.scene === 'carriere2') { s.scene = 'carriere'; s.x = 23.5; s.y = 38.6; }   // 21/11 : l'ancienne carrière profonde n'existe plus
  if (s.nature) delete s.nature.carriere2;
  if (s.coopJob && !s.coopJob.done && (s.coopJob.wood || s.coopJob.stone)) { s.inv = { ...s.inv, wood: (s.inv.wood || 0) + (s.coopJob.wood || 0), stone: (s.inv.stone || 0) + (s.coopJob.stone || 0) }; s.coopJob = { ...s.coopJob, wood: 0, stone: 0 }; }   // 04/12 : plus de chantier : ce qui avait été déposé est rendu
  if (s.look) s.look.backpack = 0;   // 21/11 : plus de sac à dos sur le héros
  if (raw.pages && !raw.gazette) s.gazette = { on: !!raw.pages.on, found: [], tresors: [] };   // 17/12 : les 100 pages (vides) deviennent la gazette
  delete s.pages;
  if (s.wild && !s.wild.mine && s.wild.n > 9) { s.wild = null; if (s.scene === 'wild') { s.scene = 'foret'; s.x = 28.2; s.y = 9.6; } }   // 17/12 : ancienne salle au hasard, trop profonde
  if (!raw.qacc) s.qacc = null;   // 17/12 : partie d'avant les quêtes à accepter (initOffres)
  if ((s.recipes || []).includes('sac_toile')) { s.recipes = s.recipes.filter(r => r !== 'sac_toile'); if (!s.bagToile) { s.inv = { ...s.inv }; for (const k of ['chariot_fer', 'chariot_toile', 'chariot_clous']) s.inv[k] = (s.inv[k] || 0) + 1; } }   // 17/12 : patron pas encore cousu → les pièces à la place ; sac déjà cousu : ses 2 places restent
  s.v = CFG.VERSION;
  return s;
}
