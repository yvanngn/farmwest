# Audit automatique du code — 24/12/2026 23:32:55 (v0.6.264)

Généré par `node tools/audit-code.mjs` (analyse statique, rien n'est lancé). Ce sont des **pistes** : chaque ligne se vérifie avant de supprimer ou corriger (noms construits à la volée, chargements dynamiques).

| Contrôle | Nombre |
|---|---|
| Fichiers de src/ jamais chargés par le jeu | 1 |
| Exports jamais utilisés | 22 |
| Images / sons jamais cités (sûr / probable) | 24 / 19 (0.2 Mo) |
| Images > 300 Ko | 15 |
| Fichiers de code > 600 lignes ou 60 Ko | 8 |
| Champs de S créés à la volée (hors defaultState()) | 15 |
| Entorses aux règles dans src/systems | 0 |
| Textes écrits en dur (toast / bulle) | 0 |
| Commentaires « plus tard / provisoire / TODO » | 101 |
| Fichiers systems/net/core sans test direct | 5 / 149 |

## Fichiers de src/ jamais chargés par le jeu (1)
- `src/render/sheets.js` (utilisé par des tests)

## Exports jamais utilisés ailleurs (22)
- `src/data/aide-deblocage.js` → `RUBRIQUES_AIDE` (seulement dans les tests)
- `src/data/fish.js` → `EAU_DOUCE` (seulement dans les tests)
- `src/net/server.js` → `savedName` (seulement dans les tests)
- `src/render/tenue.js` → `MANNEQUINS` (seulement dans les tests)
- `src/render/tenue.js` → `GESTE_OUTIL` (seulement dans les tests)
- `src/render/tenue.js` → `rangeeGeste` (seulement dans les tests)
- `src/systems/farms.js` → `neighborLot` (seulement dans les tests)
- `src/systems/fil.js` → `filFini`
- `src/systems/lunafranck.js` → `franckAllie` (seulement dans les tests)
- `src/systems/mail.js` → `tisaneMail` (seulement dans les tests)
- `src/systems/manu.js` → `dettesFranckEffacees` (seulement dans les tests)
- `src/systems/primes.js` → `nbPrises` (seulement dans les tests)
- `src/systems/stand.js` → `demandsOn` (seulement dans les tests)
- `src/systems/stand.js` → `PRICE_STEPS`
- `src/systems/texts.js` → `validatedList` (seulement dans les tests)
- `src/systems/texts.js` → `newCount` (seulement dans les tests)
- `src/systems/time.js` → `isWeekend` (seulement dans les tests)
- `src/systems/wild.js` → `openWild` (seulement dans les tests)
- `src/ui/install.js` → `installed` (seulement dans les tests)
- `src/world/map.js` → `isStation` (seulement dans les tests)
- `src/world/map.js` → `isPlatform` (seulement dans les tests)
- `src/world/scenes.js` → `estMont`

## Champs de sauvegarde créés à la volée (absents de defaultState() : à vérifier à la migration et au chargement d'une vieille partie) (15)
- `S.debut` (src/systems/debut.js)
- `S.ed2` (src/systems/ed2.js)
- `S.fossiles` (src/systems/fossiles.js, src/systems/museum.js)
- `S.fouille` (src/systems/fossiles.js)
- `S.franck` (src/systems/lunafranck.js, src/systems/manu.js)
- `S.hailey` (src/systems/hailey.js)
- `S.jade2` (src/systems/famille.js)
- `S.jojo` (src/systems/jojo.js)
- `S.luna` (src/systems/lunafranck.js)
- `S.manu` (src/systems/manu.js)
- `S.myst` (src/systems/myst.js)
- `S.perdus` (src/systems/chariots.js)
- `S.piste` (src/systems/pistage.js)
- `S.simplet` (src/systems/simplet.js)
- `S.suzie` (src/systems/famille.js)

## Entorses aux règles d'architecture (src/systems : pas de hasard, d'heure ni de DOM directs) (0)
Rien à signaler.

## Textes écrits en dur dans le code (à passer dans le registre des textes) (0)
Rien à signaler.

## Images et sons jamais cités — sûrs (24)
- `assets/decors/lg_ail.webp` (10 Ko)
- `assets/decors/lg_citrouille.webp` (10 Ko)
- `assets/decors/lg_concombre.webp` (10 Ko)
- `assets/decors/lg_haricot.webp` (10 Ko)
- `assets/decors/lg_oignon.webp` (10 Ko)
- `assets/decors/lg_petits_pois.webp` (10 Ko)
- `assets/decors/lg_tomate.webp` (10 Ko)
- `assets/decors/mt_eglantier_vide.webp` (10 Ko)
- `assets/decors/mt_genevrier_vide.webp` (10 Ko)
- `assets/decors/lg_carrot.webp` (9 Ko)
- `assets/decors/lg_poivron.webp` (9 Ko)
- `assets/decors/mt_airelle_vide.webp` (9 Ko)
- `assets/decors/mt_sureau_vide.webp` (9 Ko)
- `assets/decors/lg_betterave.webp` (8 Ko)
- `assets/decors/lg_chou.webp` (8 Ko)
- `assets/decors/lg_courgette.webp` (8 Ko)
- `assets/decors/lg_navet.webp` (8 Ko)
- `assets/decors/lg_panais.webp` (8 Ko)
- `assets/decors/lg_pomme_de_terre.webp` (8 Ko)
- `assets/decors/lg_radis.webp` (8 Ko)
- `assets/decors/lg_chou_frise.webp` (7 Ko)
- `assets/decors/lg_laitue.webp` (7 Ko)
- `assets/decors/lg_poireau.webp` (7 Ko)
- `assets/decors/lg_epinard.webp` (6 Ko)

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

## Images de plus de 300 Ko (téléchargées par les téléphones) (15)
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
- `assets/decors/boss_millepattes.webp` (355 Ko)
- `assets/decors/bat_fontaine.webp` (313 Ko)

## Fichiers de code longs (8)
- `src/render/sheets.js` (63 lignes, 3413 Ko)
- `src/render/mapimage.js` (3 lignes, 458 Ko)
- `src/render/renderer.js` (1390 lignes, 152 Ko)
- `src/world/scenes.js` (1649 lignes, 140 Ko)
- `src/render/sprites.js` (866 lignes, 76 Ko)
- `src/data/npcs.js` (776 lignes, 67 Ko)
- `src/main.js` (691 lignes, 58 Ko)
- `src/vendor/common.js` (671 lignes, 33 Ko)

## Fichiers de docs de plus de 1,5 Mo (dépôt alourdi) (3)
- `docs/sprites/calques/apercu-configs.png` (3.1 Mo)
- `docs/sprites/carriere_haut-v4.png` (2.7 Mo)
- `docs/sprites/carriere_haut-v3.png` (2.6 Mo)

## Systèmes sans test direct (du plus long au plus court) (5)
- `src/systems/placement.js` (34 lignes, touché indirectement par 131 tests)
- `src/systems/quarry.js` (26 lignes, touché indirectement par 131 tests)
- `src/core/events.js` (10 lignes, touché indirectement par 94 tests)
- `src/systems/rythme.js` (6 lignes, touché indirectement par 131 tests)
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

## Commentaires « plus tard / provisoire / TODO » par fichier (32)
- `src/render/sheets.js` : 54
- `src/world/scenes.js` : 7
- `src/data/npcs.js` : 5
- `src/render/sprites.js` : 3
- `src/data/items.js` : 2
- `src/systems/battle.js` : 2
- `src/systems/fete.js` : 2
- `src/systems/rouky.js` : 2
- `src/data/aide.js` : 1
- `src/data/chariots.js` : 1
- `src/data/manu.js` : 1
- `src/data/myst.js` : 1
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
- … et 2 de plus (voir docs/audit-auto.json)
