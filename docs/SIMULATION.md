# Simulation de Farmwest

Générée par `node tools/simulate.mjs 120 12345 --profil=moyen` (version 0.2.1). Un joueur-type joue 120 jours de jeu en accéléré ;
les valeurs viennent du jeu lui-même : changer un réglage puis relancer la simulation suffit.

## Hypothèses du joueur-type

- `bedtime` = 1320
- `introS` = 240
- `walkTree` = 3
- `walkRock` = 2
- `tripQuarry` = 40
- `tripPlace` = 30
- `tripTown` = 120
- `tillPerSquare` = 1.2
- `sowPerSquare` = 0.4
- `harvestS` = 4
- `listS` = 15
- `standDay` = 1
- `standFast` = 0
- `fieldMax` = 120
- `stockDays` = 2
- `cook` = 2
- `cookS` = 40
- `jam` = 2
- `jamS` = 60
- `surplus` = true
- `grind` = true
- forêt : 60 arbres adultes une fois ouverte (💡 estimation)
- Une journée jouée = 12.5 min réelles au plus (6 h → 22 h), 9.4 min au moins (on ne dort pas avant 18 h). Énergie : 100 par jour.
- Ferme : 136 arbres. Carrière : 90 cailloux (+12/jour), 5 filons au plus, 92 gros cailloux de bordure. Étal : 10 objets à la fois.

## Étapes

| Jour | Temps de jeu cumulé | Étape | Niveau | Argent |
|---|---|---|---|---|
| 1 | 0 h 04 | Niveau 1 (32 XP) | 1 | 500 $ |
| 1 | 0 h 05 | Minage niveau 2 | 1 | 500 $ |
| 1 | 0 h 05 | Bûcheron niveau 2 | 1 | 500 $ |
| 1 | 0 h 06 | Minage niveau 3 | 1 | 500 $ |
| 1 | 0 h 07 | Bûcheron niveau 3 | 1 | 500 $ |
| 2 | 0 h 09 | Niveau 2 (212 XP) | 2 | 500 $ |
| 2 | 0 h 11 | Cabane retapée | 2 | 500 $ |
| 2 | 0 h 12 | Minage niveau 4 | 2 | 500 $ |
| 3 | 0 h 22 | Four de Remy (couteau) | 2 | 500 $ |
| 4 | 0 h 31 | Minage niveau 5 | 2 | 500 $ |
| 4 | 0 h 31 | Bûcheron niveau 4 | 2 | 500 $ |
| 7 | 0 h 58 | Niveau 3 (438 XP) | 3 | 500 $ |
| 7 | 0 h 58 | Grange rafistolée (pelle) — fin de « Premiers pas » | 3 | 500 $ |
| 8 | 1 h 06 | Courrier du niveau 3 : 20 graines de blé | 3 | 500 $ |
| 8 | 1 h 06 | Premier carré bêché | 3 | 500 $ |
| 8 | 1 h 06 | Premières graines semées | 3 | 500 $ |
| 9 | 1 h 15 | Première récolte de blé | 3 | 500 $ |
| 9 | 1 h 17 | Bûcheron niveau 5 | 3 | 500 $ |
| 9 | 1 h 18 | Cabane agrandie | 3 | 500 $ |
| 10 | 1 h 26 | Minage niveau 6 | 3 | 712 $ |
| 10 | 1 h 28 | Lit (plan 80 $) | 3 | 632 $ |
| 12 | 1 h 46 | Coffre (plan 60 $) | 3 | 976 $ |
| 12 | 1 h 46 | Premier filon de cuivre cassé | 3 | 976 $ |
| 12 | 1 h 47 | Premier filon de fer cassé | 3 | 976 $ |
| 12 | 1 h 48 | Premier filon de zinc cassé | 3 | 976 $ |
| 12 | 1 h 49 | Niveau 4 (785 XP) | 4 | 976 $ |
| 12 | 1 h 49 | Première confiture (chaudron dès le jour 2) | 4 | 976 $ |
| 12 | 1 h 53 | Premier pain cuit et mangé | 4 | 876 $ |
| 12 | 1 h 55 | Bûcheron niveau 6 | 4 | 816 $ |
| 15 | 2 h 29 | Minage niveau 7 | 4 | 1 651 $ |
| 16 | 2 h 36 | Bûcheron niveau 7 | 4 | 2 111 $ |
| 16 | 2 h 38 | Niveau 5 (1100 XP) | 5 | 2 111 $ |
| 16 | 2 h 44 | Forêt ouverte (arbre tombé abattu) | 5 | 1 991 $ |
| 21 | 3 h 35 | Minage niveau 8 | 5 | 2 984 $ |
| 23 | 3 h 58 | Bûcheron niveau 8 | 5 | 3 497 $ |
| 23 | 4 h 01 | Niveau 6 (1600 XP) | 6 | 3 497 $ |
| 24 | 4 h 09 | Premier filon de nickel cassé | 6 | 3 704 $ |
| 28 | 4 h 57 | Premier filon de cobalt cassé | 6 | 4 855 $ |
| 31 | 5 h 40 | Bûcheron niveau 9 | 6 | 6 358 $ |
| 34 | 6 h 11 | Niveau 7 (2350 XP) | 7 | 7 148 $ |
| 41 | 7 h 24 | Minage niveau 9 | 7 | 9 397 $ |
| 47 | 8 h 31 | Bûcheron niveau 10 | 7 | 11 935 $ |
| 52 | 9 h 31 | Niveau 8 (3302 XP) | 8 | 13 286 $ |
| 76 | 13 h 51 | Niveau 9 (4600 XP) | 9 | 20 907 $ |
| 95 | 17 h 29 | Minage niveau 10 | 9 | 26 682 $ |
| 106 | 19 h 33 | Niveau 10 (6300 XP) | 10 | 29 882 $ |
| 114 | 20 h 54 | Premier filon d'argent cassé | 10 | 32 055 $ |

