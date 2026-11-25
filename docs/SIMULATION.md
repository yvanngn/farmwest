# Simulation de Farmwest

Générée par `node tools/simulate.mjs 120 12345 --profil=moyen` (version 0.2.0). Un joueur-type joue 120 jours de jeu en accéléré ;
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
| 7 | 0 h 59 | Niveau 3 (438 XP) | 3 | 500 $ |
| 7 | 0 h 59 | Grange rafistolée (pelle) — fin de « Premiers pas » | 3 | 500 $ |
| 8 | 1 h 06 | Courrier du niveau 3 : 20 graines de blé | 3 | 500 $ |
| 8 | 1 h 06 | Premier carré bêché | 3 | 500 $ |
| 8 | 1 h 06 | Premières graines semées | 3 | 500 $ |
| 9 | 1 h 15 | Première récolte de blé | 3 | 500 $ |
| 9 | 1 h 17 | Bûcheron niveau 5 | 3 | 500 $ |
| 9 | 1 h 19 | Cabane agrandie | 3 | 500 $ |
| 10 | 1 h 27 | Minage niveau 6 | 3 | 712 $ |
| 10 | 1 h 29 | Lit (plan 80 $) | 3 | 632 $ |
| 12 | 1 h 47 | Coffre (plan 60 $) | 3 | 976 $ |
| 12 | 1 h 47 | Premier filon de cuivre cassé | 3 | 976 $ |
| 12 | 1 h 49 | Niveau 4 (778 XP) | 4 | 976 $ |
| 12 | 1 h 49 | Première confiture (chaudron dès le jour 2) | 4 | 976 $ |
| 12 | 1 h 49 | Premier filon de fer cassé | 4 | 976 $ |
| 12 | 1 h 50 | Premier filon de zinc cassé | 4 | 976 $ |
| 12 | 1 h 53 | Premier pain cuit et mangé | 4 | 876 $ |
| 13 | 1 h 58 | Bûcheron niveau 6 | 4 | 1 022 $ |
| 15 | 2 h 31 | Minage niveau 7 | 4 | 1 513 $ |
| 16 | 2 h 40 | Niveau 5 (1100 XP) | 5 | 1 965 $ |
| 16 | 2 h 42 | Bûcheron niveau 7 | 5 | 1 905 $ |
| 17 | 2 h 55 | Forêt ouverte (arbre tombé abattu) | 5 | 2 222 $ |
| 22 | 3 h 46 | Minage niveau 8 | 5 | 4 399 $ |
| 24 | 4 h 10 | Premier filon de nickel cassé | 5 | 5 185 $ |
| 24 | 4 h 13 | Niveau 6 (1601 XP) | 6 | 5 185 $ |
| 24 | 4 h 19 | Bûcheron niveau 8 | 6 | 5 065 $ |
| 28 | 4 h 58 | Premier filon de cobalt cassé | 6 | 7 073 $ |
| 33 | 6 h 07 | Bûcheron niveau 9 | 6 | 8 478 $ |
| 35 | 6 h 25 | Niveau 7 (2350 XP) | 7 | 9 026 $ |
| 41 | 7 h 27 | Minage niveau 9 | 7 | 11 077 $ |
| 49 | 9 h 00 | Bûcheron niveau 10 | 7 | 13 860 $ |
| 52 | 9 h 31 | Niveau 8 (3304 XP) | 8 | 14 842 $ |
| 73 | 13 h 34 | Niveau 9 (4603 XP) | 9 | 21 070 $ |
| 95 | 17 h 40 | Minage niveau 10 | 9 | 27 358 $ |
| 103 | 19 h 07 | Niveau 10 (6300 XP) | 10 | 29 390 $ |
| 114 | 21 h 09 | Premier filon d'argent cassé | 10 | 32 345 $ |

## Niveaux

| Niveau | XP nécessaire | Atteint le jour | Minage atteint le jour | Bûcheron atteint le jour |
|---|---|---|---|---|
| 1 | 30 | 1 | 1 | 1 |
| 2 | 160 | 2 | 1 | 1 |
| 3 | 420 | 7 | 1 | 1 |
| 4 | 700 | 12 | 2 | 4 |
| 5 | 1100 | 16 | 4 | 9 |
| 6 | 1600 | 24 | 10 | 13 |
| 7 | 2350 | 35 | 15 | 16 |
| 8 | 3300 | 52 | 22 | 24 |
| 9 | 4600 | 73 | 41 | 33 |
| 10 | 6300 | 103 | 95 | 49 |

## Économie

| Vendu | $ | Part |
|---|---|---|
| Blé | 20 509 | 42 % |
| Bois | 16 448 | 33 % |
| Paille | 2 724 | 6 % |
| Minerai de cobalt | 2 235 | 5 % |
| Minerai de fer | 2 160 | 4 % |
| Pierre | 1 849 | 4 % |
| Minerai de cuivre | 1 464 | 3 % |
| Minerai de zinc | 870 | 2 % |
| Minerai de nickel | 735 | 1 % |
| Minerai d'argent | 405 | 1 % |

