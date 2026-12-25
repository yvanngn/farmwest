# Simulations massives — 25/12/2026 01:03:16

`node tools/simu-massive.mjs 30 120` : **120 parties** (4 profils × 30), 120 jours chacune, jouées par le robot avec les vrais systèmes du jeu (377 s).
Chiffres : médiane (10 % – 90 % des parties). Une journée de jeu ≈ 15 min réelles. **Rien n'a été changé dans le jeu.**

> Le robot ne joue pas encore tout le jeu (forge, Golgolas, monstres, pêche, animaux : voir `tools/lib/joueur-core.mjs`). Un « creux » peut donc venir du robot autant que du jeu : chaque constat est à lire avec cette limite.

## Niveaux : jour où on l'atteint

| Profil | niv 1 | niv 2 | niv 3 | niv 4 | niv 5 | niv 6 | niv 7 | niv 8 | niv 9 | niv 10 | niveau au jour 120 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| tranquille | 1 (1–1) | 2 (2–2) | 8 (7–9) | 12 (10–14) | 15 (12–16) | 16 (14–17) | 23 (19–27) | 36 (32–39) | 55 (51–62) | 89 (70–99) | 10 (10–10) |
| moyen | 1 (1–1) | 1 (1–1) | 6 (5–7) | 10 (8–11) | 11 (9–15) | 12 (11–20) | 18 (16–23) | 32 (29–35) | 47 (45–53) | 70 (67–81) | 10 (10–10) |
| acharne | 1 (1–1) | 1 (1–1) | 6 (5–7) | 10 (8–11) | 11 (9–15) | 12 (11–20) | 18 (16–23) | 32 (29–35) | 47 (45–53) | 70 (66–81) | 10 (10–10) |
| decouvreur | 1 (1–1) | 1 (1–1) | 13 (12–13) | 29 (28–29) | 40 (40–41) | 56 (55–63) | 83 (81–102) | 104 (103–115) | 114 (114–120) | — (0 %) | 9 (8–9) |

> En temps réel : diviser le jour par 2 (tranquille), 4 (moyen), 8 (acharne), 4 (decouvreur) pour obtenir le nombre de jours réels.

## Ennui : journées sans aucune nouveauté

Nouveauté = un outil, une recette (cuisine comprise), une zone, un objet jamais vu (cueillette, collection), un poisson, ou une étape de quête.

| Profil | Jours sans nouveauté (sur 120) | Plus longue série | Dernière nouveauté (jour) | Nouveautés jours 1-30 | jours 31-120 |
|---|---|---|---|---|---|
| tranquille | 76 (72–80) | 21 (17–29) jours | 101 (99–118) | 115 (101–127) | 53 (44–67) |
| moyen | 77 (71–80) | 21 (18–30) jours | 99 (99–109) | 125 (107–141) | 52 (37–63) |
| acharne | 77 (71–80) | 21 (18–30) jours | 99 (99–106) | 125 (107–142) | 52 (37–63) |
| decouvreur | 87 (82–90) | 16 (13–32) jours | 116 (111–119) | 37 (36–38) | 48 (40–58) |

## Énergie et argent

| Profil | Énergie épuisée vers (heure) | Énergie regagnée en mangeant (/ jour) | Plats sur soi (médiane) | Gagné / jour (j 1-30) | Gagné / jour (j 31-120) | Argent au jour 30 | Argent au jour 120 |
|---|---|---|---|---|---|---|---|
| tranquille | 8 h 12 (épuisée 100 % des jours) | 15 (10–20) ⚡ | 0 (0–0) | 117 (75–167) $ | 67 (54–113) $ | 545 (294–952) $ | 433 (209–851) $ |
| moyen | 9 h 36 (épuisée 86 % des jours) | 14 (9–29) ⚡ | 0 (0–0) | 166 (86–310) $ | 87 (62–112) $ | 575 (136–1039) $ | 538 (245–1334) $ |
| acharne | 9 h 36 (épuisée 85 % des jours) | 14 (9–29) ⚡ | 0 (0–0) | 166 (86–311) $ | 84 (62–112) $ | 575 (135–1039) $ | 538 (245–1334) $ |
| decouvreur | 8 h 38 (épuisée 87 % des jours) | 2 (2–2) ⚡ | 0 (0–0) | 3 (3–3) $ | 28 (21–70) $ | 300 (300–300) $ | 383 (223–932) $ |

## Combats, animaux, musée (au jour 120)

