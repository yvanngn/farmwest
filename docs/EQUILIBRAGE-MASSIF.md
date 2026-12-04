# Simulations massives — 04/12/2026 15:12:55

`node tools/simu-massive.mjs 25 120` : **100 parties** (4 profils × 25), 120 jours chacune, jouées par le robot avec les vrais systèmes du jeu (56 s).
Chiffres : médiane (10 % – 90 % des parties). Une journée de jeu ≈ 15 min réelles. **Rien n'a été changé dans le jeu.**

> Le robot ne joue pas encore tout le jeu (forge, Golgolas, monstres, pêche, animaux : voir `tools/lib/joueur-core.mjs`). Un « creux » peut donc venir du robot autant que du jeu : chaque constat est à lire avec cette limite.

## Niveaux : jour où on l'atteint

| Profil | niv 1 | niv 2 | niv 3 | niv 4 | niv 5 | niv 6 | niv 7 | niv 8 | niv 9 | niv 10 | niveau au jour 120 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| tranquille | 1 (1–1) | 1 (1–1) | 4 (4–4) | 6 (5–8) | 10 (9–19) | 20 (13–42) | 28 (23–77) | 49 (39–115) | 77 (66–118) | — (28 %) | 9 (8–10) |
| moyen | 1 (1–1) | 1 (1–1) | 3 (3–4) | 5 (4–6) | 9 (7–11) | 12 (9–23) | 24 (20–50) | 40 (33–60) | 64 (58–75) | 92 (87–100) | 10 (10–10) |
| acharne | 1 (1–1) | 1 (1–1) | 3 (3–4) | 5 (4–6) | 9 (7–11) | 12 (9–23) | 24 (20–50) | 40 (33–60) | 64 (58–75) | 92 (87–100) | 10 (10–10) |
| decouvreur | 1 (1–1) | 1 (1–1) | 10 (10–10) | 27 (27–27) | 49 (49–49) | 70 (70–70) | 102 (102–102) | — (0 %) | — (0 %) | — (0 %) | 7 (7–7) |

> En temps réel : diviser le jour par 2 (tranquille), 4 (moyen), 8 (acharne), 4 (decouvreur) pour obtenir le nombre de jours réels.

## Ennui : journées sans aucune nouveauté

Nouveauté = un outil, une recette (cuisine comprise), une zone, un objet jamais vu (cueillette, collection), un poisson, ou une étape de quête.

| Profil | Jours sans nouveauté (sur 120) | Plus longue série | Dernière nouveauté (jour) | Nouveautés jours 1-30 | jours 31-120 |
|---|---|---|---|---|---|
| tranquille | 100 (93–107) | 41 (20–64) jours | 81 (60–120) | 81 (56–90) | 5 (3–22) |
| moyen | 96 (92–100) | 39 (25–55) jours | 92 (65–116) | 88 (59–94) | 13 (7–17) |
| acharne | 96 (92–100) | 39 (25–55) jours | 92 (65–116) | 88 (59–94) | 13 (7–17) |
| decouvreur | 109 (109–110) | 31 (31–31) jours | 118 (103–120) | 30 (30–30) | 12 (11–12) |

## Énergie et argent

| Profil | Énergie épuisée vers (heure) | Énergie regagnée en mangeant (/ jour) | Plats sur soi (médiane) | Gagné / jour (j 1-30) | Gagné / jour (j 31-120) | Argent au jour 30 | Argent au jour 120 |
|---|---|---|---|---|---|---|---|
| tranquille | 8 h 11 (épuisée 100 % des jours) | 10 (4–15) ⚡ | 0 (0–0) | 51 (20–76) $ | 19 (0–36) $ | 880 (267–1444) $ | 665 (272–2638) $ |
| moyen | 9 h 34 (épuisée 62 % des jours) | 13 (7–19) ⚡ | 0 (0–0) | 68 (32–95) $ | 30 (17–37) $ | 827 (297–1453) $ | 416 (82–3017) $ |
| acharne | 9 h 34 (épuisée 62 % des jours) | 13 (7–19) ⚡ | 0 (0–0) | 68 (32–95) $ | 30 (17–37) $ | 827 (297–1453) $ | 416 (73–3017) $ |
| decouvreur | 8 h 39 (épuisée 100 % des jours) | 1 (1–1) ⚡ | 0 (0–0) | 4 (4–4) $ | 1 (1–1) $ | 310 (307–312) $ | 306 (302–379) $ |

