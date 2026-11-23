# Parcours du début de Farmwest

Ce qu'on peut faire, ce qu'on doit faire et combien de temps ça prend, de l'arrivée en train à la grange réparée.
**But : que le joueur ait toujours quelque chose à faire, sans trop de choses en même temps.**
À jour au **23/11/2026 (v0.1.133)**, d'après le code. On le met à jour avec le skill `parcours-debut`.

## Les repères de temps
- **Une journée** (6 h → 1 h du matin) dure environ **15 min réelles** (1 min de jeu = 0,78 s).
- **L'énergie** : 100. La tente rend 100 % par nuit. Pas couché à 1 h → clinique (−10 % d'argent).
- **Un coup** de hache ou de pioche coûte **0,65 ⚡**. Un arbre : 8 coups, 3 à 5 bois. Un caillou : 6 coups, 1 pierre. Un gros caillou : 9 coups, 2 pierres.
  → 100 ⚡ ≈ 154 coups ≈ **19 arbres (≈ 75 bois)** ou **≈ 26 pierres**. En moyenne : **1 bois ≈ 1,3 ⚡**, **1 pierre ≈ 3,9 ⚡**.
- **Un coup de marteau** (réparations) pose 1 bois et 1 pierre et coûte **0,2 ⚡** : un tout petit peu.
- **L'argent de l'étal** arrive **la nuit** (coursier de nuit), pas tout de suite.

## La cuisine : le coefficient de récupération d'énergie
Dès le **jour 2**, Remy (rencontré à la fête) donne le plan du **chaudron** : 10 pierres + 5 bois (≈ 45 ⚡, une seule fois).
On cueille les **baies** (11 buissons) et les **mûres** (5 ronces), 2 à 4 fruits chacun, qui repoussent en 2 jours ; on les fait cuire au chaudron.

| Plat | Ingrédients | Énergie | Temps (cueillette + cuisson) |
|---|---|---|---|
| Confiture de baies | 4 baies | **+45 ⚡** | ≈ 1 min |
| Confiture de mûres | 3 mûres | **+45 ⚡** | ≈ 1 min |
| (baies crues, pour comparer) | 1 baie | +1 ⚡ | — |

Par jour, les buissons donnent en moyenne ≈ 16 baies et 7 mûres, soit **6 confitures au plus (≈ +270 ⚡)**.

**Coefficient de récupération** = énergie utilisable dans la journée ÷ 100 (la tente seule).
| Joueur | Ce qu'il fait | Coefficient | Énergie par jour |
|---|---|---|---|
| Sans cuisine | dort, c'est tout | **× 1** | 100 ⚡ |
| **Lambda** | 1 confiture par jour, avec ce qu'il ramasse en passant | **× 1,45** | 145 ⚡ |
| Appliqué | 3 confitures, 3-4 min de cueillette | **× 2,35** | 235 ⚡ |
| Maximum | toutes les baies et mûres, ≈ 6 min | **× 3,7** | 370 ⚡ |
Repère simple : **1 minute de cueillette et de cuisine ≈ +45 ⚡, soit presque une demi-journée d'énergie.**

## Le premier jour, dans l'ordre (on prend ses marques)
| Moment | Ce qui se passe | Temps moyen |
|---|---|---|
| Intro | train, Myst sur le quai, diligence (légende, centre-ville, place et étal) ; Myst annonce la fête du Maire | 3-4 min (accélérable, passable) |
| 6 h | Premiers pas : tente, pioche (contre la grange), hache (grand arbre) | 3-5 min |
| Matinée | couper du bois, casser des pierres (carrière au nord) ; les habitants parlent de la fête | toute l'énergie |
| En passant par la place | **scène de l'étal** : Suzie vend à Hailey, explique, donne un bois | 1-2 min |
| 18 h | **invitation du Maire** : on ne peut aller que vers le ranch (et pas dormir) | 2 min de marche |
| Le soir | **fête d'accueil** au ranch, temps en pause : 13 habitants, buffet, concert, chifoumi ; Remy propose d'apprendre à cuisiner | 5-10 min |
| Minuit | si on n'y est pas allé, le Maire vient nous chercher | — |
| Après la fête | retour à la tente, dormir ; 22 h : 1er hululement (Ghostbuster apparaît) si on veut | — |

## Le jour 2 : la cuisine
| Ce qu'on fait | Énergie | Temps |
|---|---|---|
| Aller voir Remy au restaurant (plan du chaudron) | 0 | 2-3 min (aller-retour) |
| Fabriquer le chaudron (10 pierres + 5 bois) et le poser sur la ferme | ≈ 45 ⚡ | 2 min |
| Cueillir baies et mûres, faire 1 à 3 confitures | +45 à +135 ⚡ | 1 à 3 min |
→ dès le jour 2, la journée vaut **145 à 235 ⚡** au lieu de 100.

