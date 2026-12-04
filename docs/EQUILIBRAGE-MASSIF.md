# Simulations massives — 04/12/2026 13:35:04

`node tools/simu-massive.mjs 25 120` : **100 parties** (4 profils × 25), 120 jours chacune, jouées par le robot avec les vrais systèmes du jeu (216 s).
Chiffres : médiane (10 % – 90 % des parties). Une journée de jeu ≈ 15 min réelles. **Rien n'a été changé dans le jeu.**

> Le robot ne joue pas encore tout le jeu (forge, Golgolas, monstres, pêche, animaux : voir `tools/lib/joueur-core.mjs`). Un « creux » peut donc venir du robot autant que du jeu : chaque constat est à lire avec cette limite.

## Niveaux : jour où on l'atteint

| Profil | niv 1 | niv 2 | niv 3 | niv 4 | niv 5 | niv 6 | niv 7 | niv 8 | niv 9 | niv 10 | niveau au jour 120 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| tranquille | 1 (1–1) | 1 (1–1) | 4 (4–5) | 6 (6–8) | 14 (12–17) | 22 (20–29) | 81 (59–94) | — (0 %) | — (0 %) | — (0 %) | 7 (6–7) |
| moyen | 1 (1–1) | 1 (1–1) | 4 (3–4) | 5 (4–6) | 7 (6–9) | 21 (15–30) | — (20 %) | — (4 %) | — (0 %) | — (0 %) | 6 (6–7) |
| acharne | 1 (1–1) | 1 (1–1) | 4 (3–4) | 5 (4–6) | 7 (6–9) | 21 (15–30) | — (20 %) | — (4 %) | — (0 %) | — (0 %) | 6 (6–7) |
| decouvreur | 1 (1–1) | 1 (1–1) | 10 (9–10) | 27 (27–27) | 56 (56–56) | 92 (92–92) | — (0 %) | — (0 %) | — (0 %) | — (0 %) | 6 (6–6) |

> En temps réel : diviser le jour par 2 (tranquille), 4 (moyen), 8 (acharne), 4 (decouvreur) pour obtenir le nombre de jours réels.

## Ennui : journées sans aucune nouveauté

Nouveauté = un outil, une recette, une zone, un objet jamais vu, ou une étape de quête.

| Profil | Jours sans nouveauté (sur 120) | Plus longue série | Dernière nouveauté (jour) | Nouveautés jours 1-30 | jours 31-120 |
|---|---|---|---|---|---|
| tranquille | 107 (105–108) | 63 (51–97) jours | 69 (23–95) | 59 (57–60) | 1 (0–2) |
| moyen | 110 (108–111) | 99 (77–108) jours | 21 (12–92) | 61 (59–61) | 0 (0–1) |
| acharne | 110 (108–111) | 99 (77–108) jours | 21 (12–92) | 61 (59–61) | 0 (0–1) |
| decouvreur | 116 (116–116) | 63 (63–63) jours | 57 (57–57) | 28 (27–28) | 1 (1–1) |

## Énergie et argent

| Profil | Énergie épuisée vers (heure) | Gagné / jour (j 1-30) | Gagné / jour (j 31-120) | Argent au jour 30 | Argent au jour 120 |
|---|---|---|---|---|---|
| tranquille | 7 h 43 (épuisée 22 % des jours) | 49 (42–59) $ | 19 (3–26) $ | 1667 (1381–1976) $ | 3434 (2014–4221) $ |
| moyen | 8 h 32 (épuisée 6 % des jours) | 57 (45–76) $ | 9 (2–17) $ | 1766 (1418–2401) $ | 2573 (1674–3346) $ |
| acharne | 8 h 32 (épuisée 6 % des jours) | 57 (45–76) $ | 9 (2–17) $ | 1766 (1418–2401) $ | 2573 (1674–3346) $ |
| decouvreur | 8 h 09 (épuisée 58 % des jours) | 4 (4–4) $ | 1 (1–1) $ | 310 (308–312) $ | 434 (429–439) $ |

## Temps passé par activité (minutes de jeu par jour, médiane)

| Activité | tranquille | moyen | acharne | decouvreur |
|---|---|---|---|---|
| acheter des graines | 1 | 0 | 0 | 0 |
| baies | 1 | 0 | 0 | 0 |
| bois | 12 | 13 | 13 | 102 |
| cadeau | 1 | 1 | 1 | 0 |
| champ | 0 | 0 | 0 | 0 |
| chaudron | 1 | 0 | 0 | 0 |
| courrier | 1 | 1 | 1 | 2 |
| demande du panneau | 0 | 0 | 0 | 0 |
| explorer | 0 | 0 | 0 | 30 |
| faire de la place | 1 | 1 | 1 | 0 |
| four de Remy | 0 | 0 | 0 | 0 |
| manger | 0 | 0 | 0 | 0 |
| outils au sol | 0 | 0 | 0 | 0 |
| outils de la grange | 0 | 0 | 0 | 0 |
| parler aux habitants | 3 | 3 | 3 | 3 |
| pierres (carrière) | 8 | 6 | 6 | 19 |
| reprendre au chaudron | 2 | 2 | 2 | 0 |
| réparer cabane et grange | 1 | 1 | 1 | 0 |
| tente | 0 | 0 | 0 | 0 |
| vendre aux marchands | 0 | 0 | 0 | 0 |
| vendre à l’étal | 1 | 1 | 1 | 1 |

## Frise des déblocages (profil moyen) : jour médian de la 1re fois

- **Jours 1 à 7** (55) : outil pick (j1), outil axe (j1), zone carriere (j1), zone resto (j1), zone place (j1), zone ranch (j1), objet wood (j1), objet wheat_seed (j1), objet stone (j1), objet bread (j1), quête:cabane.marteau (j1), quête:semaine1.g0 (j1), quête:semaine1.g1 (j1), outil knife (j2), recette chaudron (j2), zone town (j2), objet carrot_seed (j2), objet berry (j2), objet mure (j2), quête:fete.aller (j2), quête:fete.saluer (j2), quête:fete.partir (j2), quête:semaine1.g2 (j2), quête:semaine2.g0 (j2), quête:semaine2.g1 (j2), quête:semaine2.g2 (j2), objet chaudron (j3), quête:semaine3.g0 (j3), quête:semaine4.g0 (j4), quête:semaine4.g1 (j4), quête:cabane.cabane (j4), quête:chezsoi.etabli (j4), quête:chezsoi.etal (j4), recette confiture_baies (j4), objet confiture_baies (j4), quête:champ.courrier (j5), quête:semaine5.g0 (j5), quête:chezsoi.niveau (j5), objet lanterne (j6), quête:semaine6.g0 (j6), quête:semaine6.g1 (j6), recette confiture_mures (j6), objet confiture_mures (j6), outil sickle (j7), outil shovel (j7), zone grange (j7), quête:semaine7.g0 (j7), quête:agri.vendre (j7), quête:champ.outils (j7), quête:semaine7.g1 (j7), quête:agri.becher (j7), quête:agri.semer (j7), quête:champ.becher (j7), quête:champ.semer (j7), objet potion (j7)
- **Jours 8 à 30** (6) : quête:monstres.lettre (j8), quête:agri.recolter (j8), quête:champ.recolter (j8), objet wheat (j9), objet straw (j9), objet hay_seed (j14)
- **Jours 31 à 120** (0) : —
