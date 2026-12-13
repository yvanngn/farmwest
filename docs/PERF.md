# Performances téléphone — 2026-12-14T00:45 (v0.6.135)

Mesure : `node tools/perf.mjs` — Chrome sans écran, téléphone paysage 860 × 400 (densité 2,6), **processeur ralenti × 4**, 6 s au repos puis 6 s de marche par zone.
Lecture : **Script %** = part du temps passée dans le code du jeu : c'est le chiffre qui se transpose sur un vrai téléphone (plus bas = moins de chauffe et de batterie). **CPU %** = tout le travail du processeur principal ; ici, sans carte graphique, il compte aussi le dessin du canevas (fait par la carte graphique sur un téléphone) : il sert seulement à comparer deux mesures entre elles. **p95** = 95 % des images arrivent en moins de ce délai (ms). **À-coups** = images à plus de 100 ms. Le jeu vise 20 images/s au repos (50 ms) et 45 en mouvement au doigt.

- Chargement : 12.9 s jusqu'à la partie lancée, 482 fichiers, 21.5 Mo (sans cache).
- Au repos : **script 16 %** (+4 depuis le 2026-12-04T12:48, v0.6.25), CPU 94 %, p95 75 ms.
- En marche : **script 17 %** (+4 depuis le 2026-12-04T12:48, v0.6.25), CPU 95 %, p95 72 ms.
- Mémoire JavaScript en fin de mesure : 19 Mo. Erreurs JavaScript : 0.

| Zone | Repos script % | Repos p95 | Marche script % | Marche CPU % | dont mise en page | Marche p95 | Pire image | À-coups | Tâches longues | Nœuds DOM |
|---|---|---|---|---|---|---|---|---|---|---|
| dedale | 19 | 67 | **19** | 84 | 3 | 50 | 83 | 0 | 13 | 1503 |
| farm | 18 | 100 | **18** | 96 | 1 | 67 | 83 | 0 | 43 | 1135 |
| town | 16 | 67 | **17** | 95 | 2 | 67 | 100 | 0 | 53 | 1110 |
| carriere | 16 | 67 | **17** | 98 | 2 | 83 | 100 | 0 | 52 | 1248 |
| port | 15 | 67 | **17** | 96 | 2 | 67 | 83 | 0 | 51 | 1587 |
| rondpoint | 14 | 83 | **16** | 97 | 2 | 83 | 83 | 0 | 74 | 1354 |
| foret | 15 | 100 | **16** | 99 | 1 | 100 | 117 | 3 | 71 | 1691 |
| place | 13 | 83 | **15** | 97 | 2 | 67 | 117 | 1 | 52 | 1398 |
| quartier | 13 | 50 | **15** | 95 | 2 | 67 | 83 | 0 | 37 | 1341 |
| plage | 16 | 67 | **15** | 94 | 2 | 67 | 100 | 0 | 31 | 1312 |

Historique des mesures : `docs/perf/` (une par lancement, pour comparer avant / après une optimisation).
