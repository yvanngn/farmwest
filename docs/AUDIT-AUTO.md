# Audit automatique du code — 04/12/2026 09:56:50 (v0.6.23)

Généré par `node tools/audit-code.mjs` (analyse statique, rien n'est lancé). Ce sont des **pistes** : chaque ligne se vérifie avant de supprimer ou corriger (noms construits à la volée, chargements dynamiques).

| Contrôle | Nombre |
|---|---|
| Fichiers de src/ jamais chargés par le jeu | 1 |
| Exports jamais utilisés | 49 |
| Images / sons jamais cités (sûr / probable) | 0 / 2 (2.7 Mo) |
| Images > 300 Ko | 36 |
| Fichiers de code > 600 lignes ou 60 Ko | 8 |
| Champs de S créés à la volée (hors defaultState()) | 35 |
| Entorses aux règles dans src/systems | 0 |
| Commentaires « plus tard / provisoire / TODO » | 81 |
| Fichiers systems/net/core sans test direct | 7 / 110 |

## Fichiers de src/ jamais chargés par le jeu (1)
- `src/ui/textEditor.js`

## Exports jamais utilisés ailleurs (49)
- `src/data/heartscenes.js` → `HEART_LEVELS`
- `src/data/recipes.js` → `START_RECIPES`
- `src/data/repairs.js` → `ARRIVAL`
- `src/data/wild.js` → `ROOM_W`
- `src/data/wild.js` → `CAVE_FLOOR`
- `src/data/wild.js` → `ROOM_MOBS`
- `src/data/wild.js` → `ZROCK_COUNT`
- `src/net/server.js` → `savedName` (seulement dans les tests)
- `src/render/decors.js` → `decorsReady`
- `src/render/ground.js` → `WATER`
- `src/render/heroDoll.js` → `HAIR_LABELS`
- `src/render/heroDoll.js` → `TOP_LABELS`
- `src/render/sprites.js` → `heroPickSheet`
- `src/systems/actions.js` → `smartTool`
- `src/systems/actions.js` → `AUTO_TOOLS`
- `src/systems/blockers.js` → `TOO_WEAK`
- `src/systems/cachette.js` → `canEnterCache`
- `src/systems/equip.js` → `wearing`
- `src/systems/etal.js` → `BUYER_FROM`
- `src/systems/farms.js` → `neighborLot` (seulement dans les tests)
- `src/systems/furniture.js` → `blocksAt`
- `src/systems/home.js` → `resetHomeCache`
- `src/systems/intro.js` → `chooseFarm`
- `src/systems/intro.js` → `hammerTile`
- `src/systems/mail.js` → `tisaneMail` (seulement dans les tests)
- `src/systems/market.js` → `BOTS`
- `src/systems/plage.js` → `BEACH_NAMES`
- `src/systems/pots.js` → `canCookPot`
- `src/systems/saloon.js` → `KITCHEN`
- `src/systems/social.js` → `routineKey` (seulement dans les tests)
- `src/systems/social.js` → `MYST_WAKE`
- `src/systems/stair.js` → `startStair`
- `src/systems/stand.js` → `PRICE_STEPS`
- `src/systems/time.js` → `isWeekend` (seulement dans les tests)
- `src/systems/wild.js` → `openWild` (seulement dans les tests)
- `src/systems/wild.js` → `ensureRocks`
- `src/ui/customize.js` → `defaultName`
- `src/ui/dom.js` → `$`
- `src/ui/hud.js` → `selIcon`
- `src/ui/install.js` → `installed` (seulement dans les tests)
- `src/ui/textEditor.js` → `createTextEditor`
- `src/world/map.js` → `isPen`
- `src/world/map.js` → `isCoop`
- `src/world/map.js` → `farmLotNow`
- `src/world/map.js` → `lotCR`
- `src/world/map.js` → `isStation` (seulement dans les tests)
- `src/world/map.js` → `isPlatform` (seulement dans les tests)
- `src/world/scenes.js` → `tX`
- `src/world/scenes.js` → `NEIGHBOR`

## Champs de sauvegarde créés à la volée (absents de defaultState() : à vérifier à la migration et au chargement d'une vieille partie) (35)
- `S.agenda` (src/systems/calendar.js)
- `S.blackjack` (src/systems/saloon.js)
- `S.buffs` (src/systems/alchemy.js)
- `S.bynou` (src/systems/bynou.js)
- `S.coopJob` (src/systems/coopjob.js)
- `S.daily` (src/systems/daily.js)
- `S.dedale` (src/systems/dedale.js)
- `S.equip` (src/systems/equip.js)
- `S.flags` (src/systems/blockers.js)
- `S.force` (src/systems/player.js)
- `S.forecast` (src/systems/calendar.js)
- `S.foret` (src/systems/foret.js, src/world/scenes.js)
- `S.forge` (src/systems/forge.js)
- `S.furni` (src/systems/furniture.js)
- `S.gforet` (src/systems/battle.js, src/systems/gforet.js)
- `S.golgo` (src/systems/golgolas.js)
- `S.home` (src/systems/home.js)
- `S.journal` (src/systems/journal.js)
- `S.mail` (src/systems/mail.js)
- `S.michouIn` (src/systems/counters.js)
- `S.mounds` (src/systems/mounds.js)
- `S.museum` (src/systems/museum.js)
- `S.placingF` (src/systems/actions.js, src/systems/furniture.js)
- `S.quests` (src/systems/camp.js, src/systems/etal.js, src/systems/farming.js, src/systems/fete.js, src/systems/ghost.js, src/systems/pots.js, src/systems/resto.js, src/systems/rouky.js, src/systems/time.js, src/systems/wild.js)
- `S.quickAuto` (src/systems/inventory.js)
- `S.raoul` (src/systems/raoul.js)
- `S.resto` (src/systems/resto.js)
- `S.stand` (src/systems/stand.js)
- `S.toPlace` (src/systems/economy.js, src/systems/placement.js)
- `S.treeSeed` (src/main.js)
- `S.veto` (src/systems/veto.js)
- `S.week1` (src/systems/week1.js)
- `S.wishes` (src/systems/wishes.js)
- `S.zoo` (src/systems/zoo.js)
- `S.ztrees` (src/systems/zonetrees.js)

## Entorses aux règles d'architecture (src/systems : pas de hasard, d'heure ni de DOM directs) (0)
Rien à signaler.

## Images et sons jamais cités — sûrs (0)
Rien à signaler.

## Images et sons peut-être inutilisés (nom cité seul, chargement construit ?) (2)
- `assets/carriere_haut-v3.png` (2766 Ko)
- `assets/sprites/frames.json` (0 Ko)

## Images de plus de 300 Ko (téléchargées par les téléphones) (36)
- `assets/carriere_haut-v4.png` (2767 Ko)
- `assets/carriere_haut-v3.png` (2766 Ko)
- `assets/decors/bat_bar.png` (963 Ko)
- `assets/decors/maison_remy.png` (960 Ko)
- `assets/decors/maison_hailey.png` (881 Ko)
- `assets/decors/bat_gare.png` (864 Ko)
- `assets/decors/maison_clinique.png` (858 Ko)
- `assets/decors/maison_ed.png` (825 Ko)
- `assets/decors/maison_luna.png` (787 Ko)
- `assets/decors/cheval_clair.png` (776 Ko)
- `assets/decors/etal_panneau.png` (775 Ko)
- `assets/decors/maison_myst.png` (718 Ko)
- `assets/decors/cheval.png` (707 Ko)
- `assets/decors/cheval_noir.png` (589 Ko)
- `assets/decors/bat_fontaine.png` (510 Ko)
- `assets/decors/bat_restaurant.png` (493 Ko)
- `assets/decors/maison_franck_ouvert.png` (474 Ko)
- `assets/decors/maison_franck.png` (444 Ko)
- `assets/decors/bat_bibliotheque.png` (441 Ko)
- `assets/decors/bat_animalerie.png` (421 Ko)
- `assets/decors/bat_poissonnerie.png` (413 Ko)
- `assets/decors/bat_boulangerie.png` (403 Ko)
- `assets/decors/bat_veto.png` (382 Ko)
- `assets/decors/bat_ferme_maison.png` (380 Ko)
- `assets/decors/bat_mairie.png` (378 Ko)
- `assets/decors/bat_sherif.png` (377 Ko)
- `assets/decors/fanions.png` (359 Ko)
- `assets/decors/bat_halle.png` (353 Ko)
- `assets/decors/bat_banque.png` (348 Ko)
- `assets/decors/saloon.png` (339 Ko)
- `assets/decors/bat_magasin.png` (337 Ko)
- `assets/decors/bat_atelier.png` (319 Ko)
- `assets/decors/pigeonnier.png` (317 Ko)
- `assets/decors/bat_boucherie.png` (308 Ko)
- `assets/decors/bat_bergerie.png` (305 Ko)
- `assets/decors/bat_ferme_grange.png` (301 Ko)

## Fichiers de code longs (8)
- `src/render/sheets.js` (55 lignes, 2446 Ko)
- `src/render/mapimage.js` (3 lignes, 364 Ko)
- `src/render/renderer.js` (1070 lignes, 112 Ko)
- `src/world/scenes.js` (1080 lignes, 84 Ko)
- `src/render/sprites.js` (831 lignes, 71 Ko)
- `src/data/npcs.js` (690 lignes, 59 Ko)
- `src/main.js` (622 lignes, 50 Ko)
- `src/vendor/common.js` (671 lignes, 33 Ko)

## Fichiers de docs de plus de 1,5 Mo (dépôt alourdi) (0)
Rien à signaler.

## Systèmes sans test direct (du plus long au plus court) (7)
- `src/net/market.js` (44 lignes, jamais chargé par un test)
- `src/systems/blockers.js` (40 lignes, touché indirectement par 35 tests)
- `src/systems/journal.js` (34 lignes, touché indirectement par 4 tests)
- `src/systems/placement.js` (33 lignes, touché indirectement par 89 tests)
- `src/systems/quarry.js` (26 lignes, touché indirectement par 89 tests)
- `src/core/events.js` (10 lignes, touché indirectement par 70 tests)
- `src/core/hash.js` (3 lignes, touché indirectement par 5 tests)

## Systèmes qui parlent au réseau (à vérifier en solo ET en multi) (12)
- `src/systems/actions.js`
- `src/systems/bodies.js`
- `src/systems/camp.js`
- `src/systems/duel.js`
- `src/systems/farmview.js`
- `src/systems/intro.js`
- `src/systems/inventory.js`
- `src/systems/netclock.js`
- `src/systems/netdrops.js`
- `src/systems/players.js`
- `src/systems/time.js`
- `src/systems/trade.js`

## Commentaires « plus tard / provisoire / TODO » par fichier (26)
- `src/render/sheets.js` : 45
- `src/data/npcs.js` : 5
- `src/world/scenes.js` : 5
- `src/data/items.js` : 2
- `src/systems/battle.js` : 2
- `src/systems/fete.js` : 2
- `src/data/aide.js` : 1
- `src/data/relics.js` : 1
- `src/main.js` : 1
- `src/render/decors.js` : 1
- `src/render/mapimage.js` : 1
- `src/render/sprites.js` : 1
- `src/render/trainimg.js` : 1
- `src/systems/actions.js` : 1
- `src/systems/alchemy.js` : 1
- `src/systems/brawl.js` : 1
- `src/systems/camp.js` : 1
- `src/systems/equip.js` : 1
- `src/systems/fishing.js` : 1
- `src/systems/ghost.js` : 1
- `src/systems/grange.js` : 1
- `src/systems/inventory.js` : 1
- `src/systems/level.js` : 1
- `src/systems/rouky.js` : 1
- `src/systems/saloon.js` : 1
- `src/systems/zoo.js` : 1
