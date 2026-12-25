import { createGuide } from './ui/guide.js';   // 25/12
import { defisTick } from './systems/defis.js';   // 25/12
// 25/12 : un message de gain simple (« +3 bois », « 💰 +40 $ », « 🪵 +2 ») : court, commence par un gain, sans phrase
export const estGain = t => typeof t === 'string' && t.length <= 40 && /^(\S{1,3} )?\+\s?\d/.test(t) && !/[.!?…]$/.test(t.trim());
import { agenda, releve, completion } from './systems/agenda.js';
import { AGENDA_TXT } from './data/agenda.js';
import { fill as fillTxt } from './data/messages.js';
// 25/12 : en arrivant dans la partie, le carnet du jour ; après plus d'un jour d'absence (temps réel), l'accueil du retour et un petit cadeau (💡 100 $)
function accueil(g) {
  const S = g.S; if (!S || introActive(S)) return; const maintenant = Date.now(), vu = S.vuLe || 0; S.vuLe = maintenant; g.releve ||= releve(S);
  if (!vu) return;
  const jours = Math.floor((maintenant - vu) / 864e5), L = [...agenda(S, g.now()), fillTxt(AGENDA_TXT.complet, completion(S))];
  if (jours >= 1) { S.money = (S.money || 0) + 100; g.bus.emit('say', { name: AGENDA_TXT.titreRetour, color: '#ffdf8a', lines: [fillTxt(AGENDA_TXT.absence, { n: jours }), L.join('\n'), fillTxt(AGENDA_TXT.cadeau, { quoi: '100 $' })] }); g.bus.emit('inv'); }
  else g.bus.emit('say', { name: AGENDA_TXT.titre, color: '#ffdf8a', lines: [L.join('\n')] });
}
import { saraTick } from './systems/sara.js';   // 25/12
import { harryTick } from './systems/harry.js';   // 25/12
import { jojoTick } from './systems/jojo.js';   // 24/12
import './systems/quests.js';   // en premier : quests.js et fil.js s'importent l'un l'autre (17/12)
import { grizzlyTick } from './systems/train.js';   // 22/12 : le Vieux Grizzly (quête du train)
import { pisteTick } from './systems/pistage.js';   // 22/12 : le pistage (Ackbar)
import { ecoleTick } from './systems/ecole.js';   // 06/12 (niveau 9)
import { placeSmooth, finSmooth } from './systems/npcwalk.js';
import { letterTick } from './systems/golgolas.js';
import { statsTick } from './systems/stats.js';
import { rockLetterTick } from './systems/bigrock.js';
// Point d'entrée : assemble les modules et fait tourner la boucle.
import { ensureMounds } from './systems/mounds.js';
import { ensureBeach, pickBeach } from './systems/plage.js';
import { CFG } from './config.js';
import { createGame } from './core/game.js';
import { setFarmLot } from './world/map.js';
import { fireAt } from './systems/cooking.js';
import { COOK } from './data/recipes.js';
import { journalHook } from './systems/journal.js';
import { defaultState, migrate, heroName } from './core/state.js';
import { genObjects, tidyFarm } from './world/map.js';
import { createRenderer } from './render/renderer.js';
import { preloadSheets } from './render/sprites.js';
import { preloadCalques } from './render/calques.js';
import { preloadDecors, retryDecors, missingDecors } from './render/decors.js';
import { autoLandscape } from './ui/screen.js';
import { setupInstall } from './ui/install.js';
import { levelMails } from './systems/mail.js';
import { week1Tick, week1Rewards } from './systems/week1.js';
import { releaseHit } from './systems/parfait.js';   // 18/12 : coup parfait
import { debutTick } from './systems/debut.js';   // 18/12 : début au rythme du joueur
import { rotatePlace, cancelPlace } from './systems/furniture.js';
import { levelOf } from './systems/level.js';
import { ouvrirMiniJeu } from './ui/minijeux.js';   // 04/12 (patch 0.7)
import { regleDuMaire, annonceFete } from './systems/fetes.js';
import { fantomeTick } from './systems/fantome.js';   // 04/12 : quête du fantôme
import { creerRapports } from './net/rapports.js';   // 04/12 (chantier 5)
import { hasTool } from './systems/skills.js';
autoLandscape();   // 20/11 : paysage automatique sur téléphone
setupInstall();   // 24/11 : bouton « Installer Farmwest » (Android) et voile « paysage » en portrait
import { createHud } from './ui/hud.js';
import { createXpFeed } from './ui/xpfeed.js';   // 05/12 : XP et niveaux à part
import { createMenu } from './ui/menu.js';
import { createCustomizer } from './ui/customize.js';
import { createInput } from './ui/input.js';
import { createAudio } from './audio/audio.js';
import { createSettingsPanel, adminSaved, getEco, getAutoTools } from './ui/settingsPanel.js';
import { $, toast } from './ui/dom.js';
import { versionLabel } from './version.js';
import { createControls } from './ui/controls.js';
import { createWheel } from './ui/wheel.js';
import { createMapView } from './ui/mapView.js';
import { createBoard } from './ui/board.js';
import { createTitle } from './ui/title.js';
import { createHotbar } from './ui/hotbar.js';
import { createNight } from './ui/night.js';
import { questXpTick, seedQuestXp, registerRecipeLevels } from './systems/level.js';
import { QUESTS } from './systems/quests.js';
import { initFil, journalTick } from './systems/fil.js';
import { remyTick } from './systems/remy.js';
import { lunaFranckTick } from './systems/lunafranck.js';
import { haileyTick } from './systems/hailey.js';
import { mystTick as mystAnimauxTick, flashTick } from './systems/myst.js';
import { ed2Tick } from './systems/ed2.js';
import { familleTick } from './systems/famille.js';
import { edTick } from './systems/ed.js';   // 19/12 : le vieux cheval d'Ed, le harnais, la monture
import { bateeTick, vireTick } from './systems/riviere.js';
import { initOffres } from './systems/offres.js';
import { tirerCoup } from './systems/coupsdemain.js';   // 17/12
import { HAND_RECIPES as HR_LVL } from './data/recipes.js';
import { POT_RECIPES as PR_LVL } from './data/patterns.js';
registerRecipeLevels([...Object.values(HR_LVL), ...Object.values(PR_LVL)].map(r => ({ n: (ITEMS[r.out] || {}).n || r.out, lvl: r.lvl || 0 })));
import { introTick, introActive, skipIntro } from './systems/intro.js';
import { createDialog } from './ui/dialog.js';
import { NPCS, OUT_FROM, OUT_TO, INTRO_LINES } from './data/npcs.js';
import { placeNPC, orbitNPC, findNPCAt, mystTick } from './systems/social.js';
import { pickFieldTool } from './systems/repair.js';
import { cookTick } from './systems/cooking.js';
import { fishTick } from './systems/fishing.js';
import { succesTick } from './systems/succes.js';   // 04/12
import { coldTick } from './systems/cold.js';
import { createParcPanel } from './ui/parcPanel.js';
import { createParcShow } from './ui/parcShow.js';
import { nightTip } from './systems/camp.js';
import { ghostTick } from './systems/ghost.js';
import { BUSHES } from './data/recipes.js';
import { createRepairPanel } from './ui/repairPanel.js';
import { createHomePanel } from './ui/homePanel.js';
import { createTradePanel } from './ui/tradePanel.js';
import { BIRTHDAYS } from './data/birthdays.js';
import { BIRTHDAY } from './data/tastes.js';
import { isBirthday } from './systems/social.js';
import { autoPickup } from './systems/grange.js';
import { pickTestSword } from './systems/wild.js';
import { ensureNature, rainbowTick, pickFlower, digTreasure, hitNature } from './systems/nature.js';
import { hitObject } from './systems/resources.js';   // 18/12 : coup parfait (relâcher)
import { doorAt, syncForest, syncZones } from './world/scenes.js';
import { marcheEntre } from './systems/entree.js';   // 04/12 (I8) : syncForest, syncZones
import { pickDrops, dropsAt, swapDrop, stackSize } from './systems/inventory.js';
import { netDropsIn } from './systems/netdrops.js';
import { updateWild } from './systems/wild.js';
import { updateDedale } from './systems/dedale.js';
import { updateGF } from './systems/gforet.js';
import { ensureShrooms, pickShroom } from './systems/foret.js';
import { isLunaLot } from './world/map.js';
import { isPath, isGate, nearFarmExit } from './world/map.js';
import { createPlayerMarket } from './net/market.js';
import { facingTile } from './systems/movement.js';
import { aimTile, frontTarget } from './systems/reach.js';
import { hitFactor } from './systems/level.js';
import { consume, boostTick } from './systems/player.js';
import { ensureOrders } from './systems/market.js';
import { ITEMS } from './data/items.js';
import { updatePlayer } from './systems/movement.js';
import { act, enterScene, autoTool } from './systems/actions.js';
import { bushAt, bushNear } from './systems/cooking.js';   // 01/12 : un buisson de baies devant soi passe avant l'arbre qui est derrière
import { genre } from './core/genre.js';
import { feteTick, fetePlace, manuAtRanch, timePaused } from './systems/fete.js';
import { franckAtSaloon } from './systems/saloon.js';
import { jadeChase } from './systems/bynou.js';
import { ADMIN, setAdmin, isTester } from './systems/admin.js';
import { createCheatPanel } from './ui/cheatPanel.js';
// Éditeur des textes : service commun (zedtk.com/atelier), chargé par index.html (window.COMMON).
import { registreCommun, appliquerModifs, appliquerValides } from './systems/registreCommun.js';
import { objetsPrix, appliquerPrix, appliquerTousPrix } from './systems/prixCommun.js';
import { refLoad, refLoadGz, refGet, refSet, refReplace } from './net/refCache.js';
import { iconHTML } from './ui/icons.js';
const COMMON_BASE = window.FARMWEST_COMMON_BASE || '/atelier/api';
const ouvrirTextesCommuns = () => window.COMMON.ouvrirEditeur({
  jeu: 'farmwest', registre: registreCommun(), modifs: {}, base: COMMON_BASE, seuil: 8, titre: 'Textes de Farmwest',
  appliquer: (k, v) => { appliquerModifs({ [k]: v }, g.npcs); g.bus.emit('texts'); },
  // 30/11 : onglet « 💰 Prix » (seulement pour les jeux à objets) : l'icône est celle du jeu (image pixel ou émoji)
  prix: { objets: objetsPrix(), appliquer: (id, v) => { appliquerPrix(id, v); refSet('prix', id, v); }, icone: id => iconHTML(id).replace('<img ', '<img style="width:32px;height:32px;object-fit:contain;image-rendering:pixelated" ') },
});
// Prix modifiés depuis l'éditeur : chargés depuis le service commun, sans bloquer le jeu (sans réseau : prix d'origine)
// 30/11 : cache des prix : ceux de la dernière visite s'appliquent tout de suite (appareil), puis le serveur de jeu donne l'instantané
// (lui-même un cache du service commun, interrogé toutes les 5 s) et prévient en direct à chaque modification. Sans serveur de jeu
// (copies de test) : une seule requête au service commun.
refLoad(); appliquerTousPrix(refGet().prix);   // un seul référentiel (src/net/refCache.js) : prix et textes de la dernière visite, tout de suite
// Validations (empreintes des textes relus) : chargées depuis le service commun, sans bloquer le jeu.
fetch(`${COMMON_BASE}/valides/farmwest`, { cache: 'no-store' }).then(r => r.ok ? r.json() : []).then(appliquerValides).catch(() => {});
import { tickTime } from './systems/time.js';
import { wander } from './systems/animals.js';
import { rainBoost } from './systems/farming.js';
import { spawnEnemies, updateEnemies } from './systems/combat.js';
import { registerNPC, talk } from './systems/social.js';
import { add } from './systems/inventory.js';
import { initServer, upsertProfile, rememberName } from './net/server.js';
import { createProfiles } from './ui/profiles.js';
import { registry, applyAll, applyText, VALID_KEY, setValidated, markMine } from './systems/texts.js';
// 27/11 (soir) : textes modifiés depuis l'éditeur du mode god (en base) : ceux gardés sur l'appareil d'abord, puis ceux du serveur
registry(); applyAll(refGet().textes);
import { watchUpdates } from './ui/update.js';
import { createEmotes } from './ui/emotes.js';
import { createArcade } from './ui/arcade.js';   // 25/11 : borne d'arcade du saloon   // 25/11 : émojis et chat en multijoueur   // v0.2.0 : « nouvelle version disponible »   // 25/11 : serveur de jeu (VPS) à la place de Supabase
import { createSaveManager, localAdapter, serverAdapter, localKey , resetLocal } from './net/save.js';
import { buryGame, unburyGame, readTomb, visibleGames, removeFromIndex, deleteOnlineGame, readIndex, upsertIndex, mergeGames, localGame, createOnlineGame, joinOnlineGame, myOnlineGames , listOnlineGames } from './net/games.js';
import { createGamesPanel } from './ui/gamesPanel.js';
import { createInventoryGrid } from './ui/inventoryGrid.js';
import { initKbBar } from './ui/kbbar.js';
import { nextToolTuto, toolTutoLines, axeHint } from './systems/tooltuto.js';
import { appliquerConfort, vibrer, VIB_SONS } from './ui/confort.js';   // 04/12 (chantier 4, U4) : taille du texte, vibrations, animations
appliquerConfort();
import { igorTick, igorPlace } from './systems/igorvisit.js';
import { createSellPanel } from './ui/sellPanel.js';
import { createBattleUI } from './ui/battle.js';
import { tickBattle } from './systems/battle.js';
import { createCalendarPanel } from './ui/calendarPanel.js';
import { createMairiePanel } from './ui/mairiePanel.js';
import { createPotPanel } from './ui/potPanel.js';
import { etalTick, etalSceneTick } from './systems/etal.js';
import { createStandPanel } from './ui/standPanel.js';
import { standTick } from './systems/stand.js';
import { yvanGift } from './systems/equip.js';
import { createChestPanel } from './ui/chestPanel.js';
import { createMultiplayer, lerpOthers } from './net/multiplayer.js';
import { farmView, othersInView, withView } from './systems/farmview.js';
import { dots, initDots, seeQuests, seeMenu, seeTile } from './systems/uidots.js';
import { GROUPS, tilesOf } from './ui/menu.js';

