# Compte rendu d'équilibrage — Farmwest 0.3.44

Généré le 2026-11-29 par `node tools/equilibrage.mjs 120 12345,777,4242` : 3 profils de joueur × 3 parties (graines), 120 jours de jeu chacune, avec les vraies valeurs du jeu. Les chiffres sont des **médianes** sur les parties.

## Alertes

🔴 à corriger · 🟠 à surveiller · 🟢 bon signe

| | Zone | Constat |
|---|---|---|
| 🔴 | Niveaux | Moyen : niveau 12 jamais atteint en 120 jours. |
| 🔴 | Niveaux | Acharné : niveau 12 jamais atteint en 120 jours. |
| 🟠 | Niveaux | Tranquille : niveaux 4, 5, 6, 7, 8, 9, 10, 11, 12 jamais atteints en 120 jours. |
| 🟠 | Rythme | Tranquille : 108 jours sans rien de nouveau (à partir du jour 12). |
| 🟠 | Économie | Tranquille : 90 % des revenus viennent d'une seule chose (Blé). |
| 🟠 | Économie | Tranquille : 18836 $ à la fin pour 2300 $ dépensés : l'argent s'accumule sans usage. |
| 🟠 | Niveaux | Moyen : du niveau 9 au 10, 22 jours (palier 2.6 × plus long que d'habitude). |
| 🟠 | Niveaux | Moyen : du niveau 10 au 11, 27 jours (palier 3.2 × plus long que d'habitude). |
| 🟠 | Rythme | Moyen : 22 jours sans rien de nouveau (à partir du jour 62). |
| 🟠 | Économie | Moyen : 28308 $ à la fin pour 4600 $ dépensés : l'argent s'accumule sans usage. |
| 🟠 | Goulets | Moyen : pierres manquantes 79 % des jours (carrière vide). |
| 🟠 | Économie | Moyen : 40 objets invendus à la fin (l'étal limite les ventes). |
| 🟠 | Niveaux | Acharné : du niveau 9 au 10, 23 jours (palier 2.7 × plus long que d'habitude). |
| 🟠 | Niveaux | Acharné : du niveau 10 au 11, 27 jours (palier 3.2 × plus long que d'habitude). |
| 🟠 | Rythme | Acharné : 23 jours sans rien de nouveau (à partir du jour 63). |
| 🟠 | Économie | Acharné : 57337 $ à la fin pour 11340 $ dépensés : l'argent s'accumule sans usage. |
| 🟠 | Goulets | Acharné : pierres manquantes 78 % des jours (carrière vide). |
| 🟠 | Économie | Acharné : 100 objets invendus à la fin (l'étal limite les ventes). |
| 🟢 | Début | Joueur moyen : « Premiers pas » terminé le jour 7 (56 min de jeu). |

## Avancée du joueur (quêtes)

| Étape | Tranquille | Moyen | Acharné |
|---|---|---|---|
| Cabane retapée | j. 2 (0 h 09) | j. 2 (0 h 09) | j. 2 (0 h 09) |
| Four de Remy (couteau) | j. 3 (0 h 19) | j. 3 (0 h 19) | j. 3 (0 h 19) |
| Grange rafistolée (pelle) — fin de « Premiers pas » | j. 7 (0 h 56) | j. 7 (0 h 56) | j. 7 (0 h 56) |
| Cabane agrandie | j. 9 (1 h 15) | j. 9 (1 h 15) | j. 9 (1 h 15) |
| Lit (plan 80 $) | j. 10 (1 h 25) | j. 10 (1 h 25) | j. 10 (1 h 25) |
| Coffre (plan 60 $) | j. 12 (1 h 43) | j. 12 (1 h 43) | j. 12 (1 h 43) |

_(jour de jeu, et entre parenthèses le temps de jeu réel cumulé)_

## Niveaux

| Niveau | XP | Tranquille | Moyen | Acharné |
|---|---|---|---|---|
| 1 | 30 | j. 1 | j. 1 | j. 1 |
| 2 | 160 | j. 2 | j. 2 | j. 2 |
| 3 | 420 | j. 7 | j. 7 | j. 7 |
| 4 | 700 | jamais | j. 12 | j. 12 |
| 5 | 1 100 | jamais | j. 16 | j. 16 |
| 6 | 1 600 | jamais | j. 23 | j. 23 |
| 7 | 2 350 | jamais | j. 33 | j. 33 |
| 8 | 3 300 | jamais | j. 45 | j. 46 |
| 9 | 4 600 | jamais | j. 62 | j. 63 |
| 10 | 6 300 | jamais | j. 84 | j. 86 |
| 11 | 8 400 | jamais | j. 111 | j. 113 |
| 12 | 11 000 | jamais | jamais | jamais |

## Compétences (jour du niveau)

| Niveau | Minage Tranquille | Minage Moyen | Minage Acharné | Bûcheron Tranquille | Bûcheron Moyen | Bûcheron Acharné |
|---|---|---|---|---|---|---|
| 2 | j. 1 | j. 1 | j. 1 | j. 1 | j. 1 | j. 1 |
| 3 | j. 1 | j. 1 | j. 1 | j. 1 | j. 1 | j. 1 |
| 4 | j. 2 | j. 2 | j. 2 | j. 4 | j. 4 | j. 4 |
| 5 | j. 4 | j. 4 | j. 4 | j. 9 | j. 9 | j. 9 |
| 6 | j. 10 | j. 10 | j. 10 | jamais | j. 12 | j. 12 |
| 7 | jamais | j. 15 | j. 15 | jamais | j. 16 | j. 16 |
| 8 | jamais | j. 21 | j. 21 | jamais | j. 22 | j. 23 |
| 9 | jamais | j. 41 | j. 41 | jamais | j. 30 | j. 31 |
| 10 | jamais | j. 96 | j. 96 | jamais | j. 40 | j. 41 |

## Économie

| | Tranquille | Moyen | Acharné |
|---|---|---|---|
| Argent jour 10 | 596 $ | 632 $ | 540 $ |
| Argent jour 30 | 3 896 $ | 5 511 $ | 10 337 $ |
| Argent jour 60 | 8 876 $ | 12 780 $ | 25 722 $ |
| Argent jour 90 | 13 856 $ | 20 415 $ | 41 669 $ |
| Argent jour 120 | 18 836 $ | 28 308 $ | 57 337 $ |
| Dépensé (graines, plans) | 2 300 $ | 4 600 $ | 11 340 $ |
| Invendu à la fin | 20 objets | 40 objets | 100 objets |
| Champ à la fin | 4 carrés | 8 carrés | 20 carrés |

- **Tranquille** — revenus : Blé 90 %, Paille 10 %.
- **Moyen** — revenus : Bois 56 %, Blé 23 %, Paille 6 %, Pierre 4 %, Minerai de cuivre 2 %.
- **Acharné** — revenus : Blé 44 %, Bois 36 %, Paille 10 %, Pierre 3 %, Minerai de cuivre 2 %.

## Goulets d'étranglement

| Part des journées… | Tranquille | Moyen | Acharné |
|---|---|---|---|
| finies par manque d'énergie | 9 % | 21 % | 23 % |
| finies par manque de temps | 91 % | 79 % | 78 % |
| à court de argent | 0 % | 0 % | 0 % |
| à court de pierres | 0 % | 79 % | 78 % |
| à court de bois | 0 % | 0 % | 0 % |
| plus long creux sans nouveauté | 108 j (dès j. 12) | 22 j (dès j. 62) | 23 j (dès j. 63) |
| temps de jeu total | 19 h | 24 h | 26 h |

## Évolution

Premier compte rendu : rien à comparer pour l'instant.

## Profils simulés

- **Tranquille** : joue jusqu'à 20 h, marche lentement, ne passe à l'étal que le soir, ne « farme » pas une fois les objectifs atteints.
- **Moyen** : hypothèses par défaut de `tools/simulate.mjs` (joue jusqu'à 22 h).
- **Acharné** : joue jusqu'à 23 h 30, va vite, passe souvent à l'étal.

## Analyse et recommandations

_(à compléter par Claude : voir le skill « compte-rendu-equilibrage »)_

## Limites de la simulation

- Elle ne joue que ce que `tools/simulate.mjs` sait faire : bois, pierre, carrière, filons, blé et étal, réparations, lit et coffre. Elle ne fait ni cuisine, ni pêche, ni animaux, ni demandes des habitants, ni combat.
- Le nombre d'arbres de la forêt une fois ouverte est une estimation (60).

## Analyse et recommandations (29/11, Claude — 💡 à valider, aucune valeur du jeu changée)
- **Début de partie** : rien de rouge sur les premiers jours, mais le profil Tranquille n'avance presque plus (108 jours sans nouveauté dès le jour 12, niveaux 4 à 12 jamais atteints) : ce profil vit du blé seul.
- **Milieu de partie (jours 60-120)** : paliers 9→10 et 10→11 environ 3 × plus longs que les autres, et la carrière est vide 78-79 % des jours (pierres manquantes).
- **Économie** : l'argent s'accumule sans usage (19 000 à 57 000 $ en fin de partie) et des objets restent invendus (l'étal limite les ventes) : il manque des dépenses utiles (agrandissements, décor, objets chers).
- Pistes : un 2e revenu pour les joueurs tranquilles (cuisine, pêche), carrière qui se renouvelle plus vite, étal plus grand ou 2e étal, dépenses de fin de partie.
