# Parcours du début de Farmwest

Ce qu'on peut faire, ce qu'on doit faire et combien de temps ça prend, de l'arrivée en train à la grange réparée.
**But : que le joueur ait toujours quelque chose à faire, sans trop de choses en même temps.**
À jour au **22/11/2026 (23h30, v0.1.132)**, d'après le code. On le met à jour avec le skill `parcours-debut`.

## Les repères de temps
- **Une journée** (6 h → 1 h du matin) dure environ **15 min réelles** (1 min de jeu = 0,78 s).
- **L'énergie** : 100. La tente rend 100 % par nuit. Pas couché à 1 h → clinique (−10 % d'argent).
- **Un coup** de hache ou de pioche coûte **0,65 ⚡**. Un arbre : 8 coups, 3 à 5 bois. Un caillou : 6 coups, 1 pierre. Un gros caillou : 9 coups, 2 pierres.
  → 100 ⚡ ≈ 154 coups ≈ **19 arbres (≈ 75 bois)** ou **≈ 26 pierres**.
- **Le marteau** (réparations) ne coûte pas d'énergie.
- **L'argent de l'étal** arrive **la nuit** (coursier de nuit), pas tout de suite.

## Le premier jour, dans l'ordre
| Moment | Ce qui se passe | Temps moyen |
|---|---|---|
| Intro | train, Myst sur le quai, diligence (légende, centre-ville, histoire, place et étal), dépôt devant la ferme | 3-4 min (accélérable, passable) |
| 6 h | Premiers pas : tente, pioche (contre la grange), hache (grand arbre) | 3-5 min |
| Matinée | couper du bois, casser des pierres (carrière au nord) | toute l'énergie |
| En passant par la place | **scène de l'étal** : Suzie vend à Hailey, explique, donne un bois | 1-2 min |
| 18 h | **invitation du Maire** : on ne peut aller que vers le ranch (et pas dormir) | 2 min de marche |
| Le soir | **fête d'accueil** au ranch, temps en pause : 13 habitants, buffet, concert, chifoumi | 5-10 min |
| Minuit | si on n'y est pas allé, le Maire vient nous chercher | — |
| Après la fête | retour à la tente, dormir ; 22 h : 1er hululement (Ghostbuster) si on veut | — |

## Ce qu'on DOIT faire (quête « Premiers pas »)
| Étape | Ce qu'il faut | Énergie | Temps moyen |
|---|---|---|---|
| Déployer la tente | sac → tente → Déployer | 0 | 1 min |
| Trouver la pioche et la hache | marcher | 0 | 3-5 min |
| Dormir dès 18 h | (après la fête, le 1er soir) | — | — |
| Retaper la cabane | 40 bois + 15 pierres | ≈ 110 ⚡ | 1 jour |
| Réparer le four de Remy (couteau) | 30 pierres + 15 bois | ≈ 135 ⚡ | 1 jour et demi |
| Rafistoler la grange (pelle) | 100 bois + 60 pierres | ≈ 365 ⚡ | 3 à 4 jours |
Puis, à la suite : la cuisine du chef (chaudron), le premier champ (courrier des graines le lendemain de la pelle), la quête du jour au panneau (dès le jour 2 : 10 bois → 60 $).

## Ce qu'on PEUT faire sans énergie
- Parler aux habitants (+20 d'amitié par jour chacun). **Depuis la fête, on les a tous rencontrés le 1er soir.**
- Cueillir baies, mûres et fleurs ; les griller au feu de camp.
- Marteler la cabane, le four ou la grange avec ce qu'on a ramassé.
- Vendre à l'étal (argent la nuit) ou tout vendre à moitié prix à la décharge.
- Explorer : centre-ville, quartier, ranch, port, plage ; la nuit, Ghostbuster.

## Cohérence : ce qui ne colle pas (audit du 22/11)
| Où | Le souci | Proposition 💡 |
|---|---|---|
| Conseil de la récolte (farming.js) | « La paille se vend 1 $ **au bac de vente** » : le bac n'existe plus (étal et décharge) | « … à l'étal ou à la décharge » |
| Myst, sur la place (intro) | « Et là, c'est **ton** étal » : c'est l'étal de la place, que Suzie nous apprend à utiliser | « Et là, c'est l'étal de la place » |
| Intro → fête | personne ne parle de la fête avant 18 h ; l'invitation tombe d'un coup | Myst, à la fin de l'intro : « Le Maire donne une petite fête pour toi ce soir, à son ranch. » |
| Ghostbuster | visible dès la 1re minute (« Un hululement dans la nuit… ») alors qu'il ne s'est rien passé | n'afficher la quête qu'au 1er hululement |
| Premiers pas | 7 étapes affichées d'un coup (tente, nuit, pioche, hache, cabane, four, grange) | n'afficher que les 2-3 prochaines étapes |
| Commentaire du code de Manu | « ranch **au sud** du rond-point » : il est à l'est | corrigé dans le code (commentaire seulement) |

## Trop de choses en même temps ?
- **Jour 1** : c'est chargé mais en suivant une ligne (outils → bois/pierre → étal en passant → fête). Ça va.
- **Jours 2-5** : beaucoup d'étapes en parallèle dans le journal (cabane, four, grange, quête du jour, Ghostbuster, étal), mais **une seule ressource limite tout : l'énergie**. Le joueur ne se perd pas, il attend.

## Les trous (là où le joueur s'ennuie)
| Moment | Pourquoi | Pistes 💡 (à valider) |
|---|---|---|
| **Jours 2-5, après l'énergie** | four + grange ≈ 500 ⚡ = 4 à 5 jours de coupe ; il reste 8-10 min de journée sans énergie | demandes des habitants rencontrés à la fête (petites livraisons), pêche sans énergie au début |
| **Pas de champ avant la grange** | la pelle est dans la grange (jour 4-5) | une petite parcelle « d'essai » avec quelques graines dès la fête (cadeau de Luna ?) |
| **Peu d'argent les premiers jours** | l'étal paie la nuit ; bois et pierre valent peu | normal pour démarrer ; les plats emportés à la fête dépannent |
| **Le soir (après 18 h)** | à part le fantôme, peu de choses dehors (la fête n'a lieu qu'une fois) | le saloon d'Ed le soir, pêche de nuit |

## Historique des mises à jour
- 16/11/2026 : première version (lots 1 à 4, Ghostbuster) ; puis cabane, grange, soupe, tente 100 %.
- 22/11/2026 23h30 : refait en entier — nouvelle intro (train, diligence), coups à 0,65 ⚡, journée de 15 min, cabane 40/15, four de Remy, scène de l'étal, argent la nuit, **fête d'accueil chez le Maire**. Audit de cohérence.