## Niveaux

| Niveau | XP nécessaire | Atteint le jour | Minage atteint le jour | Bûcheron atteint le jour |
|---|---|---|---|---|
| 1 | 30 | 1 | 1 | 1 |
| 2 | 160 | 2 | 1 | 1 |
| 3 | 420 | 7 | 1 | 1 |
| 4 | 700 | 12 | 2 | 4 |
| 5 | 1100 | 16 | 4 | 9 |
| 6 | 1600 | 23 | 10 | 12 |
| 7 | 2350 | 34 | 15 | 16 |
| 8 | 3300 | 52 | 21 | 23 |
| 9 | 4600 | 76 | 41 | 31 |
| 10 | 6300 | 106 | 95 | 47 |

## Économie

| Vendu | $ | Part |
|---|---|---|
| Blé | 18 078 | 38 % |
| Bois | 17 061 | 36 % |
| Paille | 2 724 | 6 % |
| Minerai de cobalt | 2 235 | 5 % |
| Minerai de fer | 2 160 | 5 % |
| Pierre | 1 852 | 4 % |
| Minerai de cuivre | 1 554 | 3 % |
| Minerai de zinc | 630 | 1 % |
| Minerai d'argent | 405 | 1 % |
| Minerai de nickel | 315 | 1 % |

- Blé : un carré rend 2 blés (6 $) + 3 pailles (1 $) = 5 objets à vendre ; la graine coûte 5 $. L'étal (façon Hay Day, 25/11) vend tout, 10 objets à la fois ; le prix choisi ne décide que du délai (× 0,75 → 10 min, × 1,5 → 1 h, × 3,5 → la nuit). Le champ suit ce qu'on peut écouler (8 carrés à la fin).
- Dépensé : graines 4 420 $, plans 180 $. Cuisine : 8 580 $ de farine, 2 288 PV rendus. Ventes à l'étal : 25 203 $ (1 570 objets). Surplus revendu aux marchands (× 0.2) : 21 900 $. Fin : 34 333 $, stock invendu 40 objets, niveau 10 (7058 XP), minage 10, bûcheron 10.

## Goulets

- Journées finies par manque d'**énergie** : 78 ; par manque de **temps** : 42.
- Journées où il a manqué : de l'argent 0, des cailloux 95, des arbres 79.

## Constats automatiques

- « Premiers pas » se termine le jour 7 ; la pierre est le frein (12 cailloux par jour à la carrière une fois vidée).
- La forêt s'ouvre le jour 16 (bûcheron 3). Filons : de cuivre niv. 3 → jour 12, de zinc niv. 4 → jour 12, de fer niv. 5 → jour 12, de cobalt niv. 6 → jour 28, de nickel niv. 7 → jour 24, d'argent niv. 8 → jour 114, d'or niv. 10 → jour —.
- Revenus : blé et paille 44 %, bois et pierres 40 %, minerais 16 %. Étal : 54 % des ventes (10 objets par passage ; 1 passage(s) en journée à × 1,5, 0 rapide(s) à × 0,75, 1 le soir à × 3,5) ; le reste part aux marchands.
- Niveau 10 : jour 106 ; compétences au plus 10.

## Jour par jour

