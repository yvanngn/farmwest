# Audit automatique du code — 12/12/2026 23:27:55 (v0.6.126)

Généré par `node tools/audit-code.mjs` (analyse statique, rien n'est lancé). Ce sont des **pistes** : chaque ligne se vérifie avant de supprimer ou corriger (noms construits à la volée, chargements dynamiques).

| Contrôle | Nombre |
|---|---|
| Fichiers de src/ jamais chargés par le jeu | 1 |
| Exports jamais utilisés | 48 |
| Images / sons jamais cités (sûr / probable) | 0 / 19 (0 Mo) |
| Images > 300 Ko | 14 |
| Fichiers de code > 600 lignes ou 60 Ko | 8 |
| Champs de S créés à la volée (hors defaultState()) | 42 |
| Entorses aux règles dans src/systems | 0 |
| Textes écrits en dur (toast / bulle) | 0 |
| Commentaires « plus tard / provisoire / TODO » | 90 |
| Fichiers systems/net/core sans test direct | 6 / 119 |

## Fichiers de src/ jamais chargés par le jeu (1)
- `src/render/sheets.js` (utilisé par des tests)

## Exports jamais utilisés ailleurs (48)
- `src/data/aide-deblocage.js` → `RUBRIQUES_AIDE` (seulement dans les tests)
- `src/data/fish.js` → `EAU_DOUCE` (seulement dans les tests)
- `src/data/heartscenes.js` → `HEART_LEVELS`
- `src/data/recipes.js` → `START_RECIPES`
- `src/data/repairs.js` → `ARRIVAL`
- `src/data/tools.js` → `UPGRADABLE`
- `src/data/veggies.js` → `vegLevel`
- `src/data/wild.js` → `ROOM_W`
- `src/data/wild.js` → `CAVE_FLOOR`
- `src/data/wild.js` → `ROOM_MOBS`
- `src/data/wild.js` → `ZROCK_COUNT`
- `src/net/server.js` → `savedName` (seulement dans les tests)
- `src/render/calques.js` → `CALQ_COIFFURES`
- `src/render/ground.js` → `WATER`
- `src/render/heroDoll.js` → `HAIR_LABELS`
- `src/render/heroDoll.js` → `TOP_LABELS`
- `src/render/perso.js` → `persoModele`
- `src/render/tenue.js` → `MANNEQUINS` (seulement dans les tests)
- `src/render/tenue.js` → `GESTE_OUTIL` (seulement dans les tests)
- `src/render/tenue.js` → `rangeeGeste` (seulement dans les tests)
- `src/systems/blockers.js` → `TOO_WEAK`
- `src/systems/cachette.js` → `cacheOpen`
- `src/systems/cuisine.js` → `CUISINE_VITESSE`
- `src/systems/cuisine.js` → `estNourriture`
- `src/systems/etal.js` → `BUYER_FROM`
- `src/systems/etal.js` → `HAILEY_EXIT`
- `src/systems/etal.js` → `BUYER_SPEED`
- `src/systems/farms.js` → `neighborLot` (seulement dans les tests)
- `src/systems/furniture.js` → `blocksAt`
- `src/systems/grattage.js` → `TICKET_PRIX`
- `src/systems/mail.js` → `tisaneMail` (seulement dans les tests)
- `src/systems/market.js` → `BOTS`
- `src/systems/plage.js` → `BEACH_NAMES`
- `src/systems/saloon.js` → `KITCHEN`
- `src/systems/social.js` → `MYST_WAKE`
- `src/systems/stand.js` → `demandsOn` (seulement dans les tests)
- `src/systems/stand.js` → `PRICE_STEPS`
- `src/systems/texts.js` → `validatedList` (seulement dans les tests)
- `src/systems/texts.js` → `newCount` (seulement dans les tests)
- `src/systems/time.js` → `isWeekend` (seulement dans les tests)
- `src/systems/weather.js` → `isDry`
- `src/systems/wild.js` → `openWild` (seulement dans les tests)
- `src/systems/wild.js` → `ensureRocks`
- `src/ui/install.js` → `installed` (seulement dans les tests)
- `src/world/map.js` → `isCoop`
- `src/world/map.js` → `isStation` (seulement dans les tests)
- `src/world/map.js` → `isPlatform` (seulement dans les tests)
- `src/world/scenes.js` → `TOWN_H` (seulement dans les tests)

## Champs de sauvegarde créés à la volée (absents de defaultState() : à vérifier à la migration et au chargement d'une vieille partie) (42)
- `S.agenda` (src/systems/calendar.js)
- `S.bagToile` (src/systems/cooking.js)
- `S.blackjack` (src/systems/saloon.js)
- `S.buffs` (src/systems/alchemy.js)
- `S.bynou` (src/systems/bynou.js)
- `S.coopJob` (src/systems/coopjob.js)
- `S.cuisine` (src/systems/cuisine.js)
- `S.daily` (src/systems/daily.js)
- `S.dedale` (src/systems/dedale.js)
- `S.equip` (src/systems/equip.js)
- `S.fetes` (src/systems/fetes.js)
- `S.flags` (src/systems/admin.js, src/systems/blockers.js)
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
- `S.placards` (src/systems/cuisine.js)
- `S.placingF` (src/systems/actions.js, src/systems/furniture.js)
- `S.quests` (src/systems/camp.js, src/systems/ecole.js, src/systems/etal.js, src/systems/farming.js, src/systems/fete.js, src/systems/fishing.js, src/systems/ghost.js, src/systems/pots.js, src/systems/redrhum.js, src/systems/resto.js, src/systems/rouky.js, src/systems/time.js, src/systems/wild.js)
- `S.quickAuto` (src/systems/inventory.js)
- `S.raoul` (src/systems/raoul.js)
- `S.records` (src/systems/grattage.js)
- `S.resto` (src/systems/resto.js)
- `S.stand` (src/systems/stand.js)
- `S.succes` (src/systems/succes.js)
- `S.toPlace` (src/systems/economy.js, src/systems/placement.js)
- `S.treeSeed` (src/main.js)
- `S.veto` (src/systems/veto.js)
- `S.week1` (src/systems/week1.js)
- `S.wishes` (src/systems/wishes.js)
- `S.zones` (src/world/scenes.js)
- `S.zoo` (src/systems/zoo.js)
- `S.ztrees` (src/systems/zonetrees.js)

## Entorses aux règles d'architecture (src/systems : pas de hasard, d'heure ni de DOM directs) (0)
Rien à signaler.

## Textes écrits en dur dans le code (à passer dans le registre des textes) (0)
Rien à signaler.

## Images et sons jamais cités — sûrs (0)
Rien à signaler.

## Images et sons peut-être inutilisés (nom cité seul, chargement construit ?) (19)
- `assets/sheets/hero_f_axe.zones.webp` (2 Ko)
- `assets/sheets/hero_f_pick.zones.webp` (2 Ko)
- `assets/sheets/hero_fa_axe.zones.webp` (2 Ko)
- `assets/sheets/hero_fa_n.zones.webp` (2 Ko)
- `assets/sheets/hero_fa_pick.zones.webp` (2 Ko)
- `assets/sheets/hero_fm_axe.zones.webp` (2 Ko)
- `assets/sheets/hero_fm_n.zones.webp` (2 Ko)
- `assets/sheets/hero_fm_pick.zones.webp` (2 Ko)
- `assets/sheets/hero_h_axe.zones.webp` (2 Ko)
- `assets/sheets/hero_h_pick.zones.webp` (2 Ko)
- `assets/sheets/hero_hr_axe.zones.webp` (2 Ko)
- `assets/sheets/hero_hr_n.zones.webp` (2 Ko)
- `assets/sheets/hero_hr_pick.zones.webp` (2 Ko)
- `assets/sheets/hero_hv_axe.zones.webp` (2 Ko)
- `assets/sheets/hero_hv_n.zones.webp` (2 Ko)
- `assets/sheets/hero_hv_pick.zones.webp` (2 Ko)
- `assets/sheets/hero_f_n.zones.webp` (1 Ko)
- `assets/sheets/hero_h_n.zones.webp` (1 Ko)
- `assets/sprites/frames.json` (0 Ko)

## Images de plus de 300 Ko (téléchargées par les téléphones) (14)
- `assets/decors/bat_bar.webp` (582 Ko)
- `assets/decors/maison_remy.webp` (574 Ko)
- `assets/decors/maison_hailey.webp` (523 Ko)
- `assets/decors/cheval_clair.webp` (518 Ko)
- `assets/decors/bat_gare.webp` (510 Ko)
- `assets/decors/maison_ed.webp` (493 Ko)
- `assets/decors/maison_clinique.webp` (484 Ko)
- `assets/decors/maison_luna.webp` (466 Ko)
- `assets/decors/etal_panneau.webp` (465 Ko)
- `assets/decors/cheval.webp` (441 Ko)
- `assets/decors/maison_myst.webp` (399 Ko)
- `assets/decors/cheval_noir.webp` (360 Ko)
- `assets/carriere_haut.webp` (358 Ko)
- `assets/decors/bat_fontaine.webp` (313 Ko)

## Fichiers de code longs (8)
- `src/render/sheets.js` (58 lignes, 2604 Ko)
- `src/render/mapimage.js` (3 lignes, 458 Ko)
- `src/render/renderer.js` (1144 lignes, 122 Ko)
- `src/world/scenes.js` (1437 lignes, 115 Ko)
- `src/render/sprites.js` (859 lignes, 75 Ko)
- `src/data/npcs.js` (747 lignes, 64 Ko)
- `src/main.js` (662 lignes, 55 Ko)
- `src/vendor/common.js` (671 lignes, 33 Ko)

## Fichiers de docs de plus de 1,5 Mo (dépôt alourdi) (3)
- `docs/sprites/calques/apercu-configs.png` (3.1 Mo)
- `docs/sprites/carriere_haut-v4.png` (2.7 Mo)
- `docs/sprites/carriere_haut-v3.png` (2.6 Mo)

## Systèmes sans test direct (du plus long au plus court) (6)
- `src/net/market.js` (44 lignes, jamais chargé par un test)
- `src/systems/placement.js` (34 lignes, touché indirectement par 98 tests)
- `src/systems/quarry.js` (26 lignes, touché indirectement par 98 tests)
- `src/systems/clairiere.js` (12 lignes, jamais chargé par un test)
- `src/core/events.js` (10 lignes, touché indirectement par 74 tests)
- `src/core/hash.js` (3 lignes, touché indirectement par 6 tests)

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

## Commentaires « plus tard / provisoire / TODO » par fichier (28)
- `src/render/sheets.js` : 48
- `src/world/scenes.js` : 6
- `src/data/npcs.js` : 5
- `src/render/sprites.js` : 3
- `src/data/items.js` : 2
- `src/systems/battle.js` : 2
- `src/systems/fete.js` : 2
- `src/systems/rouky.js` : 2
- `src/data/aide.js` : 1
- `src/data/relics.js` : 1
- `src/main.js` : 1
- `src/render/decors.js` : 1
- `src/render/mapimage.js` : 1
- `src/render/perso.js` : 1
- `src/render/trainimg.js` : 1
- `src/systems/actions.js` : 1
- `src/systems/alchemy.js` : 1
- `src/systems/brawl.js` : 1
- `src/systems/camp.js` : 1
- `src/systems/equip.js` : 1
- `src/systems/fetes.js` : 1
- `src/systems/ghost.js` : 1
- `src/systems/grange.js` : 1
- `src/systems/inventory.js` : 1
- `src/systems/level.js` : 1
- `src/systems/saloon.js` : 1
- `src/systems/zoo.js` : 1
- `src/ui/minijeux.js` : 1
