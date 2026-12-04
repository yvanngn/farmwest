# Performances téléphone — 2026-12-04T12:48 (v0.6.25)

Mesure : `node tools/perf.mjs` — Chrome sans écran, téléphone paysage 860 × 400 (densité 2,6), **processeur ralenti × 4**, 6 s au repos puis 6 s de marche par zone.
Lecture : **Script %** = part du temps passée dans le code du jeu : c'est le chiffre qui se transpose sur un vrai téléphone (plus bas = moins de chauffe et de batterie). **CPU %** = tout le travail du processeur principal ; ici, sans carte graphique, il compte aussi le dessin du canevas (fait par la carte graphique sur un téléphone) : il sert seulement à comparer deux mesures entre elles. **p95** = 95 % des images arrivent en moins de ce délai (ms). **À-coups** = images à plus de 100 ms. Le jeu vise 20 images/s au repos (50 ms) et 45 en mouvement au doigt.

- Chargement : 12.9 s jusqu'à la partie lancée, 419 fichiers, 21.9 Mo (sans cache).
- Au repos : **script 12 %** (-1 depuis le 2026-12-04T11:00, v0.6.24), CPU 90 %, p95 58 ms.
- En marche : **script 13 %** (0 depuis le 2026-12-04T11:00, v0.6.24), CPU 94 %, p95 58 ms.
- Mémoire JavaScript en fin de mesure : 12 Mo. Erreurs JavaScript : 0.

| Zone | Repos script % | Repos p95 | Marche script % | Marche CPU % | dont mise en page | Marche p95 | Pire image | À-coups | Tâches longues | Nœuds DOM |
|---|---|---|---|---|---|---|---|---|---|---|
| farm | 15 | 67 | **16** | 96 | 2 | 67 | 67 | 0 | 37 | 1142 |
| carriere | 15 | 67 | **15** | 98 | 2 | 67 | 67 | 0 | 42 | 1226 |
| town | 12 | 50 | **14** | 95 | 2 | 50 | 67 | 0 | 28 | 1242 |
| dedale | 12 | 33 | **14** | 77 | 3 | 33 | 67 | 0 | 2 | 1489 |
| rondpoint | 13 | 67 | **12** | 96 | 2 | 67 | 83 | 0 | 38 | 1243 |
| plage | 11 | 50 | **12** | 94 | 3 | 50 | 67 | 0 | 17 | 1293 |
| port | 11 | 50 | **12** | 95 | 3 | 50 | 67 | 0 | 15 | 1235 |
| place | 10 | 67 | **11** | 95 | 2 | 67 | 83 | 0 | 31 | 1209 |
| foret | 12 | 83 | **11** | 98 | 2 | 83 | 117 | 1 | 77 | 1213 |
| quartier | 9 | 50 | **10** | 95 | 3 | 50 | 67 | 0 | 25 | 1241 |

Historique des mesures : `docs/perf/` (une par lancement, pour comparer avant / après une optimisation).