| Jour | Argent | Bois | Pierres | Niveau (XP) | Minage | Bûcheron | Champ | Stock | Énergie | Temps joué | Fin | Manques |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 500 | 39 | 13 | 1 (116) | 3 | 3 | 0 | 0 | 96 | 9.4 min | énergie |  |
| 2 | 500 | 10 | 18 | 2 (250) | 4 | 3 | 0 | 0 | 99 | 9.4 min | énergie |  |
| 3 | 500 | 11 | 7 | 2 (280) | 4 | 3 | 0 | 0 | 97 | 9.4 min | énergie |  |
| 4 | 500 | 39 | 24 | 2 (302) | 5 | 4 | 0 | 0 | 96 | 9.4 min | énergie |  |
| 5 | 500 | 72 | 40 | 2 (324) | 5 | 4 | 0 | 0 | 98 | 9.4 min | énergie |  |
| 6 | 500 | 99 | 58 | 2 (347) | 5 | 4 | 0 | 0 | 100 | 9.4 min | énergie |  |
| 7 | 500 | 27 | 10 | 3 (452) | 5 | 4 | 0 | 0 | 96 | 9.4 min | énergie |  |
| 8 | 500 | 65 | 23 | 3 (496) | 5 | 4 | 8 | 0 | 98 | 9.4 min | énergie |  |
| 9 | 500 | 24 | 4 | 3 (546) | 5 | 5 | 8 | 20 | 98 | 9.4 min | énergie |  |
| 10 | 632 | 23 | 6 | 3 (604) | 6 | 5 | 8 | 40 | 99 | 9.4 min | énergie |  |
| 11 | 844 | 73 | 18 | 3 (625) | 6 | 5 | 8 | 40 | 99 | 9.4 min | énergie |  |
| 12 | 1 009 | 4 | 0 | 4 (839) | 6 | 6 | 8 | 40 | 78 | 12.5 min | temps |  |
| 13 | 1 161 | 4 | 0 | 4 (921) | 6 | 6 | 8 | 40 | 99 | 12.4 min | énergie |  |
| 14 | 1 591 | 4 | 0 | 4 (1001) | 6 | 6 | 8 | 40 | 100 | 12.4 min | énergie |  |
| 15 | 1 788 | 4 | 0 | 4 (1073) | 7 | 6 | 8 | 40 | 99 | 12.5 min | énergie |  |
| 16 | 2 143 | 16 | 0 | 5 (1140) | 7 | 7 | 8 | 40 | 95 | 12.2 min | énergie | arbres |
| 17 | 2 497 | 16 | 0 | 5 (1212) | 7 | 7 | 8 | 40 | 98 | 11.8 min | énergie |  |
| 18 | 2 641 | 16 | 0 | 5 (1284) | 7 | 7 | 8 | 40 | 98 | 11.8 min | énergie |  |
| 19 | 2 785 | 16 | 0 | 5 (1356) | 7 | 7 | 8 | 40 | 98 | 11.8 min | énergie |  |
| 20 | 2 934 | 16 | 0 | 5 (1428) | 7 | 7 | 8 | 40 | 99 | 11.8 min | énergie |  |
| 21 | 3 082 | 16 | 0 | 5 (1500) | 8 | 7 | 8 | 40 | 99 | 11.8 min | énergie |  |
| 22 | 3 384 | 16 | 0 | 5 (1572) | 8 | 7 | 8 | 40 | 99 | 11.8 min | énergie |  |
| 23 | 3 591 | 16 | 0 | 6 (1644) | 8 | 8 | 8 | 40 | 98 | 11.8 min | énergie |  |
| 24 | 3 802 | 16 | 0 | 6 (1717) | 8 | 8 | 8 | 40 | 97 | 11.8 min | énergie |  |
| 25 | 3 939 | 16 | 0 | 6 (1790) | 8 | 8 | 8 | 40 | 98 | 11.7 min | énergie |  |
| 26 | 4 429 | 16 | 0 | 6 (1866) | 8 | 8 | 8 | 40 | 97 | 12.4 min | énergie | cailloux |
| 27 | 4 595 | 16 | 0 | 6 (1935) | 8 | 8 | 8 | 40 | 54 | 12.2 min | énergie | cailloux, arbres |
| 28 | 4 968 | 16 | 0 | 6 (1988) | 8 | 8 | 8 | 40 | 47 | 10.9 min | énergie | cailloux, arbres |
| 29 | 5 854 | 16 | 0 | 6 (2040) | 8 | 8 | 8 | 40 | 38 | 10.7 min | énergie | cailloux, arbres |
| 30 | 6 218 | 16 | 0 | 6 (2091) | 8 | 8 | 8 | 40 | 32 | 10.6 min | énergie | cailloux, arbres |
| 35 | 7 540 | 16 | 0 | 7 (2434) | 8 | 9 | 8 | 40 | 50 | 9.4 min | énergie | cailloux, arbres |
| 40 | 9 347 | 16 | 0 | 7 (2699) | 8 | 9 | 8 | 40 | 81 | 12.2 min | énergie | cailloux, arbres |
| 45 | 11 454 | 16 | 0 | 7 (2932) | 9 | 9 | 8 | 40 | 86 | 12.4 min | temps | cailloux |
| 50 | 12 826 | 16 | 0 | 7 (3211) | 9 | 10 | 8 | 40 | 38 | 9.4 min | temps | arbres, cailloux |
| 55 | 14 512 | 16 | 0 | 8 (3537) | 9 | 10 | 8 | 40 | 81 | 12.4 min | énergie | cailloux, arbres |
| 60 | 16 042 | 16 | 0 | 8 (3762) | 9 | 10 | 8 | 40 | 68 | 12.1 min | énergie | cailloux, arbres |
| 65 | 17 320 | 16 | 0 | 8 (4110) | 9 | 10 | 8 | 40 | 39 | 9.4 min | énergie | cailloux, arbres |
| 70 | 19 350 | 16 | 0 | 8 (4370) | 9 | 10 | 8 | 40 | 73 | 12.2 min | énergie | cailloux, arbres |
| 75 | 20 857 | 16 | 0 | 8 (4593) | 9 | 10 | 8 | 40 | 81 | 12.4 min | temps | cailloux |
| 80 | 22 046 | 16 | 0 | 9 (4875) | 9 | 10 | 8 | 40 | 36 | 9.4 min | temps | arbres, cailloux |
| 85 | 23 822 | 16 | 0 | 9 (5195) | 9 | 10 | 8 | 40 | 63 | 12.1 min | énergie | cailloux, arbres |
| 90 | 25 691 | 16 | 0 | 9 (5414) | 9 | 10 | 8 | 40 | 68 | 12.3 min | énergie | cailloux, arbres |
| 95 | 26 785 | 16 | 0 | 9 (5761) | 10 | 10 | 8 | 40 | 10 | 9.4 min | temps | cailloux, arbres |
| 100 | 28 349 | 16 | 0 | 9 (6019) | 10 | 10 | 8 | 40 | 68 | 12.3 min | énergie | cailloux, arbres |
| 105 | 29 892 | 16 | 0 | 9 (6236) | 10 | 10 | 8 | 40 | 73 | 12.4 min | énergie | cailloux, arbres |
| 110 | 31 007 | 16 | 0 | 10 (6516) | 10 | 10 | 8 | 40 | 34 | 9.4 min | temps | arbres, cailloux |
| 115 | 32 448 | 16 | 0 | 10 (6840) | 10 | 10 | 8 | 40 | 58 | 12.2 min | énergie | cailloux, arbres |
| 120 | 34 333 | 16 | 0 | 10 (7058) | 10 | 10 | 8 | 40 | 70 | 12.5 min | énergie | cailloux, arbres |

