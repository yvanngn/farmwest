# Performances téléphone — 2026-12-14T07:45 (v0.6.139)

Mesure : `node tools/perf.mjs` — Chrome sans écran, téléphone paysage 860 × 400 (densité 2,6), **processeur ralenti × 4**, 6 s au repos puis 6 s de marche par zone.
Lecture : **Script %** = part du temps passée dans le code du jeu : c'est le chiffre qui se transpose sur un vrai téléphone (plus bas = moins de chauffe et de batterie). **CPU %** = tout le travail du processeur principal ; ici, sans carte graphique, il compte aussi le dessin du canevas (fait par la carte graphique sur un téléphone) : il sert seulement à comparer deux mesures entre elles. **p95** = 95 % des images arrivent en moins de ce délai (ms). **À-coups** = images à plus de 100 ms. Le jeu vise 20 images/s au repos (50 ms) et 45 en mouvement au doigt.

- Chargement : 13.0 s jusqu'à la partie lancée, 484 fichiers, 21.6 Mo (sans cache).
- Au repos : **script 18 %** (+2 depuis le 2026-12-14T00:45, v0.6.135), CPU 93 %, p95 65 ms.
- En marche : **script 18 %** (+1 depuis le 2026-12-14T00:45, v0.6.135), CPU 94 %, p95 62 ms.
- Mémoire JavaScript en fin de mesure : 16 Mo. Erreurs JavaScript : 0.

| Zone | Repos script % | Repos p95 | Marche script % | Marche CPU % | dont mise en page | Marche p95 | Pire image | À-coups | Tâches longues | Nœuds DOM |
|---|---|---|---|---|---|---|---|---|---|---|
| farm | 21 | 67 | **20** | 96 | 2 | 67 | 83 | 0 | 36 | 1171 |
| town | 18 | 50 | **19** | 95 | 2 | 50 | 67 | 0 | 22 | 1350 |
| carriere | 19 | 83 | **19** | 96 | 2 | 67 | 83 | 0 | 31 | 1258 |
| dedale | 18 | 33 | **18** | 80 | 3 | 33 | 67 | 0 | 3 | 1509 |
| foret | 17 | 83 | **18** | 98 | 1 | 83 | 133 | 1 | 71 | 1721 |
| plage | 18 | 67 | **18** | 93 | 2 | 50 | 100 | 0 | 21 | 1324 |
| port | 18 | 67 | **18** | 95 | 2 | 50 | 83 | 0 | 30 | 1605 |
| rondpoint | 17 | 67 | **16** | 98 | 2 | 83 | 83 | 0 | 55 | 1318 |
| quartier | 17 | 67 | **16** | 95 | 2 | 67 | 83 | 0 | 39 | 1290 |
| place | 14 | 67 | **15** | 96 | 2 | 67 | 100 | 1 | 43 | 1229 |

Historique des mesures : `docs/perf/` (une par lancement, pour comparer avant / après une optimisation).
