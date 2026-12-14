# Performances téléphone — 2026-12-14T07:56 (v0.6.140)

Mesure : `node tools/perf.mjs` — Chrome sans écran, téléphone paysage 860 × 400 (densité 2,6), **processeur ralenti × 4**, 6 s au repos puis 6 s de marche par zone.
Lecture : **Script %** = part du temps passée dans le code du jeu : c'est le chiffre qui se transpose sur un vrai téléphone (plus bas = moins de chauffe et de batterie). **CPU %** = tout le travail du processeur principal ; ici, sans carte graphique, il compte aussi le dessin du canevas (fait par la carte graphique sur un téléphone) : il sert seulement à comparer deux mesures entre elles. **p95** = 95 % des images arrivent en moins de ce délai (ms). **À-coups** = images à plus de 100 ms. Le jeu vise 20 images/s au repos (50 ms) et 45 en mouvement au doigt.

- Chargement : 12.9 s jusqu'à la partie lancée, 484 fichiers, 21.6 Mo (sans cache).
- Au repos : **script 17 %** (-1 depuis le 2026-12-14T07:45, v0.6.139), CPU 93 %, p95 63 ms.
- En marche : **script 17 %** (-1 depuis le 2026-12-14T07:45, v0.6.139), CPU 95 %, p95 58 ms.
- Mémoire JavaScript en fin de mesure : 17 Mo. Erreurs JavaScript : 0.

| Zone | Repos script % | Repos p95 | Marche script % | Marche CPU % | dont mise en page | Marche p95 | Pire image | À-coups | Tâches longues | Nœuds DOM |
|---|---|---|---|---|---|---|---|---|---|---|
| farm | 19 | 67 | **19** | 96 | 1 | 50 | 83 | 0 | 28 | 1151 |
| dedale | 16 | 33 | **19** | 80 | 3 | 33 | 50 | 0 | 1 | 1544 |
| carriere | 19 | 83 | **18** | 98 | 2 | 67 | 83 | 0 | 61 | 1258 |
| quartier | 16 | 50 | **17** | 94 | 2 | 50 | 67 | 0 | 22 | 1303 |
| plage | 17 | 67 | **17** | 96 | 2 | 67 | 83 | 0 | 37 | 1482 |
| port | 17 | 67 | **17** | 96 | 2 | 67 | 83 | 0 | 41 | 1330 |
| town | 16 | 50 | **16** | 94 | 2 | 50 | 83 | 0 | 15 | 1344 |
| foret | 17 | 83 | **16** | 100 | 1 | 83 | 100 | 0 | 89 | 1204 |
| place | 15 | 67 | **15** | 96 | 2 | 67 | 117 | 1 | 45 | 1223 |
| rondpoint | 16 | 67 | **15** | 96 | 2 | 50 | 67 | 0 | 30 | 1276 |

Historique des mesures : `docs/perf/` (une par lancement, pour comparer avant / après une optimisation).
