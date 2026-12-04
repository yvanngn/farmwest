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

## Lot E1 — Le robot devient un « joueur-type » mesurable
- [ ] **Profils** (hypothèses écrites en tête de fichier, modifiables) :
  - *Tranquille* : 30 min de jeu par jour réel, s'arrête à 60 % d'énergie, explore, parle beaucoup, vend peu.
  - *Moyen* : une journée de jeu entière, suit les quêtes, vend son surplus.
  - *Acharné* : optimise (cuisine pour l'énergie, vend au meilleur prix, va au plus rentable).
  - *Découvreur* : ignore les quêtes, visite tout, cueille, pêche (pour voir les moments creux sans guide).
- [ ] **Stratégies manquantes** (sinon des pans entiers du jeu ne sont pas mesurés) : champ (bêcher, semer, arroser, récolter), pêche, cuisine pour l'énergie, animaux, marchands, forge, enchères, demandes de l'étal, cadeaux, carrière profonde.
- [ ] **Relevés par jour** : argent (gagné, dépensé, d'où, pour quoi), énergie (quand elle s'épuise, à quelle heure), XP et niveau, objets produits / vendus / gardés, temps passé par activité, déblocages (jour du 1er accès à chaque zone, outil, recette, bâtiment, quête).

## Lot E2 — Simulations massives
- [ ] `tools/simu-massive.mjs` : **des centaines de parties** (4 profils × N graines × 120 jours), en parallèle sur les cœurs (worker_threads) ; objectif : < 5 min pour 400 parties.
- [ ] Résultats agrégés : médiane et dispersion (10 % / 90 %) par jour, par profil → `docs/equilibrage/<date>.json` (historique) et `docs/EQUILIBRAGE.md` (constats).
- [ ] **Détecteurs** :
  - *moments creux* : journées où le joueur n'a plus rien d'utile à faire avant 18 h (ou fait la même chose 3 jours de suite) ;
  - *goulets d'argent* : jours où un achat attendu (outil, plan, animal, agrandissement) est impossible faute d'argent, et combien de jours ;
  - *goulets d'énergie* : heure moyenne d'épuisement, part de la journée perdue, effet de la cuisine ;
  - *goulets de matériaux* : pierre (déjà vu : carrière vidée, 12 cailloux par jour), bois, minerais, composants ;
  - *murs* : une étape qui prend plus de X fois la médiane des étapes voisines.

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

## Questions à trancher avant E3
- ❓ Repères de rythme souhaités (niveau 10 vers quel jour pour le joueur moyen ? une nouveauté tous les combien de jours ?).
- ❓ Combien de temps réel par jour joue le joueur-type « tranquille » ?
- ❓ Le multi compte-t-il dans l'équilibrage (gains à plusieurs, marché commun) dès ce chantier, ou plus tard ?