- Blé : un carré rend 2 blés (6 $) + 3 pailles (1 $) = 5 objets à vendre ; la graine coûte 5 $. L'étal (façon Hay Day, 25/11) vend tout, 10 objets à la fois ; le prix choisi ne décide que du délai (× 0,75 → 10 min, × 1,5 → 1 h, × 3,5 → la nuit). Le champ suit ce qu'on peut écouler (8 carrés à la fin).
- Dépensé : graines 4 420 $, plans 180 $. Cuisine : 10 920 $ de farine, 2 912 PV rendus. Ventes à l'étal : 28 361 $ (1 700 objets). Surplus revendu aux marchands (× 0.2) : 21 127 $. Fin : 34 378 $, stock invendu 40 objets, niveau 10 (7296 XP), minage 10, bûcheron 10.

## Goulets

- Journées finies par manque d'**énergie** : 111 ; par manque de **temps** : 9.
- Journées où il a manqué : de l'argent 0, des cailloux 93, des arbres 62.

## Constats automatiques

- « Premiers pas » se termine le jour 7 ; la pierre est le frein (12 cailloux par jour à la carrière une fois vidée).
- La forêt s'ouvre le jour 17 (bûcheron 3). Filons : de cuivre niv. 3 → jour 12, de zinc niv. 4 → jour 12, de fer niv. 5 → jour 12, de cobalt niv. 6 → jour 28, de nickel niv. 7 → jour 24, d'argent niv. 8 → jour 114, d'or niv. 10 → jour —.
- Revenus : blé et paille 47 %, bois et pierres 37 %, minerais 16 %. Étal : 57 % des ventes (10 objets par passage ; 1 passage(s) en journée à × 1,5, 0 rapide(s) à × 0,75, 1 le soir à × 3,5) ; le reste part aux marchands.
- Niveau 10 : jour 103 ; compétences au plus 10.

## Jour par jour