| Profil | Combats | Gagnés | Perdus | Fuites | Ennemis par combat | Monstres battus | Poulailler bâti | Poules | Objets donnés au musée |
|---|---|---|---|---|---|---|---|---|---|
| tranquille | 883 | 777 | 101 | 5 | NaN | 27 (25–61) | 7 % | 0 (0–0) | 0 (0–1) |
| moyen | 889 | 752 | 132 | 5 | NaN | 30 (14–54) | 27 % | 0 (0–3) | 0 (0–2) |
| acharne | 910 | 774 | 131 | 5 | NaN | 31 (23–54) | 27 % | 0 (0–3) | 0 (0–2) |
| decouvreur | 716 | 635 | 70 | 11 | NaN | 26 (10–32) | 3 % | 0 (0–0) | 0 (0–0) |

## Économie : rentabilité de chaque activité (profil moyen, sur 120 jours, médiane des parties)

Gain = argent encaissé + valeur des objets obtenus (au prix du jeu). Les ventes de l'étal sont payées la nuit (ligne « nuit »).

| Activité | Gain / jour | dont argent | Énergie / jour | $ par ⚡ | $ par heure de jeu |
|---|---|---|---|---|---|
| pierres (carrière) | 62 $ | 0 $ | 43 ⚡ | 1.5 | 49 |
| creuser les tas | 31 $ | 0 $ | 7 ⚡ | 4.7 | 303 |
| nuit (étal, coursier) | 28 $ | 28 $ | 0 ⚡ | — | — |
| minerais pour les quêtes | 25 $ | 0 $ | 7 ⚡ | 3.5 | 116 |
| demande du panneau | 18 $ | 28 $ | 0 ⚡ | — | 1208 |
| cueillette | 16 $ | 0 $ | 0 ⚡ | — | 70 |
| bois | 14 $ | 0 $ | 48 ⚡ | 0.3 | 10 |
| champ | 7 $ | -2 $ | 0 ⚡ | 28.8 | 261 |
| baies | 7 $ | 0 $ | 0 ⚡ | — | 545 |
| reprendre au chaudron | 5 $ | 0 $ | 0 ⚡ | — | 116 |
| courrier | 4 $ | 3 $ | 0 ⚡ | — | 197 |
| chariots et sac | 4 $ | 0 $ | 0 ⚡ | 11.9 | 428 |
| Golgolas | 0 $ | 0 $ | 15 ⚡ | 0.0 | 1 |
| fil : abri | 0 $ | 0 $ | 4 ⚡ | 0.0 | 20 |
| tente | 0 $ | 0 $ | 0 ⚡ | — | — |
| tisane pour les histoires | 0 $ | 0 $ | 0 ⚡ | — | — |
| parler aux habitants | -1 $ | 0 $ | 0 ⚡ | — | -13 |
| four de Remy | -1 $ | 0 $ | 0 ⚡ | — | — |
| caverne (combats) | -1 $ | -1 $ | 1 ⚡ | -1.6 | -59 |
| chaudron | -2 $ | 0 $ | 0 ⚡ | — | -390 |
| réparer cabane et grange | -2 $ | 0 $ | 0 ⚡ | -48.9 | -512 |
| forge d’Igor | -3 $ | -1 $ | 0 ⚡ | — | — |
| fil : cave | -4 $ | 0 $ | 0 ⚡ | — | — |
| acheter pour les histoires | -4 $ | -9 $ | 0 ⚡ | — | — |
| tisser | -5 $ | -5 $ | 0 ⚡ | — | — |
| histoires : gestes dans le monde | -5 $ | 0 $ | 0 ⚡ | — | -937 |
| piles plus grandes | -7 $ | -7 $ | 0 ⚡ | — | — |
| fil : Ghostbuster | -7 $ | 0 $ | 0 ⚡ | — | — |
| manger | -8 $ | 0 $ | 0 ⚡ | — | — |
| payer Rouky | -8 $ | -8 $ | 0 ⚡ | — | — |
| équipement | -11 $ | -16 $ | 0 ⚡ | — | -1142 |
| liens : parler à tous | -21 $ | 0 $ | 0 ⚡ | — | -48 |
| vendre aux marchands | -21 $ | 23 $ | 0 ⚡ | — | -1141 |
| acheter des graines | -24 $ | -30 $ | 0 ⚡ | — | -2006 |
| vendre le surplus à l’étal | -31 $ | 0 $ | 0 ⚡ | — | -2697 |
| faire de la place | -34 $ | 14 $ | 0 ⚡ | — | -6538 |

## Temps passé par activité (minutes de jeu par jour, médiane)

