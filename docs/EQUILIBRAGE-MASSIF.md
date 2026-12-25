# Simulations massives — 25/12/2026 01:37:18

`node tools/simu-massive.mjs 30 120` : **120 parties** (4 profils × 30), 120 jours chacune, jouées par le robot avec les vrais systèmes du jeu (343 s).
Chiffres : médiane (10 % – 90 % des parties). Une journée de jeu ≈ 15 min réelles. **Rien n'a été changé dans le jeu.**

> Le robot ne joue pas encore tout le jeu : pas de pêche dans les parties neuves (la lettre de Rouky exige d’avoir l’os, que la quête seule fait apparaître : `debut.js` / `mounds.js`), chez Merlin seul le Roi des slimes est régulièrement battu (ni Golem ni Reine araignée), pas de virevoltants (fibre) ni de batée, ni mini-jeux et activités annexes (saloon, train, parc, zoo, école, pistage, grattage, duels, meubles, chevaux) : voir `tools/lib/joueur-core.mjs`. Un « creux » peut donc venir du robot autant que du jeu : chaque constat est à lire avec cette limite.

## Niveaux : jour où on l'atteint

| Profil | niv 1 | niv 2 | niv 3 | niv 4 | niv 5 | niv 6 | niv 7 | niv 8 | niv 9 | niv 10 | niveau au jour 120 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| tranquille | 1 (1–1) | 2 (2–2) | 7 (7–9) | 14 (10–17) | 18 (15–25) | 28 (18–32) | 32 (22–41) | 42 (33–47) | 57 (51–64) | 75 (70–81) | 10 (10–10) |
| moyen | 1 (1–1) | 1 (1–1) | 4 (4–6) | 8 (7–10) | 12 (10–17) | 16 (11–24) | 20 (17–30) | 32 (28–37) | 49 (43–55) | 68 (63–72) | 10 (10–10) |
| acharne | 1 (1–1) | 1 (1–1) | 4 (4–6) | 8 (7–10) | 12 (10–17) | 16 (11–24) | 20 (17–30) | 32 (28–37) | 49 (43–55) | 68 (63–72) | 10 (10–10) |
| decouvreur | 1 (1–1) | 1 (1–1) | 13 (13–13) | 33 (32–33) | 47 (47–47) | 68 (65–68) | 96 (92–103) | 111 (107–117) | — (30 %) | — (0 %) | 8 (7–9) |

> En temps réel : diviser le jour par 2 (tranquille), 4 (moyen), 8 (acharne), 4 (decouvreur) pour obtenir le nombre de jours réels.

## Ennui : journées sans aucune nouveauté

Nouveauté = un outil, une recette (cuisine comprise), une zone, un objet jamais vu (cueillette, collection), un poisson, ou une étape de quête.

| Profil | Jours sans nouveauté (sur 120) | Plus longue série | Dernière nouveauté (jour) | Nouveautés jours 1-30 | jours 31-120 |
|---|---|---|---|---|---|
| tranquille | 65 (56–71) | 21 (6–21) jours | 110 (99–120) | 97 (68–131) | 89 (59–126) |
| moyen | 56 (50–64) | 8 (5–21) jours | 118 (114–120) | 122 (103–137) | 83 (75–100) |
| acharne | 54 (50–64) | 6 (5–21) jours | 119 (114–120) | 122 (103–137) | 83 (75–102) |
| decouvreur | 90 (86–94) | 18 (11–30) jours | 118 (112–120) | 39 (38–40) | 39 (35–44) |

## Énergie et argent

| Profil | Énergie épuisée vers (heure) | Énergie regagnée en mangeant (/ jour) | Plats sur soi (médiane) | Gagné / jour (j 1-30) | Gagné / jour (j 31-120) | Argent au jour 30 | Argent au jour 120 |
|---|---|---|---|---|---|---|---|
| tranquille | 8 h 14 (épuisée 99 % des jours) | 43 (29–63) ⚡ | 0 (0–0) | 110 (71–165) $ | 117 (92–276) $ | 768 (244–1828) $ | 1266 (601–2133) $ |
| moyen | 9 h 32 (épuisée 66 % des jours) | 46 (36–65) ⚡ | 0 (0–0) | 145 (107–244) $ | 225 (107–324) $ | 954 (313–1867) $ | 2538 (695–5108) $ |
| acharne | 9 h 33 (épuisée 66 % des jours) | 46 (37–67) ⚡ | 0 (0–0) | 145 (107–244) $ | 226 (107–324) $ | 954 (313–1867) $ | 2107 (695–5104) $ |
| decouvreur | 8 h 33 (épuisée 100 % des jours) | 3 (2–3) ⚡ | 0 (0–0) | 9 (7–12) $ | 27 (19–40) $ | 326 (308–408) $ | 507 (72–977) $ |