| Jour | Argent | Bois | Pierres | Niveau (XP) | Minage | Bûcheron | Champ | Stock | Énergie | Temps joué | Fin | Manques |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 500 | 39 | 13 | 1 (116) | 3 | 3 | 0 | 0 | 96 | 9.4 min | énergie |  |
| 2 | 500 | 10 | 18 | 2 (250) | 4 | 3 | 0 | 0 | 99 | 9.4 min | énergie |  |
| 3 | 500 | 11 | 7 | 2 (280) | 4 | 3 | 0 | 0 | 100 | 9.4 min | énergie |  |
| 4 | 500 | 39 | 24 | 2 (302) | 5 | 4 | 0 | 0 | 99 | 9.4 min | énergie |  |
| 5 | 500 | 66 | 40 | 2 (323) | 5 | 4 | 0 | 0 | 95 | 9.4 min | énergie |  |
| 6 | 500 | 94 | 57 | 2 (345) | 5 | 4 | 0 | 0 | 99 | 9.4 min | énergie |  |
| 7 | 500 | 21 | 8 | 3 (449) | 5 | 4 | 0 | 0 | 95 | 9.4 min | énergie |  |
| 8 | 500 | 54 | 21 | 3 (492) | 5 | 4 | 8 | 0 | 98 | 9.4 min | énergie |  |
| 9 | 500 | 7 | 2 | 3 (541) | 5 | 5 | 8 | 20 | 98 | 9.4 min | énergie |  |
| 10 | 632 | 7 | 2 | 3 (597) | 6 | 5 | 8 | 40 | 98 | 9.4 min | énergie |  |
| 11 | 844 | 51 | 13 | 3 (616) | 6 | 5 | 8 | 40 | 95 | 9.4 min | énergie |  |
| 12 | 972 | 4 | 0 | 4 (829) | 6 | 5 | 8 | 40 | 86 | 12.4 min | temps |  |
| 13 | 1 106 | 4 | 0 | 4 (906) | 6 | 6 | 8 | 40 | 100 | 12 min | énergie |  |
| 14 | 1 513 | 4 | 0 | 4 (981) | 6 | 6 | 8 | 40 | 99 | 11.9 min | énergie |  |
| 15 | 1 702 | 4 | 0 | 4 (1053) | 7 | 6 | 8 | 40 | 99 | 12.5 min | énergie |  |
| 16 | 2 082 | 4 | 0 | 5 (1119) | 7 | 7 | 8 | 40 | 96 | 12 min | énergie | arbres |
| 17 | 2 358 | 16 | 0 | 5 (1182) | 7 | 7 | 8 | 40 | 95 | 11.9 min | énergie | arbres |
| 18 | 2 675 | 16 | 0 | 5 (1248) | 7 | 7 | 8 | 40 | 96 | 12 min | énergie |  |
| 19 | 2 992 | 16 | 0 | 5 (1314) | 7 | 7 | 8 | 40 | 96 | 12 min | énergie |  |
| 20 | 3 314 | 16 | 0 | 5 (1380) | 7 | 7 | 8 | 40 | 97 | 12.1 min | énergie |  |
| 21 | 3 992 | 16 | 0 | 5 (1446) | 7 | 7 | 8 | 40 | 97 | 12.1 min | énergie |  |
| 22 | 4 461 | 16 | 0 | 5 (1512) | 8 | 7 | 8 | 40 | 97 | 12.1 min | énergie |  |
| 23 | 4 925 | 16 | 0 | 5 (1578) | 8 | 7 | 8 | 40 | 96 | 12 min | énergie |  |
| 24 | 5 246 | 16 | 0 | 6 (1644) | 8 | 8 | 8 | 40 | 97 | 12.1 min | énergie |  |
| 25 | 6 235 | 16 | 0 | 6 (1710) | 8 | 8 | 8 | 40 | 96 | 12 min | énergie |  |
| 26 | 6 552 | 16 | 0 | 6 (1776) | 8 | 8 | 8 | 40 | 96 | 12 min | énergie |  |
| 27 | 6 869 | 16 | 0 | 6 (1842) | 8 | 8 | 8 | 40 | 96 | 12 min | énergie |  |
| 28 | 7 141 | 16 | 0 | 6 (1908) | 8 | 8 | 8 | 40 | 95 | 12.1 min | énergie | cailloux |
| 29 | 8 028 | 16 | 0 | 6 (1977) | 8 | 8 | 8 | 40 | 97 | 11.9 min | énergie | cailloux |
| 30 | 8 204 | 16 | 0 | 6 (2046) | 8 | 8 | 8 | 40 | 97 | 11.9 min | énergie | cailloux |
| 35 | 9 102 | 16 | 0 | 7 (2366) | 8 | 9 | 8 | 40 | 30 | 10.1 min | énergie | cailloux, arbres |
| 40 | 11 027 | 16 | 0 | 7 (2658) | 8 | 9 | 8 | 40 | 95 | 11.8 min | énergie | cailloux, arbres |
| 45 | 13 026 | 16 | 0 | 7 (2929) | 9 | 9 | 8 | 40 | 95 | 11.8 min | énergie | cailloux |
| 50 | 14 256 | 16 | 0 | 7 (3224) | 9 | 10 | 8 | 40 | 11 | 9.7 min | énergie | cailloux, arbres |
| 55 | 15 772 | 16 | 0 | 8 (3540) | 9 | 10 | 8 | 40 | 95 | 11.8 min | énergie | cailloux |
| 60 | 17 340 | 16 | 0 | 8 (3816) | 9 | 10 | 8 | 40 | 84 | 12.3 min | énergie | cailloux, arbres |
| 65 | 18 635 | 16 | 0 | 8 (4159) | 9 | 10 | 8 | 40 | 97 | 11.9 min | énergie | cailloux |
| 70 | 20 330 | 16 | 0 | 8 (4424) | 9 | 10 | 8 | 40 | 84 | 12.3 min | énergie | cailloux, arbres |
| 75 | 21 955 | 16 | 0 | 9 (4688) | 9 | 10 | 8 | 40 | 95 | 11.8 min | énergie | cailloux |
| 80 | 23 014 | 16 | 0 | 9 (5004) | 9 | 10 | 8 | 40 | 4 | 9.5 min | énergie | cailloux, arbres |
| 85 | 24 803 | 16 | 0 | 9 (5295) | 9 | 10 | 8 | 40 | 97 | 11.9 min | énergie | cailloux, arbres |
| 90 | 26 361 | 16 | 0 | 9 (5559) | 9 | 10 | 8 | 40 | 84 | 12.3 min | énergie | cailloux, arbres |
| 95 | 27 483 | 16 | 0 | 9 (5903) | 10 | 10 | 8 | 40 | 97 | 11.9 min | énergie | cailloux |
| 100 | 28 744 | 16 | 0 | 9 (6161) | 10 | 10 | 8 | 40 | 84 | 12.3 min | énergie | cailloux, arbres |
| 105 | 30 222 | 16 | 0 | 10 (6427) | 10 | 10 | 8 | 40 | 97 | 11.9 min | énergie | cailloux, arbres |
| 110 | 31 407 | 16 | 0 | 10 (6741) | 10 | 10 | 8 | 40 | 4 | 9.5 min | énergie | cailloux, arbres |
| 115 | 32 639 | 16 | 0 | 10 (7032) | 10 | 10 | 8 | 40 | 97 | 11.9 min | énergie | cailloux, arbres |
| 120 | 34 378 | 16 | 0 | 10 (7296) | 10 | 10 | 8 | 40 | 95 | 11.8 min | énergie | cailloux |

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