## Ce qu'on DOIT faire (quête « Premiers pas » : on ne voit que les 3 prochaines étapes)
| Étape | Ce qu'il faut | Énergie | Temps moyen (joueur lambda, × 1,45) |
|---|---|---|---|
| Déployer la tente | sac → tente → Déployer | 0 | 1 min |
| Trouver la pioche et la hache | marcher | 0 | 3-5 min |
| Dormir dès 18 h | (après la fête, le 1er soir) | — | — |
| Retaper la cabane | 40 bois + 15 pierres (40 coups de marteau) | ≈ 120 ⚡ | jour 1 + un peu du jour 2 |
| Réparer le four de Remy (couteau) | 30 pierres + 15 bois | ≈ 145 ⚡ | ≈ 1 jour |
| Rafistoler la grange (pelle) | 100 bois + 60 pierres | ≈ 385 ⚡ | ≈ 2 jours et demi |
→ grange réparée vers le **jour 5** (joueur lambda), le **jour 4** en cuisinant beaucoup, le **jour 6** sans cuisine.
Puis : la cuisine du chef (déjà commencée le jour 2), le premier champ (courrier des graines le lendemain de la pelle), la quête du jour au panneau (dès le jour 2 : 10 bois → 60 $).

## Ce qu'on PEUT faire sans énergie
- Parler aux habitants (+20 d'amitié par jour chacun) : on les a tous rencontrés à la fête.
- Cueillir baies, mûres et fleurs ; cuisiner au chaudron (dès le jour 2).
- Vendre à l'étal (argent la nuit) ou tout vendre à moitié prix à la décharge.
- Explorer : centre-ville, quartier, ranch, port, plage ; la nuit, Ghostbuster.
(Marteler la cabane, le four ou la grange coûte maintenant un tout petit peu : 0,2 ⚡ par coup.)

## Cohérence (audit du 22/11, corrigé le 23/11)
| Où | Le souci | Fait |
|---|---|---|
| Conseil de la récolte et courrier des graines | « au bac de vente » | ✅ « à l'étal ou à la décharge » |
| Myst, sur la place (intro) | « c'est ton étal » | ✅ « c'est l'étal de la place » |
| Intro → fête | personne n'en parlait | ✅ Myst l'annonce à la fin de l'intro ; avant la fête, les habitants en parlent |
| Ghostbuster | visible dès la 1re minute | ✅ n'apparaît qu'au 1er hululement |
| Toutes les quêtes | toutes les étapes affichées | ✅ « ✔ N étapes faites », puis les 3 prochaines, « … et N de plus » |
| Commentaire du code de Manu | « ranch au sud du rond-point » | ✅ « à l'est » |

## Trop de choses en même temps ?
- **Jour 1** : chargé mais en ligne droite (outils → bois/pierre → étal en passant → fête). Ça va.
- **Jour 2** : Remy et le chaudron donnent un vrai objectif nouveau ; la cuisine reste facultative mais aide beaucoup.
- **Jours 3-5** : on n'affiche plus que 3 étapes par quête : le journal est plus lisible. L'énergie reste la seule vraie limite.

## Les trous (là où le joueur s'ennuie)
| Moment | Pourquoi | Pistes 💡 (à valider) |
|---|---|---|
| **Jours 3-5, après l'énergie** | four + grange ≈ 530 ⚡ ; même en cuisinant, il reste quelques minutes de journée | demandes des habitants rencontrés à la fête (petites livraisons), pêche sans énergie au début |
| **Pas de champ avant la grange** | la pelle est dans la grange (jour 4-5) | une petite parcelle « d'essai » avec quelques graines dès la fête (cadeau de Luna ?) |
| **Peu d'argent les premiers jours** | l'étal paie la nuit ; bois et pierre valent peu | les confitures se vendent 25-30 $ : la cuisine sert aussi à gagner de l'argent |
| **Le soir (après 18 h)** | à part le fantôme, peu de choses dehors (la fête n'a lieu qu'une fois) | le saloon d'Ed le soir, pêche de nuit |

## Historique des mises à jour
- 16/11/2026 : première version (lots 1 à 4, Ghostbuster) ; puis cabane, grange, soupe, tente 100 %.
- 22/11/2026 23h30 : refait en entier — nouvelle intro, coups à 0,65 ⚡, journée de 15 min, cabane 40/15, four de Remy, scène de l'étal, argent la nuit, fête d'accueil. Audit de cohérence.
- 23/11/2026 : la cuisine dès le jour 2 (plan du chaudron par Remy le lendemain de la fête, chaudron 10 pierres + 5 bois), coefficient de récupération d'énergie, coût des réparations (0,2 ⚡ par coup), corrections de l'audit, 3 étapes affichées par quête.