const g = createGame();
g.autoTools = getAutoTools();   // 25/11 : outil automatique (réglages)
g.bus.on('levelUp', e => levelMails(g, e.level));   // 25/11 : courriers des niveaux 2 à 5 (tisane, champ, Rouky, Jojo)
if (typeof location !== "undefined" && location.search.includes("debug")) window.__g = g;   // 24/11 : pour les essais automatiques (play.html?debug)
g.enterScene = (to, sp) => enterScene(g, to, sp);   // 22/11 : utilisé par la fête (le Maire nous emmène au ranch)
let hudIdle = 0;
journalHook(g);   // 19/11 : le journal note chaque activité
createXpFeed(g);
g.bus.on('fade', () => { const el = document.getElementById('fadeNoir'); if (!el) return; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); });   // 05/12 : le signal « fade » n'avait pas d'effet : fondu au noir puis retour
// 26/11 : toute erreur est notée (ferme_erreurs, les 20 dernières : visibles dans ⚙ en mode test) et le jeu continue.
const ERR_KEY = 'ferme_erreurs'; let errToastT = 0;
function reportError(e, where) {
  const msg = String((e && (e.stack || e.message)) || e).slice(0, 400);
  try { console.error('[Farmwest]', where, e); const L = JSON.parse(store && store.getItem(ERR_KEY) || '[]'); L.push({ t: Date.now(), where, v: versionLabel(), msg }); store && store.setItem(ERR_KEY, JSON.stringify(L.slice(-20))); if (g.rapports) g.rapports.erreur(msg, where); } catch { /* rien */ }   // 04/12 : erreurs aussi remontées au serveur (g.rapports)
  const now = Date.now(); if (now - errToastT > 15000) { errToastT = now; try { toast('⚠️ Petit souci, le jeu continue. (Si ça bloque : ⚙ → ♻️ Recharger le jeu.)'); } catch { /* rien */ } }
}
addEventListener('error', e => reportError(e.error || e.message, 'page'));
addEventListener('unhandledrejection', e => reportError(e.reason, 'promesse'));
let started = false, net = { sb: null, uid: null }, mp = null, games = [], game = null, pending = null;

const cv = $('#game');
const renderer = createRenderer(cv, g);
if (typeof window !== 'undefined') window.__fwRendu = renderer;   // 20/12 : mesure des perfs hors jeu (tools)
g.bus.on('lot', () => mp && mp.track());   // 25/11 : ferme choisie → annoncée aux autres joueurs
preloadSheets();   // planches des personnages chargées dès l'écran titre
preloadCalques();   // 05/12 : essai calques v3
preloadDecors().then(() => g.bus.emit('decors'));   // lot 32 : décors d'après les planches fournies (cactus, cailloux, filons, arbres, saloon, fontaine, diligence)
{ const reessai = () => { if (missingDecors().length) retryDecors().then(n => { if (n) g.bus.emit('decors'); }); };   // 07/12 (soir, l'utilisateur) : réseau instable, décors redemandés
  window.addEventListener('online', reessai); setInterval(reessai, 20000); }
