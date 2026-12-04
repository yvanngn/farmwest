# Patch 0.7 — « Le deuxième mois » : les fêtes de l'année (demande du 04/12/2026)

Chaque année, à la fin de chaque saison, une fête. Ce qui change d'une année à l'autre (jeux, concours, monstres, qui est
déguisé, place des décors et des habitants) est **tiré au hasard avec l'année pour graine** : le même tirage pour tous les
joueurs d'une partie. Le **Maire explique la règle** à chaque fois, en arrivant. Code : `src/systems/fetes.js`,
`src/ui/minijeux.js` ; textes dans le registre (`MSG.fetes`, 🆕 à valider) ; tests : `tests/fetes.test.js`.

## Lot 0.7.1 — Le socle des fêtes ✅ (v0.6.39)
- [x] Calendrier (affiché sur le panneau) : 🎶 fête de la plage le 28 de l'été, 🎃 Halloween le 30 de l'automne, 🎄 Noël le 25 de l'hiver, 🌸 fête des fleurs le 28 du printemps (⏳ attend sa description). Annonce le matin.
- [x] Pendant la fête, les habitants sont **tous sur place** (places tirées chaque année parmi les cases libres) ; le Maire près de l'entrée.
- [x] **Pochette surprise** 🎁 (dans le sac : « Ouvrir » → 100 $ et 4 objets) et **bonbons d'Halloween** 🍬 (+100 énergie et +100 vie).
- [x] Décors tirés chaque année (cadeaux, bonhomme de neige, bougies / citrouilles, toiles, chauves-souris, fantômes / lanternes, ballons) ; ⏳ dessins Gemini à la place des émojis.

## Lot 0.7.2 — Noël au ranch ✅ (v0.6.39)
- [x] Le sapin au milieu du ranch, les cadeaux autour. **2 jeux tirés** parmi ceux prêts ; on défie **chaque habitant** (on lui parle, on choisit le jeu) : chaque victoire = un petit lot ; **contre tout le monde = pochette surprise + 100 $**.
- [x] Jeux prêts : **chifoumi** (2 manches gagnantes), **morpion** (match nul = on rejoue), **puissance 4**, **pendu** (mots du Far West et des fêtes, 7 erreurs). L'adversaire gagne s'il peut et bloque souvent, mais il est battable.
- [x] **Pong** (premier à 5 points) et **picross** (grille 5×5 tirée au hasard) : dans le tirage depuis le 04/12.
- ❓ « Mini-jeux à déterminer » : d'autres idées à ajouter au tirage ?

## Lot 0.7.3 — Halloween au centre-ville ✅ (v0.6.39)
- [x] Le soir (18 h → minuit), **5 monstres tirés parmi 12** (loup-garou, vampire, momie, méduse, kraken, zombie, mort-vivant, squelette, diable, extraterrestre, insecte géant, gorille), chacun porté par un habitant tiré au hasard (ça change chaque année).
- [x] On parle à un monstre → **tous les noms des habitants** sont proposés → le bon : des **bonbons** ; les 5 démasqués : la **pochette surprise**.
- [ ] ⏳ Costumes dessinés (Gemini) à la place de l'émoji du monstre.
- [x] **Un seul essai par monstre** (décision du 04/12).

## Lot 0.7.4 — Fête de la plage ✅ en partie (v0.6.39)
- [x] À la plage, de 10 h à 21 h : le Maire inscrit aux concours de l'année (**1 ou 2 tirés**) ; chaque concours gagné = une pochette surprise.
- [x] Prêts : **réflexe** (un curseur à vitesse au hasard, l'arrêter dans la zone verte : 2 réussites sur 3) et **plus gros mangeur** (10 burgers ; barre d'endurance à vitesse au hasard : manger dans le vert, s'étouffer dans le rouge ; l'adversaire mange à son rythme).
- [x] **Pêche** (le plus de poissons en 30 s), **beauté** (tenue jugée par 3 juges), **course** (taper vite, façon Track & Field), **lancer de coquillage** (élan puis angle) : prêts le 04/12, les 6 concours sont dans le tirage.
- [x] À la plage (confirmé le 04/12).

