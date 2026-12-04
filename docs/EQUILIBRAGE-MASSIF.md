# Simulations massives — 04/12/2026 14:01:12

`node tools/simu-massive.mjs 25 120` : **100 parties** (4 profils × 25), 120 jours chacune, jouées par le robot avec les vrais systèmes du jeu (46 s).
Chiffres : médiane (10 % – 90 % des parties). Une journée de jeu ≈ 15 min réelles. **Rien n'a été changé dans le jeu.**

> Le robot ne joue pas encore tout le jeu (forge, Golgolas, monstres, pêche, animaux : voir `tools/lib/joueur-core.mjs`). Un « creux » peut donc venir du robot autant que du jeu : chaque constat est à lire avec cette limite.

## Niveaux : jour où on l'atteint

| Profil | niv 1 | niv 2 | niv 3 | niv 4 | niv 5 | niv 6 | niv 7 | niv 8 | niv 9 | niv 10 | niveau au jour 120 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| tranquille | 1 (1–1) | 1 (1–1) | 4 (4–4) | 6 (5–9) | 10 (9–14) | 21 (14–30) | 34 (30–73) | 57 (51–74) | 100 (87–114) | — (0 %) | 9 (8–9) |
| moyen | 1 (1–1) | 1 (1–1) | 4 (3–4) | 5 (4–6) | 7 (6–11) | 13 (10–29) | 31 (27–42) | 55 (45–65) | 85 (76–95) | — (8 %) | 9 (9–9) |
| acharne | 1 (1–1) | 1 (1–1) | 4 (3–4) | 5 (4–6) | 7 (6–11) | 13 (10–29) | 31 (27–42) | 55 (45–65) | 85 (76–95) | — (8 %) | 9 (9–9) |
| decouvreur | 1 (1–1) | 1 (1–1) | 10 (10–10) | 28 (28–29) | 57 (57–57) | 93 (92–93) | — (0 %) | — (0 %) | — (0 %) | — (0 %) | 6 (6–6) |

> En temps réel : diviser le jour par 2 (tranquille), 4 (moyen), 8 (acharne), 4 (decouvreur) pour obtenir le nombre de jours réels.

## Ennui : journées sans aucune nouveauté

Nouveauté = un outil, une recette (cuisine comprise), une zone, un objet jamais vu (cueillette, collection), un poisson, ou une étape de quête.

| Profil | Jours sans nouveauté (sur 120) | Plus longue série | Dernière nouveauté (jour) | Nouveautés jours 1-30 | jours 31-120 |
|---|---|---|---|---|---|
| tranquille | 99 (94–104) | 51 (29–64) jours | 105 (57–117) | 71 (55–78) | 13 (4–28) |
| moyen | 102 (96–106) | 33 (25–44) jours | 91 (77–111) | 75 (52–81) | 11 (7–20) |
| acharne | 102 (96–106) | 33 (25–44) jours | 91 (77–111) | 75 (52–81) | 11 (7–20) |
| decouvreur | 113 (113–113) | 61 (61–61) jours | 59 (59–59) | 29 (29–29) | 4 (4–4) |

## Énergie et argent

| Profil | Énergie épuisée vers (heure) | Énergie regagnée en mangeant (/ jour) | Plats sur soi (médiane) | Gagné / jour (j 1-30) | Gagné / jour (j 31-120) | Argent au jour 30 | Argent au jour 120 |
|---|---|---|---|---|---|---|---|
| tranquille | 7 h 52 (épuisée 100 % des jours) | 11 (8–14) ⚡ | 0 (0–0) | 64 (36–80) $ | 30 (17–41) $ | 2049 (1282–2528) $ | 4657 (3150–6232) $ |
| moyen | 8 h 53 (épuisée 66 % des jours) | 9 (3–13) ⚡ | 0 (0–0) | 66 (31–83) $ | 37 (19–46) $ | 2086 (1142–2618) $ | 5461 (2919–6345) $ |
| acharne | 8 h 53 (épuisée 66 % des jours) | 9 (3–13) ⚡ | 0 (0–0) | 66 (31–83) $ | 37 (19–46) $ | 2086 (1142–2618) $ | 5461 (2919–6345) $ |
| decouvreur | 8 h 13 (épuisée 88 % des jours) | 0 (0–0) ⚡ | 0 (0–0) | 4 (4–4) $ | 1 (1–1) $ | 310 (309–313) $ | 433 (431–439) $ |

## Temps passé par activité (minutes de jeu par jour, médiane)