let store = null; try { store = localStorage; } catch { /* stockage bloqué */ }
// 04/12 (chantier 5) : erreurs, bugs signalés et statistiques anonymes envoyés au serveur (src/net/rapports.js)
const rapports = creerRapports({ g, getApi: () => (net && net.sb) || null, store, version: versionLabel(), canvas: document.getElementById('game'), niveau: () => levelOf(g.S.pxp || 0) });
g.rapports = rapports; g.getApi = () => (net && net.sb) || null;   // (tableau de bord du mode god)
g.bus.on('newDay', () => { rapports.jourFini(); });
resetLocal(store);   // 25/11 : tout le monde recommence sa partie (une fois)
const audio = createAudio(g, store);
const settingsPanel = createSettingsPanel(audio, g);
createCheatPanel(g, audio, t => g.bus.emit('toast', t));
// 27/11 (soir) : éditeur des textes (mode god) : enregistré en base, appliqué chez tous les joueurs
try { localStorage.removeItem('ferme_admin'); } catch {}   // 27/11 (soir, demande de l'utilisateur) : le mode god ne se met QUE quand on tape « yvan » dans Réglages (jamais tout seul au démarrage)
const wheel = createWheel(g, audio);
const invGrid = createInventoryGrid(g, audio);
const sellPanel = createSellPanel(g, audio);
const battleUI = createBattleUI(g, audio);   // lot 30a : combat au tour par tour
g.bus.on('net', m => mp && mp.send && mp.send(m.event, m.payload));   // lot 30c : messages des combats en équipe
const standPanel = createStandPanel(g, audio);   // 19/11 : l'étal (sur la place du panneau)
const calendarPanel = createCalendarPanel(g, audio);
const mairiePanel = createMairiePanel(g, audio);   // 02/12 (patch 0.5.0)
const potPanel = createPotPanel(g, audio);   // 20/11 : cuisine au chaudron   // 19/11 : le grand panneau (calendrier, météo)
const chestPanel = createChestPanel(g, audio);

createParcPanel(g, audio);
createParcShow(g);
const mapView = createMapView(g, renderer, audio);
const arcade = createArcade(g); g.bus.on('arcade', kind => arcade.open(kind)); g.bus.on('ballDuel', peer => arcade.challenge(peer));   // 27/11 (soir) : défi depuis les émojis
const board = createBoard(g, audio);
const dialog = createDialog(g, audio);
try { initKbBar(); } catch (e) { console.warn(e); }   // 03/12 : barre au-dessus du clavier
const night = createNight({ audio, save: () => doSave(false) });
let playerMarket = null;
if (typeof location !== 'undefined' && location.search.includes('debug')) window.__market = () => playerMarket;   // 23/12 : test à deux (marché entre joueurs)

// Branchements bus → UI
function wireBus() {
  g.bus.on('toast', t => { const x = genre(t, g.S); if (estGain(x)) g.bus.emit('xpinfo', x); else toast(x); });   // 25/12 (l'utilisateur) : les gains (objets, argent) vont dans le fil du bas ; en haut, seulement l'important
  g.bus.on('flashback', on => { const c = document.querySelector('canvas'); if (c) c.style.filter = on ? 'sepia(.75) contrast(.92) brightness(1.04)' : ''; });   // 20/12 : le souvenir de Myst, en sépia
// 04/12 (chantier 4, U4) : vibrations aux moments utiles (activées par défaut, coupables dans ⚙ Paramètres → Confort)
{ g.bus.on('sfx', n => { if (VIB_SONS[n]) vibrer(VIB_SONS[n]); }); g.bus.on('fishEnd', ok => { if (ok) vibrer('poisson'); }); g.bus.on('levelUp', () => vibrer('niveau')); }   // 23/11 : accord au genre du héros
  g.bus.on('pop', p => g.fx.push({ ...p, life: 1 }));
  g.bus.on('pigeon', () => { (g.pigeons ||= []).push({ t: performance.now() }); if (g.pigeons.length > 6) g.pigeons.shift(); });   // 02/12 : pigeons de l'étal (éphémère)
  g.bus.on('newDay', () => { renderer.initWeather(); audio.play('day'); doSave(false);
    for (const id in BIRTHDAYS) if (isBirthday(id, g.S) && g.npcs[id]) setTimeout(() => g.bus.emit('toast', BIRTHDAY.toast.replace('{nom}', g.npcs[id].name)), 2500); });   // 27/11 (nuit)
  g.bus.on('scene', () => { g.enemies.length = 0; g.haileyStay = null; });   // (Hailey, restée devant l'étal, repart quand on quitte la place)
  g.bus.on('night', n => night.show(n));   // lot 8 : transition de la nuit
  g.bus.on('openChest', c => chestPanel.open(c));
  g.bus.on('showMap', () => { mapView.open(); toast('🗺️ Le plan est toujours là : bouton 🗺️ en haut à droite (ou touche M).'); });
  g.bus.on('clinic', e => { const h = NPCS.hailey, lines = e && e.off === 'repos' ? h.clinicRepos : e && e.off === 'nuit' ? h.clinicNuit : h.clinic; setTimeout(() => g.bus.emit('say', { name: h.name, color: h.color, voice: h.voice, lines }), e && e.why === 'nuit' ? 4800 : 600); });   // 21/12 : après le fondu de la nuit
  g.bus.on('open', what => what === 'texts' ? ouvrirTextesCommuns() : what === 'pot' ? potPanel.open() : what === 'settings' ? settingsPanel.open() : what === 'journal' ? menu.openJournal() : what === 'board' ? board.open() : what === 'sell' ? sellPanel.open() : what === 'dump' ? sellPanel.open('dump') : String(what).startsWith('sellTo:') ? sellPanel.open('shop:' + what.slice(7)) : what === 'stand' ? standPanel.open() : what === 'calendar' ? calendarPanel.open() : what === 'mairie' ? mairiePanel.open() : what === 'quests' ? menu.open('quests', true) : menu.open(what, true));
}
wireBus();

let saver = null;
async function doSave(manual) {
  if (!saver) return;
  const res = await saver.save();
  const ok = hud.savedAt(res);
  if (manual && res) audio.play('save');
  if (manual && res) toast(ok ? 'Partie sauvegardée ✔' : 'Sauvegardé localement (cloud indisponible)');
}

const menu = createMenu(g, { online: () => !!(mp && mp.online), audio, get market() { return playerMarket; },
  dots: () => dots(g.S, shownTiles()), seenQuests: () => { seeQuests(g.S); syncDots(); }, seenMenu: () => { seeMenu(g.S, shownTiles()); syncDots(); }, seenTile: k => { seeTile(g.S, k); syncDots(); },
  gamePlayers: () => net.sb && g.S.game && g.S.game.id ? net.sb.req('game_players', { game: g.S.game.id }) : Promise.resolve(null) });   // 26/11 : onglet 👥 Joueurs
