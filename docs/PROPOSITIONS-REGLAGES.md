# Propositions de réglages — 04/12/2026 14:31:48

`node tools/reglages.mjs 12 120` : chaque scénario joué par le robot sur les **mêmes 12 parties** par profil, 120 jours, avec des valeurs d'essai appliquées en mémoire. **Rien n'est changé dans le jeu** : chaque ligne est une proposition à accepter ou refuser.

Colonnes : jour médian où l'on atteint le niveau (et part des parties qui l'atteignent avant le jour 120 pour le niveau 10) ; ennui = jours sans aucune nouveauté (sur 120) et plus longue série ; énergie épuisée (heure médiane) ; énergie regagnée en mangeant par jour ; argent gagné par jour ; combats gagnés.

## Profil moyen

| Scénario | niv 5 | niv 7 | niv 8 | niv 9 | niv 10 (atteint) | Jours sans nouveauté | Plus longue série | Nouveautés après le j30 | Énergie épuisée | Mangé ⚡/j | $ / jour | Combats gagnés |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **Jeu actuel** | 8 | 33 | 58 | 86 | 118 (17 %) | 107 | 53 j | 5 | 8 h 52 | 6 | 38 | 18 % |
| Énergie max 100 → 150 | 8 | 26 | 47 | 74 | 110 (92 %) | 103 | 44 j | 6 | 10 h 12 | 9 | 38 | 19 % |
| Plats × 1,5 et buissons 3-5 baies (au lieu de 2-4) | 9 | 29 | 52 | 88 | 120 (8 %) | 105 | 38 j | 3 | 8 h 52 | 11 | 39 | 27 % |
| Carrière : 6 cailloux par jour (au lieu de 1) | 7 | 34 | 55 | 91 | 116 (8 %) | 107 | 46 j | 6 | 8 h 52 | 9 | 35 | 100 % |
| Sac de départ : 18 cases (au lieu de 12) | 6 | 26 | 50 | 87 | 118 (17 %) | 107 | 49 j | 3 | 9 h 01 | 7 | 43 | 0 % |
| Monstres × 0,7 (points de vie et attaque) | 8 | 33 | 56 | 86 | 118 (17 %) | 107 | 53 j | 5 | 8 h 52 | 5 | 38 | 67 % |
| XP des niveaux 6 à 10 × 0,75 | 8 | 20 | 35 | 63 | 93 (75 %) | 106 | 50 j | 5 | 8 h 57 | 5 | 36 | 20 % |
| Ensemble modéré (énergie 130, plats × 1,5 et 3-5 baies, carrière 6/j, sac 16, monstres × 0,75, niveaux × 0,8) | 6 | 13 | 28 | 49 | 78 (100 %) | 107 | 56 j | 3 | 10 h 03 | 13 | 42 | 57 % |

## Profil tranquille

| Scénario | niv 5 | niv 7 | niv 8 | niv 9 | niv 10 (atteint) | Jours sans nouveauté | Plus longue série | Nouveautés après le j30 | Énergie épuisée | Mangé ⚡/j | $ / jour | Combats gagnés |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **Jeu actuel** | 11 | 38 | 72 | 114 | — (0 %) | 103 | 64 j | 9 | 7 h 48 | 12 | 34 | 33 % |
| Énergie max 100 → 150 | 9 | 31 | 57 | 95 | — (0 %) | 105 | 52 j | 5 | 8 h 45 | 12 | 32 | 20 % |
| Plats × 1,5 et buissons 3-5 baies (au lieu de 2-4) | 11 | 35 | 74 | 108 | — (0 %) | 104 | 59 j | 7 | 7 h 48 | 12 | 37 | 50 % |
| Carrière : 6 cailloux par jour (au lieu de 1) | 11 | 40 | 74 | 109 | — (0 %) | 103 | 55 j | 12 | 7 h 48 | 9 | 34 | 100 % |
| Sac de départ : 18 cases (au lieu de 12) | 9 | 38 | 73 | 119 | — (0 %) | 106 | 53 j | 8 | 7 h 48 | 7 | 36 | 44 % |
| Monstres × 0,7 (points de vie et attaque) | 11 | 38 | 72 | 114 | — (0 %) | 103 | 64 j | 8 | 7 h 48 | 12 | 34 | 75 % |
| XP des niveaux 6 à 10 × 0,75 | 11 | 24 | 40 | 80 | 114 (8 %) | 103 | 47 j | 5 | 7 h 52 | 8 | 33 | 43 % |
| Ensemble modéré (énergie 130, plats × 1,5 et 3-5 baies, carrière 6/j, sac 16, monstres × 0,75, niveaux × 0,8) | 8 | 18 | 34 | 69 | 109 (83 %) | 106 | 52 j | 2 | 8 h 27 | 10 | 41 | 50 % |

