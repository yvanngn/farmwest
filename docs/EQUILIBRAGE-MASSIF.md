# Simulations massives — 04/12/2026 14:33:47

`node tools/simu-massive.mjs 25 120` : **100 parties** (4 profils × 25), 120 jours chacune, jouées par le robot avec les vrais systèmes du jeu (44 s).
Chiffres : médiane (10 % – 90 % des parties). Une journée de jeu ≈ 15 min réelles. **Rien n'a été changé dans le jeu.**

> Le robot ne joue pas encore tout le jeu (forge, Golgolas, monstres, pêche, animaux : voir `tools/lib/joueur-core.mjs`). Un « creux » peut donc venir du robot autant que du jeu : chaque constat est à lire avec cette limite.

## Niveaux : jour où on l'atteint

| Profil | niv 1 | niv 2 | niv 3 | niv 4 | niv 5 | niv 6 | niv 7 | niv 8 | niv 9 | niv 10 | niveau au jour 120 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| tranquille | 1 (1–1) | 1 (1–1) | 4 (4–4) | 6 (5–9) | 10 (9–14) | 22 (15–30) | 37 (30–73) | 69 (58–95) | — (28 %) | — (0 %) | 8 (8–9) |
| moyen | 1 (1–1) | 1 (1–1) | 4 (3–4) | 5 (4–6) | 7 (6–11) | 14 (11–28) | 32 (28–62) | 57 (51–102) | 89 (83–96) | — (12 %) | 9 (8–10) |
| acharne | 1 (1–1) | 1 (1–1) | 4 (3–4) | 5 (4–6) | 7 (6–11) | 14 (11–28) | 32 (28–62) | 57 (51–102) | 89 (83–96) | — (12 %) | 9 (8–10) |
| decouvreur | 1 (1–1) | 1 (1–1) | 10 (10–10) | 28 (28–29) | 57 (57–57) | 92 (92–92) | — (0 %) | — (0 %) | — (0 %) | — (0 %) | 6 (6–6) |

> En temps réel : diviser le jour par 2 (tranquille), 4 (moyen), 8 (acharne), 4 (decouvreur) pour obtenir le nombre de jours réels.

## Ennui : journées sans aucune nouveauté

Nouveauté = un outil, une recette (cuisine comprise), une zone, un objet jamais vu (cueillette, collection), un poisson, ou une étape de quête.

| Profil | Jours sans nouveauté (sur 120) | Plus longue série | Dernière nouveauté (jour) | Nouveautés jours 1-30 | jours 31-120 |
|---|---|---|---|---|---|
| tranquille | 103 (100–106) | 64 (45–81) jours | 75 (39–115) | 72 (58–80) | 7 (3–21) |
| moyen | 107 (103–110) | 53 (32–64) jours | 91 (76–111) | 74 (55–79) | 6 (2–10) |
| acharne | 107 (103–110) | 53 (32–64) jours | 91 (76–111) | 74 (55–79) | 6 (2–10) |
| decouvreur | 113 (113–113) | 61 (61–61) jours | 59 (59–59) | 30 (30–30) | 6 (6–6) |

## Énergie et argent

| Profil | Énergie épuisée vers (heure) | Énergie regagnée en mangeant (/ jour) | Plats sur soi (médiane) | Gagné / jour (j 1-30) | Gagné / jour (j 31-120) | Argent au jour 30 | Argent au jour 120 |
|---|---|---|---|---|---|---|---|
| tranquille | 7 h 48 (épuisée 100 % des jours) | 12 (5–15) ⚡ | 0 (0–0) | 64 (36–80) $ | 25 (10–33) $ | 2049 (1268–2529) $ | 4061 (2150–5148) $ |
| moyen | 8 h 52 (épuisée 95 % des jours) | 5 (2–19) ⚡ | 0 (0–0) | 53 (31–70) $ | 29 (13–41) $ | 1713 (1142–2201) $ | 4379 (2128–5570) $ |
| acharne | 8 h 52 (épuisée 95 % des jours) | 5 (2–19) ⚡ | 0 (0–0) | 53 (31–70) $ | 29 (13–41) $ | 1713 (1142–2201) $ | 4379 (2128–5570) $ |
| decouvreur | 8 h 13 (épuisée 88 % des jours) | 0 (0–0) ⚡ | 0 (0–0) | 4 (4–4) $ | 1 (1–1) $ | 310 (309–313) $ | 433 (429–439) $ |

## Combats, animaux, musée (au jour 120)

| Profil | Combats | Gagnés | Perdus | Fuites | Ennemis par combat | Monstres battus | Poulailler bâti | Poules | Objets donnés au musée |
|---|---|---|---|---|---|---|---|---|---|
| tranquille | 11 | 8 | 2 | 1 | 1.4 | 0 (0–3) | 0 % | 0 (0–0) | 0 (0–1) |
| moyen | 23 | 5 | 18 | 0 | 1.8 | 0 (0–1) | 0 % | 0 (0–0) | 0 (0–2) |
| acharne | 23 | 5 | 18 | 0 | 1.8 | 0 (0–1) | 0 % | 0 (0–0) | 0 (0–2) |
| decouvreur | 0 | 0 | 0 | 0 | — | 0 (0–0) | 0 % | 0 (0–0) | 0 (0–0) |

## Économie : rentabilité de chaque activité (profil moyen, sur 120 jours, médiane des parties)

Gain = argent encaissé + valeur des objets obtenus (au prix du jeu). Les ventes de l'étal sont payées la nuit (ligne « nuit »).