## Où régler

| Réglage | Fichier |
|---|---|
| Durée d'une journée (`MS_PER_MIN`), délai entre deux coups (`HIT_MS`) | src/config.js |
| Courbe de niveaux (`LEVELS`), XP par action / quête (`XP`) | src/systems/level.js |
| Compétences : XP par niveau (`MINING_XP`), gains (`MINING_GAIN`, `WOOD_GAIN`), niveaux requis (`NEED`), énergie par coup (`energyCost`) | src/data/tools.js |
| Coups pour un arbre / un caillou (`TREE_HP`, `ROCK_HPS`), filons (`VEINS`, `VEIN_HP`, `VEIN_ORE`) | src/world/map.js, src/data/nature.js |
| Bois par arbre, souches, repousse (`TREE_KINDS`, `STUMP_*`, `TREE_GROW_DAYS`) | src/data/forest.js |
| Carrière (`NATURE.carriere`), gros cailloux (`BORDER_*`) | src/data/nature.js, src/systems/quarry.js |
| Réparations (`REPAIRS`, `REPAIR_STEP`, `REPAIR_ENERGY`) | src/data/repairs.js, src/systems/repair.js |
| Prix (`ITEMS[id].p`, `.buy`), cultures (`CROPS`), graines offertes (`SEED_GIFT`), étal (`STAND_CAP`, `PRICE_STEPS`) | src/data/items.js, src/data/crops.js, src/systems/mail.js, src/systems/stand.js |
| Hypothèses du joueur-type (`P`) | tools/simulate.mjs |
