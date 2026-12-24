# Zones : chemins et heures (chantier 4, lot U3)

Généré par `node tools/zones.mjs` le 24/12/2026 : 78 zones, 4 heures chacune (8 h, 13 h, 19 h, 23 h), grand téléphone en paysage ; captures dans `sorties/zones/`.
Chemins calculés avec la grille de collisions du jeu (celle du joueur), depuis l'arrivée dans la zone, en mode test (passages ouverts).

## Problèmes

| Gravité | Zone | Problème |
|---|---|---|
| ●●● | farm | sortie inatteignable à pied : → edge:E |
| ● | bar | nuit très sombre à 23 h (luminosité 5 / 255) |

## Fermés exprès (attendu)

- **foret** → gforet : gros arbre à abattre (grande forêt)
- **grange** 128 cases sur 296 : planches (hache) et éboulis (pioche) à casser : la suite des tunnels

## Toutes les zones

| Zone | Cases atteintes / libres | Sorties | Habitants vus | Nuit (23 h) |
|---|---|---|---|---|
| farm | 2468 / 2726 | 11 / 14 | 0 | 93 |
| golgolas | 438 / 438 | 4 / 4 | 1 | 73 |
| gare | 220 / 234 | 8 / 8 | 1 | 88 |
| rondpoint | 348 / 348 | 16 / 16 | 0 | 103 |
| ranch | 918 / 930 | 11 / 11 | 9 | 109 |
| ecole | 496 / 496 | 4 / 4 | 0 | 75 |
| lilly | 572 / 572 | 2 / 2 | 1 | 80 |
| buisson | 44 / 44 | 2 / 2 | 0 | 57 |
| lony | 460 / 460 | 2 / 2 | 0 | 74 |
| remy | 572 / 572 | 2 / 2 | 0 | 79 |
| resto | 484 / 484 | 4 / 4 | 0 | 80 |
| rouky | 84 / 84 | 2 / 2 | 0 | 68 |
| ranch_maison | 818 / 818 | 4 / 4 | 0 | 76 |
| ranch_etage | 350 / 406 | 2 / 2 | 0 | 65 |
| manu_cache | 47 / 47 | 2 / 2 | 0 | 49 |
| cave_melodie | 50 / 50 | 2 / 2 | 0 | 47 |
| port | 334 / 334 | 2 / 2 | 0 | 89 |
| montagne | 541 / 541 | 16 / 16 | 0 | 149 |
| plage | 998 / 998 | 9 / 9 | 1 | 134 |
| town | 6297 / 6408 | 27 / 27 | 3 | 127 |
| house | 192 / 192 | 2 / 2 | 0 | 54 |
| maison | 396 / 396 | 2 / 2 | 0 | 67 |
| coop | 96 / 96 | 2 / 2 | 0 | 92 |
| parc | 546 / 546 | 2 / 2 | 0 | 110 |
| foret | 267 / 268 | 2 / 3 | 0 | 78 |
| wild | 529 / 529 | 6 / 6 | 0 | 57 |
| grange | 128 / 296 | 2 / 2 | 0 | 61 |
| franck | 460 / 460 | 2 / 2 | 1 | 69 |
| clinique | 472 / 472 | 4 / 4 | 1 | 104 |
| hailey | 460 / 460 | 2 / 2 | 0 | 87 |
| dedale | 1913 / 1913 | 1 / 1 | 0 | 98 |
| clairiere | 428 / 433 | 7 / 7 | 0 | 93 |
| sentier | 339 / 339 | 9 / 9 | 0 | 91 |
| cimetiere | 708 / 708 | 3 / 3 | 0 | 102 |
| carriere_haut | 633 / 960 | 6 / 6 | 0 | 100 |
| carriere | 915 / 932 | 3 / 3 | 1 | 89 |
| place | 367 / 367 | 14 / 14 | 0 | 98 |
| bar | 728 / 728 | 2 / 2 | 0 | 5 |
| ed | 87 / 87 | 3 / 3 | 1 | 69 |
| ed_etage | 83 / 83 | 1 / 1 | 1 | 74 |
| myst | 480 / 480 | 2 / 2 | 0 | 55 |
| sara | 480 / 480 | 2 / 2 | 1 | 87 |
| luna | 480 / 480 | 2 / 2 | 1 | 86 |
| quartier | 930 / 930 | 21 / 21 | 6 | 102 |
| pigsty | 80 / 80 | 2 / 2 | 0 | 81 |
| barn | 184 / 184 | 2 / 2 | 0 | 59 |
| route | 546 / 546 | 8 / 8 | 0 | 97 |
| musee | 511 / 511 | 16 / 16 | 0 | 108 |
| voyage | 3944 / 3944 | 0 / 0 | 0 | 99 |
| musee_int | 336 / 336 | 4 / 4 | 1 | 71 |
| zoo | 374 / 518 | 4 / 4 | 0 | 96 |
| mont_sentier | 1731 / 1731 | 14 / 14 | 0 | 136 |
| mont_prairie | 1771 / 1771 | 4 / 4 | 0 | 133 |
| mont_grottes | 1240 / 1371 | 4 / 4 | 0 | 132 |
| mont_cache | 338 / 355 | 4 / 4 | 0 | 109 |
| route_ville | 298 / 298 | 8 / 8 | 0 | 90 |
| route_plage | 330 / 330 | 8 / 8 | 0 | 79 |
| shop_forge | 412 / 416 | 4 / 4 | 0 | 75 |
| shop_market | 464 / 464 | 4 / 4 | 0 | 78 |
| shop_general | 464 / 464 | 4 / 4 | 1 | 77 |
| shop_library | 448 / 448 | 4 / 4 | 1 | 80 |
| shop_sheriff | 440 / 440 | 4 / 4 | 0 | 78 |
| shop_carpenter | 508 / 508 | 4 / 4 | 0 | 81 |
| shop_animals | 468 / 468 | 4 / 4 | 0 | 79 |
| shop_bakery | 456 / 456 | 4 / 4 | 1 | 78 |
| shop_butcher | 400 / 400 | 4 / 4 | 1 | 76 |
| shop_fishmonger | 508 / 508 | 4 / 4 | 1 | 82 |
| shop_bank | 456 / 456 | 4 / 4 | 0 | 73 |
| shop_post | 460 / 460 | 4 / 4 | 0 | 73 |
| shop_prison | 428 / 428 | 4 / 4 | 0 | 73 |
| shop_mairie | 408 / 408 | 4 / 4 | 0 | 74 |
| shop_gare | 472 / 472 | 4 / 4 | 0 | 80 |
| gforet | 1752 / 1776 | 3 / 3 | 0 | 90 |
| route_est | 333 / 333 | 8 / 8 | 0 | 94 |
| grotte_clairiere | 270 / 270 | 2 / 2 | 0 | 82 |
| tour_merlin | 96 / 96 | 2 / 2 | 1 | 57 |
| foyer_a | 480 / 480 | 2 / 2 | 0 | 76 |
| foyer_b | 480 / 480 | 2 / 2 | 0 | 76 |
