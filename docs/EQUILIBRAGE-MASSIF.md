# Simulations massives — 04/12/2026 13:47:44

`node tools/simu-massive.mjs 25 120` : **100 parties** (4 profils × 25), 120 jours chacune, jouées par le robot avec les vrais systèmes du jeu (84 s).
Chiffres : médiane (10 % – 90 % des parties). Une journée de jeu ≈ 15 min réelles. **Rien n'a été changé dans le jeu.**

> Le robot ne joue pas encore tout le jeu (forge, Golgolas, monstres, pêche, animaux : voir `tools/lib/joueur-core.mjs`). Un « creux » peut donc venir du robot autant que du jeu : chaque constat est à lire avec cette limite.

## Niveaux : jour où on l'atteint

| Profil | niv 1 | niv 2 | niv 3 | niv 4 | niv 5 | niv 6 | niv 7 | niv 8 | niv 9 | niv 10 | niveau au jour 120 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| tranquille | 1 (1–1) | 1 (1–1) | 4 (4–5) | 6 (6–8) | 14 (12–16) | 19 (18–21) | 44 (38–50) | 89 (79–106) | — (0 %) | — (0 %) | 8 (7–8) |
| moyen | 1 (1–1) | 1 (1–1) | 4 (3–4) | 5 (4–6) | 7 (6–8) | 12 (10–16) | 35 (31–41) | 62 (57–76) | 103 (97–113) | — (0 %) | 9 (8–9) |
| acharne | 1 (1–1) | 1 (1–1) | 4 (3–4) | 5 (4–6) | 7 (6–8) | 12 (10–16) | 35 (31–41) | 62 (57–76) | 103 (97–113) | — (0 %) | 9 (8–9) |
| decouvreur | 1 (1–1) | 1 (1–1) | 10 (9–10) | 29 (28–29) | 57 (57–57) | 93 (92–93) | — (0 %) | — (0 %) | — (0 %) | — (0 %) | 6 (6–6) |

> En temps réel : diviser le jour par 2 (tranquille), 4 (moyen), 8 (acharne), 4 (decouvreur) pour obtenir le nombre de jours réels.

## Ennui : journées sans aucune nouveauté

Nouveauté = un outil, une recette, une zone, un objet jamais vu, ou une étape de quête.

| Profil | Jours sans nouveauté (sur 120) | Plus longue série | Dernière nouveauté (jour) | Nouveautés jours 1-30 | jours 31-120 |
|---|---|---|---|---|---|
| tranquille | 103 (102–105) | 67 (40–75) jours | 57 (46–113) | 64 (62–69) | 8 (4–11) |
| moyen | 106 (101–109) | 63 (33–76) jours | 103 (44–110) | 71 (67–73) | 5 (3–9) |
| acharne | 106 (101–109) | 63 (33–76) jours | 103 (44–110) | 71 (67–73) | 5 (3–9) |
| decouvreur | 113 (113–113) | 61 (61–61) jours | 59 (59–59) | 29 (28–29) | 4 (4–4) |

## Énergie et argent

| Profil | Énergie épuisée vers (heure) | Gagné / jour (j 1-30) | Gagné / jour (j 31-120) | Argent au jour 30 | Argent au jour 120 |
|---|---|---|---|---|---|
| tranquille | 7 h 48 (épuisée 100 % des jours) | 52 (44–67) $ | 16 (4–26) $ | 1692 (1448–2117) $ | 3229 (1897–4105) $ |
| moyen | 9 h 31 (épuisée 99 % des jours) | 60 (48–73) $ | 13 (1–20) $ | 1899 (1535–2247) $ | 3136 (1641–3984) $ |
| acharne | 9 h 31 (épuisée 99 % des jours) | 60 (48–73) $ | 13 (1–20) $ | 1899 (1535–2247) $ | 3136 (1641–3984) $ |
| decouvreur | 8 h 13 (épuisée 88 % des jours) | 4 (4–4) $ | 1 (1–1) $ | 310 (308–313) $ | 435 (430–440) $ |

## Temps passé par activité (minutes de jeu par jour, médiane)