| Activité | tranquille | moyen | acharne | decouvreur |
|---|---|---|---|---|
| Golgolas | 38 | 38 | 38 | 4 |
| Rouky (canne à pêche) | 1 | 1 | 1 | 2 |
| acheter des graines | 1 | 1 | 1 | 0 |
| baies | 0 | 0 | 0 | 0 |
| bois | 43 | 64 | 64 | 96 |
| cadeau | 1 | 1 | 1 | 0 |
| champ | 0 | 1 | 1 | 0 |
| chaudron | 0 | 0 | 0 | 0 |
| courrier | 2 | 2 | 2 | 2 |
| creuser les tas | 6 | 9 | 9 | 0 |
| cueillette | 15 | 15 | 15 | 0 |
| cuisiner | 0 | 0 | 0 | 0 |
| demande du panneau | 1 | 1 | 1 | 0 |
| explorer | 0 | 0 | 0 | 30 |
| faire de la place | 0 | 0 | 0 | 0 |
| forge d’Igor | 1 | 1 | 1 | 0 |
| four de Remy | 0 | 0 | 0 | 0 |
| manger | 0 | 0 | 0 | 0 |
| outils au sol | 0 | 0 | 0 | 0 |
| outils de la grange | 0 | 0 | 0 | 0 |
| parler aux habitants | 3 | 3 | 3 | 3 |
| pierres (carrière) | 25 | 24 | 24 | 25 |
| pêcher | 13 | 41 | 41 | 0 |
| reprendre au chaudron | 3 | 3 | 3 | 0 |
| réparer cabane et grange | 1 | 1 | 1 | 0 |
| tente | 0 | 0 | 0 | 0 |
| vendre aux marchands | 0 | 0 | 0 | 0 |
| vendre à l’étal | 1 | 1 | 1 | 1 |

## Frise des déblocages (profil moyen) : jour médian de la 1re fois

- **Jours 1 à 7** (62) : outil pick (j1), outil axe (j1), zone carriere (j1), zone resto (j1), zone place (j1), zone ranch (j1), objet stone (j1), objet wood (j1), objet wheat_seed (j1), objet bread (j1), quête:cabane.marteau (j1), quête:semaine1.g0 (j1), quête:semaine1.g1 (j1), outil knife (j2), recette chaudron (j2), zone town (j2), zone quartier (j2), zone rondpoint (j2), objet carrot_seed (j2), objet berry (j2), objet mure (j2), objet violette (j2), objet paquerette (j2), quête:fete.aller (j2), quête:fete.saluer (j2), quête:fete.partir (j2), quête:semaine1.g2 (j2), quête:semaine2.g0 (j2), quête:semaine2.g1 (j2), quête:semaine2.g2 (j2), objet muguet (j3), objet chaudron (j3), quête:semaine3.g0 (j3), recette confiture_baies (j4), objet confiture_baies (j4), quête:semaine4.g0 (j4), quête:semaine4.g1 (j4), quête:cabane.cabane (j4), quête:chezsoi.etabli (j4), quête:chezsoi.etal (j4), quête:chezsoi.niveau (j5), quête:semaine5.g0 (j5), quête:champ.courrier (j5), zone plage (j6), quête:semaine6.g0 (j6), quête:semaine6.g1 (j6), quête:rouky.voir (j6), objet lanterne (j6), quête:semaine7.g0 (j7), quête:golgolas.lettre (j7), quête:grosrocher.lettre (j7), outil sickle (j7), outil shovel (j7), zone grange (j7), quête:agri.vendre (j7), quête:champ.outils (j7), quête:semaine7.g1 (j7), quête:agri.becher (j7), quête:agri.semer (j7), quête:champ.becher (j7), quête:champ.semer (j7), objet potion (j7)
- **Jours 8 à 30** (16) : zone golgolas (j8), quête:monstres.lettre (j8), objet hay_seed (j8), quête:agri.recolter (j8), quête:champ.recolter (j8), objet mousseron_s (j9), recette confiture_mures (j10), objet confiture_mures (j10), objet bone (j11), quête:rouky.os (j11), poisson maquereau (j16), outil rod (j21), poisson sardine (j21), quête:rouky.donner (j21), objet pepite (j24), objet wheat (j29)
- **Jours 31 à 120** (10) : zone shop_forge (j32), quête:forge.lettre (j32), quête:forge.igor (j32), poisson dorade (j35), objet girolle_s (j37), objet sardine (j53), quête:golgolas.meteorite (j63), objet straw (j63), objet cepe_s (j66), recette potion_vie (j86)