const custom = createCustomizer({
  getLook: () => g.S.look,
  getName: () => g.S.name,
  onStart(name, inGame) {
    g.S.name = name;
    if (inGame) { custom.close(); mp && mp.track(); upsertProfile(net.sb, net.uid, g.S); doSave(false); return; }
    startPicked(name);
  },
  onContinue() { if (games[0]) continueGame(games[0]); },
  onBack() { custom.close(); title.open(); }
});
// Une nouvelle partie : solo (en ligne si possible, sinon sur l'appareil), créée à plusieurs, ou rejointe avec un code.
let starting = false;   // 26/11 : un seul démarrage à la fois (on retouchait le bouton pendant la connexion)
async function startPicked(name) {
  if (starting) return; starting = true; custom.status('⏳ Connexion…');
  try { await startPicked0(name); } catch (e) { reportError(e, 'démarrage'); toast('⚠️ ' + (e && e.message || 'Impossible de lancer la partie') + ' — réessaie.'); }
  finally { starting = false; }
}
async function startPicked0(name) {
  const p = pending || { kind: 'solo' }, look = g.S.look;
  let gm = null; const heros = heroName(name, net.name);   // 07/12 (soir, l'utilisateur) : le héros porte le nom tapé, pas celui du profil
  if (net.uid && net.name) name = net.name;   // 28/11 : le profil choisi (« Qui joue ? ») donne le nom ; pas de nouvelle identification par le nom
  // 25/11 (choix de l'utilisateur) : on joue sous son NOM. Le même nom sur un autre appareil (téléphone perdu…) reprend sa partie.
  if (net.sb) {
    try { if (store) rememberName(store, name); }   // 29/11 : sans profil choisi, pas de compte serveur (plus de création par le nom seul) }
    catch (err) { toast('⚠️ Connexion au serveur impossible : partie sur cet appareil seulement.'); }
    if (net.uid && p.kind === 'solo') {
      const mine = (await myOnlineGames(net.sb)).filter(x => x.mode === 'solo' && x.at > 0);   // parties déjà sauvegardées sous ce nom
      if (mine.length) { toast(`👋 Bon retour, ${name} ! Ta partie est retrouvée.`); games = mergeGames(games, mine); return continueGame(mine[0]); }
    }
  }
  if (p.kind !== 'solo' && !(net.sb && net.uid)) { toast('📴 Hors ligne : seule la partie solo est disponible.'); return; }   // 28/11
  try {
    if (p.kind === 'solo') gm = net.sb && net.uid ? await createOnlineGame(net.sb, 'solo', name).catch(() => localGame()) : localGame();
    else if (p.kind === 'create') gm = await createOnlineGame(net.sb, 'multi', name);
    else gm = await joinOnlineGame(net.sb, p.code, name);
  } catch (err) { toast('⚠️ ' + err.message); return; }
  gm.name = name;
  if (gm.offline) toast('📴 Mode hors ligne : seule la partie solo est disponible ; elle est enregistrée sur cet appareil et sera synchronisée à ta prochaine connexion.');
  openGame(gm);
  const old = p.kind === 'join' ? await saver.load() : null;   // déjà membre de cette partie : on reprend sa ferme
  if (old) { g.S = old; g.S.name = old.name || heros; }
  else { g.S = defaultState(); g.S.look = look; g.S.name = heros; g.S.treeSeed = (Math.random() * 1e9) | 0; g.S.objs = genObjects(g.S.treeSeed); }   // 19/11 : arbres placés au hasard à chaque nouvelle partie
  g.S.game = { id: gm.id, code: gm.code, mode: gm.mode }; g.S.farmLot = gm.lot ?? (gm.mode === 'multi' ? null : 0);   // 25/11 : à plusieurs, la ferme se choisit pendant l'intro
  begin();
  if (gm.mode === 'multi') setTimeout(() => toast(`👥 Code de la partie : ${gm.code} — envoie-le à tes amis !`), 1200);
}
function openGame(gm) {
  game = gm;
  const adapters = store ? [localAdapter(store, localKey(gm.id))] : [];
  if (net.sb && net.uid && !gm.offline) adapters.push(serverAdapter(net.sb, gm.id));
  // 28/11 : en cas de conflit (jouée hors ligne ici et ailleurs), la version non retenue est mise de côté, jamais supprimée
  const backup = (S, meta) => { try { store.setItem(localKey(gm.id) + ':conflit', JSON.stringify({ ...meta, S })); } catch { /* stockage plein : tant pis pour la copie de secours */ } };
  saver = createSaveManager({ adapters, getState: () => g.S, canSave: () => started, backup: store ? backup : null });
  if (store) { unburyGame(store, gm.id); games = mergeGames(upsertIndex(store, gm), games); }   // (une partie rejointe de nouveau réapparaît)
}
async function continueGame(gm) {
  // 28/11 (mode hors ligne) : on regarde UNE fois, au lancement de la partie, si le réseau est là. Sans réseau : solo seulement,
  // sauvegarde sur l'appareil, synchronisée à la prochaine connexion (voir choisirSauvegarde dans src/net/save.js).
  if (!(net.sb && net.uid)) { try { net = await initServer(); } catch { /* reste hors ligne */ } }
  const enLigne = !!(net.sb && net.uid);
  if (gm.mode === 'multi' && !enLigne) { toast('📴 Hors ligne : seules les parties solo sont jouables. Reviens quand le réseau est revenu.'); return; }
  openGame(gm);
  let s = await saver.load();
  if (!s) { toast('⚠️ Sauvegarde introuvable pour cette partie.'); return; }
  if (gm.offline && gm.mode === 'solo' && enLigne && store) {   // partie née hors ligne : on l'envoie au serveur comme nouvelle partie (rien n'est écrasé ni supprimé avant que l'envoi ait réussi)
    try {
      if (!(await myOnlineGames(net.sb)).some(x => x.mode === 'solo' && x.at > 0)) {
        const gm2 = await createOnlineGame(net.sb, 'solo', s.name); gm2.name = s.name;
        const S2 = { ...s, rev: (s.rev || 0) + 1, game: { id: gm2.id, code: gm2.code || null, mode: 'solo' } };
        if (await serverAdapter(net.sb, gm2.id).write(S2)) {
          S2.base = S2.rev; store.setItem(localKey(gm2.id), JSON.stringify(S2));
          store.removeItem(localKey(gm.id)); removeFromIndex(store, gm.id);
          gm = gm2; s = S2; openGame(gm); toast('☁️ Ta partie jouée hors ligne est synchronisée.');
        }
      } else toast('📴 Ta partie hors ligne reste sur cet appareil (tu as déjà une partie solo en ligne).');
    } catch { /* on réessaiera au prochain lancement */ }
  }
  if (!enLigne && !gm.offline) toast('📴 Mode hors ligne : seule ta partie solo est jouable ; elle sera synchronisée à ta prochaine connexion.');
  if (saver.conflict) toast('⚠️ Ta partie a été jouée hors ligne ici et ailleurs : la plus récente est gardée, l’autre est mise de côté (⚙ Réglages → version de secours).');
  title.close(); custom.close();
  g.S = s; if (!g.S.objs) g.S.objs = genObjects(g.S.treeSeed || 12345); tidyFarm(g.S);   // 05/12 : cabane et grange déplacées
  for (const k in g.S.objs) { const [x, y] = k.split(',').map(Number); if ((isPath(x, y) || nearFarmExit(x, y)) && g.S.objs[k].t !== 'bigtree') delete g.S.objs[k]; }   // 20/11 : nouvelles sorties au milieu de la ferme
  g.S.game = { id: gm.id, code: gm.code || null, mode: gm.mode || 'solo' }; if (gm.lot != null) g.S.farmLot = gm.lot; else if (gm.mode === 'multi' && !gm.offline && net.sb) g.S.farmLot = null;   // pas encore choisie (partie quittée pendant l'intro)
  begin();
}
// 28/11 (mode god) : recommencer la partie avec le même compte (nom, aspect, partie) : état neuf, sauvegardé, puis rechargement
g.bus.on('deleteProfile', () => { if (net.uid && net.name) profiles.askDelete({ id: net.uid, name: net.name }); else toast('Aucun profil sur cet appareil.'); });   // 29/11
g.bus.on('showPins', () => { let m = ''; try { m = localStorage.getItem('ferme_mot') || ''; } catch { /* rien */ } profiles.showPins(m); });   // 29/11
g.bus.on('restartGame', async () => {
  if (!ADMIN.on || !started) return;
  const o = g.S, S = defaultState();
  S.look = o.look; S.name = o.name; S.game = o.game; S.farmLot = o.farmLot; S.treeSeed = (Math.random() * 1e9) | 0; S.objs = genObjects(S.treeSeed);
  g.S = S; await doSave(false); location.reload();
});
// 28/11 : récupérer la version mise de côté après un conflit (l'actuelle prend sa place dans la copie de secours : rien n'est perdu)
g.bus.on('restoreConflit', async () => {
  if (!started || !store || !game) return;
  const k = localKey(game.id) + ':conflit'; let b = null; try { b = JSON.parse(store.getItem(k)); } catch { /* rien */ }
  if (!b || !b.S) return;
  const cur = g.S; try { store.setItem(k, JSON.stringify({ from: 'actuelle', at: Date.now(), S: cur })); } catch { /* rien */ }
  g.S = migrate(b.S); g.S.rev = Math.max(cur.rev || 0, b.S.rev || 0); g.S.game = cur.game; await doSave(false); location.reload();
});
// 04/12 (chantier 5, I5) : revenir à une ancienne version (historique du serveur) ou charger une partie exportée.
// La version actuelle va dans la copie de secours (« Version de secours » dans ⚙) : rien n'est perdu.
// 04/12 (patch 0.7) : fêtes de l'année : mini-jeux, règle expliquée par le Maire en arrivant, annonce le matin
g.bus.on('minijeu', o => ouvrirMiniJeu({ ...o, rnd: Math.random, sfx: n => g.bus.emit('sfx', n) }));   // 25/12 : les mini-jeux ont leurs sons
g.bus.on('newDay', () => { const a = annonceFete(g.S); if (a) setTimeout(() => g.bus.emit('toast', a), 1500); });
setInterval(() => { if (!started || !g.S) return; const L = regleDuMaire(g); if (L) { const m = g.npcs.chef; g.bus.emit('say', { name: (m && m.name) || 'Le Maire', color: m && m.color, voice: m && m.voice, lines: L }); } }, 1000);
g.bus.on('miseDeCote', () => { if (store && game) try { store.setItem(localKey(game.id) + ':conflit', JSON.stringify({ from: 'avant la partie rapide', at: Date.now(), S: JSON.parse(JSON.stringify(g.S)) })); } catch { /* rien */ } });   // 04/12 (I10)
g.bus.on('chargerPartie', async data => {
  if (!started || !data || typeof data !== 'object') return;
  const cur = g.S; if (store && game) try { store.setItem(localKey(game.id) + ':conflit', JSON.stringify({ from: 'actuelle', at: Date.now(), S: cur })); } catch { /* rien */ }
  g.S = migrate(data); g.S.rev = Math.max(cur.rev || 0, data.rev || 0) + 1; g.S.game = cur.game; g.S.farmLot = cur.farmLot; await doSave(false); location.reload();
});
async function deleteGame(gm) {   // lot 8 : solo ou à plusieurs (validation dans la fenêtre des parties)
  try { store && store.removeItem(localKey(gm.id)); } catch { /* rien */ }
  if (store) { removeFromIndex(store, gm.id); buryGame(store, gm.id); }   // retenue comme effacée : elle ne revient pas au rechargement
  if (net.sb && !gm.offline) await deleteOnlineGame(net.sb, gm.id).catch(() => toast('⚠️ Effacée ici, mais pas en ligne (réessaie plus tard).'));
  games = games.filter(x => x.id !== gm.id);
  title.setSave(games.length > 0, games.length);
  toast('🗑️ Partie effacée.');
  return games;
}
const gamesPanel = createGamesPanel({ audio, online: () => !!net.sb, onDelete: deleteGame, listGames: () => net.sb ? listOnlineGames(net.sb) : Promise.resolve([]), onPick(p) {
  if (p.kind === 'continue') return continueGame(p.game);
  pending = p; title.close(); custom.open(false, false);
} });
// 28/11 : « Qui joue ? » (profils sur le serveur : nom + avatar + code PIN facultatif, demandé seulement sur un nouvel appareil)
const profiles = createProfiles({ getApi: () => net.sb, storage: store, async onChosen(p) {
  net.sb.useProfile(p); net.uid = p.uid; net.name = p.name; if (store) rememberName(store, p.name);
  title.setProfile(p.name); toast(`👋 ${p.name}`);
  games = mergeGames(store ? readIndex(store) : [], await myOnlineGames(net.sb)); if (store) games = visibleGames(games, readTomb(store));
  title.setSave(games.length > 0, games.length);
} });
const title = createTitle({
  audio,
  onContinue() { if (games[0]) continueGame(games[0]); },
  onNew() { gamesPanel.showNew(); },
  onGames() { gamesPanel.showList(games); },
  onProfile() { profiles.open(); },
  onSettings() { settingsPanel.open(); }
});
const repairPanel = createRepairPanel(g);
createTradePanel(g);   // 27/11 (nuit) : échange entre joueurs
const homePanel = createHomePanel(g);   // 27/11 (lot 8)
const input = createInput(cv, g, renderer, { isActive: () => started && !custom.isOpen() && !title.isOpen() && !dialog.isOpen && !introActive(g.S) && !g.cutscene, onMenu: () => menu.open() });