| Activité | Gain / jour | dont argent | Énergie / jour | $ par ⚡ | $ par heure de jeu |
|---|---|---|---|---|---|
| demande du panneau | 19 $ | 29 $ | 0 ⚡ | — | 1847 |
| baies | 7 $ | 0 $ | 0 ⚡ | — | 118 |
| cueillette | 6 $ | 0 $ | 0 ⚡ | — | 24 |
| bois | 5 $ | 0 $ | 68 ⚡ | 0.1 | 3 |
| creuser les tas | 4 $ | 0 $ | 6 ⚡ | 0.7 | 44 |
| courrier | 3 $ | 2 $ | 0 ⚡ | — | 105 |
| reprendre au chaudron | 2 $ | 0 $ | 0 ⚡ | — | 55 |
| pierres (carrière) | 2 $ | 0 $ | 16 ⚡ | 0.1 | 5 |
| outils de la grange | 1 $ | 1 $ | 0 ⚡ | — | — |
| champ | 1 $ | 0 $ | 0 ⚡ | 8.0 | 108 |
| nuit (étal, coursier) | 1 $ | 1 $ | 0 ⚡ | — | — |
| Golgolas | 0 $ | 0 $ | 8 ⚡ | 0.0 | 1 |
| tente | 0 $ | 0 $ | 0 ⚡ | — | — |
| acheter des graines | 0 $ | -1 $ | 0 ⚡ | — | -46 |
| vendre aux marchands | -1 $ | 1 $ | 0 ⚡ | — | — |
| four de Remy | -1 $ | 0 $ | 0 ⚡ | — | — |
| chaudron | -1 $ | 0 $ | 0 ⚡ | — | — |
| vendre à l’étal | -1 $ | 0 $ | 0 ⚡ | — | -46 |
| faire de la place | -2 $ | 1 $ | 0 ⚡ | — | — |
| cadeau | -2 $ | 0 $ | 0 ⚡ | — | -133 |
| manger | -4 $ | 0 $ | 0 ⚡ | — | — |
| réparer cabane et grange | -4 $ | 0 $ | 0 ⚡ | -13.1 | -230 |

## Temps passé par activité (minutes de jeu par jour, médiane)

| Activité | tranquille | moyen | acharne | decouvreur |
|---|---|---|---|---|
| Golgolas | 6 | 15 | 15 | 4 |
| Jojo (épée) | 0 | 0 | 0 | 0 |
| Rouky (canne à pêche) | 2 | 2 | 2 | 2 |
| acheter des graines | 0 | 1 | 1 | 0 |
| baies | 0 | 4 | 4 | 0 |
| bois | 86 | 119 | 119 | 96 |
| cadeau | 1 | 1 | 1 | 0 |
| caverne (combats) | 0 | 0 | 0 | 0 |
| champ | 0 | 1 | 1 | 0 |
| chaudron | 0 | 0 | 0 | 0 |
| courrier | 2 | 2 | 2 | 2 |
| creuser les tas | 1 | 5 | 5 | 0 |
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
| pierres (carrière) | 25 | 26 | 26 | 25 |
| poulailler | 0 | 0 | 0 | 0 |
| pêcher | 0 | 0 | 0 | 0 |
| reprendre au chaudron | 3 | 3 | 3 | 0 |
| réparer cabane et grange | 1 | 1 | 1 | 0 |
| tente | 0 | 0 | 0 | 0 |
| vendre aux marchands | 0 | 0 | 0 | 0 |
| vendre à l’étal | 1 | 1 | 1 | 1 |

## Frise des déblocages (profil moyen) : jour médian de la 1re fois

- **Jours 1 à 7** (60) : outil pick (j1), outil axe (j1), zone carriere (j1), zone resto (j1), zone musee_int (j1), zone place (j1), zone ranch (j1), objet stone (j1), objet wood (j1), objet wheat_seed (j1), objet bread (j1), quête:cabane.marteau (j1), quête:semaine1.g0 (j1), quête:semaine1.g1 (j1), outil knife (j2), recette chaudron (j2), zone town (j2), zone quartier (j2), zone rondpoint (j2), objet carrot_seed (j2), objet berry (j2), objet mure (j2), objet violette (j2), objet paquerette (j2), quête:fete.aller (j2), quête:fete.saluer (j2), quête:fete.partir (j2), quête:semaine1.g2 (j2), quête:semaine2.g0 (j2), quête:semaine2.g1 (j2), quête:semaine2.g2 (j2), objet muguet (j3), objet chaudron (j3), quête:semaine3.g0 (j3), recette confiture_baies (j4), objet confiture_baies (j4), quête:semaine4.g0 (j4), quête:semaine4.g1 (j4), quête:cabane.cabane (j4), quête:chezsoi.etabli (j4), quête:chezsoi.etal (j4), quête:chezsoi.niveau (j5), quête:semaine5.g0 (j5), quête:champ.courrier (j5), zone plage (j6), quête:semaine6.g0 (j6), quête:semaine6.g1 (j6), quête:rouky.voir (j6), objet lanterne (j6), objet mousseron_s (j6), quête:semaine7.g0 (j7), quête:golgolas.lettre (j7), quête:grosrocher.lettre (j7), outil sickle (j7), outil shovel (j7), zone grange (j7), quête:agri.vendre (j7), quête:champ.outils (j7), quête:semaine7.g1 (j7), objet potion (j7)
- **Jours 8 à 30** (14) : outil sword (j8), quête:monstres.lettre (j8), quête:monstres.jojo (j8), quête:agri.becher (j8), quête:agri.semer (j8), quête:champ.becher (j8), quête:champ.semer (j8), objet hay_seed (j8), zone golgolas (j9), recette confiture_mures (j9), objet confiture_mures (j9), quête:agri.recolter (j13), quête:champ.recolter (j13), objet wheat (j15)
- **Jours 31 à 120** (4) : zone shop_forge (j33), quête:forge.lettre (j33), quête:forge.igor (j33), recette potion_vie (j90)