## Lot 0.7.5 — Fête des fleurs ✅ (v0.6.40)
- [x] Le 28 du printemps, au **centre-ville, au ranch et dans la zone résidentielle** (habitants répartis dans les trois). **Concert** au ranch (Harry, Rouky et Ed sur la scène, la musique de la fête). **100 trous** à fouiller (✋) : un seul gros lot (300 $, 2 pochettes, une potion de vie), ~35 % un petit lot, le reste rien. **Cache-cache avec Jade** : cachée au hasard dans l'une des trois zones (le haut de sa tête dépasse d'un buisson) ; la trouver = pochette surprise.
- [x] La **grande clairière** fixe (04/12) : entre la ferme et la forêt ; fleurs de saison, arbres. Le gros arbre de la sortie est de la ferme barre désormais la clairière (même hache en cuivre).

## (ancien) Fête des fleurs et grande clairière
- [x] **La grande clairière** : faite (voir 0.7.5).
- [ ] La fête elle-même : ❓ description à venir de l'utilisateur.

## Lot 0.7.6 — Red Rhum, l'année 2 ✅ trois premières étapes (v0.6.40)
- [x] Dessiné par le code : jeune, blond, cheveux longs, yeux clairs, foulard rouge. Au début de l'année 2, il attend **sur notre ferme** ; on lui indique la zone résidentielle (sa tente, en haut à droite). Puis : il nous **parle mal** (7 jours), il répand des **rumeurs** (un habitant sur trois les répète, l'amitié baisse un peu), puis le **sabotage** (21 jours) : le **train reste à quai**, en panne, et la diligence ne part plus de la gare ; le soir, il rôde à la gare.
- [x] **Il reste un rival** (décision du 04/12) : pas de réconciliation pour l'instant ; dernière étape de sa quête : « Red Rhum est désormais ton rival… ».

## (ancien) Red Rhum
- [ ] Au début de l'année 2, **Red Rhum** arrive : jeune homme plein de vie qui cherche une vie rustique, veut s'installer **sur notre ferme** ; on lui dit de prendre la place vide de la zone résidentielle ; il se met à nous **détester petit à petit** et cherche à **nous chasser**.
- ❓ À préciser : ses actions contre nous (rumeurs ? sabotages ? pétition à la mairie ?), comment ça se termine (réconciliation ? départ ?), son apparence (planche Gemini), sa maison.

## Ce qui reste du patch 0.7 (feuille de route)
- 0.7.2 bis : paliers visibles des niveaux 6 à 10 ; ❓ zoo au niveau 8, 9 ou 10.
- Scènes de cœurs (3, 5, 8) ; carnets pêche, musée, collection ; dédale profond comme zone de fin du niveau 10.

## Lot 0.7.7 — Le fantôme du cimetière ✅ (v0.6.40)
- [x] Au nord de la ferme, un **sentier** (panneau : ↑ la carrière, → le cimetière) ; le **cimetière** à l'est (tombes, allée). Les hululements des premières nuits mènent vers lui ; il n'apparaît plus sur la ferme.
- [x] **Le voir** (la nuit) lance la quête secondaire. On ne peut pas lui parler… avant le **Ghostbuster** d'Igor (**niveau 6**, le creux du milieu de partie : 5 minerais de fer — il n'y a pas de lingot dans le jeu —, 30 pierres, 3 rubis, 2 émeraudes).
- [x] Il veut trouver la paix : son corps est enterré quelque part. Les habitants ont tous **une rumeur** (nouveau sujet « 👻 Le fantôme du cimetière ? ») ; **Rouky** donne le bon indice : son **abri**, à côté de sa cabane, a été bâti là où il y a eu un crime. **1 000 $** pour qu'il le rebâtisse, **500 coups de pioche** (bois et pierres), le **squelette** apparaît → au fantôme : **400 XP** (fin de la première partie). Il reste, veut vivre au village : un **mausolée** à bâtir dans la zone résidentielle (200 bois, 300 pierres, au marteau) → il devient un **habitant**, visible de tous, devant son mausolée.
- [ ] ⏳ Dessins (fantôme, tombes, abri, mausolée) : émojis en attendant Gemini ; l'abri est **rebâti par Rouky 3 jours après** (04/12). Le fantôme **luit dans la nuit** (son propre halo), et on le voit bien.

## Corrections du 04/12
- [x] L'outil `textes-vers-registre` aplatissait les listes de textes : corrigé (les règles des fêtes sont restaurées).
