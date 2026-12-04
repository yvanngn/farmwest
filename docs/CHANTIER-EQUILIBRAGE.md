# Chantier 2 — Équilibrage et rythme (préparé le 04/12/2026)

**Règle : rien n'est changé dans le jeu sans l'accord de l'utilisateur.** Le chantier mesure, compare et propose ; chaque
réglage proposé est une ligne « valeur actuelle → proposée, pourquoi, effet mesuré » que l'utilisateur accepte ou refuse.
Rappel de l'utilisateur (04/12) : la semaine du Maire est **un guide**, pas une obligation ; qu'elle se finisse vers le jour 10
est très bien (beaucoup d'autres choses à voir et découvrir).

## Le moteur : le robot joueur, pas une copie des règles
`tools/simulate.mjs` (20/11) **recopie** les règles du jeu (coûts, gains, délais) dans son propre modèle : à chaque changement du
jeu, il peut diverger sans le dire. `tools/joueur.mjs` (chantier 1) joue avec les **vrais systèmes** (0,5 s pour 21 jours).
→ On étend le robot joueur : profils, nouvelles stratégies, relevés chiffrés. `simulate.mjs` reste pour comparer, puis sera retiré
s'il n'apporte plus rien (❓ à trancher en fin de chantier).

## Lot E1 — Le robot devient un « joueur-type » mesurable ✅ en partie (04/12)
- [x] Moteur `tools/lib/joueur-core.mjs` (`playGame({ days, seed, profil })`) ; `tools/joueur.mjs [jours] [graine] [profil]` l'utilise (rapport identique à avant).
- [x] 4 profils (`PROFILS`) ; relevés par jour : niveau, XP, argent gagné / dépensé, heure d'épuisement, nouveautés, minutes par activité.
- [x] Nouvelles stratégies : champ (bêcher, semer, récolter), achat de graines, manger, vente aux marchands, place dans le sac (une pile par objet), exploration (découvreur).
- [ ] **À faire avant de conclure** : le robot ne couvre que le début (≈ 14 premiers jours) ; il lui manque replanter en continu, forge, carrière profonde et minerais, Golgolas, monstres, pêche, animaux, agrandissements, enchères et demandes de l'étal. Sans elles, les chiffres au-delà du jour 20 mesurent le robot, pas le jeu.
- [ ] **Profils** (hypothèses écrites en tête de fichier, modifiables) :
  - *Tranquille* : 30 min de jeu par jour réel, s'arrête à 60 % d'énergie, explore, parle beaucoup, vend peu.
  - *Moyen* : une journée de jeu entière, suit les quêtes, vend son surplus.
  - *Acharné* : optimise (cuisine pour l'énergie, vend au meilleur prix, va au plus rentable).
  - *Découvreur* : ignore les quêtes, visite tout, cueille, pêche (pour voir les moments creux sans guide).
- [ ] **Stratégies manquantes** (sinon des pans entiers du jeu ne sont pas mesurés) : champ (bêcher, semer, arroser, récolter), pêche, cuisine pour l'énergie, animaux, marchands, forge, enchères, demandes de l'étal, cadeaux, carrière profonde.
- [ ] **Relevés par jour** : argent (gagné, dépensé, d'où, pour quoi), énergie (quand elle s'épuise, à quelle heure), XP et niveau, objets produits / vendus / gardés, temps passé par activité, déblocages (jour du 1er accès à chaque zone, outil, recette, bâtiment, quête).

## Lot E2 — Simulations massives ✅ outil prêt (04/12)
- [x] `tools/simu-massive.mjs [parties par profil] [jours] [profils]` → `docs/EQUILIBRAGE-MASSIF.md` + `docs/equilibrage/massif-<date>.json` ; 100 parties de 120 jours en 3 min 36 (2 cœurs).
- Référence du 04/12 après (robot élargi : tas, Rouky et pêche, forge jusqu'au gros four, Golgolas et météorite, filons, replantation) — 100 parties de 120 jours :
  - **Niveaux** (moyen) : 5 au jour 7, 6 au jour 12, 7 au jour 35, 8 au jour 62, 9 au jour 103, **10 jamais en 120 jours** ; tranquille : 8 au jour 89.
  - **Énergie épuisée vers 9 h 30 presque tous les jours** (99 %) : ≈ 3 h 30 de jeu, soit ≈ 3 min réelles, puis plus rien d'utile. Moyen et acharné font exactement pareil : jouer plus longtemps ne sert à rien (constat déjà fait le 27/11).
  - **Ennui** : ≈ 70 nouveautés les 30 premiers jours, ≈ 5 entre les jours 31 et 120 ; plus longue série sans nouveauté : ≈ 2 mois.
  - **Argent** : ≈ 60 $ gagnés par jour au 1er mois, ≈ 13 $ ensuite.
  - À lire avec la limite du robot : il ne joue pas encore les monstres et la caverne, le dédale profond, les animaux, la forge après le gros four, le zoo, le musée.
- ✅ **Objets au sol nettoyés la nuit** (décision de l'utilisateur, 04/12) : `clearDrops` (time.js), outils gardés ; test.
- **Référence n° 2 (04/12, après la nourriture)** : le robot cueille (baies, mûres, fleurs, champignons), cuisine (recettes nouvelles d'abord, puis pour garder des plats : 2 / 4 / 6 selon le profil), mange quand l'énergie baisse, gère son sac (12 cases : il vend ce qui ne lui sert pas). Les nouveautés comptent la cuisine, la cueillette, les poissons et la collection. 100 parties de 120 jours :
  - Niveaux (moyen) : 5 au jour 7, 7 au jour 31, 8 au jour 55, **9 au jour 85**, 10 dans 8 % des parties ; tranquille : 9 au jour 100.
  - **La nourriture rend peu** : ≈ 10 ⚡ regagnés par jour en mangeant (baies et mûres limitées, une confiture = 4 baies) ; l'énergie s'épuise toujours vers 8 h 50 (66 % des jours, moyen) et 7 h 50 (tranquille, tous les jours).
  - **Ennui** : ≈ 75 nouveautés le 1er mois, ≈ 11 ensuite ; ≈ 100 jours sur 120 sans nouveauté ; plus longue série ≈ 33 jours (moyen), ≈ 51 (tranquille).
  - **Sac de 12 cases** : il déborde dès qu'on cueille et qu'on garde des plats ; des pierres cassées restaient au sol (puis nettoyées la nuit) tant que le robot ne vidait pas son sac.
  - Toujours à ajouter au robot : monstres et caverne, dédale, animaux, forge complète, zoo, musée.
- [ ] `tools/simu-massive.mjs` : **des centaines de parties** (4 profils × N graines × 120 jours), en parallèle sur les cœurs (worker_threads) ; objectif : < 5 min pour 400 parties.
- [ ] Résultats agrégés : médiane et dispersion (10 % / 90 %) par jour, par profil → `docs/equilibrage/<date>.json` (historique) et `docs/EQUILIBRAGE.md` (constats).
- [ ] **Détecteurs** :
  - *moments creux* : journées où le joueur n'a plus rien d'utile à faire avant 18 h (ou fait la même chose 3 jours de suite) ;
  - *goulets d'argent* : jours où un achat attendu (outil, plan, animal, agrandissement) est impossible faute d'argent, et combien de jours ;
  - *goulets d'énergie* : heure moyenne d'épuisement, part de la journée perdue, effet de la cuisine ;
  - *goulets de matériaux* : pierre (déjà vu : carrière vidée, 12 cailloux par jour), bois, minerais, composants ;
  - *murs* : une étape qui prend plus de X fois la médiane des étapes voisines.

## ✅ Bilan du 04/12 (lots E1 à E5 faits)
- E1 : robot complet (sauf dédale, zoo, poulailler non atteints) : caverne et combats, Jojo, poulailler, poules, musée, forge, cueillette, cuisine.
- E2 : `tools/simu-massive.mjs` (combats, animaux, musée, économie par activité).
- E3 : `tools/reglages.mjs` → `docs/PROPOSITIONS-REGLAGES.md` (8 scénarios, réglages d'essai en mémoire) ; constats et propositions : **`docs/RAPPORT-EQUILIBRAGE.md`**.
- E4 : économie par activité ($ par ⚡, $ par heure) ; multi : économies indépendantes (sauf échanges et marché).
- E5 : `docs/PARCOURS.md` refait en entier.
- ✅ 04/12 (v0.6.29) : décisions appliquées (énergie 120 au niveau 5, plats × 1,3, buissons 3-5, champignons, carrière 6/j, niveaux 6-10 × 0,8, poulailler 1 500 $ au niveau 3, bâtiments en argent, poules 150 $ × 3, tisseur, sac en toile au niveau 6) : voir le rapport.
- ❓ Restent : monstres, panneau (G), marchands (H), contenu du 2e-4e mois ; propositions A à H du rapport (énergie, nourriture, carrière, sac, monstres, XP, panneau, marchands) et pistes de contenu pour le 2e-4e mois (zoo au niveau 12 inaccessible).

## Lot E3 — Courbe de progression
- [ ] **Jour 1 → 30** (premier mois) et **jour 30 → 120** (une année) : frise « quand débloque-t-on quoi » (zones, outils, recettes, bâtiments, quêtes, niveaux 1-10, compétences, réputation de l'étal), par profil, avec la dispersion.
- [ ] Comparaison au rythme visé : ❓ **l'utilisateur donne ses repères** (ex. niveau 5 vers le jour X, ferme « installée » vers le jour Y, une nouveauté au moins tous les N jours).
- [ ] **Propositions de réglages** chiffrées et simulées (on relance avec la valeur proposée et on montre l'effet), jamais appliquées sans accord.

## Lot E4 — Économie
- [ ] **Prix des objets** : rentabilité de chaque activité (argent par énergie et par minute réelle) : bois, pierre, minerais, cultures, pêche, cueillette, cuisine, artisanat ; objets jamais rentables, objets trop rentables.
- [ ] **Étal** : cours (dérive, saturation), demandes du jour, enchères, réputation et étagères, délais de vente selon le prix ; ce que le joueur-type gagne à l'étal vs chez les marchands.
- [ ] **Marchands** : rachats (75 %), achats ; sources et puits d'argent (où va l'argent en fin de partie : « beaucoup d'argent, peu de dépenses » relevé le 27/11).
- [ ] **Multi** (prix communs, marché entre joueurs) : effet d'un 2e joueur sur les cours (simulé avec 2 robots).

## Lot E5 — Parcours du joueur
- [ ] `docs/PARCOURS.md` **refait en entier** (la dernière version date du 23/11, v0.1.133 ; le jeu est en v0.6.x) : arrivée, semaine du Maire, premiers outils, cabane, champ, étal, cuisine, forge, carrière, forêt, Golgolas, multi ; pour chaque étape : ce qu'on peut faire, ce qu'on doit faire, combien de temps (chiffres tirés des simulations du lot E2, pas recopiés).
- [ ] Généré en partie par un outil (tableaux de chiffres), rédigé pour le reste, pour pouvoir le remettre à jour à chaque patch.

## Ordre proposé
E1 → E2 (outils) → E3 et E4 (analyses, propositions) → E5 (parcours). Un compte rendu à la fin de E2, puis de E3-E4, avec les propositions à valider.

## Réponses de l'utilisateur (04/12)
- **Rythme** : pas de jour cible. Le niveau 10 doit être atteignable **avant qu'on ait eu le temps de s'ennuyer**, et ressembler à une **première fin de partie** (d'autres zones se débloqueront plus tard). → Le lot E3 mesure l'ennui (moments creux, répétition, rien de nouveau depuis N jours) jusqu'au niveau 10, et propose de quoi le combler ou de raccourcir.
- **Joueur tranquille** : **30 min de jeu réel par jour** (≈ 2 journées de jeu).
- **Multi** : pris en compte **dès ce chantier** (gains à plusieurs, marché commun, cours partagés : 2 à 4 robots dans la même partie).
- **Heure partagée** : réglé par la règle du jeu : **on ne rejoint une partie à plusieurs qu'avec un personnage neuf**, lié à cette partie : il se synchronise tout de suite sur l'heure du serveur. Le cas « joueur en avance sur le serveur » ne se présente donc pas (rien à changer).
