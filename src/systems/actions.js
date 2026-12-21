import { porteMines } from './magie.js';
import { enterMines } from './wild.js';
import { MAGIE_TEXTES, MINE_ROOMS } from '../data/magie.js';
import { PORTE_MINES } from '../world/scenes.js';
import { BAT_FERMES } from '../data/batiments.js';
import { fantomeAct } from './fantome.js';
import { ecoleAct } from './ecole.js';   // 04/12
import { ackbarAct } from './ackbar.js';   // 22/12
import { pisteAct } from './pistage.js';   // 22/12
import { fossileAct } from './fossiles.js';   // 22/12
import { goldenAct } from './golden.js';   // 22/12
import { creuserTrou } from './fetes.js';
const BAT_BY_SHOP = { bank: 'B', post: 'N', prison: 'K' };
import { mairieOpen } from './mairie.js';
import { MAIRIE_TEXTS } from '../data/mairietexts.js';
import { AIDE } from '../data/aide.js';
import { coopDeposit } from './coopjob.js';
import { raoulTalk } from './raoul.js';
import { counterClosed } from './counters.js';
import { bpos, placeBuilding } from './placement.js';
import { freeToBuild, inForestBlock, inGforetBlock } from '../world/map.js';
import { gforetTree, chopG, trollAt, trollTalk } from './gforet.js';
import { museumAct, poseDeco } from './museum.js';
import { feedAnimal, zooOpen, ZOO_LEVEL } from './zoo.js';
import { repairOven } from './resto.js';
import { buildVeto } from './veto.js';
import { useFour, igorForgeTalk } from './forge.js';
import { stopAt, useStop } from './coach.js';
import { startGazette, creuseCroix } from './gazette.js';
import { prisonAct } from './primes.js';
import { oraction } from './riviere.js';
import { ascenseur, nomSalle } from './wild.js';
import { coteIci } from './cave.js';
import { pickBeach } from './plage.js';
import { zoneTreeAlive, chopZoneTree } from './zonetrees.js';
import { forestTreeAt, forestStump, chopForest, chopStump, isForestChest, openForestChest } from './foret.js';
// Aiguillage d'une action sur une tuile, selon la scène (ferme ou intérieur).
import { isBin, key, isPlot } from '../world/map.js';
import { seaOpen } from './admin.js';
import { applyHome } from './home.js';
import { throwCoin, WISH_PRICE } from './wishes.js';
import { HOMES, placeF, pickF, furniAt } from './furniture.js';
import { newRoom, TYPE_NAMES, chestAt as caveChestAt, bigAt, caveTree } from './cave.js';
import { caveDoor, chopCave, hitBig, openCaveChest } from './wild.js';
import { lunaPorte } from './lunafranck.js';
import { flashPorte, setEnterScene } from './myst.js';
import { afficheAnnonce } from './ed2.js';
import { setEnterSceneSimplet, notePassageDedale } from './simplet.js';
import { FLASH_TXT } from '../data/myst.js';
import { enclosAt, hammerEnclos } from './manu.js';
import { LF_TXT } from '../data/lunafranck.js';
import { doorAt, tileAt, UI_TILES, isHome, SHOP_OF, SHOP_SPAWN, SHOP_VENDOR, SCENES, behindCounter, agC } from '../world/scenes.js';
import { SARA, IGOR, HARRY } from '../data/npcs.js';
const NPCS_ALL = { igor: IGOR, harry: HARRY, sara: SARA };
import { sleep } from './time.js';
import { sellAll } from './economy.js';
import { hitObject } from './resources.js';
import { findAnimalAt, interactAnimal, feedAll } from './animals.js';
import { farmAction, isRipe, isTilled, canTill } from './farming.js';
import { ITEMS } from '../data/items.js';
import { BUILDINGS } from '../data/buildings.js';
import { hasTool } from './skills.js';
import { grangeAction } from './grange.js';
import { examineText } from './examine.js';
import { hitZRock, isOpen, pickTestSword , enterWild } from './wild.js';
import { pickShroom } from './foret.js';
import { repairAt, contribute, pickFieldTool, installBed, isRepaired } from './repair.js';
import { pitchTent, tentAt, useTent } from './camp.js';
import { cast, hook, zoneAt } from './fishing.js';
import { parcAt, ride, startGame, buyStall, startMaze } from './parc.js';
import { chestAt, placeChest } from './chests.js';
import { cuisineOk, comptoir } from './cuisine.js';   // 04/12
import { withView } from './farmview.js';
import { bookshelf, goldChestAt } from './cachette.js';
import { fireAt, startCook, pickBush, placeFire } from './cooking.js';
import { potAt, usePot, placePot } from './pots.js';
import { pickFlower, hitNature, natureAt, digTreasure } from './nature.js';
import { findNPCAt, talk, hearts } from './social.js';
import { add } from './inventory.js';
import { TOOL_FOR } from './resources.js';
import { zoneOpen, ZONE_LEVEL } from './level.js';
import { ADMIN } from './admin.js';
import { digMound, moundAt, ensureMounds } from './mounds.js';
import { roxAt, petRox } from './rouky.js';
import { chariotAt, hitChariot } from './chariots.js';
import { offerOf } from './offres.js';
import { aDire } from './fil.js';
import { bynouAt, petBynou } from './bynou.js';
import { coupPret, bynouTalk } from './coupsdemain.js';   // 17/12
import { openMailbox } from './mail.js';
import { forestOpen, chopForestBlocker, chopGforetBlocker, gforetOpen } from './blockers.js';
import { farmDoor } from './farms.js';
import { dayIndex } from './time.js';
import { CFG as CFG_P } from '../config.js';
// 20/11 : la fête foraine n'ouvre que le dernier jour du premier mois
export const parcOpen = S => dayIndex(S) >= CFG_P.MONTH_DAYS;
import { isBigRock, hitBigRock } from './bigrock.js';
import { isStep, stepOpen, hitStep } from './stair.js';
import { dedaleTree, chopDedale } from './dedale.js';
import { readLetter, hitMeteor, zoneOpen as golgoOpen, MAILBOX } from './golgolas.js';
import { METEOR } from '../world/scenes.js';
import { tableAt, useTable, feteAllows, feteRefuse } from './fete.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