| Activité | tranquille | moyen | acharne | decouvreur |
|---|---|---|---|---|
| Golgolas | 1 | 27 | 27 | 2 |
| Jojo (épée) | 0 | 0 | 0 | 0 |
| Merlin | 0 | 0 | 0 | 0 |
| acheter des graines | 1 | 1 | 1 | 0 |
| acheter pour les histoires | 0 | 0 | 0 | 0 |
| animaux | 0 | 0 | 0 | 0 |
| baies | 1 | 1 | 1 | 0 |
| bois | 52 | 87 | 87 | 57 |
| boss pour Merlin | 0 | 0 | 0 | 0 |
| caverne (combats) | 1 | 1 | 1 | 0 |
| champ | 0 | 2 | 2 | 0 |
| chariots et sac | 0 | 1 | 1 | 1 |
| chaudron | 0 | 0 | 0 | 0 |
| courrier | 1 | 1 | 1 | 1 |
| creuser les tas | 0 | 6 | 6 | 0 |
| cueillette | 13 | 14 | 14 | 0 |
| cuisiner | 0 | 0 | 0 | 0 |
| demande du panneau | 1 | 1 | 1 | 0 |
| explorer | 0 | 0 | 0 | 30 |
| faire de la place | 0 | 0 | 0 | 0 |
| fil : Ghostbuster | 0 | 0 | 0 | 0 |
| fil : abri | 0 | 0 | 0 | 0 |
| fil : cave | 0 | 0 | 0 | 0 |
| fil : cimetière | 0 | 0 | 0 | 0 |
| fil : mausolée | 0 | 0 | 0 | 0 |
| fil : pages du journal | 0 | 0 | 0 | 0 |
| fil : pleurs | 0 | 0 | 0 | 0 |
| fil : traces et lettre | 0 | 0 | 0 | 0 |
| fil : témoins et indices | 0 | 0 | 0 | 0 |
| flash-back de Myst | 0 | 0 | 0 | 0 |
| forge d’Igor | 0 | 0 | 0 | 1 |
| forger | 1 | 1 | 1 | 0 |
| four de Remy | 0 | 0 | 0 | 0 |
| histoires : gestes dans le monde | 0 | 0 | 0 | 0 |
| liens : parler à tous | 26 | 26 | 26 | 26 |
| manger | 0 | 0 | 0 | 0 |
| minerais pour les quêtes | 10 | 13 | 12 | 1 |
| musée | 0 | 0 | 0 | 0 |
| outils au sol | 0 | 0 | 0 | 0 |
| outils de la grange | 0 | 0 | 0 | 0 |
| parler aux habitants | 4 | 4 | 4 | 4 |
| payer Rouky | 0 | 0 | 0 | 0 |
| pierres (carrière) | 81 | 76 | 76 | 87 |
| pierres précieuses | 0 | 0 | 0 | 0 |
| piles plus grandes | 0 | 0 | 0 | 0 |
| poulailler | 0 | 0 | 0 | 0 |
| reprendre au chaudron | 3 | 2 | 2 | 0 |
| réparer cabane et grange | 0 | 0 | 0 | 0 |
| saluer | 0 | 0 | 0 | 0 |
| tente | 0 | 0 | 0 | 0 |
| tisane pour les histoires | 0 | 0 | 0 | 0 |
| tisser | 0 | 0 | 0 | 0 |
| vendre aux marchands | 1 | 1 | 1 | 0 |
| vendre le surplus à l’étal | 1 | 1 | 1 | 1 |
| vendre à l’étal | 2 | 2 | 2 | 1 |
| équipement | 1 | 1 | 1 | 0 |

## Frise des déblocages (profil moyen) : jour médian de la 1re fois

