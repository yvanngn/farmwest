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
- [x] **Fléchettes** (04/12) : le viseur se promène tout seul sur la cible ; descendre de 101 à 0 tout juste, 3 fléchettes par tour, dans le tirage de Noël.
- [x] **Ticket à gratter** (04/12) : 10 $ chez Michou, se gratte au doigt dans le sac : 0, 5, 10, 30, 50, 100 $ ou 500 $ (1 %). 💡 Chances : 58 % rien, 20 % 5 $, 14 % 10 $, 4 % 30 $, 2 % 50 $, 1 % 100 $, 1 % 500 $ (en moyenne 9,60 $ par ticket).

## Lot 0.7.3 — Halloween au centre-ville ✅ (v0.6.39)
- [x] Le soir (18 h → minuit), **5 monstres tirés parmi 12** (loup-garou, vampire, momie, méduse, kraken, zombie, mort-vivant, squelette, diable, extraterrestre, insecte géant, gorille), chacun porté par un habitant tiré au hasard (ça change chaque année).
- [x] On parle à un monstre → **tous les noms des habitants** sont proposés → le bon : des **bonbons** ; les 5 démasqués : la **pochette surprise**.
- [x] Costumes dessinés (Gemini) à la place de l'émoji du monstre (les 12, 20/12).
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
- 0.7.2 bis : paliers visibles des niveaux 6 à 10. ✅ Zoo : niveau 12 (décision du 05/12), pas encore conçu.
- Scènes de cœurs (3, 5, 8) ; dédale profond comme zone de fin du niveau 10 (❓ à préciser).
- [x] Carnets pêche, musée, collection (05/12) : « 📚 Carnets à remplir » en tête des quêtes (avancée + Ouvrir), nouvel onglet 🏛️ Musée dans le Carnet (par collection, pièces trouvées / rapportées / inconnues).

## Lot 0.7.7 — Le fantôme du cimetière ✅ (v0.6.40)
- [x] Au nord de la ferme, un **sentier** (panneau : ↑ la carrière, → le cimetière) ; le **cimetière** à l'est (tombes, allée). Les hululements des premières nuits mènent vers lui ; il n'apparaît plus sur la ferme.
- [x] **Le voir** (la nuit) lance la quête secondaire. On ne peut pas lui parler… avant le **Ghostbuster** d'Igor (**niveau 6**, le creux du milieu de partie : 5 minerais de fer — il n'y a pas de lingot dans le jeu —, 30 pierres, 3 rubis, 2 émeraudes).
- [x] Il veut trouver la paix : son corps est enterré quelque part. Les habitants ont tous **une rumeur** (nouveau sujet « 👻 Le fantôme du cimetière ? ») ; **Rouky** donne le bon indice : son **abri**, à côté de sa cabane, a été bâti là où il y a eu un crime. **1 000 $** pour qu'il le rebâtisse, **500 coups de pioche** (bois et pierres), le **squelette** apparaît → au fantôme : **400 XP** (fin de la première partie). Il reste, veut vivre au village : un **mausolée** à bâtir dans la zone résidentielle (200 bois, 300 pierres, au marteau) → il devient un **habitant**, visible de tous, devant son mausolée.
- [ ] ⏳ Dessins (fantôme, tombes, abri, mausolée) : émojis en attendant Gemini ; l'abri est **rebâti par Rouky 3 jours après** (04/12). Le fantôme **luit dans la nuit** (son propre halo), et on le voit bien.

## Corrections du 04/12
- [x] L'outil `textes-vers-registre` aplatissait les listes de textes : corrigé (les règles des fêtes sont restaurées).