// Bouton d'action : agit sur la tuile en face (ou frappe l'ennemi le plus proche avec l'épée).
const ACT_COOLDOWN_MS = 300;   // 💡 au plus ~3 actions par seconde en restant appuyé
let lastAct = -1e9;
let pendingHit = null;   // appui trop tôt après un coup : on frappe dès que le geste est fini (au lieu d'ignorer l'appui)
// 25/11 : l'icône du bouton ✋ montre l'outil que prendra la prochaine action (outil automatique)
function previewTool() {
  const S = g.S; if (g.autoTools === false || !started) return null;
  const it = ITEMS[S.sel]; if (it && (it.eat || it.seed || it.keep)) return null;
  const ft = facingTile(S); if (bushAt(S, ft.tx, ft.ty)) return 'hand';   // 01/12 : des baies devant soi : à la main
  const a = frontTarget(S, ft, (x, y) => !!autoTool(g, x, y)); let t = a ? autoTool(g, a.tx, a.ty) : null;   // 27/11 (lot 2) : l'outil de l'élément devant soi
  return t && hasTool(S, t) ? t : 'hand';
}
let actHeldDlg = false;
// 18/12 (décision de l'utilisateur) : coup parfait : relâcher pendant l'étincelle donne le dernier coup tout de suite, avec un bonus.
function actRelease() {
  if (g.actDown == null) return; g.actDown = null;
  if (withView(g, () => releaseHit(g, s => s.nature ? hitNature(g, s.x, s.y) : hitObject(g, s.x, s.y))) && pendingHit) { clearTimeout(pendingHit); pendingHit = null; }
}
addEventListener('keyup', e => { if (e.key === ' ') actRelease(); });
function doAction(first = true) { return withView(g, () => doAction0(first)); }   // 25/11 : chez un voisin, on vise SES arbres
function doAction0(first = true) {
  // 24/11 (demande de l'utilisateur) : pendant une bulle (habitant, conseil, scène), le bouton d'action fait avancer le texte
  // (un appui = une bulle ; le bouton maintenu ne fait pas défiler la suite).
  if (first) actHeldDlg = false; else if (actHeldDlg) return;   // bouton encore maintenu après une bulle : rien de plus
  if (dialog.isOpen) { actHeldDlg = true; if (first) dialog.advance(); return; }
  if (!started || introActive(g.S) || g.battle || g.cutscene) return;
  const now = performance.now(); if (now - lastAct < ACT_COOLDOWN_MS) return; lastAct = now;   // petit délai caché : doigt / clic / espace maintenus ne s'emballent plus
  const S = g.S;
  const ft = facingTile(S);
  if (findNPCAt(g, ft.tx, ft.ty)) { act(g, ft.tx, ft.ty); return; } // parler / offrir avant de manger
  if (S.toPlace && (S.scene || 'farm') === 'farm') { act(g, ft.tx, ft.ty); return; }   // 27/11 (lot 7) : poser le bâtiment devant soi
  if (S.placingF) { act(g, ft.tx, ft.ty); return; }   // 27/11 (soir) : poser le meuble devant soi
  { const bz = bushNear(S, ft); if (bz && (bz !== ft || !autoTool(g, ft.tx, ft.ty))) { act(g, bz.tx, bz.ty); return; } }   /* 22/12 : les baies d'un seul appui (avant : objet à manger en main ou buisson de biais = rien) */
  { // 01/12 (demande de l'utilisateur) : un coup de hache / pioche pendant que le geste précédent n'est pas fini était ignoré en silence → on garde l'appui et on frappe dès que c'est prêt
    const a0 = g.autoTools !== false && !bushAt(S, ft.tx, ft.ty) ? frontTarget(S, ft, (x, y) => !!autoTool(g, x, y)) : null, t0 = a0 ? autoTool(g, a0.tx, a0.ty) : null;
    const busy0 = g.lastHit != null ? CFG.HIT_MS * hitFactor(S) - (g.now() - g.lastHit) : 0;
    if ((t0 === 'axe' || t0 === 'pick') && busy0 > 0) { if (!pendingHit) pendingHit = setTimeout(() => { pendingHit = null; lastAct = -1e9; doAction(true); }, busy0 + 20); return; } }
  const it = ITEMS[S.sel];
  // 25/11 (demande de l'utilisateur) : l'outil se choisit tout seul (actions.js, autoTool). Si rien n'est juste devant,
  // on vise l'arbre ou le caillou le plus proche à portée.
  if (g.autoTools !== false && !(it && it.eat && !it.seed) && !autoTool(g, ft.tx, ft.ty) && !bushAt(S, ft.tx, ft.ty)) {   // 27/11 (lot 2, [23]) : l'élément devant soi (pas autour), avec son outil
    const a = frontTarget(S, ft, (x, y) => !!autoTool(g, x, y)); if (a) { act(g, a.tx, a.ty); return; } }
  const fireNear = (S.fires || []).some(f => Math.hypot(f.x + .5 - S.x, f.y + .5 - S.y) < 2.2);
  // 20/11 : plus de baies jetées sur le feu (la cuisine se fait au chaudron)
  if (it && it.eat && !it.seed) { if (consume(g, S.sel)) audio.play('feed'); return; }
  if (S.sel === 'axe' || S.sel === 'pick') {   // 20/11 : on vise la cible la plus proche ; sinon, coup dans le vide
    if (bushAt(S, ft.tx, ft.ty)) { act(g, ft.tx, ft.ty); return; }   // 01/12 : les baies d'abord (jamais l'arbre derrière)
    const aim = aimTile(S, S.sel, ft);
    const busy = g.lastHit != null ? CFG.HIT_MS * hitFactor(S) - (g.now() - g.lastHit) : 0;   // le geste précédent n'est pas fini : on garde l'appui
    if (aim && busy > 0) { if (!pendingHit) pendingHit = setTimeout(() => { pendingHit = null; lastAct = -1e9; doAction(true); }, busy + 20); return; }
    if (aim) { act(g, aim.tx, aim.ty); return; }
    act(g, ft.tx, ft.ty);   // 25/11 (demande de l'utilisateur) : plus de coup dans le vide (animation inutile quand il n'y a rien)
    return;
  }
  act(g, ft.tx, ft.ty);
}
const controls = createControls(g, input, { onAct: doAction, onRun: () => { actHeldDlg = false; }, onRelease: actRelease, frontTool: () => withView(g, previewTool), onTools: () => wheel.open('tools'), onItems: () => invGrid.open() });
const hotbar = createHotbar(g, audio);
const hud = createHud(g, controls);
addEventListener('keydown', e => {
  if (!started || introActive(g.S) || custom.isOpen() || title.isOpen() || dialog.isOpen || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); if (!e.repeat || g.actDown == null) g.actDown = g.now(); doAction(); }
  else if (/^[1-8]$/.test(k)) { e.preventDefault(); hotbar.pick(+k - 1); }   // barre d'outils
  else if (k === 'tab') { e.preventDefault(); wheel.open('tools'); }
  else if (k === 'i') invGrid.open();
  else if (k === 'm') mapView.isOpen ? mapView.close() : mapView.open();
  else if (k === 'escape') { wheel.close(); mapView.close(); document.querySelectorAll('.overlay.on').forEach(o => { if (o.id !== 'ovLook') o.classList.remove('on'); }); }
});