## Combats, animaux, musée (au jour 120)

| Profil | Combats | Gagnés | Perdus | Fuites | Ennemis par combat | Monstres battus | Poulailler bâti | Poules | Objets donnés au musée |
|---|---|---|---|---|---|---|---|---|---|
| tranquille | 2113 | 1975 | 128 | 10 | 1.3 | 45 (25–315) | 43 % | 0 (0–3) | 5 (2–11) |
| moyen | 3047 | 2889 | 140 | 18 | 1.4 | 133 (34–324) | 43 % | 0 (0–3) | 11 (5–16) |
| acharne | 2993 | 2835 | 141 | 17 | 1.4 | 135 (34–328) | 43 % | 0 (0–3) | 11 (5–17) |
| decouvreur | 805 | 490 | 306 | 9 | 1.1 | 19 (6–28) | 27 % | 0 (0–3) | 0 (0–0) |

## Économie : rentabilité de chaque activité (profil moyen, sur 120 jours, médiane des parties)

Gain = argent encaissé + valeur des objets obtenus (au prix du jeu). Les ventes de l'étal sont payées la nuit (ligne « nuit »).

| Activité | Gain / jour | dont argent | Énergie / jour | $ par ⚡ | $ par heure de jeu |
|---|---|---|---|---|---|
| pierres (carrière) | 99 $ | 0 $ | 42 ⚡ | 2.3 | 78 |
| creuser les tas | 81 $ | 0 $ | 8 ⚡ | 10.6 | 673 |
| bois | 55 $ | 0 $ | 46 ⚡ | 1.2 | 40 |
| cueillette | 41 $ | 0 $ | 0 ⚡ | — | 195 |
| champ | 39 $ | -2 $ | 0 ⚡ | 154.1 | 684 |
| minerais pour les quêtes | 30 $ | 0 $ | 7 ⚡ | 4.5 | 153 |
| demande du panneau | 26 $ | 42 $ | 0 ⚡ | — | 1281 |
| nuit (étal, coursier) | 24 $ | 24 $ | 0 ⚡ | — | — |
| baies | 17 $ | 0 $ | 0 ⚡ | — | 430 |
| chariots et sac | 11 $ | 0 $ | 1 ⚡ | 10.4 | 349 |
| boss pour Merlin | 10 $ | 5 $ | 1 ⚡ | 15.5 | — |
| reprendre au chaudron | 9 $ | 0 $ | 0 ⚡ | — | 181 |
| courrier | 8 $ | 3 $ | 0 ⚡ | — | 379 |
| fil : abri | 1 $ | 0 $ | 4 ⚡ | 0.2 | 105 |
| caverne (combats) | 0 $ | 0 $ | 4 ⚡ | 0.1 | 4 |
| tente | 0 $ | 0 $ | 0 ⚡ | — | — |
| tisane pour les histoires | 0 $ | 0 $ | 0 ⚡ | — | — |
| parler aux habitants | -1 $ | 0 $ | 0 ⚡ | — | -12 |
| tisser | -1 $ | -5 $ | 0 ⚡ | — | -106 |
| four de Remy | -1 $ | 0 $ | 0 ⚡ | — | — |
| cuisiner | -1 $ | 0 $ | 0 ⚡ | — | — |
| réparer cabane et grange | -2 $ | 0 $ | 0 ⚡ | -52.2 | -497 |
| forge d’Igor | -3 $ | -1 $ | 0 ⚡ | — | -244 |
| Golgolas | -4 $ | 0 $ | 21 ⚡ | -0.2 | -7 |
| histoires : gestes dans le monde | -5 $ | 0 $ | 2 ⚡ | -2.2 | -1011 |
| chaudron | -6 $ | 0 $ | 0 ⚡ | — | -390 |
| acheter pour les histoires | -6 $ | -16 $ | 0 ⚡ | — | — |
| fil : Ghostbuster | -7 $ | 0 $ | 0 ⚡ | — | — |
| payer Rouky | -8 $ | -8 $ | 0 ⚡ | — | — |
| fil : mausolée | -8 $ | 0 $ | 0 ⚡ | — | — |
| poulailler | -12 $ | -12 $ | 0 ⚡ | — | -2571 |
| vendre aux marchands | -17 $ | 43 $ | 0 ⚡ | — | -1585 |
| manger | -22 $ | 0 $ | 0 ⚡ | — | — |
| piles plus grandes | -23 $ | -23 $ | 0 ⚡ | — | — |
| vendre le surplus à l’étal | -24 $ | 0 $ | 0 ⚡ | — | -2254 |
| liens : parler à tous | -30 $ | 0 $ | 0 ⚡ | — | -68 |
| équipement | -34 $ | -47 $ | 0 ⚡ | — | -4252 |
| acheter des graines | -43 $ | -55 $ | 0 ⚡ | — | -3840 |
| faire de la place | -149 $ | 78 $ | 0 ⚡ | — | -3232 |