## Lot 0.7.8 — 🌾 Agriculture (04/12)
- [x] Nouvelle compétence **Agriculture** (comme minage et bûcheron, mêmes paliers d'XP) : **+1 XP par carré semé, +3 par carré récolté**.
- [x] Niveau 1 : **blé et maïs** (magasin de Michou). Niveaux 2, 3 et 4 : un nouveau légume **par saison** ; niveau 5 : deux par saison + le **pommier** (200 $, 3 jours pour grandir, puis 4 pommes tous les 2 jours sans replanter). Les légumes ne se sèment qu'à leur saison ; Michou ne vend que ce qu'on peut semer.
- [x] Temps de pousse : 200 s au niveau 2, 240 s au 3, 280 s au 4, 320 s au 5 (le maïs : 180 s).
  - Niv. 2 : radis (printemps), haricot vert (été), pomme de terre (automne), oignon (hiver)
  - Niv. 3 : carotte, courgette, betterave, ail
  - Niv. 4 : laitue, concombre, poireau, navet
  - Niv. 5 : petits pois, épinard, tomate, poivron, citrouille, chou, panais, chou frisé + pommier
- [x] Dessins des légumes et du pommier (Gemini, 20/12 : legumes-1 et legumes-2, lg_* ; pomme dans le sac).

## Carte v4 (04/12)
- [x] La carte de la région fournie par l'utilisateur (sentier, cimetière, clairière, forêt, mausolée, tente de Red Rhum) remplace la v3 dans le jeu ; repères du joueur replacés.

## Lot 0.7.9 — Blé, maïs et cuisine (04/12)
- [x] Blé et maïs : à l'étal, et à la **boulangerie un peu plus cher** (💡 1,25 × le prix, payé tout de suite ; les autres marchands : 20 %).
- [x] Au chaudron (connus avec lui) : **pain de blé** (3 blés), **pain de maïs** (2 maïs), **pop-corn** (1 maïs) ; **poisson grillé** (n'importe quel poisson).
- [x] **Cuisine western** : une fois la cabane retapée, Harry la construit (1 000 $, 50 bois, 50 pierres, 10 tissus). Le comptoir de la cabane devient un **fourneau** (cuisson × 0,6, plats « (cuisine) » : énergie et vie × 1,4) et des **placards** (48 cases, nourriture seulement). 💡 valeurs.
- [x] Lettre de Golgolas : niveau 5 → **niveau 6**.

## Lot 0.7.10 — La pêche refaite (04/12)
- [x] Façon World of Warcraft : on lance, on attend **4 à 13 s** ; le bouchon frémit parfois (**fausse touche** : ne pas ferrer), puis il **plonge** : toucher dans la seconde. Plus on est rapide, plus le poisson est gros ; trop tôt ou trop tard, il est perdu. (L'ancien combat à la jauge est retiré.)
- [x] **32 poissons** : étang, rivière de la ville, lac gelé (eau douce) ; plage et port (mer). Chaque eau et chaque saison ont les leurs, avec un **poisson cher et très rare** par coin (carpe koï dorée, esturgeon, cristivomer, hippocampe doré, espadon…). Tous se mangent crus (énergie et vie) et se cuisent. 💡 espèces, prix et chances.
- [x] Quête secondaire **« Mon premier poisson »** dès la canne ; longue quête **« La collection de Rouky »** : un poisson de chaque sorte, une **petite pochette surprise (30 $ + un petit objet)** par nouvelle sorte. Les poissons portent une **série** (1) : une prochaine série aura sa propre quête.
- [x] Dessins des nouveaux poissons (Gemini, 20/12 : objets-poissons2 et 3 ; les 32 poissons sont dessinés).

## Lot 0.7.11 — Météo vivante (04/12)
- [x] Nouveau temps : **sécheresse** (été), plus d'**orages** l'été, tempêtes l'hiver.
- [x] Chaque matin : **pluie** = cultures en avance (+25 % du temps de pousse) ; **orage** = avance aussi, mais la **grêle couche 10 %** des cultures ; **sécheresse** = retard (−35 %) ; **neige** = retard (−50 %) sauf pour les légumes d'hiver. 💡 valeurs.
- [x] Les habitants : à l'abri sous la pluie **et la neige** ; un soir d'orage, chacun rentre chez soi ; en pleine sécheresse, à l'ombre du saloon l'après-midi. L'écran se teinte de chaleur.

## Lot 0.7.12 — Succès (04/12)
- [x] **26 succès** en 5 familles (collections, records, amitiés, ferme, aventure), dans 📓 Carnet → 🏆 Succès, avec leur avancée ; annoncés quand on les obtient. 💡 liste et paliers.

## Corrections et ajouts du 04/12 (soir)
- [x] Les messages (XP gagnée…) ne passent plus sur la bulle de dialogue en haut de l'écran (téléphone) : ils se posent juste dessous.
- [x] Carrière du haut : on recule un peu (× 0,78) et l'image est lissée au lieu d'être en gros pixels.
- [x] Escaliers de la carrière : effet de profondeur (chaque volée plus bas est plus étroite et plus sombre, ombre des parois).
- [x] Smileys bien centrés dans leur cercle (roue des émotions).
- [x] **Habitants qui disparaissaient** (le forgeron après lui avoir parlé) : un vendeur hors de ses heures d'ouverture mais « au travail » reste dans sa boutique ; en fermant, il part vers sa prochaine étape par la porte ; Myst et Ivan sortent par une porte. Le contrôle des routines (`tools/routines.mjs`) signale désormais tout habitant qui disparaît sur place.
- [x] Ranch : la **grande maison du Maire** (plus grande, à étage, le spa en haut), enseigne « RANCH » ; la mairie est au centre du centre-ville.
- [x] **Rivière de l'est** : de l'ouest de la caverne (montagne) à la mer, à l'ouest du musée et du zoo ; ponts sur la route de la montagne et sur la route ranch → musée ; **pont coupé** vers le zoo. On y pêche les poissons de rivière. Carte de la région v5 (avec la rivière) intégrée.

## 0.7.2 bis — Niveaux 8 et 9 (décidé le 06/12) ✅ (v0.6.85)
### Niveau 8 : récompenses du musée (vitrine de 4 pièces complète)
- [x] À chaque vitrine complète : **toujours un décor pour la ferme** (copie de la pièce) + **un succès** 🏆.
- [x] En plus : soit de l'**argent** (au début), soit une **pochette surprise**.
- ✅ 06/12 : **100 $** ou une pochette surprise (les mêmes que les autres du jeu), **au hasard**.
### Niveau 9 : l'école et l'enfant mystérieux
- [x] **Centre-ville** : une **école** (ouverte de 10 h à 16 h) et une **maîtresse** ; sa **maison** dans la zone résidentielle (agrandir la zone s'il manque de place). Jade est la seule élève.
- [x] **Clairière** : un gros **buisson**, simple décor dès le début du jeu.
- [x] **Niveau 9** : du jour au lendemain, un **nouvel enfant** est à l'école, avec un **petit lapin**. Lui parler lance la quête : trouver d'où il vient et pourquoi il est là.
- [x] Nouvelles conversations : les villageois ne savent pas qui il est, d'où il vient, ni où il dort.
- [x] L'attendre à 16 h et le suivre : il va dans la clairière et dort dans le buisson. Une fois la quête lancée, on peut **entrer dans le buisson** : petit lit, petite salle d'eau, petite cuisine.
- [x] On l'**aide à construire sa maison** ; au fil des étapes, il raconte qu'il devait venir avec ses parents, capturés par des bandits, et qu'il s'est retrouvé ici du jour au lendemain.
- [ ] La suite de la quête : niveaux suivants.
- ✅ 06/12 : la maîtresse **Mme Lilly Mytooth**, l'enfant **Lony**, le lapin **Mister Bunny**.
- ✅ Maison de Lony : sur un **terrain vide réservé de la zone résidentielle** (réarranger les maisons ou agrandir la zone si besoin), en **5 étapes** de **100 bois + 100 pierres** ; à chaque étape, Lony raconte un bout de sa vie.
- ⏳ Dessins Gemini : plus tard (dessins de secours en attendant).

## Atelier des personnages (06/12, avant les niveaux 8 et 9, demandé par l'utilisateur)
- Lots 1 et 2 (mannequin) puis tournant : personnalisation totale à partir des planches du héros et de l'héroïne (marche, hache, pioche) ; moteur `src/render/perso.js`, écran 👕 Atelier refait. Détail : `docs/CHANTIER-ATELIER.md`.
- 06/12 soir : objectif ramené aux 6 personnages tout prêts sans défaut. Planche de contrôle (`tools/persos/controle-persos.py`), chapeaux posés au front, barbe aux couleurs des cheveux avec relief, manches d'outil jamais recolorés ni coupés, coiffures selon le personnage, carte des parties automatique pour un nouveau personnage.
- 06/12 soir (fin) : l'atelier devient l'écran du personnage (« personnage dessiné » retiré : c'est l'atelier sans réglage ; un personnage existant y est repris avec ses couleurs) ; manche prolongé jusqu'au chapeau quand l'outil levé en est détaché ; pieds du vagabond et de la mécano à l'arrêt de profil remis dans le bon sens dans l'atelier.
- 06/12 soir (suite) : profils corrigés (manches de hache et de pioche, fer de l'outil sous les chapeaux, éclats gardés, miettes effacées).
- 06/12 (soir) : personnages tout prêts (les 6 héros dessinés) et cartes des parties de leurs modèles 2 ; essai Gemini de l’outil en couches préparé.
- 07/12 soir : tête inversée du vagabond à l'arrêt corrigée (STAND_FIX retiré du chemin de l'atelier) ; personnage de l'atelier gardé au redémarrage (`toDoll`) ; grange à l'est de la cabane (x29-34, porte 32), boîte aux lettres entre les deux (27, 8), pioche au mur est de la grange ; routines : Jade à l'école en semaine (Bynou après 16 h), école fermée le week-end, Jojo devant son bureau, Mme Lilly plus posée sur un meuble, plus de PNJ empilés le week-end.
- 07/12 soir (suite, décisions de l'utilisateur) : Ed tient le saloon le week-end de 9 h à 22 h, repos le lundi ; jour de pluie, chacun reste chez soi ; tous les habitants vont aux fêtes des saisons, et Sara, Gérald, Mikou, Michou, Ivan, Mary et Mme Lilly à la fête d'accueil ; trajets zone par zone par la route la plus courte (plus de sortie par la porte de l'école), Lony marche au pas de l'école au buisson, Ivan va à pied du musée à la bibliothèque.
- 07/12 soir (v0.6.99) : la diligence dépose au portail sud de la ferme ; à l'étal, ❓ au-dessus de Hailey, accueil, bois (sac plein : un objet du sac), explication, étal ouvert, puis fondu au noir ; images gardées en cache d'une version à l'autre et redemandées si le réseau a coupé ; le héros garde le nom tapé (pas celui du profil).
- 07/12 soir (v0.6.100) : cimetière à 20 tombes en pierre ou en bois, dessinées en pixel (l'émoji clignotait), une épitaphe 🆕 par tombe (✋) ; arbres des zones (chêne, sapin, cerisier) plus coupés en haut ; panneau du sentier remonté au-dessus de l'embranchement ; chemin nord de la ferme sans le bout qui menait au mur ouest ; habitants qui marchent sans saccades (glissement entre deux minutes de jeu).