- **Jours 1 à 7** (32) : outil axe (j1), recette lit (j1), zone musee_int (j1), zone place (j1), zone ranch (j1), objet wood (j1), objet bread (j1), quête:cabane.marteau (j1), quête:semaine1.g0 (j1), quête:semaine1.g1 (j1), quête:etal.suzie (j1), quête:etal.vendre (j1), quête:etal.vendu (j1), outil pick (j2), zone carriere (j2), objet corn_seed (j2), objet stone (j2), quête:fete.aller (j2), quête:fete.saluer (j2), quête:fete.partir (j2), quête:semaine1.g2 (j2), quête:semaine2.g0 (j2), quête:semaine2.g1 (j2), quête:semaine2.g2 (j2), quête:semaine3.g0 (j3), quête:semaine3.g1 (j3), quête:cabane.nuit (j4), recette chest (j6), recette chapeau_paille (j6), zone town (j6), objet iron_ore (j6), objet chariot_fer (j7)
- **Jours 8 à 30** (100) : zone house (j8), objet wheat_seed (j8), objet chariot_toile (j8), quête:cabane.cabane (j8), quête:chezsoi.etal (j8), quête:lit.plan (j8), quête:coffre.plan (j8), quête:cabane.j1 (j8), quête:champ.courrier (j8), zone port (j9), recette bonnet (j10), quête:chezsoi.niveau (j10), outil shovel (j10), zone cimetiere (j10), zone grange (j10), quête:fil2.voir (j10), quête:fil2.sourd (j10), quête:fil2.j2 (j10), quête:agri.vendre (j10), quête:champ.outils (j10), outil sickle (j11), zone shop_forge (j11), quête:agri.becher (j11), quête:agri.semer (j11), quête:champ.becher (j11), quête:champ.semer (j11), recette tissu_fibre (j11), quête:grosrocher.lettre (j11), objet chariot_clous (j11), objet lanterne (j11), outil knife (j12), recette chaudron (j12), recette foulard (j12), zone resto (j12), zone quartier (j12), zone rondpoint (j12), objet wheat (j12), objet straw (j12), objet berry (j12), objet chaudron (j12), quête:agri.recolter (j12), quête:champ.recolter (j12), quête:semaine4.g0 (j12), quête:chezsoi.etabli (j12), outil sword (j12), quête:monstres.lettre (j12), quête:golgolas.lettre (j12), quête:monstres.jojo (j12), objet corn (j12), objet violette (j13), objet paquerette (j13), zone carriere_haut (j13), quête:fil3.femme (j13), quête:fil3.homme (j13), quête:fil3.j3 (j13), quête:semaine5.g0 (j13), objet chapeau_paille (j13), objet muguet (j14), objet potion_force (j14), zone wild (j14), quête:monstres.caverne (j14), quête:semaine6.g0 (j14), quête:semaine6.g1 (j14), objet potion (j14), objet slime (j14), zone plage (j15), objet mure (j15), objet casque_cuir (j15), quête:semaine7.g0 (j15), objet emerald (j16), objet copper_ore (j16), objet zinc_ore (j16), objet armure_cuir (j16), recette confiture_baies (j17), objet confiture_baies (j17), zone route_est (j17), objet mousseron_s (j17), objet jambieres_cuir (j18), objet brassieres_cuir (j18), objet ruby (j18), quête:fil4.j4 (j18), quête:forge.lettre (j19), quête:forge.igor (j19), objet cobalt_ore (j20), recette pantalon_force (j20), quête:forge.four (j20), quête:forge.patron (j20), zone golgolas (j21), zone montagne (j21), zone route (j21), objet carrot_seed (j22), recette gilet_laine (j23), zone mont_sentier (j23), objet pepite (j23), objet carrot (j24), objet manteau_fourrure (j25), objet chapeau_fourrure (j27), zone shop_carpenter (j27), recette confiture_mures (j29), objet confiture_mures (j29)
- **Jours 31 à 120** (46) : objet bleuet (j31), objet ghostbuster (j32), quête:fil4.gb (j32), quête:fil4.parle (j32), quête:magie.tour (j33), objet coquelicot (j35), objet lavande (j35), quête:fil5.indices (j39), quête:fil5.j5 (j39), recette beau_lit (j39), objet nickel_ore (j39), objet tisane (j39), zone sentier (j40), zone ed (j40), objet silver_ore (j42), objet girolle_s (j42), quête:dale.t1 (j46), quête:dale.t2 (j46), quête:dale.j6 (j46), recette potion_vie (j48), quête:lony.parle (j48), quête:lony.enquete (j49), recette tisane (j50), quête:fil6.j7 (j53), quête:fil6.aveu (j53), zone gare (j61), objet bruyere (j64), objet souci (j64), recette epee_igor (j64), recette lingot_fer (j64), objet cepe_s (j64), objet colchique (j65), zone mont_prairie (j66), quête:fil6.abri (j69), quête:fil6.malle (j69), quête:preuve.compris (j76), quête:preuve.j8 (j76), quête:pere.lettre (j83), quête:pere.j9 (j83), zone cave_melodie (j90), objet squelette (j90), quête:fil7.cave (j90), quête:fil7.reste (j90), quête:fil7.rendu (j90), quête:fil7.j10 (j90), zone dedale (j99)
