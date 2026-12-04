# Zones : chemins et heures (chantier 4, lot U3)

Généré par `node tools/zones.mjs` le 04/12/2026 : 61 zones, 4 heures chacune (8 h, 13 h, 19 h, 23 h), grand téléphone en paysage ; captures dans `sorties/zones/`.
Chemins calculés avec la grille de collisions du jeu (celle du joueur), depuis l'arrivée dans la zone, en mode test (passages ouverts).

## Problèmes

Aucun.

## Fermés exprès (attendu)

- **foret** → gforet : gros arbre à abattre (grande forêt)
- **grange** 32 cases sur 74 : planches (hache) et éboulis (pioche) à casser : la suite des tunnels

## Toutes les zones

| Zone | Cases atteintes / libres | Sorties | Habitants vus | Nuit (23 h) |
|---|---|---|---|---|
| farm | 2387 / 2666 | 12 / 14 | 0 | 73 |
| golgolas | 438 / 438 | 4 / 4 | 1 | 74 |
| gare | 220 / 234 | 8 / 8 | 0 | 54 |
| rondpoint | 334 / 334 | 12 / 12 | 0 | 55 |
| ranch | 944 / 956 | 11 / 11 | 14 | 61 |
| remy | 20 / 20 | 1 / 1 | 1 | 39 |
| resto | 38 / 38 | 1 / 1 | 1 | 40 |
| rouky | 21 / 21 | 1 / 1 | 1 | 39 |
| ranch_maison | 203 / 203 | 3 / 3 | 1 | 48 |
| ranch_etage | 86 / 100 | 2 / 2 | 0 | 44 |
| manu_cache | 11 / 11 | 1 / 1 | 0 | 37 |
| port | 334 / 334 | 2 / 2 | 0 | 52 |
| montagne | 186 / 187 | 8 / 8 | 0 | 73 |
| plage | 1002 / 1002 | 9 / 9 | 0 | 71 |
| town | 3823 / 3823 | 14 / 14 | 3 | 69 |
| house | 42 / 42 | 1 / 1 | 0 | 41 |
| maison | 90 / 90 | 1 / 1 | 0 | 44 |
| coop | 24 / 24 | 1 / 1 | 0 | 40 |
| parc | 546 / 546 | 2 / 2 | 0 | 61 |
| foret | 265 / 267 | 2 / 3 | 0 | 47 |
| wild | 317 / 335 | 4 / 4 | 0 | 37 |
| grange | 32 / 74 | 1 / 1 | 0 | 35 |
| franck | 24 / 24 | 1 / 1 | 1 | 38 |
| clinique | 49 / 49 | 1 / 1 | 1 | 45 |
| hailey | 22 / 22 | 1 / 1 | 1 | 40 |
| dedale | 1913 / 1914 | 1 / 1 | 0 | 98 |
| carriere_haut | 626 / 960 | 6 / 6 | 0 | 61 |
| carriere | 1024 / 1033 | 3 / 3 | 1 | 59 |
| place | 366 / 366 | 16 / 16 | 1 | 80 |
| bar | 76 / 76 | 1 / 1 | 2 | 43 |
| ed | 21 / 21 | 2 / 2 | 2 | 38 |
| ed_etage | 20 / 20 | 1 / 1 | 1 | 39 |
| myst | 20 / 20 | 1 / 1 | 0 | 37 |
| sara | 22 / 22 | 2 / 2 | 1 | 40 |
| luna | 20 / 20 | 1 / 1 | 1 | 39 |
| quartier | 944 / 944 | 18 / 18 | 4 | 58 |
| pigsty | 20 / 20 | 1 / 1 | 0 | 39 |
| barn | 46 / 46 | 1 / 1 | 0 | 42 |
| route | 546 / 546 | 8 / 8 | 0 | 55 |
| musee | 551 / 551 | 18 / 18 | 0 | 61 |
| voyage | 3944 / 3944 | 0 / 0 | 0 | 57 |
| musee_int | 84 / 84 | 2 / 2 | 1 | 47 |
| zoo | 416 / 548 | 4 / 4 | 0 | 55 |
| route_ville | 298 / 298 | 8 / 8 | 0 | 52 |
| route_plage | 330 / 330 | 8 / 8 | 0 | 48 |
| shop_forge | 13 / 21 | 2 / 2 | 1 | 39 |
| shop_market | 16 / 22 | 2 / 2 | 0 | 39 |
| shop_general | 16 / 22 | 2 / 2 | 1 | 39 |
| shop_library | 16 / 20 | 2 / 2 | 2 | 39 |
| shop_sheriff | 22 / 22 | 2 / 2 | 1 | 39 |
| shop_carpenter | 16 / 22 | 2 / 2 | 1 | 39 |
| shop_animals | 16 / 22 | 2 / 2 | 1 | 39 |
| shop_bakery | 16 / 22 | 2 / 2 | 1 | 39 |
| shop_butcher | 16 / 22 | 2 / 2 | 1 | 39 |
| shop_fishmonger | 16 / 22 | 2 / 2 | 1 | 39 |
| shop_bank | 16 / 22 | 2 / 2 | 0 | 39 |
| shop_post | 16 / 22 | 2 / 2 | 0 | 39 |
| shop_prison | 16 / 16 | 2 / 2 | 0 | 39 |
| shop_mairie | 18 / 22 | 2 / 2 | 1 | 39 |
| shop_gare | 24 / 24 | 2 / 2 | 0 | 39 |
| gforet | 1746 / 1776 | 3 / 3 | 0 | 54 |