$('#bSave').onclick = () => doSave(true);
g.bus.on('saveNow', () => doSave(true));
g.bus.on('refreshView', () => renderer.invalidate());   // 20/11   // 20/11 : bouton 💾 dans les réglages
// Intro : ⏩ maintenir pour accélérer, ⏭ passer jusqu'à la ferme
{ const f = $('#bIntroFast'), on = v => { g.introFast = v; f.classList.toggle('on', v); };
  f.addEventListener('pointerdown', e => { e.preventDefault(); on(true); }); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) f.addEventListener(ev, () => on(false));
  $('#bIntroSkip').onclick = () => { if (!introActive(g.S)) return; audio.play('ui'); on(false); dialog.reset(); skipIntro(g); }; }
$('#bBag').onclick = () => { audio.play('ui'); menu.open(); };
$('#bRecipes').onclick = () => { audio.play('ui'); menu.open('recettes', true); };
$('#bRotF').onclick = () => { audio.play('ui'); rotatePlace(g.S); };   // 27/11 (soir) : tourner le meuble
$('#bCancelF').onclick = () => { audio.play('ui'); cancelPlace(g.S); syncDots(); g.bus.emit('toast', '🪑 Meuble gardé dans le sac.'); };
$('#bTill').onclick = () => { audio.play('ui'); g.tillMode = !g.tillMode; $('#bTill').classList.toggle('on', g.tillMode); document.body.classList.toggle('labour', g.tillMode); g.bus.emit('toast', g.tillMode ? '🟫 Mode labour : glisse le doigt sur l’herbe pour tracer tes carrés. Touche encore 🟫 pour arrêter.' : '🟫 Fin du labour.'); };   // 27/11 (lot 7, [17])
$('#bMap').onclick = () => { audio.play('ui'); g.bus.emit('openMap'); };   // 03/12 (l'utilisateur) : la carte à côté du bouton des quêtes
$('#bQuests').onclick = () => { audio.play('ui'); menu.open('quests', true); };
g.bus.on('objectif', () => { audio.play('ui'); menu.open('quests', true); });   // 25/12 : la ligne d'objectif ouvre les quêtes   // 01/12 : les quêtes ne sont que derrière le bouton ❗ (plus dans le menu) ; 26/11 : ouvrait Carnet → Quêtes   // 19/11 : les quêtes, à côté du bouton d'action   // seulement les recettes (le menu complet reste en haut)
// Revenir au menu principal : on sauvegarde, puis on recharge le jeu sur l'écran titre (tout repart proprement, multijoueur compris).
g.bus.on('toTitle', () => {
  if (!started) return;
  g.bus.emit('say', { name: 'Menu principal', color: '#ffdf8a', lines: ['Sauvegarder et revenir au menu principal ?'], choices: ['Oui', 'Non'],
    onChoose: async i => { if (i !== 0) return; await doSave(true); setTimeout(() => location.reload(), 300); } });
});
// Pas de clic droit ni de menu contextuel dans le jeu.
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('pointerdown', e => { if (e.button === 2) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
addEventListener('mousedown', e => { if (e.button === 2) e.preventDefault(); }, true);
$('#bSet').onclick = () => { audio.play('ui'); settingsPanel.open(); };
$('#bMap').onclick = () => { audio.play('ui'); mapView.open(); };
g.bus.on('openMap', () => mapView.open());
g.bus.on('battle', w => { if (w === 'close' && mp && mp.resendPos) mp.resendPos(); });   // 26/11 : après un combat ou un duel, les autres nous revoient tout de suite   // 26/11 : la carte s'ouvre depuis le menu (rubrique Partie) — signal à part : « open » ouvrait aussi une boutique vide
// 26/11 : pastilles rouges sur ⭐ et ☰
const shownTiles = () => GROUPS.flatMap(G => tilesOf(g.S, G.id).map(t => t[0]));
function syncDots() {
  if (!g.inGame) return;
  { const on = !!g.S.placingF; for (const id of ['bRotF', 'bCancelF']) { const b = document.getElementById(id); if (b) b.hidden = !on; } }   // 27/11 (soir) : meuble en main
  { const b = document.getElementById('bTill'), on = /^farm(:\d)?$/.test(g.S.scene || 'farm') && hasTool(g.S, 'shovel');   // 27/11 (nuit) : aussi chez un voisin
  if (b) b.hidden = !on; if (!on && g.tillMode) { g.tillMode = false; document.body.classList.remove('labour'); if (b) b.classList.remove('on'); } }   // 27/11 (lot 7) : bouton du labour
  initDots(g.S, shownTiles()); const d = dots(g.S, shownTiles());
  // 27/11 (lot 2, [14]) : la pastille montre l'icône de ce qui est nouveau (quête : 📜 ; menu : l'icône de la tuile concernée)
  const tileIcon = k => (GROUPS.flatMap(G => G.items).find(t => t[0] === k) || [])[1] || '✨';
  for (const [id, ic] of [['bQuests', d.quests ? '📜' : ''], ['bBag', d.menu ? tileIcon(d.tiles[0]) : '']]) { const b = document.getElementById(id); if (b) { b.classList.toggle('dot', !!ic); if (ic) b.dataset.dot = ic; else delete b.dataset.dot; } }
}
setInterval(() => { try { syncDots(); } catch (e) { reportError(e, 'pastilles'); } }, 1000);

async function begin() {
  if (!ADMIN.on && g.S.tools.rod && !g.S.rodFound) { const t = { ...g.S.tools }; delete t.rod; g.S.tools = t; }   // plus de canne de test
  if (ADMIN.on) setAdmin(g, true);
  // le chemin vers le village doit rester libre (anciennes sauvegardes)
  for (const k in g.S.objs) { const [x, y] = k.split(',').map(Number); if (isPath(x, y) || isGate(x, y) || isLunaLot(x, y)) delete g.S.objs[k]; }
  for (const [x, y] of BUSHES) delete g.S.objs[x + ',' + y];   // les buissons à baies gardent leur place
  for (const id in NPCS) registerNPC(g, NPCS[id]);
  for (const id in g.npcs) placeNPC(g.npcs[id], g.S, OUT_FROM, OUT_TO);
  if (!g.S.intro.arrived && !g.S.intro.step) { // (anciennes parties) le héros repense à l'annonce (lot 8 : plus de train dans la ferme)
    setTimeout(() => g.bus.emit('say', { name: g.S.name, color: '#ffdf8a', lines: INTRO_LINES, onEnd: () => { g.S.intro.arrived = true; } }), 2600);
  }
  initOffres(g.S); initFil(g.S);   // 17/12
  if (!g.S.xpQuests) seedQuestXp(g.S, QUESTS);   // lot 8 : ce qui est déjà fait ne rapporte pas d'XP d'un coup
  syncForest(g.S); syncZones(g.S);   // 04/12 (I8) : tracés de la semaine et de la saison dès le chargement
  setTimeout(() => accueil(g), 2500);   // 25/12 : carnet du jour (et accueil du retour)
  started = true; g.inGame = true; custom.close(); hud.show(); hotbar.show(); renderer.initWeather(); ensureOrders(g); levelMails(g, levelOf(g.S.pxp || 0));   /* 25/11 : parties déjà au niveau 3 */
  if (net.sb && net.uid) { playerMarket = createPlayerMarket(net.sb, net.uid, g); await upsertProfile(net.sb, net.uid, g.S); if (game && game.mode === 'multi') { g.uid = net.uid; const gid = game.id, api = net.sb; g.lotApi = { list: () => api.req('game_lots', { game: gid }), claim: lot => api.req('claim_lot', { game: gid, lot }) }; mp = createMultiplayer({ sb: net.sb, uid: net.uid, g, world: game.id }); mp.join(); } }
  doSave(false);
}

// API publique pour ajouter du contenu plus tard (PNJ, objets…) depuis la console ou un module.
window.Engine = {
  game: g,
  registerNPC: n => registerNPC(g, n),
  talk: id => talk(g, id),
};

// Boucle
let last = performance.now(), hudT = 0, lastFrame = 0, lastInput = 0;
addEventListener('pointerdown', () => { lastInput = performance.now(); }, true); addEventListener('keydown', () => { lastInput = performance.now(); }, true);
// 19/11 (performances) : 60 images/s quand on bouge ou qu'il se passe quelque chose, 30 au repos (ou toujours en économie d'énergie).
function fastNeeded(now) {
  if (getEco()) return false;
  return !started || !!g.player.walkFrame || !!g.player.target || !!g.fishing || !!g.parcGame || !!g.ride || introActive(g.S) || now - lastInput < 1500;
}
let lastDraw = 0; const TOUCH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
// 26/11 (demande de l'utilisateur : jeu qui ne répond plus) : la boucle redemande TOUJOURS l'image suivante d'abord. Avant,
// une seule erreur dans une image arrêtait la boucle pour de bon (écran figé, plus rien ne répondait).
function loop(now) {
  requestAnimationFrame(loop); g.frames = (g.frames || 0) + 1;   // (compteur : le robot de test vérifie que la boucle tourne)
  try { frame(now); } catch (e) { reportError(e, 'image'); }
}
function frame(now) {
  // 03/12 (patch 0.6.0, lot 4 : téléphone qui chauffe) : 20 images/s au repos (au lieu de 30), 45 au plus en mouvement sur écran tactile (au lieu de 60).
  { const gap = now - lastDraw; if (fastNeeded(now) ? (TOUCH && gap < 21) : gap < 48) return; }
  lastDraw = now; setFarmLot(g.S.farmLot);   // 19/11 : emplacement de ma ferme (passages vers les voisines)
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (started) {
    const arrivee = (g.S.intro && ['wait', 'sleep', 'talk'].includes(g.S.intro.myst)) || introActive(g.S);   // Farmwest : pendant le nouveau début aussi
    const inIntro = introActive(g.S); document.body.classList.toggle('intro', inIntro);   // pendant l'intro : seulement la bulle et ⏩ / ⏭
    { const fa = g.fadeA || 0; if (fa !== g.fadeShown) { g.fadeShown = fa; const el = document.getElementById('fadeNoir'); if (el) el.style.opacity = fa; } }   // 28/11 : fondu au noir de l'intro (voile #fadeNoir)
    if (inIntro) { introTick(g, dt * (g.introFast ? 6 : 1)); if (g.introFast) dialog.fastTick(); }
    // 20/11 : garde-fou — l'intro attend un dialogue qui n'est pas (ou plus) affiché : on relance l'étape au lieu de rester bloqué
    if (inIntro && g.introWait && !dialog.isOpen) { g.introStuck = (g.introStuck || 0) + dt; if (g.introStuck > 1.5) { g.introStuck = 0; g.introWait = false; } } else g.introStuck = 0;   // ⏩ maintenu : tout va 6 fois plus vite
    if (g.fishing || g.parcGame) { g.player.target = null; g.player.walkFrame = 0; }   // on ne bouge pas en pêchant
    else if (g.etalScene) { g.player.target = null; g.player.walkFrame = 0; g.standOpen = standPanel.isOpen(); etalSceneTick(g, dt); }   // 22/11 : scène de l'étal (Suzie vend à Hailey), le héros est bloqué
    else if (g.talking || arrivee || g.battle || g.cutscene) { g.player.target = null; if (!inIntro || g.introWait) g.player.walkFrame = 0;   // 22/11 : pendant l'intro, c'est elle qui fait marcher le héros (descente du train)
      if (g.battle) tickBattle(g, dt); }   // lot 30a : pendant un combat, seules les jauges avancent   // pendant un dialogue ou l'arrivée, on ne bouge pas
    else updatePlayer(g, dt, input.keys, (tx, ty) => act(g, tx, ty));
    boostTick(g, dt * 1000);   // 25/11 : le coca
    statsTick(g, dt * 1000); rapports.tick(dt * 1000);   // 27/11 (lot 3) : temps de jeu, argent gagné et dépensé
    const wf = g.player.walkFrame; if (wf !== lastFrame && (wf === 1 || wf === 3)) audio.play('step'); lastFrame = wf;
    if (!timePaused(g.S) && !(typeof document !== 'undefined' && document.getElementById('atelierEditeur'))) tickTime(g, dt * 1000);   // 03/12 (l'utilisateur) : temps en pause pendant l'édition des textes   // 22/11 : le temps est en pause pendant la fête d'accueil
    wander(g, dt);
    if (!inIntro && !g.battle && !g.cutscene && !dialog.isOpen) vireTick(g, dt);   // 17/12 : virevoltants
    updateWild(g, dt); // les monstres ne vivent que dans les Caverne sombre
    updateDedale(g, dt);   // lot 30b : dédale profond (arbres, marmottes)
    updateGF(g, dt);   // 27/11 (lot 9) : grande forêt
    autoPickup(g);
    pickTestSword(g, Math.floor(g.S.x), Math.floor(g.S.y - .2)); pickFieldTool(g, Math.floor(g.S.x), Math.floor(g.S.y - .2)); mystTick(g); cookTick(g); if (!(g.succesT > now)) { g.succesT = now + 3000; succesTick(g); }   // 04/12 : succès (toutes les 3 s) nightTip(g); ghostTick(g); fishTick(g, dt); coldTick(g, dt);
    ensureNature(g, g.S.scene || 'farm'); ensureMounds(g.S, g.S.scene || 'farm'); rainbowTick(g);
    pickFlower(g, Math.floor(g.S.x), Math.floor(g.S.y - .2)); digTreasure(g, Math.floor(g.S.x), Math.floor(g.S.y - .2));
    if (g.S.scene === 'plage') { ensureBeach(g); pickBeach(g, Math.floor(g.S.x), Math.floor(g.S.y - .2)); }   // 29/11 : coquillages et crabes : on les ramasse en marchant dessus
    if (g.S.scene === 'foret') { ensureShrooms(g); pickShroom(g, Math.floor(g.S.x), Math.floor(g.S.y - .2)); }
    // on entre directement en marchant vers une porte (si c'est possible)
    { const S = g.S, k = input.keys, moving = k.up || k.down || k.left || k.right || k.ax || k.ay, ft = facingTile(S);
      g.doorCd = Math.max(0, (g.doorCd || 0) - dt);
      if (moving && !dialog.isOpen && g.doorCd <= 0 && Math.hypot(ft.tx + .5 - S.x, ft.ty + .5 - S.y) < 1.25) { const e = doorAt(S.scene || 'farm', ft.tx, ft.ty) ? ft : S.dir === 1 ? marcheEntre(S.scene, ft.tx, ft.ty) : null; if (e) { g.doorCd = 1; act(g, e.tx, e.ty); } } }
    // objets au sol : ramassés en passant ; sac plein → proposer un échange (une fois par case)
    { const S = g.S, tx = Math.floor(S.x), ty = Math.floor(S.y - .2), here = tx + ',' + ty;
      // 04/12 (chantier qualité, test à deux) : les objets posés par un AUTRE joueur se ramassent aussi en passant (avant, seulement si l'on avait
      // soi-même un objet sur la même case : dropsAt ne voit que les siens). netPickAt ne réclame qu'une fois chaque objet.
      if (mp && mp.pick && !dialog.isOpen && netDropsIn(g, S.scene || 'farm').some(d => d.x === tx && d.y === ty)) mp.pick(tx, ty);
      if (dropsAt(S, tx, ty).length && g.dropAsked !== here && !dialog.isOpen) {
        if (mp && mp.pick) mp.pick(tx, ty);   // 27/11 (lot 5) : objets partagés : le premier qui les ramasse les a (le serveur tranche)
        const left = pickDrops(g, tx, ty);
        if (left.length) {
          g.dropAsked = here; const d = left[0], st = stackSize(S), ids = Object.keys(S.inv).filter(k => k !== d.id && ITEMS[k]);
          g.bus.emit('say', { name: 'Sac plein 🎒', color: '#e8c26a', lines: [`Il y a ${d.n} × ${ITEMS[d.id] ? ITEMS[d.id].i + ' ' + ITEMS[d.id].n : d.id} au sol. Échanger contre une case du sac ?`],
            choices: [...ids.map(k => `Poser ${ITEMS[k].i} ${ITEMS[k].n} (×${((S.inv[k] - 1) % st) + 1})`), 'Laisser au sol'],
            onChoose: i => { if (ids[i]) swapDrop(g, d, ids[i]); } });
        }
      } else if (!dropsAt(S, tx, ty).length && g.dropAsked === here) g.dropAsked = null;
      if (g.dropAsked && g.dropAsked !== here) g.dropAsked = null; }
    rainBoost(g, dt);
    lerpOthers(g.others, dt);
    const avantGlisse = new Set(Object.keys(g.npcs).filter(id => g.npcs[id].glide));   // 25/12 (l'utilisateur) : jamais tous les habitants qui se déplacent en même temps
    for (const id in g.npcs) { if (g.coupAvec === id) continue; if (g.talking && g.talkWith === id) continue; /* 18/12 (l’utilisateur) : il s’arrête le temps qu’on lui parle, puis rattrape son retard */ /* 17/12 : il attend pendant le coup de main */ const n = g.npcs[id]; placeSmooth(n, g.S.minute + (g.timeAcc || 0) / CFG.MS_PER_MIN + (g.S.day || 0) * 1e4, () => placeNPC(n, g.S, OUT_FROM, OUT_TO), () => { const m = g.S.minute; g.S.minute = m + 1; try { placeNPC(n, g.S, OUT_FROM, OUT_TO); } finally { g.S.minute = m; } }, now / CFG.MS_PER_MIN); /* 03/12 (lot 3) : pas de téléportation ; 07/12 : glisse entre deux minutes */ if (n.orbit && n.scene === n.orbit.scene) orbitNPC(n, now / 1000); /* essai : tour de la fontaine */ if (n.justOut) { n.justOut = false; toast(`${n.name} est sorti s'asseoir devant chez lui !`); } }
    { const nv = Object.keys(g.npcs).filter(id => g.npcs[id].glide && !avantGlisse.has(id)); if (nv.length >= 4) for (const id of nv) { const n = g.npcs[id], G = n.glide; n.scene = G.to.scene; n.x = G.to.x; n.y = G.to.y; n.walking = false; n._last = { scene: n.scene, x: n.x, y: n.y, t: (n._last && n._last.t) || 0 }; n.glide = null; } }   // fin d'une fête, changement de jour… : chacun est déjà à sa place
    igorPlace(g, g.S.minute + (g.timeAcc || 0) / CFG.MS_PER_MIN + (g.S.day || 0) * 1e4);   // 03/12 : Igor à côté du héros pendant sa visite
    { const atFete = fetePlace(g); atFete || manuAtRanch(g); franckAtSaloon(g); atFete || jadeChase(g); }
    for (const id in g.npcs) finSmooth(g.npcs[id], 0, now / CFG.MS_PER_MIN);   // 12/12 : la marche se décide après les placements imposés (plus de saut vers la fête)   // 24/11 : Jade court après Bynou   // 23/11 : Franck à la table de jeu du saloon, le soir   // 22/11 : tout le monde à la fête ; avant, le Maire reste à son ranch
    mp && mp.tick(now);
    for (const k in g.S.objs) { const o = g.S.objs[k]; if (o.shake > 0) o.shake -= dt; }
    if (g.S.scene === 'dedale' && g.S.dedale) for (const k in g.S.dedale.trees) { const o = g.S.dedale.trees[k]; if (o.shake > 0) o.shake -= dt; }   // lot 30b
    for (let i = g.fx.length - 1; i >= 0; i--) { const f = g.fx[i]; f.life -= dt; f.y -= dt * 0.75; if (f.life <= 0) g.fx.splice(i, 1); }
    renderer.updateParticles(dt);
    { const V = farmView(g); if (V) { const real = g.S, ro = g.others; g.S = V; g.others = othersInView(ro, V.farmLot, real.farmLot); try { renderer.render(now); } finally { g.S = real; g.others = ro; setFarmLot(real.farmLot); } } else renderer.render(now); }   // 25/11 : chez un voisin, on voit SA ferme
    // 20/11 : le cadre en haut à gauche reste affiché tout le temps (la caméra suit le héros jusqu'aux bords)
    if ((hudT += dt) > 0.25) { hudT = 0; if (started && !introActive(g.S)) {tirerCoup(g); jojoTick(g); harryTick(g); saraTick(g); defisTick(g); igorTick(g, dialog.isOpen || invGrid.isOpen()); fantomeTick(g); mystAnimauxTick(g); flashTick(g); ed2Tick(g); familleTick(g); if (!dialog.isOpen && !g.battle) { journalTick(g); remyTick(g); lunaFranckTick(g); haileyTick(g); edTick(g); bateeTick(g); } ecoleTick(g); if (!dialog.isOpen) { pisteTick(g); grizzlyTick(g); } axeHint(g, dialog.isOpen || invGrid.isOpen()); if (!dialog.isOpen && !g.cutscene && !invGrid.isOpen()) { const tid = nextToolTuto(g.S); if (tid) g.bus.emit('say', { name: 'Conseil', color: '#ffdf8a', lines: toolTutoLines(g.S, tid), onEnd: () => invGrid.open('outils', tid) }); }   /* 03/12 (lot 6) : tuto de chaque nouvel outil */ if (week1Tick(g)) g.bus.emit('toast', '📬 Une lettre du Maire t’attend dans la boîte aux lettres !'); week1Rewards(g); debutTick(g); questXpTick(g, QUESTS); letterTick(g); rockLetterTick(g); standTick(g); if (!dialog.isOpen) { etalTick(g); feteTick(g); } yvanGift(g); } g.previewTool = previewTool(); hud.update(); { const v = $('#vitals'); if (v) v.style.visibility = introActive(g.S) ? 'hidden' : ''; } repairPanel.update(started && !dialog.isOpen && !document.querySelector('.overlay.on')); if (started) homePanel.update(); }
  }
  if (custom.isOpen()) custom.draw(now);
  if (title.isOpen()) title.draw(now);
}

(async () => {
  title.open(false);
  requestAnimationFrame(loop);
  net = await initServer();
  // 30/11 : textes et prix (service commun → serveur de jeu → appareil) : référentiel unique ; jouable sans connexion avec le dernier connu
  refLoadGz().then(ok => { if (ok) { applyAll(refGet().textes, g.npcs); appliquerTousPrix(refGet().prix); g.bus.emit('texts'); } });
  const synchroRef = () => {
    if (!net.sb) { window.COMMON?.chargerPrix?.('farmwest', COMMON_BASE)?.then(map => { for (const id of refReplace('prix', map)) appliquerPrix(id, null); appliquerTousPrix(map); }).catch(() => {}); return; }
    net.sb.req('prix_get').then(map => { for (const id of refReplace('prix', map)) appliquerPrix(id, null); appliquerTousPrix(map); }).catch(() => {});
    net.sb.req('texts_get').then(map => { for (const k of refReplace('textes', map)) applyText(k, null, g.npcs); applyAll(map, g.npcs); g.bus.emit('texts'); }).catch(() => {});
  };
  synchroRef(); addEventListener('online', synchroRef);   // au retour de la connexion : on se remet à jour
  if (net.sb) {
    net.sb.on('prix', m => { appliquerPrix(m.k, m.v); refSet('prix', m.k, m.v); });
    net.sb.on('texts', m => { if (m.k === VALID_KEY) setValidated(m.v); else { applyText(m.k, m.v, g.npcs); markMine(m.v); } refSet('textes', m.k, m.v); g.bus.emit('texts', m.k); });
  }
  custom.status(net.status);
  setInterval(() => doSave(false), CFG.AUTOSAVE_MS);
  watchUpdates({ save: () => doSave(false) });
  createGuide(g);   // 25/12 : tutoriel guidé au doigt
  const emotes = createEmotes({ g, send: (ev, p) => mp && mp.send(ev, p) }); setInterval(() => started && emotes.update(), 400);
  document.addEventListener('visibilitychange', () => { if (document.hidden) doSave(false); });
  const local = store ? readIndex(store) : [];
  // ancienne sauvegarde unique (avant les parties) : elle devient une partie solo de cet appareil
  try { const old = store && JSON.parse(store.getItem(CFG.LSKEY)); if (old && !local.some(x => x.id === 'local')) local.push({ id: 'local', mode: 'solo', code: null, lot: 0, offline: true, at: old.savedAt || 1 }); } catch { /* rien */ }
  games = mergeGames(local, net.sb && net.uid ? await myOnlineGames(net.sb) : []);   // (parties en ligne du dernier nom utilisé ici)
  if (store) games = visibleGames(games, readTomb(store));   // parties effacées sur cet appareil
  if (games.length) title.setSave(true, games.length);
  if (net.sb) { title.setProfile(net.name); if (!net.uid) profiles.open(); }   // 28/11 : pas encore de profil sur cet appareil → « Qui joue ? »
})();

// 19/11 : au clavier, chaque fenêtre qui s'ouvre reçoit le focus sur son bouton principal (Entrée valide), et les flèches
// passent d'un bouton à l'autre. Avant, le focus restait sur l'écran titre derrière : Entrée ne validait plus rien.
{
  const topOverlay = () => [...document.querySelectorAll('.overlay.on')].pop();
  const buttons = ov => [...ov.querySelectorAll('button:not([disabled]), input, select')].filter(b => b.offsetParent && !/Fermer/.test(b.getAttribute('aria-label') || ''));
  const focusMain = ov => { if (!ov || ov.contains(document.activeElement)) return; const b = ov.querySelector('button.primaire:not([disabled])') || buttons(ov)[0]; b?.focus({ preventScroll: true }); };
  new MutationObserver(ms => { for (const m of ms) if (m.target.classList?.contains('overlay') && m.target.classList.contains('on')) setTimeout(() => focusMain(m.target), 60); })
    .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
  addEventListener('keydown', e => {
    const ov = topOverlay(); if (!ov || !['ArrowDown', 'ArrowUp'].includes(e.key) || e.target.tagName === 'INPUT') return;
    const bs = buttons(ov); if (!bs.length) return; e.preventDefault();
    const i = bs.indexOf(document.activeElement), j = i < 0 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length;
    bs[j].focus(); bs[j].scrollIntoView({ block: 'nearest' });
  });
  document.getElementById('iName')?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });   // 25/11 (l'utilisateur) : Entrée ferme le clavier ; on lance avec le bouton, après avoir personnalisé
}
