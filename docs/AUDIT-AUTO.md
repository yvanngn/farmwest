# Audit automatique du code — 19/12/2026 02:11:04 (v0.6.169)

Généré par `node tools/audit-code.mjs` (analyse statique, rien n'est lancé). Ce sont des **pistes** : chaque ligne se vérifie avant de supprimer ou corriger (noms construits à la volée, chargements dynamiques).

| Contrôle | Nombre |
|---|---|
| Fichiers de src/ jamais chargés par le jeu | 1 |
| Exports jamais utilisés | 21 |
| Images / sons jamais cités (sûr / probable) | 0 / 19 (0 Mo) |
| Images > 300 Ko | 14 |
| Fichiers de code > 600 lignes ou 60 Ko | 8 |
| Champs de S créés à la volée (hors defaultState()) | 2 |
| Entorses aux règles dans src/systems | 0 |
| Textes écrits en dur (toast / bulle) | 0 |
| Commentaires « plus tard / provisoire / TODO » | 95 |
| Fichiers systems/net/core sans test direct | 6 / 134 |

## Fichiers de src/ jamais chargés par le jeu (1)
- `src/render/sheets.js` (utilisé par des tests)

## Exports jamais utilisés ailleurs (21)
- `src/data/aide-deblocage.js` → `RUBRIQUES_AIDE` (seulement dans les tests)
- `src/data/fish.js` → `EAU_DOUCE` (seulement dans les tests)
- `src/net/server.js` → `savedName` (seulement dans les tests)
- `src/render/tenue.js` → `MANNEQUINS` (seulement dans les tests)
- `src/render/tenue.js` → `GESTE_OUTIL` (seulement dans les tests)
- `src/render/tenue.js` → `rangeeGeste` (seulement dans les tests)
- `src/systems/farms.js` → `neighborLot` (seulement dans les tests)
- `src/systems/fil.js` → `filFini`
- `src/systems/mail.js` → `tisaneMail` (seulement dans les tests)
- `src/systems/primes.js` → `nbPrises` (seulement dans les tests)
- `src/systems/stand.js` → `demandsOn` (seulement dans les tests)
- `src/systems/stand.js` → `PRICE_STEPS`
- `src/systems/texts.js` → `validatedList` (seulement dans les tests)
- `src/systems/texts.js` → `newCount` (seulement dans les tests)
- `src/systems/time.js` → `isWeekend` (seulement dans les tests)
- `src/systems/week1.js` → `week1Fini`
- `src/systems/wild.js` → `openWild` (seulement dans les tests)
- `src/ui/install.js` → `installed` (seulement dans les tests)
- `src/world/map.js` → `isStation` (seulement dans les tests)
- `src/world/map.js` → `isPlatform` (seulement dans les tests)
- `src/world/scenes.js` → `estMont`

## Champs de sauvegarde créés à la volée (absents de defaultState() : à vérifier à la migration et au chargement d'une vieille partie) (2)
- `S.debut` (src/systems/debut.js)
- `S.perdus` (src/systems/chariots.js)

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
- `src/render/sheets.js` (61 lignes, 3107 Ko)
- `src/render/mapimage.js` (3 lignes, 458 Ko)
- `src/render/renderer.js` (1292 lignes, 139 Ko)
- `src/world/scenes.js` (1626 lignes, 133 Ko)
- `src/render/sprites.js` (859 lignes, 75 Ko)
- `src/data/npcs.js` (727 lignes, 62 Ko)
- `src/main.js` (679 lignes, 57 Ko)
- `src/vendor/common.js` (671 lignes, 33 Ko)

## Fichiers de docs de plus de 1,5 Mo (dépôt alourdi) (3)
- `docs/sprites/calques/apercu-configs.png` (3.1 Mo)
- `docs/sprites/carriere_haut-v4.png` (2.7 Mo)
- `docs/sprites/carriere_haut-v3.png` (2.6 Mo)

## Systèmes sans test direct (du plus long au plus court) (6)
- `src/systems/placement.js` (34 lignes, touché indirectement par 110 tests)
- `src/systems/quarry.js` (26 lignes, touché indirectement par 110 tests)
- `src/core/events.js` (10 lignes, touché indirectement par 82 tests)
- `src/systems/histoire.js` (9 lignes, touché indirectement par 110 tests)
- `src/systems/rythme.js` (6 lignes, touché indirectement par 110 tests)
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

## Commentaires « plus tard / provisoire / TODO » par fichier (30)
- `src/render/sheets.js` : 51
- `src/world/scenes.js` : 6
- `src/data/npcs.js` : 5
- `src/render/sprites.js` : 3
- `src/data/items.js` : 2
- `src/systems/battle.js` : 2
- `src/systems/fete.js` : 2
- `src/systems/rouky.js` : 2
- `src/data/aide.js` : 1
- `src/data/chariots.js` : 1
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
- `src/ui/coupjeux.js` : 1
- `src/ui/minijeux.js` : 1