| Activité | tranquille | moyen | acharne | decouvreur |
|---|---|---|---|---|
| Golgolas | 10 | 31 | 31 | 4 |
| Rouky (canne à pêche) | 1 | 0 | 0 | 2 |
| acheter des graines | 1 | 1 | 1 | 0 |
| baies | 0 | 0 | 0 | 0 |
| bois | 61 | 80 | 80 | 96 |
| cadeau | 1 | 1 | 1 | 0 |
| champ | 0 | 0 | 0 | 0 |
| chaudron | 0 | 0 | 0 | 0 |
| courrier | 1 | 1 | 1 | 2 |
| creuser les tas | 2 | 10 | 10 | 0 |
| demande du panneau | 0 | 0 | 0 | 0 |
| explorer | 0 | 0 | 0 | 30 |
| faire de la place | 1 | 1 | 1 | 0 |
| forge d’Igor | 1 | 1 | 1 | 0 |
| four de Remy | 0 | 0 | 0 | 0 |
| manger | 0 | 0 | 0 | 0 |
| outils au sol | 0 | 0 | 0 | 0 |
| outils de la grange | 0 | 0 | 0 | 0 |
| parler aux habitants | 3 | 3 | 3 | 3 |
| pierres (carrière) | 24 | 24 | 24 | 26 |
| pêcher | 0 | 51 | 51 | 0 |
| reprendre au chaudron | 1 | 1 | 1 | 0 |
| réparer cabane et grange | 1 | 1 | 1 | 0 |
| tente | 0 | 0 | 0 | 0 |
| vendre aux marchands | 0 | 0 | 0 | 0 |
| vendre à l’étal | 1 | 1 | 1 | 1 |

## Frise des déblocages (profil moyen) : jour médian de la 1re fois

- **Jours 1 à 7** (61) : outil pick (j1), outil axe (j1), zone carriere (j1), zone resto (j1), zone place (j1), zone ranch (j1), objet wood (j1), objet stone (j1), objet bread (j1), quête:cabane.marteau (j1), quête:semaine1.g0 (j1), quête:semaine1.g1 (j1), objet wheat_seed (j1), outil knife (j2), recette chaudron (j2), zone town (j2), objet carrot_seed (j2), objet berry (j2), objet mure (j2), quête:fete.aller (j2), quête:fete.saluer (j2), quête:fete.partir (j2), quête:semaine1.g2 (j2), quête:semaine2.g0 (j2), quête:semaine2.g1 (j2), quête:semaine2.g2 (j2), objet chaudron (j3), quête:semaine3.g0 (j3), recette confiture_baies (j4), objet confiture_baies (j4), quête:semaine4.g0 (j4), quête:semaine4.g1 (j4), quête:cabane.cabane (j4), quête:chezsoi.etabli (j4), quête:chezsoi.etal (j4), quête:champ.courrier (j5), quête:chezsoi.niveau (j5), quête:semaine5.g0 (j5), recette confiture_mures (j6), objet confiture_mures (j6), zone plage (j6), objet lanterne (j6), quête:semaine6.g0 (j6), quête:semaine6.g1 (j6), quête:rouky.voir (j6), outil sickle (j7), outil shovel (j7), zone grange (j7), zone golgolas (j7), objet hay_seed (j7), quête:agri.vendre (j7), quête:champ.outils (j7), quête:agri.becher (j7), quête:agri.semer (j7), quête:champ.becher (j7), quête:champ.semer (j7), quête:golgolas.lettre (j7), quête:grosrocher.lettre (j7), objet potion (j7), quête:semaine7.g0 (j7), quête:semaine7.g1 (j7)
- **Jours 8 à 30** (11) : quête:monstres.lettre (j8), quête:agri.recolter (j8), quête:champ.recolter (j8), objet mousseron_s (j13), outil rod (j14), objet bone (j14), quête:rouky.os (j14), quête:rouky.donner (j14), objet wheat (j15), objet pepite (j20), objet straw (j21)
- **Jours 31 à 120** (5) : zone shop_forge (j36), quête:forge.lettre (j36), quête:forge.igor (j36), objet sardine (j47), recette potion_vie (j104)