## Combats, animaux, musée (au jour 120)

| Profil | Combats | Gagnés | Perdus | Fuites | Ennemis par combat | Monstres battus | Poulailler bâti | Poules | Objets donnés au musée |
|---|---|---|---|---|---|---|---|---|---|
| tranquille | 36 | 15 | 19 | 2 | 1.4 | 0 (0–2) | 32 % | 0 (0–3) | 0 (0–1) |
| moyen | 164 | 51 | 108 | 5 | 1.5 | 3 (0–5) | 56 % | 1 (0–3) | 1 (0–3) |
| acharne | 163 | 50 | 108 | 5 | 1.6 | 3 (0–4) | 56 % | 1 (0–3) | 1 (0–3) |
| decouvreur | 0 | 0 | 0 | 0 | — | 0 (0–0) | 0 % | 0 (0–0) | 0 (0–0) |

## Économie : rentabilité de chaque activité (profil moyen, sur 120 jours, médiane des parties)

Gain = argent encaissé + valeur des objets obtenus (au prix du jeu). Les ventes de l'étal sont payées la nuit (ligne « nuit »).

| Activité | Gain / jour | dont argent | Énergie / jour | $ par ⚡ | $ par heure de jeu |
|---|---|---|---|---|---|
| demande du panneau | 19 $ | 28 $ | 0 ⚡ | — | 1633 |
| cueillette | 14 $ | 0 $ | 0 ⚡ | — | 57 |
| bois | 9 $ | 0 $ | 46 ⚡ | 0.2 | 7 |
| creuser les tas | 8 $ | 0 $ | 9 ⚡ | 0.8 | 54 |
| reprendre au chaudron | 6 $ | 0 $ | 0 ⚡ | — | 130 |
| pêcher | 4 $ | 0 $ | 5 ⚡ | 0.7 | 7 |
| courrier | 3 $ | 2 $ | 0 ⚡ | — | 111 |
| pierres (carrière) | 3 $ | 0 $ | 29 ⚡ | 0.1 | 3 |
| nuit (étal, coursier) | 2 $ | 2 $ | 0 ⚡ | — | — |
| baies | 2 $ | 0 $ | 0 ⚡ | — | 267 |
| outils de la grange | 2 $ | 1 $ | 0 ⚡ | — | — |
| tente | 0 $ | 0 $ | 0 ⚡ | — | — |
| four de Remy | -1 $ | 0 $ | 0 ⚡ | — | — |
| vendre à l’étal | -1 $ | 0 $ | 0 ⚡ | — | -46 |
| vendre aux marchands | -1 $ | 1 $ | 0 ⚡ | — | — |
| caverne (combats) | -2 $ | -2 $ | 0 ⚡ | -14.7 | -35 |
| chaudron | -2 $ | 0 $ | 0 ⚡ | — | -407 |
| cadeau | -2 $ | 0 $ | 0 ⚡ | — | -131 |
| acheter des graines | -3 $ | -4 $ | 0 ⚡ | — | -324 |
| réparer cabane et grange | -4 $ | 0 $ | 0 ⚡ | -12.6 | -226 |
| animaux | -4 $ | -4 $ | 0 ⚡ | — | -614 |
| tisser | -5 $ | -5 $ | 0 ⚡ | — | — |
| manger | -7 $ | 0 $ | 0 ⚡ | — | — |
| Golgolas | -8 $ | 0 $ | 22 ⚡ | -0.4 | -13 |
| faire de la place | -11 $ | 3 $ | 0 ⚡ | — | -1627 |
| poulailler | -12 $ | -12 $ | 0 ⚡ | — | — |

## Temps passé par activité (minutes de jeu par jour, médiane)