const TOOL_IDS = ['hand', 'axe', 'pick', 'sickle', 'shovel', 'sword', 'rod', 'hammer'];
const own = (S, t) => (hasTool(S, t) ? t : 'hand');
// Choisit l'outil adapté à la cible. Un objet tenu (graine, foin…) est gardé, sauf devant un arbre/rocher/monstre.

setEnterScene(enterScene); setEnterSceneSimplet(enterScene);   // 20/12 : les souvenirs de Myst et de Simplet changent de pièce
export function enterScene(g, to, spawn) {
  const S = g.S, from = S.scene;
  if (S.placingF && !/^maison|^house/.test(to)) S.placingF = null;   // 27/11 (soir) : on sort : plus de meuble en main
  if (/^maison/.test(to)) applyHome(S);   // 27/11 (lot 8) : le plan de la maison suit ses niveaux
  S.scene = to; notePassageDedale(S); S.x = spawn.x; S.y = spawn.y;
  if (S.vus) S.vus[String(to).split(/[:@]/)[0]] = 1;   // 04/12 : lieux découverts (l'onglet ❓ Aide s'ouvre au fur et à mesure)
  g.player.target = null;
  g.bus.emit('sfx', to === 'bar' || from === 'bar' ? 'saloon' : 'door');   // Farmwest : portes battantes du saloon
  g.bus.emit('scene', to);
}

// Action + commentaire du héros quand on interagit avec un élément du décor qu'on ne peut pas prendre.
// Maisons des habitants : on n'entre qu'avec au moins la moitié de leur affinité (5 cœurs sur 10).
// Avant, on frappe : s'ils sont chez eux, ils viennent parler à la porte.
export const HOME_OWNER = { luna: 'luna', franck: 'franck', hailey: 'hailey' };
export const ENTER_HEARTS = 5;
export const canEnterHome = (S, id) => true;   // 16/11 : on entre dans toutes les maisons (chacune aura une pièce secrète, plus tard)
function knock(g, id) {
  const n = g.npcs[id], home = n && n.scene === id;
  g.bus.emit('sfx', 'ui');
  if (g.now() - (g.knockT || -1e9) < 2500) return 'knock';
  g.knockT = g.now();
  if (!home) { g.bus.emit('toast', fill(MSG.actions.tocTocPersonne, { name: n ? n.name : '', de: n && n.de === "d'elle" ? 'elle' : 'lui' })); return 'knock'; }
  g.bus.emit('toast', fill(MSG.actions.tocTocEntrouvre, { name: n.name, ENTER_HEARTS }));
  talk(g, id);
  return 'knock';
}

