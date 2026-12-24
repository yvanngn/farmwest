# Performances téléphone — 2026-12-24T23:41 (v0.6.265)

Mesure : `node tools/perf.mjs` — Chrome sans écran, téléphone paysage 860 × 400 (densité 2,6), **processeur ralenti × 4**, 6 s au repos puis 6 s de marche par zone.
Lecture : **Script %** = part du temps passée dans le code du jeu : c'est le chiffre qui se transpose sur un vrai téléphone (plus bas = moins de chauffe et de batterie). **CPU %** = tout le travail du processeur principal ; ici, sans carte graphique, il compte aussi le dessin du canevas (fait par la carte graphique sur un téléphone) : il sert seulement à comparer deux mesures entre elles. **p95** = 95 % des images arrivent en moins de ce délai (ms). **À-coups** = images à plus de 100 ms. Le jeu vise 20 images/s au repos (50 ms) et 45 en mouvement au doigt.

- Chargement : 13.1 s jusqu'à la partie lancée, 672 fichiers, 24.7 Mo (sans cache).
- Au repos : **script 19 %** (+2 depuis le 2026-12-14T07:56, v0.6.140), CPU 97 %, p95 88 ms.
- En marche : **script 19 %** (+2 depuis le 2026-12-14T07:56, v0.6.140), CPU 98 %, p95 92 ms.
- Mémoire JavaScript en fin de mesure : 22 Mo. Erreurs JavaScript : 0.

| Zone | Repos script % | Repos p95 | Marche script % | Marche CPU % | dont mise en page | Marche p95 | Pire image | À-coups | Tâches longues | Nœuds DOM |
|---|---|---|---|---|---|---|---|---|---|---|
| dedale | 23 | 50 | **26** | 89 | 3 | 50 | 83 | 0 | 14 | 1652 |
| farm | 21 | 100 | **20** | 99 | 2 | 83 | 100 | 0 | 80 | 1409 |
| port | 19 | 83 | **20** | 99 | 2 | 83 | 83 | 0 | 66 | 1423 |
| town | 20 | 83 | **19** | 99 | 2 | 83 | 100 | 0 | 82 | 1387 |
| carriere | 19 | 100 | **19** | 99 | 2 | 100 | 117 | 5 | 76 | 1316 |
| plage | 18 | 83 | **19** | 99 | 3 | 83 | 100 | 1 | 73 | 1565 |
| quartier | 20 | 83 | **17** | 98 | 2 | 83 | 100 | 0 | 83 | 1365 |
| rondpoint | 15 | 100 | **16** | 99 | 2 | 133 | 133 | 21 | 69 | 1247 |
| foret | 16 | 117 | **16** | 100 | 2 | 117 | 133 | 9 | 74 | 1325 |
| place | 16 | 83 | **15** | 99 | 2 | 100 | 133 | 4 | 78 | 1255 |

Historique des mesures : `docs/perf/` (une par lancement, pour comparer avant / après une optimisation).
