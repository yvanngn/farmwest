# Rapport d'équilibrage — 04/12/2026 (v0.6.27, chantier 2, lots E3 et E4)

D'après des centaines de parties jouées par le robot avec les **vrais systèmes du jeu** (`tools/joueur.mjs`, `tools/simu-massive.mjs`,
`tools/reglages.mjs`). Détail des chiffres : `docs/EQUILIBRAGE-MASSIF.md` (100 parties de 120 jours) et `docs/PROPOSITIONS-REGLAGES.md`
(192 parties, 8 scénarios). **Rien n'a été changé dans le jeu** : les propositions de la fin attendent l'accord de l'utilisateur.

Une journée de jeu ≈ 15 min réelles. Joueur tranquille : 30 min par jour réel (≈ 2 journées de jeu) ; moyen : 1 h (≈ 4).
Limite à garder en tête : le robot joue tout le jeu actuel sauf le dédale profond (derrière l'énorme rocher de 10 000 coups), le zoo et le chantier du poulailler qu'il n'atteint pas (300 bois + 200 pierres).

## ✅ Décisions de l'utilisateur appliquées (04/12, v0.6.29)
| Décision | Avant → maintenant |
|---|---|
| Énergie max : **récompense du niveau 5** (lettre du Maire) | 100 → **120** |
| Plats (énergie et vie) | × **1,3** (confiture 45 → 58 ⚡, ragoût 60 → 78, pain 25 → 32…) |
| Buissons | 2-4 → **3-5** fruits |
| Champignons | se mangent : **+2 ⚡ et un peu de vie** (4 / 6 / 12 selon la taille) 💡 |
| Carrière (et carrière du haut) | 1 → **6** cailloux par jour |
| XP à gagner pour les niveaux 6 à 10 | × **0,8** (niveau 10 : 6 300 → 5 280 XP) ; 11 et 12 gardent leurs écarts |
| Poulailler | chantier 300 bois + 200 pierres → **1 500 $ chez Harry, dès le niveau 3** (matériaux déjà déposés rendus) |
| Autres bâtiments | en argent 💡 : chenil 1 000 $ (niv 3), porcherie 2 500 $ (niv 4), bergerie 3 500 $ (niv 5) |
| Poules | 400 $ → **150 $**, **3 au plus** |
| **Métier de tisseur** (ancien couturier) | chapeau de paille (12 pailles), bonnet (2 laines), foulard (2 tissus), gilet de laine (4 laines + 2 tissus) ; patrons au magasin général (50 à 300 $) ; vêtements vendus (pas portés) 💡 prix |
| Niveau 6 | **patron du sac en toile** (20 pailles + 2 tissus) : **+2 places**, une fois |
- Effet mesuré (100 parties de 120 jours) : **niveau 10 vers le jour 92 pour le joueur moyen** (avant : 12 % des parties) ; tranquille : niveau 9 vers le jour 77 (niveau 10 : 28 %). Poulailler acheté dans 56 % des parties (moyen) ; l'argent se dépense enfin (≈ 400 $ restants au jour 120 au lieu de 4 000).
- Toujours à traiter : **le contenu du 2e au 4e mois** (l'ennui ne bouge pas avec les chiffres) ; monstres (question ouverte, voir la réponse à l'utilisateur).

## 1. Courbe de progression (E3)
| | Niveau 5 | Niveau 7 | Niveau 8 | Niveau 9 | Niveau 10 |
|---|---|---|---|---|---|
| Moyen (jour de jeu) | 7 | 32 | 57 | 89 | 12 % des parties avant le jour 120 |
| Moyen (jours réels, 1 h/j) | 2 | 8 | 14 | 22 | — |
| Tranquille (jour de jeu) | 10 | 37 | 69 | 28 % avant le jour 120 | jamais |
| Tranquille (jours réels, 30 min/j) | 5 | 19 | 35 | — | — |

- **Premier mois très riche, puis presque plus rien** : ≈ 75 nouveautés (outils, recettes, zones, objets, poissons, étapes de quêtes) les 30 premiers jours, **≈ 10 à 20 ensuite** ; ≈ 100 jours sur 120 sans aucune nouveauté ; plus longue série ≈ 3 à 7 semaines de jeu.
- Frise (moyen, jour médian) : semaine du Maire, cabane, chaudron, plage et Rouky au jour 1-7 ; épée, champ, Golgolas au jour 8-15 ; puis la forge (≈ jour 33) et la potion de vie (≈ jour 90). Entre les deux, rien de nouveau.
- **Ce n'est pas une question de chiffres** : aucun des 7 réglages essayés ne fait baisser l'ennui (toujours ≈ 105 jours sans nouveauté). Il manque du **contenu** entre le 2e et le 4e mois.
- Le niveau 10 n'a pas l'allure d'une « première fin » : il arrive (quand il arrive) au milieu d'une longue période sans nouveauté.

## 2. Énergie et nourriture
- **Énergie épuisée vers 9 h du matin** (moyen, 95 % des jours) et 7 h 50 (tranquille) : ≈ 3 h de jeu, soit ≈ 3 min réelles d'activité utile par journée ; le reste de la journée : cueillir, cuisiner, parler, pêcher.
- **La nourriture rend peu** : 5 à 12 ⚡ regagnés par jour en mangeant (une confiture = 4 baies = +45 ⚡ ; 11 buissons et 5 ronces, 2 à 4 fruits, qui repoussent en 2 jours).
- Jouer plus longtemps ne sert à rien (moyen et acharné : mêmes chiffres) : l'énergie plafonne la journée.

## 3. Économie (E4)
| Activité (moyen) | Gain / jour | Énergie / jour | $ par ⚡ |
|---|---|---|---|
| Demande du panneau | ≈ 20-30 $ | 0 | — |
| Cueillette (baies, fleurs, champignons) | ≈ 13 $ | 0 | — |
| Bois | ≈ 5 $ | ≈ 68 ⚡ | **0,1** |
| Pierres | ≈ 2 $ | ≈ 16 ⚡ | **0,1** |
| Tas (pelle) | ≈ 4 $ | ≈ 6 ⚡ | 0,7 |
| Champ (blé) | ≈ 1 $ | ≈ 0 | **8** |
| Étal (ventes de la nuit) | ≈ 1 $ | 0 | — |
- **La demande du panneau fait l'essentiel des revenus** : elle paie **2,5 à 4 fois** la valeur des objets demandés (15 bois à 2 $ → 80 $ ; 10 pierres → 80 $ ; 6 baies → 50 $).
- **Les marchands rachètent à 20 %** du prix (pas 75 % comme le disaient d'anciennes notes) : vendre aux marchands ne rapporte presque rien.
- Le bois et les pierres (2 $) servent aux réparations, pas à gagner de l'argent ; le champ est l'activité la plus rentable par énergie, de loin.
- Fin de partie : 4 000 à 5 500 $ au jour 120, **peu de dépenses** (graines, patrons, poules) : l'argent s'accumule sans débouché (constat du 27/11 confirmé).
- **Multi** : l'économie de chaque joueur est indépendante (étal, cours, demandes, panneau propres à chacun, `S.etal`, `S.stand`, `S.daily`) ; seuls les **échanges** (`trade.js`) et le **marché entre joueurs** (`net/market.js`) relient les joueurs. Jouer à plusieurs ne change donc pas le rythme d'un joueur, sauf s'il échange (non simulé : dépend des joueurs). Piste : des objectifs communs (projets de la mairie, chantiers à plusieurs) donneraient une raison économique de jouer ensemble.

## 4. Combats, animaux, pierre
- **Combats** : le joueur moyen perd ≈ 3 combats sur 4 à la caverne (1,8 monstre par combat en moyenne : les voisins rejoignent le combat) ; un seul slime vert laisse le héros à ≈ 13 PV sur 100. Le robot finit par n'y aller que bien nourri et pas le lendemain d'une défaite.
- **Pierre** : la carrière ne fait repousser qu'**un caillou par jour** (`NATURE.carriere.rocksDay = 1`) une fois son stock de départ cassé ; la grange (60), le four (30), le chaudron (10), le gros four (60), le poulailler (200) se disputent la même pierre.
- **Poulailler** : jamais bâti en 120 jours par le robot (300 bois + 200 pierres), donc pas d'animaux.
- **Sac de 12 cases** : il déborde dès qu'on cueille et garde des plats ; ce qui ne tient pas reste au sol (puis disparaît la nuit).

## 5. Propositions de réglages (à valider, rien n'est appliqué)
Effet mesuré sur les mêmes parties (`docs/PROPOSITIONS-REGLAGES.md`) :

| Proposition | Valeur actuelle → proposée | Effet mesuré (moyen) |
|---|---|---|
| A. Énergie max | 100 → 130 (ou 150) | niveau 9 : jour 86 → 74 (à 150) ; niveau 10 atteint : 17 % → 92 % (à 150) ; journée utile jusqu'à 10 h |
| B. Nourriture | plats × 1,5 ; buissons 2-4 → 3-5 baies | énergie mangée × 2 ; combats gagnés 18 → 27 % ; niveaux à peu près inchangés |
| C. Carrière | 1 → 6 cailloux par jour | pierre débloquée (grange, four, poulailler) ; progression à peu près inchangée |
| D. Sac de départ | 12 → 16 (ou 18) cases | niveau 7 : jour 33 → 26 ; plus d'argent (+13 %) |
| E. Monstres | × 0,75 (PV et attaque) | combats gagnés : 18 → 67 % (à × 0,7) |
| F. XP des niveaux 6 à 10 | × 0,8 (ou × 0,75) | niveau 10 : 17 % → 75 % des parties (à × 0,75), vers le jour 93 |
| **A à F ensemble (modéré)** | énergie 130, plats × 1,5 et 3-5 baies, carrière 6/j, sac 16, monstres × 0,75, niveaux × 0,8 | **niveau 10 vers le jour 78 dans 100 % des parties** (≈ 20 jours réels à 1 h/j) ; tranquille : jour 109 (83 %) |
| G. Demande du panneau | récompense × 2,5 à 4 la valeur | à rapprocher de × 1,5-2, et rendre l'étal plus intéressant (sinon tout passe par le panneau) — à simuler si l'utilisateur le souhaite |
| H. Rachat des marchands | 20 % | 30-40 % ? (aujourd'hui presque inutile) — à simuler si souhaité |

## 6. Le vrai sujet : le contenu du 2e au 4e mois
Les réglages accélèrent la montée en niveau mais **ne comblent pas le creux** après le premier mois. Pistes de contenu (à choisir par l'utilisateur) :
- un **rendez-vous par semaine** (fête de saison, marché du samedi plus riche, concours de la mairie, visite d'un marchand ambulant) ;
- des **paliers visibles vers le niveau 10** : chaque niveau 6-10 débloque une zone, une recette, un bâtiment ou un habitant (aujourd'hui les niveaux 6 à 9 débloquent peu) ;
- le **poulailler et les animaux** plus tôt (chantier moins cher ou en plusieurs étapes) : une routine quotidienne qui manque ;
- la **pêche, la collection et le musée** mis en avant comme objectifs (espèces, vitrines) ;
- les **scènes de cœurs** des habitants (3, 5, 8) réparties dans le 2e et le 3e mois ;
- le **zoo** : il s'ouvre au **niveau 12** (`ZOO_LEVEL`), alors que les niveaux sont plafonnés à 10 (`LEVEL_CAP`) : il est inaccessible aujourd'hui ; le rendre accessible (niveau 8-10) ajouterait une nouveauté dans le creux ;
- le **dédale profond** accessible autrement que par 10 000 coups de pioche, pour en faire la « zone de fin » du niveau 10.