## Temps passé par activité (minutes de jeu par jour, médiane)

| Activité | tranquille | moyen | acharne | decouvreur |
|---|---|---|---|---|
| Golgolas | 11 | 38 | 38 | 6 |
| Jojo (épée) | 0 | 0 | 0 | 0 |
| Merlin | 0 | 0 | 0 | 0 |
| acheter des graines | 1 | 1 | 1 | 0 |
| acheter pour les histoires | 0 | 0 | 0 | 0 |
| animaux | 0 | 0 | 0 | 0 |
| baies | 3 | 2 | 2 | 0 |
| bois | 65 | 83 | 88 | 103 |
| boss pour Merlin | 0 | 0 | 0 | 0 |
| caverne (combats) | 2 | 4 | 4 | 0 |
| champ | 1 | 3 | 3 | 0 |
| chariots et sac | 1 | 2 | 2 | 0 |
| chaudron | 1 | 1 | 1 | 0 |
| courrier | 1 | 1 | 1 | 1 |
| creuser les tas | 3 | 7 | 7 | 0 |
| cueillette | 11 | 13 | 13 | 0 |
| cuisiner | 0 | 0 | 0 | 0 |
| demande du panneau | 1 | 1 | 1 | 0 |
| explorer | 0 | 0 | 0 | 30 |
| faire de la place | 2 | 3 | 3 | 2 |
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
| forge d’Igor | 1 | 1 | 1 | 0 |
| forger | 0 | 1 | 1 | 0 |
| four de Remy | 0 | 0 | 0 | 0 |
| histoires : gestes dans le monde | 0 | 0 | 0 | 7 |
| liens : parler à tous | 26 | 26 | 26 | 27 |
| manger | 0 | 0 | 0 | 0 |
| minerais pour les quêtes | 10 | 12 | 12 | 1 |
| musée | 0 | 0 | 0 | 0 |
| outils au sol | 0 | 0 | 0 | 0 |
| outils de la grange | 0 | 0 | 0 | 0 |
| parler aux habitants | 4 | 4 | 4 | 3 |
| payer Rouky | 0 | 0 | 0 | 0 |
| pierres (carrière) | 79 | 75 | 75 | 41 |
| piles plus grandes | 0 | 0 | 0 | 0 |
| poulailler | 0 | 0 | 0 | 0 |
| reprendre au chaudron | 3 | 3 | 3 | 0 |
| réparer cabane et grange | 0 | 0 | 0 | 0 |
| saluer | 0 | 0 | 0 | 0 |
| tente | 0 | 0 | 0 | 0 |
| tisane pour les histoires | 0 | 0 | 0 | 0 |
| tisser | 0 | 0 | 0 | 0 |
| vendre aux marchands | 0 | 1 | 1 | 0 |
| vendre le surplus à l’étal | 1 | 1 | 1 | 1 |
| vendre à l’étal | 1 | 1 | 1 | 1 |
| équipement | 0 | 0 | 1 | 0 |

## Frise des déblocages (profil moyen) : jour médian de la 1re fois