// 25/11 (demande de l'utilisateur) : l'outil se choisit tout seul selon ce qu'on vise (hache pour un arbre, pioche pour un
// caillou, marteau pour réparer, pelle pour un tas ou le champ, faucille pour une récolte mûre, canne pour l'eau, épée près
// d'un monstre). Rien de reconnu → on garde ce qu'on a en main (une graine, un plat, un objet à poser…).
// Renvoie l'outil qu'il faudrait (même si on ne l'a pas encore : la fonction de l'action dit alors ce qui manque), ou null.
export function autoTool(g, tx, ty) {
  const S = g.S, sc = S.scene || 'farm', k = key(tx, ty);
  if (findNPCAt(g, tx, ty)) return null;
  if (g.enemies && g.enemies.some(e => Math.hypot(e.x - S.x, e.y - S.y) < 1.8)) return 'sword';
  if (chariotAt(S, tx, ty)) return 'hammer';   // 17/12
  if (enclosAt(S, tx, ty)) return 'hammer';   // 19/12 : l'enclos du Maire
  if (moundAt(S, sc, tx, ty)) return 'shovel';
  if (isBigRock(sc, tx, ty) || (isStep(sc, tx, ty) && !stepOpen(S, sc, tx, ty))) return 'pick';   // 29/11 : marches de l'escalier de la carrière
  if (sc === 'golgolas' && tx >= METEOR.x && tx < METEOR.x + METEOR.w && ty >= METEOR.y && ty < METEOR.y + METEOR.h) return 'pick';
  if (repairAt(S, tx, ty)) return 'hammer';
  if (sc === 'shop_forge' && tileAt('shop_forge', tx, ty) === 'O' && !(S.forge && S.forge.four)) return 'hammer';
  if (sc === 'resto' && tileAt('resto', tx, ty) === 'O') return 'hammer';
  { const N = natureAt(S, sc); if (N && N.rocks[k]) return 'pick'; }
  if (sc === 'wild' && S.wild && S.wild.rocks[k]) return 'pick';
  if (sc === 'wild' && caveTree(S, tx, ty)) return 'axe';
  if (sc === 'wild' && bigAt(S, tx, ty)) return S.wild.big.kind === 'tree' ? 'axe' : 'pick';   // 27/11 (lot 10)
  if (sc === 'dedale' && dedaleTree(S, tx, ty)) return 'axe';
  if (sc === 'foret' && (forestTreeAt(S, tx, ty) || forestStump(S, tx, ty))) return 'axe';
  if (zoneTreeAlive(S, sc, tx, ty)) return 'axe';   // 25/11 : arbres du centre-ville, du ranch, palmiers
  { const d = doorAt(sc, tx, ty); if ((d && (d.to === 'foret' || (d.to === 'clairiere' && sc !== 'foret')) && !forestOpen(S)) || inForestBlock(S, tx, ty) || inGforetBlock(S, tx, ty) || (d && d.to === 'gforet' && !gforetOpen(S))) return 'axe'; }
  if (sc === 'gforet' && gforetTree(S, tx, ty)) return 'axe';   // 27/11 (lot 9) : + le tronc lui-même   // le gros arbre qui barre la forêt
  if (sc === 'grange') { const t = tileAt('grange', tx, ty); if (t === 'p') return 'axe'; if (t === 'r') return 'pick'; }
  if (sc === 'farm') {
    const o = S.objs && S.objs[k]; if (o && TOOL_FOR[o.t]) return TOOL_FOR[o.t];
    const p = S.plots && S.plots[k]; if (p && isRipe(p, g.now())) return 'sickle';
    const held = ITEMS[S.sel]; if (held && held.seed) return null;   // une graine en main : on sème
    if (isPlot(tx, ty) && !isTilled(S, tx, ty) && !p) return 'shovel';
  }
  if (hasTool(S, 'rod') && zoneAt(S, tx, ty)) return 'rod';
  { const N = natureAt(S, sc); if (N && N.flowers && N.flowers[k]) return 'knife'; }   // 27/11 (lot 2, [23] [31]) : fleur ou champignon → le couteau
  if (sc === 'foret' && S.foret && S.foret.shrooms && S.foret.shrooms[k]) return 'knife';
  return null;
}
// 25/11 : chez un voisin, l'action se joue sur SA ferme (farmview.js : withView)
export function act(g, tx, ty) { return withView(g, () => actHere(g, tx, ty)); }
function actHere(g, tx, ty) {
  if (g.S.toPlace && (g.S.scene || 'farm') === 'farm' && !g.inView) return placeBuilding(g, tx, ty, (x, y) => freeToBuild(g.S, x, y)) ? 'placed' : 'blocked';   // 27/11 (lot 7) : mode placement
  if (g.fishing) return hook(g) || 'fishing';   // pendant la pêche : ferrer / remonter
  { const f = oraction(g, tx, ty) || creuseCroix(g, tx, ty) || prisonAct(g, tx, ty); if (f) return f; }   // 17/12 : l'or de la rivière, les cartes au trésor, la prison
  { const f = fantomeAct(g, tx, ty, enterScene) || ecoleAct(g, tx, ty) || ackbarAct(g, tx, ty) || pisteAct(g, tx, ty) || fossileAct(g, tx, ty) || goldenAct(g, tx, ty) || creuserTrou(g, tx, ty); if (f) return f; }   // 06/12 : école, buisson et maison de Lony (niveau 9)   // (+ trous de la fête des fleurs)   // 04/12 : quête du fantôme (panneau du sentier, fantôme, abri de Rouky, mausolée)
  { const m = museumAct(g, tx, ty) || feedAnimal(g, tx, ty) || coopDeposit(g, tx, ty); if (m) return m; }   // 25/11 : chantier du poulailler   // niveau 8 : le musée ; niveau 12 : le zoo
  if (stopAt(g.S.scene, tx, ty)) return useStop(g, enterScene);   // 25/11 : arrêt de la diligence (niveau 10)
  if (g.autoTools !== false) {   // 25/11 : outil automatique (désactivable dans les réglages)
    const t = autoTool(g, tx, ty);
    if (t && hasTool(g.S, t) && g.S.sel !== t) { g.S.sel = t; g.bus.emit('inv'); }   // (sans l'outil : on ne touche à rien, l'action dit ce qui manque)
  }
  if (g.S.sel === 'rod' && zoneAt(g.S, tx, ty)) return cast(g, tx, ty) ? 'cast' : 'none';
  const r = act0(g, tx, ty);
  if (r === 'none' || r === false) {
    const t = examineText(g.S, tx, ty);
    if (t) { g.bus.emit('say', { name: g.S.name, color: '#ffdf8a', lines: [t] }); return 'look'; }
  }
  return r;
}
function act0(g, tx, ty) {
  const S = g.S, sc = S.scene || 'farm';
  if (sc === 'farm') {   // 27/11 (lot 7) : bâtiments placés par le joueur : leur porte (27/11 nuit : chez un voisin aussi, on entre dans les siens)
    for (const id in BUILDINGS) { const p = bpos(S.built, id); if (p && p.door && p.door.x === tx && p.door.y === ty) { enterScene(g, id, agC(id, BUILDINGS[id].inSpawn || { x: 4.5, y: 5.4 })); g.bus.emit('sfx', 'door'); return 'door'; } }
  }
  // un habitant : on discute (17/12 : plus de cadeaux)
  const npc = findNPCAt(g, tx, ty);
  if (npc) {
    if (npc.id === 'rouky' && S.sel === 'bone') { talk(g, npc.id); return 'talk'; }   // lot 12 : l'os est pour Rox
    talk(g, npc.id); return 'talk';
  }
  if (roxAt(g, tx, ty)) return petRox(g);   // lot 12 : Rox
  if (bynouAt(g.S, tx, ty, g.now())) return bynouTalk(g) ? 'bynou' : petBynou(g);   // 23/11 : Bynou, le chat de la famille d'Ed
  if (sc === 'farm' && tx === MAILBOX.x && ty === MAILBOX.y) return openMailbox(g);   // lot 13 + 18/11 (courrier des graines) : boîte aux lettres de la ferme
  if (isBigRock(sc, tx, ty)) return hitBigRock(g, (to, sp) => enterScene(g, to, sp));   // lot 29 : l'énorme rocher
  if (isStep(sc, tx, ty) && !stepOpen(S, sc, tx, ty)) return hitStep(g, tx, ty);   // 29/11 : on creuse une marche
  if (sc === 'golgolas' && tx >= METEOR.x && tx < METEOR.x + METEOR.w && ty >= METEOR.y && ty < METEOR.y + METEOR.h) return hitMeteor(g);   // lot 13 : la météorite
  if (chariotAt(S, tx, ty)) return hitChariot(g, tx, ty);   // 17/12 : chariot cassé à démonter
  { ensureMounds(S, sc); const m = digMound(g, tx, ty); if (m) return m === 'noshovel' || m === 'tired' ? m : 'dig'; }   // lot 12 : petits tas
  if (pickTestSword(g, tx, ty)) return 'pick';
  if (pickFieldTool(g, tx, ty)) return 'pick';
  if (tentAt(S, tx, ty)) return useTent(g) && 'tent';
  { const c = chestAt(S, tx, ty); if (c) { g.bus.emit('openChest', c); return 'chest'; } }
  if ((S.sel === 'chest' || S.sel === 'chest_gold') && sc === 'farm') return placeChest(g, tx, ty, S.sel) ? 'chestPlaced' : 'missing';
  if (sc === 'rondpoint' && tileAt(sc, tx, ty) === 'F' && S.money >= WISH_PRICE) return throwCoin(g) ? 'wish' : 'none';   // 27/11 (lot 12, [28]) : 1 $ dans la fontaine
  if (sc === 'ranch_maison' && tileAt(sc, tx, ty) === 'L') return bookshelf(g, enterScene);   // 27/11 (lot 12) : la bibliothèque du salon   // 25/11 : la bibliothèque de Manu (cachette)
  { const gc = goldChestAt(S, tx, ty); if (gc) { g.bus.emit('openChest', gc); return 'chest'; } }
  { const p = potAt(S, tx, ty); if (p) return usePot(g, p); }
  if (S.sel === 'chaudron' && sc === 'farm') return placePot(g, tx, ty) ? 'pot' : 'missing';
  { const t = tableAt(S, tx, ty); if (t) return useTable(g, t); }   // 22/11 : buffet de la fête d'accueil
  if (fireAt(S, tx, ty)) return startCook(g, tx, ty) ? 'cook' : 'fire';
  { const b = pickBush(g, tx, ty); if (b != null) return b ? 'berries' : 'empty'; }
  if (S.sel === 'campfire' && sc === 'farm') return placeFire(g, tx, ty) ? 'fire' : 'missing';
  if (S.sel && S.sel.startsWith('deco_') && sc === 'farm' && !npc) return poseDeco(g, tx, ty) ? 'deco' : 'missing';   // 06/12 : décors du musée
  if (S.sel === 'tent' && sc === 'farm' && !npc) return pitchTent(g, tx, ty) ? 'pitch' : 'missing';
  if (enclosAt(S, tx, ty)) { if (S.sel !== 'hammer' || !(S.tools && S.tools.hammer)) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', AIDE.needHammer); return 'needHammer'; } return hammerEnclos(g) ? 'repair' : 'missing'; }   // 19/12 : l'enclos du Maire
  { const rp = repairAt(S, tx, ty); if (rp && !(S.tools && S.tools.hammer)) { const t = examineText(S, tx, ty); if (t) g.bus.emit('say', { name: g.S.name, color: '#ffdf8a', lines: [t] }); return 'look'; }   // 08/12 (l'utilisateur) : sans marteau, pas de « prends le marteau » : on regarde simplement la ruine
    if (rp) {
     if (S.sel !== 'hammer') { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', AIDE.needHammer); return 'needHammer'; } return contribute(g, rp) ? 'repair' : 'missing'; } }
  if (digTreasure(g, tx, ty)) return 'treasure';
  { const f = pickFlower(g, tx, ty); if (f === false) return 'noknife'; if (f === 'progress') return 'progress'; if (f) return 'pick'; }
  { const N = natureAt(S, sc); if (N && N.rocks[key(tx, ty)]) return hitNature(g, tx, ty) ? 'hit' : 'none'; }
  if (HOMES.has(sc) && S.placingF) return placeF(g, tx, ty) || 'none';   // 27/11 (soir) : poser un meuble
  if (HOMES.has(sc) && furniAt(S, sc, tx, ty)) return pickF(g, tx, ty) ? 'pick' : 'none';   // reprendre un meuble posé
  if (inForestBlock(S, tx, ty)) { const r = chopForestBlocker(g, tx, ty); return r === 'open' ? 'hit' : r === 'hit' ? 'hit' : 'locked'; }   // 27/11 (lot 9, [22])
  if (inGforetBlock(S, tx, ty) || (sc === 'foret' && !gforetOpen(S) && doorAt(sc, tx, ty)?.to === 'gforet')) { const r = chopGforetBlocker(g, tx, ty); return r === 'open' || r === 'hit' ? 'hit' : 'locked'; }   // 27/11 (lot 9, [25])
  if (sc === 'gforet' && gforetTree(S, tx, ty)) return chopG(g, tx, ty) ? 'hit' : 'none';
  if (sc === 'gforet' && trollAt(S, tx, ty)) return trollTalk(g) ? 'talk' : 'none';
  let d = lunaPorte(S, sc, tx, ty, doorAt(sc, tx, ty));   // 19/12 (soir) : Luna a déménagé
  d = flashPorte(S, d); if (d === 'bloque') { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', FLASH_TXT.porte); return 'locked'; }   // 20/12 : le souvenir de Myst
  if (d === 'vide') { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', LF_TXT.vide); return 'locked'; }
  { const fd0 = d && farmDoor(S, d), dest = fd0 ? fd0.to : d && d.to; if (dest && !feteAllows(S, sc, dest)) return feteRefuse(g); }   // 22/11 : invité chez le Maire → seulement vers le ranch
  { const fd = d && farmDoor(S, d); if (fd) { if (!fd.to) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.actions.passageEstFerme); return 'locked'; }   // 20/11 : zone bloquée → un message   // 19/11 : sorties des fermes (FARM_LINKS)
    if (fd.lot == null) d = { ...d, to: fd.to, spawn: fd.spawn };
    else { const who = Object.values(g.others || {}).find(o => o.farmLot === fd.lot); enterScene(g, fd.to, fd.spawn); if (fd.to !== 'farm') g.bus.emit('toast', who ? fill(MSG.divers.fermeDe, { ferme: fd.name, nom: who.name }) : fill(MSG.divers.fermeLibre, { ferme: fd.name })); return 'door'; } } }
  if (d && d.to === 'zoo' && !zooOpen(S) && !ADMIN.on) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', fill(MSG.actions.zooEstEncore, { ZOO_LEVEL })); return 'locked'; }   // 25/11 : niveau 12
  if (d && d.to === 'parc' && !parcOpen(S) && !ADMIN.on) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.actions.feteForaineEst); return 'locked'; }   // 20/11
  if (d && (d.to === 'foret' || (d.to === 'clairiere' && sc !== 'foret')) && !forestOpen(S) && !ADMIN.on) { const r = chopForestBlocker(g, tx, ty); return r === 'open' ? (enterScene(g, d.to, d.spawn), 'door') : 'locked'; }   // 19/11 : un gros arbre barre la forêt (hache en cuivre)
  if (d && d.to !== 'foret' && d.to !== 'clairiere' && ZONE_LEVEL[d.to] && !zoneOpen(S, d.to) && !ADMIN.on) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', d.to === 'foret' ? `🌲 Les arbres sont si serrés qu'on ne passe pas… (niveau ${ZONE_LEVEL.foret} requis)` : `🔒 La caverne attendra : niveau ${ZONE_LEVEL[d.to]} requis.`); return 'locked'; }   // lot 8 : zones débloquées par le niveau
  if (d && d.to === 'wild' && !isOpen(S)) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.actions.grilleCaverneEst); return 'locked'; }
  if (d && d.to === 'wild') { enterWild(S); newRoom(g, 0, 'W', false); enterScene(g, 'wild', { x: S.x, y: S.y }); g.bus.emit('toast', nomSalle(S)); ascenseur(g); return 'door'; }   // 25/11 : quête « Des monstres à la caverne » ; 27/11 (lot 10) : une salle tirée au hasard
  if (d && d.to === 'mines') { if (!porteMines(g)) return 'locked'; enterMines(g); enterScene(g, 'wild', { x: S.x, y: S.y }); g.bus.emit('toast', fill(MAGIE_TEXTES.mines, { n: 1, total: MINE_ROOMS })); return 'door'; }   // 14/12 : les mines (magie)
  if (d && d.to === 'wild:cote' && !coteIci(S)) return 'none';
  if (d && /^wild:/.test(d.to)) { const r = caveDoor(g, d.to.slice(5)); if (r === 'foret') { enterScene(g, 'foret', { x: 28.2, y: 9.6 }); return 'door'; } if (r === 'montagne') { enterScene(g, 'montagne', { x: PORTE_MINES.x + 1, y: PORTE_MINES.y + 1.6 }); return 'door'; } return 'door'; }   // 27/11 (lot 10)
  if (d && d.to === 'golgolas' && !golgoOpen(S) && !ADMIN.on) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.actions.desPlanchesBarrent); return 'locked'; }   // lot 13
  if (d && d.to === 'plage' && !seaOpen(S)) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.actions.cheminPlageEst); return 'locked'; }
  if (d && sc === 'town' && !ADMIN.on) {   // 01/12 (demande de l'utilisateur) : boutique fermée ou propriétaire absent → on n'entre pas, et on dit pourquoi (horaires)
    const shop = d.to === 'musee_int' ? 'museum' : /^shop_/.test(d.to) ? d.to.slice(5) : null;
    if (shop && ['museum', 'animals', 'bakery', 'butcher', 'fishmonger', 'general', 'library', 'carpenter'].includes(shop)) { const shut = counterClosed(S, shop, g.npcs); if (shut) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', shut); return 'closed'; } } }
  if (d && HOME_OWNER[d.to] && !canEnterHome(S, HOME_OWNER[d.to])) return knock(g, HOME_OWNER[d.to]);
  if (d && d.to === 'house' && isRepaired(S, 'house2')) { enterScene(g, 'maison', { x: 14, y: 16.8 }); return 'door'; }   // 18/11 : la cabane agrandie
  if (d && d.to === 'farm' && BUILDINGS[sc] && bpos(S.built, sc)) { const p = bpos(S.built, sc); enterScene(g, 'farm', { x: p.door.x + .5, y: p.door.y + 1.9 }); return 'door'; }   // 27/11 (lot 7) : on ressort devant le bâtiment, là où il a été placé
  if (d && !(sc === 'farm' && BUILDINGS[d.to] && !(S.built && S.built[d.to]))) { enterScene(g, d.to, d.spawn); return 'door'; }
  if (sc === 'grange') { const r = grangeAction(g, tx, ty); if (r !== 'none') return r; }
  if (sc === 'town' && tileAt('town', tx, ty) === 'P') return buildVeto(g);   // 25/11 : terrain du cabinet vétérinaire
  if (sc === 'shop_forge' && tileAt('shop_forge', tx, ty) === 'O') return useFour(g);   // 25/11 : le gros four d'Igor
  if (sc === 'resto' && tileAt('resto', tx, ty) === 'O') return repairOven(g);   // le four du cuistot (lot 5)
  if (sc === 'dedale' && dedaleTree(S, tx, ty)) return chopDedale(g, tx, ty) ? 'hit' : 'none';   // lot 30b
  if (sc === 'foret' && isForestChest(tx, ty)) return openForestChest(g) ? 'chest' : 'none';   // lot 8 : coffre au bout du labyrinthe
  if (sc === 'foret' && forestTreeAt(S, tx, ty)) return chopForest(g, tx, ty) ? 'hit' : 'none';
  if (zoneTreeAlive(S, sc, tx, ty)) { const r = chopZoneTree(g, tx, ty); return r === 'wait' ? 'wait' : r ? 'hit' : 'none'; }   // 25/11
  if (sc === 'foret') { const r = chopStump(g, tx, ty); if (r) return 'hit'; }   // 19/11 : souche de la forêt
  if (sc === 'plage') { const r = pickBeach(g, tx, ty); if (r) return 'pick'; }   // 29/11 : coquillage ou crabe
  if (sc === 'foret') { const r = pickShroom(g, tx, ty); return r === 'progress' ? 'progress' : r ? 'pick' : r === false ? 'noknife' : 'none'; }
  if (sc === 'parc') { const t = tileAt(sc, tx, ty), k = parcAt(t); if (k === 'maze') return startMaze(g, t) ? 'maze' : 'none'; if (k === 'ride') return ride(g, t) ? 'ride' : 'none'; if (k === 'game') return startGame(g, t) ? 'game' : 'none'; if (k === 'stall') return buyStall(g, t) ? 'buy' : 'none'; }
  if (sc === 'grotte_clairiere' && tileAt(sc, tx, ty) === 'G') { g.bus.emit('toast', MSG.actions.grottePlace); return 'locked'; }   // 07/12 : grotte bouchée par un gros rocher   // 05/12 : petite grotte fermée
  if ((sc === 'montagne' || sc === 'mont_grottes') && tileAt(sc, tx, ty) === 'G') { g.bus.emit('toast', MSG.actions.uneGrotteGelee); return 'locked'; }
  if (sc === 'wild' && caveChestAt(S, tx, ty)) return openCaveChest(g, tx, ty) ? 'chest' : 'none';   // 27/11 (lot 10)
  if (sc === 'wild' && bigAt(S, tx, ty)) { const r = hitBig(g, tx, ty); return r === 'wait' ? 'wait' : r ? 'hit' : 'none'; }
  if (sc === 'wild' && caveTree(S, tx, ty)) { const r = chopCave(g, tx, ty); return r === 'wait' ? 'wait' : r ? 'hit' : 'none'; }
  if (sc === 'wild') return S.wild && S.wild.rocks[key(tx, ty)] ? (hitZRock(g, tx, ty) ? 'hit' : 'none') : 'none';
  if (sc === 'bar' && tileAt(sc, tx, ty) === 'A') { g.bus.emit('sfx', 'ui'); g.bus.emit('say', { name: '🕹️ Farm Ball', color: '#ffd24a', lines: ['Une borne d’arcade ! Foot à 3 contre 3 : marque 2 buts dans le but du haut. Une partie : 2 $, la victoire en rapporte 4.'], ...(S.game && S.game.mode === 'multi' ? { choices: ['🕹️ Jouer seul (2 $)', '👥 Jouer à deux (2 $)', 'Non merci.'], onChoose: i => { if (i === 0) g.bus.emit('arcade', 'solo'); else if (i === 1) g.bus.emit('arcade', 'multi'); } }
    : { choices: ['🕹️ Jouer (2 $)', 'Non merci.'], onChoose: i => { if (i === 0) g.bus.emit('arcade', 'solo'); } }) }); return 'arcade'; }   // 25/11 : borne d'arcade (26/11 : à deux en multi)
  if (sc === 'bar' && tileAt(sc, tx, ty) === 'Q') { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.actions.cuisinePasPour); return 'locked'; }   // 23/11
  if (sc === 'bar' && tileAt(sc, tx, ty) === 'J') { const f = g.npcs.franck; if (f && f.scene === 'bar') { talk(g, 'franck'); return 'talk'; } g.bus.emit('toast', MSG.actions.tableJeuFranck); return 'look'; }   // 23/11
  if (sc === 'place') { const t = tileAt(sc, tx, ty), ui = t === '$' ? 'stand' : t === '!' ? 'calendar' : t === '%' ? 'board' : null; if (ui === 'board' && afficheAnnonce(g)) return 'annonce';   // 20/12 : l'annonce d'Ed
    if (ui) { g.bus.emit('sfx', 'ui'); g.bus.emit('open', ui); return ui; } }   // 19/11 : la place du panneau
  if (sc === 'gare' && tileAt(sc, tx, ty) === 'G') { enterScene(g, 'shop_gare', SHOP_SPAWN); g.bus.emit('sfx', 'door'); return 'door'; }   // 01/12 : on entre dans la gare
  if (sc === 'shop_gare' && (tileAt(sc, tx, ty) === 'K' || behindCounter(sc, tx, ty))) { g.bus.emit('sfx', 'ui'); return useStop(g, enterScene); }   // 01/12 : le cocher au guichet
  if (sc === 'town') { const t = tileAt(sc, tx, ty), shop = SHOP_OF[t];
    if (shop) { enterScene(g, 'shop_' + shop, SHOP_SPAWN); g.bus.emit('sfx', 'door'); return 'door'; }   // 20/11 : on entre dans le magasin
    if (BAT_FERMES[t]) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', BAT_FERMES[t].msg); return 'locked'; }
    const ui = UI_TILES[t]; if (ui) { g.bus.emit('sfx', 'ui'); g.bus.emit('open', ui); return ui; } return 'none'; }
  if (SCENES[sc] && SCENES[sc].shop && (tileAt(sc, tx, ty) === 'K' || behindCounter(sc, tx, ty))) {   // le comptoir (ou le vendeur derrière)
    const ui = SCENES[sc].shop, v = SHOP_VENDOR[ui] && (g.npcs[SHOP_VENDOR[ui]] || NPCS_ALL[SHOP_VENDOR[ui]]);
    if (BAT_BY_SHOP[ui]) { g.bus.emit('sfx', 'ui'); g.bus.emit('toast', BAT_FERMES[BAT_BY_SHOP[ui]].msg); return 'look'; }   // 02/12 (soir) : banque, poste, prison : on entre, le guichet est fermé pour l'instant
    if (ui === 'market') { const r = raoulTalk(g); if (r) return r; }   // 25/11 : Raoul le voyageur (2 soirs par semaine)
    { const shut = counterClosed(g.S, ui, g.npcs); if (shut) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', shut); return 'closed'; } }   // 27/11 (lot 4, [4]) : 9 h – 18 h, fermé le dimanche, vendeur derrière
    if (ui === 'forge' && v && igorForgeTalk(g, v)) return 'forgeQuest';   // 25/11 : Igor parle d'abord de la forge (niveau 7)
    if (v && (offerOf(S, SHOP_VENDOR[ui]) || aDire(S, SHOP_VENDOR[ui]) || coupPret(g, SHOP_VENDOR[ui])) && g.npcs[SHOP_VENDOR[ui]]) { talk(g, SHOP_VENDOR[ui]); return 'talk'; }   // 17/12 : une quête à proposer passe avant le comptoir
    if (ui === 'library') { talk(g, 'mary'); return 'talk'; }   // 27/11 : à la bibliothèque, on parle à Mary (livres à venir)
    if (v) g.bus.emit('toast', fill(MSG.actions.bonjourEstFaut, { name: v.name }));
    g.bus.emit('sfx', 'ui'); g.bus.emit('open', ui); return ui; }
  if (isHome(sc)) {
    const t = tileAt(sc, tx, ty);
    if (t === 'B' && S.bed === false && installBed(g)) return 'bed';
    if (t === 'T' && (sc === 'house' || sc === 'maison')) { g.bus.emit('sfx', 'ui'); if (startGazette(g)) return 'journal'; g.bus.emit('open', 'journal'); return 'journal'; }   // 19/11 : le journal sur la table
    if (t === 'K' && sc === 'maison' && cuisineOk(S)) return comptoir(g, usePot) ? 'cuisine' : 'none';   // 04/12 : la cuisine western
    if (t === 'E') { if (S.workbench) { g.bus.emit('sfx', 'ui'); g.bus.emit('open', 'workshop'); return 'workshop'; } g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.actions.vieilEtabliTout); return 'broken'; }
    if (t === 'B' && S.bed === false) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.actions.pasEncoreLit); return 'nobed'; }
    return t === 'B' ? (sleep(g) ? 'sleep' : 'none') : 'none';
  }
  if (BUILDINGS[sc]) return tileAt(sc, tx, ty) === 'H' ? (feedAll(g, sc) ? 'feedAll' : 'none') : 'none';
  if ((S.scene || 'farm') === 'farm' && isBin(tx, ty)) { g.bus.emit('open', 'sell'); return 'sell'; }
  if ((S.scene || 'farm') === 'farm' && S.objs[key(tx, ty)]) return hitObject(g, tx, ty) ? 'hit' : 'none';   // 27/11 (nuit, bug signalé au quartier) : les arbres de la ferme ne sont que sur la ferme
  const a = findAnimalAt(S, tx, ty);
  if (a) return interactAnimal(g, a);
  return farmAction(g, tx, ty) ? 'farm' : 'none';
}