| Activité | tranquille | moyen | acharne | decouvreur |
|---|---|---|---|---|
| Golgolas | 16 | 38 | 38 | 5 |
| Jojo (épée) | 0 | 0 | 0 | 0 |
| Rouky (canne à pêche) | 2 | 0 | 0 | 2 |
| acheter des graines | 0 | 1 | 1 | 0 |
| animaux | 0 | 0 | 0 | 0 |
| baies | 0 | 0 | 0 | 0 |
| bois | 57 | 84 | 84 | 87 |
| cadeau | 1 | 1 | 1 | 0 |
| caverne (combats) | 0 | 3 | 3 | 0 |
| champ | 0 | 1 | 1 | 0 |
| chaudron | 0 | 0 | 0 | 0 |
| courrier | 2 | 2 | 2 | 2 |
| creuser les tas | 2 | 8 | 8 | 0 |
| cueillette | 15 | 15 | 15 | 0 |
| cuisiner | 0 | 0 | 0 | 0 |
| demande du panneau | 1 | 1 | 1 | 0 |
| explorer | 0 | 0 | 0 | 30 |
| faire de la place | 0 | 0 | 0 | 0 |
| forge d’Igor | 1 | 1 | 1 | 0 |
| four de Remy | 0 | 0 | 0 | 0 |
| manger | 0 | 0 | 0 | 0 |
| musée | 0 | 0 | 0 | 0 |
| outils au sol | 0 | 0 | 0 | 0 |
| outils de la grange | 0 | 0 | 0 | 0 |
| parler aux habitants | 3 | 3 | 3 | 3 |
| pierres (carrière) | 51 | 49 | 49 | 52 |
| poulailler | 0 | 0 | 0 | 0 |
| pêcher | 0 | 36 | 36 | 0 |
| reprendre au chaudron | 3 | 3 | 3 | 0 |
| réparer cabane et grange | 1 | 1 | 1 | 0 |
| tente | 0 | 0 | 0 | 0 |
| tisser | 0 | 0 | 0 | 0 |
| vendre aux marchands | 0 | 0 | 0 | 0 |
| vendre à l’étal | 1 | 1 | 1 | 1 |

## Frise des déblocages (profil moyen) : jour médian de la 1re fois

- **Jours 1 à 7** (52) : outil pick (j1), outil axe (j1), zone carriere (j1), zone resto (j1), zone musee_int (j1), zone place (j1), zone ranch (j1), objet stone (j1), objet wood (j1), objet wheat_seed (j1), objet bread (j1), quête:cabane.marteau (j1), quête:semaine1.g0 (j1), quête:semaine1.g1 (j1), outil knife (j2), recette chaudron (j2), zone town (j2), zone quartier (j2), zone rondpoint (j2), objet carrot_seed (j2), objet berry (j2), objet mure (j2), objet paquerette (j2), objet violette (j2), quête:fete.aller (j2), quête:fete.saluer (j2), quête:fete.partir (j2), quête:semaine1.g2 (j2), quête:semaine2.g0 (j2), quête:semaine2.g1 (j2), quête:semaine2.g2 (j2), objet muguet (j2), recette chapeau_paille (j3), objet chaudron (j3), quête:semaine3.g0 (j3), quête:cabane.cabane (j4), quête:chezsoi.etal (j4), quête:chezsoi.etabli (j4), recette confiture_baies (j4), objet confiture_baies (j4), quête:semaine4.g0 (j4), quête:semaine4.g1 (j4), quête:champ.courrier (j4), recette bonnet (j5), quête:chezsoi.niveau (j5), quête:semaine5.g0 (j5), zone plage (j6), objet lanterne (j6), quête:rouky.voir (j6), quête:semaine6.g0 (j6), quête:semaine6.g1 (j6), quête:semaine7.g0 (j7)
- **Jours 8 à 30** (36) : recette foulard (j9), zone golgolas (j9), quête:golgolas.lettre (j9), quête:grosrocher.lettre (j9), recette confiture_mures (j10), objet confiture_mures (j10), outil sword (j10), quête:monstres.lettre (j10), quête:monstres.jojo (j10), objet potion (j10), outil sickle (j11), outil shovel (j11), zone grange (j11), quête:agri.vendre (j11), quête:champ.outils (j11), quête:semaine7.g1 (j11), quête:agri.becher (j11), quête:agri.semer (j11), quête:champ.becher (j11), quête:champ.semer (j11), quête:agri.recolter (j12), quête:champ.recolter (j12), objet mousseron_s (j12), recette sac_toile (j13), objet pepite (j14), outil rod (j15), poisson maquereau (j15), poisson sardine (j15), quête:rouky.donner (j15), objet hay_seed (j16), objet bone (j18), quête:rouky.os (j18), zone shop_forge (j25), quête:forge.lettre (j25), quête:forge.igor (j25), recette gilet_laine (j27)
- **Jours 31 à 120** (11) : poisson dorade (j32), objet wheat (j33), zone wild (j35), quête:poulailler.acheter (j39), quête:poulailler.poule (j47), objet straw (j62), quête:golgolas.meteorite (j63), objet sardine (j63), objet chapeau_paille (j63), recette potion_vie (j65), objet cepe_s (j67)