- **Jours 1 à 7** (43) : outil axe (j1), recette lit (j1), zone place (j1), zone ranch (j1), objet wood (j1), objet bread (j1), quête:cabane.marteau (j1), quête:semaine1.g0 (j1), quête:semaine1.g1 (j1), quête:etal.suzie (j1), quête:etal.vendre (j1), quête:etal.vendu (j1), outil pick (j2), zone carriere (j2), zone town (j2), objet corn_seed (j2), objet stone (j2), quête:fete.aller (j2), quête:fete.saluer (j2), quête:fete.partir (j2), quête:semaine1.g2 (j2), quête:semaine2.g0 (j2), quête:semaine2.g1 (j2), quête:semaine2.g2 (j2), objet iron_ore (j3), quête:semaine3.g0 (j3), quête:semaine3.g1 (j3), quête:cabane.nuit (j4), recette chest (j4), zone house (j4), objet wheat_seed (j4), quête:cabane.cabane (j4), quête:chezsoi.etal (j4), quête:lit.plan (j4), quête:coffre.plan (j4), quête:cabane.j1 (j4), quête:champ.courrier (j4), objet ruby (j5), objet emerald (j6), zone cimetiere (j6), quête:fil2.voir (j6), quête:fil2.sourd (j6), quête:fil2.j2 (j6)
- **Jours 8 à 30** (83) : quête:chezsoi.niveau (j8), zone carriere_haut (j9), quête:fil3.femme (j9), quête:fil3.homme (j9), quête:fil3.j3 (j9), objet lanterne (j9), recette tissu_fibre (j12), quête:grosrocher.lettre (j12), objet copper_ore (j13), outil sword (j13), quête:monstres.lettre (j13), quête:monstres.jojo (j13), objet zinc_ore (j14), outil shovel (j14), zone grange (j14), quête:agri.vendre (j14), quête:champ.outils (j14), quête:agri.becher (j14), quête:agri.semer (j14), quête:champ.becher (j14), outil sickle (j15), zone shop_forge (j15), quête:champ.semer (j15), objet mousseron_s (j15), objet corn (j15), objet chariot_fer (j16), objet chariot_toile (j16), zone rondpoint (j16), quête:agri.recolter (j16), quête:champ.recolter (j16), quête:golgolas.lettre (j16), zone wild (j17), objet chariot_clous (j17), quête:monstres.caverne (j17), objet hay_seed (j17), objet paquerette (j17), zone port (j18), outil knife (j18), recette chaudron (j18), zone resto (j18), zone golgolas (j18), zone quartier (j18), objet wheat (j18), objet chaudron (j18), quête:fil4.j4 (j18), quête:semaine4.g0 (j18), quête:chezsoi.etabli (j18), objet berry (j18), objet straw (j18), objet muguet (j18), objet violette (j18), objet cobalt_ore (j19), quête:semaine5.g0 (j19), objet hay (j19), recette confiture_baies (j19), objet confiture_baies (j19), zone route_est (j19), quête:semaine6.g0 (j20), quête:semaine6.g1 (j20), zone montagne (j20), objet potion (j21), quête:semaine7.g0 (j21), quête:forge.lettre (j21), quête:forge.igor (j21), objet nickel_ore (j21), zone plage (j22), zone route_ville (j22), objet pepite (j22), zone mont_sentier (j23), objet carrot_seed (j23), objet carrot (j23), recette chapeau_paille (j23), objet casque_cuir (j24), objet slime (j25), zone route (j25), objet mure (j26), zone shop_carpenter (j27), recette confiture_mures (j27), objet confiture_mures (j27), recette bonnet (j27), objet bleuet (j28), recette foulard (j29), objet jambieres_cuir (j29)
- **Jours 31 à 120** (72) : objet ghostbuster (j31), quête:fil4.gb (j31), quête:fil4.parle (j31), objet brassieres_cuir (j32), quête:magie.tour (j33), objet coquelicot (j34), objet lavande (j36), quête:fil5.indices (j38), quête:fil5.j5 (j38), recette gilet_laine (j38), recette beau_lit (j39), objet tisane (j39), zone sentier (j40), zone ed (j40), objet silver_ore (j41), objet girolle_s (j43), quête:dale.t1 (j45), quête:dale.t2 (j45), quête:dale.j6 (j45), zone musee_int (j46), objet chapeau_paille (j46), objet armure_cuir (j48), recette tisane (j50), recette potion_vie (j50), quête:lony.parle (j50), quête:lony.enquete (j51), quête:fil6.j7 (j52), quête:fil6.aveu (j52), recette pain_ble (j57), objet pain_ble (j57), quête:fil6.abri (j60), quête:fil6.malle (j60), zone gare (j61), objet bruyere (j62), objet souci (j62), objet chapeau_fourrure (j62), recette pantalon_force (j62), quête:forge.patron (j62), objet cepe_s (j63), objet colchique (j63), quête:forge.four (j63), objet tissu (j64), recette epee_igor (j64), recette lingot_fer (j64), objet manteau_fourrure (j64), zone mont_prairie (j66), quête:preuve.compris (j67), quête:preuve.j8 (j67), objet potion_force (j72), recette sabre_cuivre (j73), objet gelee_royale (j73), quête:pere.lettre (j74), quête:pere.j9 (j74), quête:magie.gelee (j79), objet foulard (j80), zone cave_melodie (j81), objet squelette (j81), quête:fil7.cave (j81), quête:fil7.reste (j81), quête:fil7.rendu (j81), quête:fil7.j10 (j81), objet viande_marmotte (j82), objet massue_troll (j83), quête:golgolas.meteorite (j85), objet griffe_marmotte (j87), objet perce_neige (j92), objet hellebore (j92), objet edelweiss (j94), quête:fil7.mausolee (j95), objet pied_mouton_s (j96), objet croissant (j97), zone dedale (j99)
