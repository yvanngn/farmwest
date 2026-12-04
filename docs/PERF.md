# Performances téléphone — 2026-12-04T10:03 (v0.6.23)

Mesure : `node tools/perf.mjs` — Chrome sans écran, téléphone paysage 860 × 400 (densité 2,6), **processeur ralenti × 4**, 6 s au repos puis 6 s de marche par zone.
Lecture : **Script %** = part du temps passée dans le code du jeu : c'est le chiffre qui se transpose sur un vrai téléphone (plus bas = moins de chauffe et de batterie). **CPU %** = tout le travail du processeur principal ; ici, sans carte graphique, il compte aussi le dessin du canevas (fait par la carte graphique sur un téléphone) : il sert seulement à comparer deux mesures entre elles. **p95** = 95 % des images arrivent en moins de ce délai (ms). **À-coups** = images à plus de 100 ms. Le jeu vise 20 images/s au repos (50 ms) et 45 en mouvement au doigt.

- Chargement : 12.9 s jusqu'à la partie lancée, 701 fichiers, 66.7 Mo (sans cache).
- Au repos : **script 13 %**, CPU 91 %, p95 60 ms.
- En marche : **script 13 %**, CPU 94 %, p95 58 ms.
- Mémoire JavaScript en fin de mesure : 12 Mo. Erreurs JavaScript : 0.

| Zone | Repos script % | Repos p95 | Marche script % | Marche CPU % | dont mise en page | Marche p95 | Pire image | À-coups | Tâches longues | Nœuds DOM |
|---|---|---|---|---|---|---|---|---|---|---|
| foret | 17 | 83 | **17** | 98 | 1 | 83 | 100 | 0 | 79 | 1196 |
| farm | 16 | 67 | **15** | 97 | 2 | 67 | 67 | 0 | 49 | 1268 |
| town | 14 | 50 | **15** | 98 | 3 | 67 | 83 | 0 | 41 | 1240 |
| dedale | 12 | 33 | **15** | 79 | 3 | 33 | 50 | 0 | 3 | 1503 |
| carriere | 16 | 67 | **14** | 96 | 2 | 67 | 83 | 0 | 38 | 1222 |
| place | 12 | 67 | **12** | 97 | 2 | 50 | 67 | 0 | 29 | 1210 |
| port | 11 | 50 | **12** | 93 | 2 | 50 | 67 | 0 | 10 | 1560 |
| rondpoint | 13 | 67 | **11** | 95 | 2 | 67 | 83 | 0 | 40 | 1190 |
| quartier | 9 | 50 | **11** | 91 | 2 | 50 | 67 | 0 | 12 | 1254 |
| plage | 11 | 67 | **11** | 93 | 2 | 50 | 83 | 0 | 14 | 1279 |

Historique des mesures : `docs/perf/` (une par lancement, pour comparer avant / après une optimisation).
