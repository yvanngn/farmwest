# Patch 0.3.0 — plan par lots

Liste de l'utilisateur du 27/11 ; réponses aux questions du 27/11 intégrées (✅). Les valeurs 💡 restent réglables (n° entre crochets = ligne de sa liste). **Un lot par séance, dans l'ordre.**
Pour lancer un lot : « Farmwest : fais le lot N du patch 0.3.0 (docs/PATCH-0.3.0.md) ».

Règles pour chaque lot :
- Lire CLAUDE.md, la dernière séance de `docs/CARNET.md`, puis **seulement** la section du lot ci-dessous.
- Poser d'abord les questions ❓ du lot (s'il y en a), puis coder. Un test par correction (test du système concerné uniquement).
- Fin de lot : cocher ici (☐ → ☑), une ligne dans le carnet, `node tools/version.mjs "Lot N du patch 0.3.0"` (**patch +1**, pas de mineure), `node tools/build-index.mjs`, commit, push.
- **Dernier lot uniquement** : `node tools/version.mjs minor` → **v0.3.0**, puis remplir `docs/PATCHS.md`.
- Économie (docs/OPTIMISATION-MODELES.md) : un agent `Explore`/`haiku` pour les recherches larges (lot 0, inventaires).

---

## Lot 0 — Structure des patchs (petit) ☑
- [33] Créer `docs/PATCHS.md` : une section par patch (0.3.0, puis les suivants) qui résume les nouveautés pour les joueurs. Une ligne dans CLAUDE.md : « chaque patch a son plan `docs/PATCH-x.y.z.md` et son résumé dans `docs/PATCHS.md` ».
- [6] **Inventaire à remettre à l'utilisateur** (sans coder) : les comptoirs encore vides et les habitants sans travail (src/data/npcs.js, les comptoirs et les boutiques). Lui envoyer la liste, il décide.
- ☑ 27/11 (v0.2.38) : `docs/PATCHS.md` créé, règle dans CLAUDE.md. Inventaire remis (❓ ci-dessous, réponses attendues avant le lot 4) :
  - **Comptoirs sans personne derrière** : la halle du marché (seulement Raoul, 2 soirs par semaine), le magasin d'amélioration, la boulangerie, la boucherie, la poissonnerie. Le musée a un comptoir mais personne derrière.
  - **Comptoirs tenus** : forge (Igor), atelier (Harry), animalerie (Sara), saloon (Ed), restaurant (Remy), clinique (Hailey). Igor et Harry sont dessinés derrière leur comptoir toute la journée **et** ailleurs en ville en même temps (à régler au lot 4).
  - **Habitants sans travail en ville** : Luna (ancienne informaticienne, retape sa maison), Myst (cherche du travail), Golgolas (ermite), Jade (enfant), Suzie (son étal, mais aucun comptoir). Jojo (shérif) attend devant son bureau, qui n'a pas d'intérieur. Franck travaille la nuit (coursier).

## Lot 1 — Bugs rapides (solo) ☑ (27/11, v0.2.39)
- [5] Bug quand on achète un patron à Harry : reproduire avec un test, corriger.
- [10] Sprite de Simplet cassé.
- [11] Luna, Jojo et Igor de profil : la jambe paraît levée sur l'image « debout » → corriger la colonne debout (`tools/stand-frames.py`), vérifier à l'écran.
- [24] En coupant un arbre de la forêt, on voit le message « un grand arbre de la forêt, je pourrai la couper » : ce message ne doit venir que du gros arbre qui bloque.
- [16] Déployer la tente depuis l'icône de la barre du bas ne marche pas en solo (test). Rappel : seulement près de la cabane, sinon un message le dit.
- [26] Cacher le menu poisson tant qu'on n'a pas la canne à pêche.
- [15] Les premiers objets ramassés se rangent d'office dans la barre du bas jusqu'à la remplir.
- [21] Une nuit de sommeil normale rend toute la vie et toute l'énergie (test). Penser à `tools/simulate.mjs`.

## Lot 2 — Ciblage, outils et gestes (structurant) ☑ (27/11, v0.2.40)
- [23] On cible **l'élément devant le personnage** (dans sa direction), pas celui autour de lui. L'icône et l'outil affichés sont ceux de cet élément ; le bon geste est joué. Tests : deux éléments proches (trou et rocher, arbre et fleur), le bon outil à chaque fois. Le bug actuel : en forêt, face à un trou, on voit la pioche et on pioche.
- [23] Les trous : les objets en sortent en sautant, comme le bois et la pierre.
- [31] Couteau : animation pour cueillir fleurs et champignons.
- [20] Refaire entièrement l'animation des PNJ au marteau (on voit un marteau bouger derrière le PNJ).
- [14] Bouton d'action : quand il porte une pastille de notification, il faut savoir quoi regarder → la pastille montre l'icône de la chose concernée (ou une flèche vers elle), sinon pas de pastille.
- ✅ 27/11 : pastilles (⭐ quête, ☰ menu) avec l'icône de ce qui est nouveau, et dans le menu la rubrique et la tuile nouvelles en évidence jusqu'à ce qu'on ouvre la tuile.

## Lot 3 — Interface et menus (solo) ☑ (27/11, v0.2.41)
- [7] La fenêtre d'achat aux comptoirs est simple : pas le menu du jeu par-dessus.
- [8] Menu → 📊 Statistiques : temps de jeu, récoltes (par culture), objets du musée trouvés, bois, pierre, nombre de fois que chaque objet a été fabriqué, poissons pêchés (par espèce), kilomètres parcourus, plus : monstres battus, argent gagné et dépensé, jours passés, cadeaux offerts, matchs de Farm Ball gagnés / perdus, nuits dormies. Tout dans `S.stats` (valeur par défaut dans `defaultState()`), compté par des événements du bus.
- [32] Recettes : icône **grimoire**, qu'on feuillette comme un livre. Une catégorie par marque-page (cuisine, forge, menuiserie…), qui apparaît seulement quand on a appris une première recette du métier. Vide au début, sans marque-page.
- [27] Chaque cœur gagné avec un habitant débloque un morceau de sa bio (fiche de l'habitant) : **un morceau par cœur**. ✅ 27/11 : textes **laissés vides** pour ce patch (structure et fichier seulement : `src/data/bios.js`, un tableau par habitant, une case par cœur) ; l'utilisateur les remplira au patch suivant. Un cœur sans texte n'affiche rien.

## Lot 4 — Comptoirs, horaires et emplois du temps ☑ (27/11, v0.2.42 ; [6] fait en v0.2.44)
- [4] Un habitant à son comptoir ne peut être nulle part ailleurs (test sur toute la journée).
- [4] On n'achète à un comptoir que si l'employé est derrière, aux heures d'ouverture : ✅ **9 h – 18 h pour tous, fermé le dimanche, aucune exception pour l'instant**. Sinon : « Fermé, reviens entre 9 h et 18 h » (ou « X n'est pas là »).
- [6] ✅ 27/11 (choix de l'utilisateur) : exceptions aux horaires : Raoul (la halle, ses soirs) et Franck (coursier de nuit). Halle = Raoul seul. Suzie présente l'étal puis tient la **boulangerie**. Magasin d'amélioration **supprimé** (le « sac plus grand » est retiré : un cadeau plus tard) ; à sa place le **magasin général de Michou** (petit vieux au tablier, aimable, fan de rock ; 3 jours par semaine il joue du ukulélé devant sa boutique et rentre quand il nous voit) : bois, pierres, fleurs communes, graines de blé et de maïs, 5 graines de légumes par saison (💡 liste dans data/veggies.js). **Boucherie** : Gérald (grand gaillard au tablier taché, végétarien, n'aime pas son métier, veut convertir les gens pour fermer). **Poissonnerie** : Mikou (grosse blonde, rit et parle fort, amie de Suzie, veut des enfants, cherche un mari). **Musée** : Ivan « le sage » (connaît tout, aime lire, ~20 ans, amoureux de Mary : il lit le soir à la bibliothèque). **Bibliothèque** (nouvelle, centre-ville) : Mary, fille du shérif, timide, jolie petite brune, ~20 ans ; ouverte 12 h – 23 h. **Jojo** dans son bureau, avec une cellule de prison. Jade : enfant, pas de rôle.
- [13] Les chevaux des ranchs se déplacent naturellement (marche, arrêt pour brouter, demi-tour, jamais dans une clôture).

## Lot 5 — Multijoueur : voir les autres comme soi ☑ (27/11, v0.2.43 — ⚠️ serveur à redémarrer)
- [1] Ne plus afficher le nom de l'autre joueur au-dessus de sa tête.
- [1] Animation de course (pour soi et pour les autres) : cycle de marche plus rapide et plus marqué quand on court.
- [1] L'autre joueur qui entre dans une zone apparaît à sa place (pas de glissade depuis son ancienne position) : quand la zone change, on place directement, sans lissage.
- [1] On voit les gestes des autres (pioche, hache, arrosoir, couteau…) : le geste part avec la position (Broadcast), pas de base.
- [1] Objets par terre visibles par tous ; le premier qui ramasse l'a (le serveur tranche, l'objet disparaît chez tout le monde). Test avec un faux serveur, et test serveur dans `server/test/`.
- [1] Chantiers (planches, bâtiments à réparer, comme la cabane) : afficher ce qu'il faut en tout, ce qu'il reste à mettre et ce qu'on a sur soi, pour chaque matériau, en solo comme en multi.

## Lot 6 — Personnalisation ☑ (27/11, v0.2.45)
- [1] La couleur des yeux est indépendante de la couleur des cheveux (masque des yeux à part, ou yeux exclus du masque des cheveux) ; test : changer les cheveux ne change pas un pixel des yeux, et inversement.

## Lot 7 — Fermes plus grandes (structurant) ☑ (27/11, v0.2.46)
- [19] Agrandir les fermes : ✅ **1,5 × en largeur et 1,5 × en hauteur**. Plus d'enclos imposés au départ : on place soi-même poulailler, porcherie, écurie, etc. (mode placement, comme les meubles). ✅ Construits **avec l'aide du menuisier**, contre du bois et de la pierre (quantités 💡).
- [1] Toutes les fermes ont de l'herbe (sol pré-rendu).
- [17] Labourer : un mode « labour » où l'on glisse le doigt sur la ferme pour tracer ses carrés de terre (comme dans Hay Day), ✅ **Remplace** l'ancien labour (houe / bouton d'action automatique).
- ✅ 27/11 : **remise à zéro de toutes les parties** (`RESET_EPOCH` et `LOCAL_RESET`), pas de migration des anciennes fermes.

## Lot 8 — Maison qui grandit ☑
- [18] Une fois la cabane agrandie : on choisit la forme de ses pièces sur une **grille simple** (3 à 4 formes par pièce). ✅ **Étage au niveau 5 de la cabane, cave au niveau 10** ; le coût augmente à chaque niveau 💡.

## Lot 9 — Forêt et chemins (gros) ☑
- [22] L'arbre qui bloque la forêt est bien plus grand et ferme vraiment le passage.
- [25] Première salle de la forêt : à droite la caverne, en haut un gros arbre à abattre → la grande forêt.
- [25] Grande forêt : plusieurs bois avec clairières, animaux à voir, plusieurs sortes d'arbres, sangliers qui attaquent (et donnent des composants), un boss qui laisse des équipements.
- [25] Troll des bois (rare, au plus une fois tous les 2 jours de jeu) : vend composants, vêtements, une arme, une potion de force, du coca.
- [23] Chemins plus larges et moins anguleux : virages, culs-de-sac, variations, en forêt, à la carrière et dans la caverne.

### Fait (lots 8 et 9, v0.2.47) — valeurs 💡 à valider
- Maison : niveau 1 = cabane agrandie ; on monte au marteau devant la maison (bois 60 + 30 × niveau, pierres 25 + 15 × niveau). Niveaux 2-4 : pièces au rez-de-chaussée ; 5 : étage (escalier) ; 6-9 : pièces de l'étage ; 10 : cave. 4 formes : carrée, en L, en T, couloir.
- Grand arbre de la ferme : en travers des 3 rangées de la sortie est, plein (on ne passe plus à côté).
- Trouée du nord de la forêt : gros arbre (20 coups) → grande forêt 64 × 44 : 7 clairières, fourrés, chemins courbes larges et culs-de-sac ; 260 arbres (chêne, sapin, bouleau, cyprès, arbre en fleurs) ; 6 sangliers (cuir 70 %, défense 30 %) ; Grand Sanglier (clairière du nord-est, 700 PV, cuirasse +5, revient 7 jours après) ; cerfs et lapins qui fuient.
- Troll des bois : un jour pair sur deux au plus, 35 % de chances ; cuir 45 $, défense 70 $, tissu 40 $, chapeau de fourrure 160 $ (+1), manteau de fourrure 240 $ (+2), massue 650 $ (+6), potion de force 120 $ (+8 dégâts, 5 min), coca.
- Virages arrondis dans la forêt, la carrière et le dédale ; la caverne attend le lot 10.

## Lot 10 — Caverne sombre (gros) ☑
- [9] Chaque salle est 20 fois plus grande, on s'y promène, on voit les monstres.
- [9] Chaque salle est tirée au hasard (`g.rnd()`) avec un type : monstres seuls ; monstres + pierre ; pierre + arbres ; monstres + arbres ; monstres + arbres + pierre ; monstres + boss ; boss ; *rare* : gros arbre à casser, gros rocher à casser, labyrinthe avec trésor au bout ; *très rare* : labyrinthe avec monstres et gros trésor.
- ✅ Probabilités 💡 : monstres 20 % ; monstres + pierre 15 % ; pierre + arbres 12 % ; monstres + arbres 12 % ; monstres + arbres + pierre 12 % ; monstres + boss 8 % ; boss 5 % ; gros arbre 4 % ; gros rocher 4 % ; labyrinthe + trésor 6 % ; labyrinthe + monstres + gros trésor 2 %.

### Fait (lot 10, v0.2.48) — valeurs 💡 à valider
- Salle 44 × 36 (≈ 20 fois 10 × 8), caméra qui suit ; grand passage sinueux et large de l'ouest à l'est, galeries, culs-de-sac, piliers.
- Sortie est : nouvelle salle tirée au hasard (profondeur + 1) ; sortie ouest : nouvelle salle moins profonde, la forêt depuis la 1re. L'ancien escalier vers l'étage 2 disparaît.
- Monstres : 6 à 9 (+1 toutes les 2 profondeurs, 4 au plus) ; slimes au début, cochons dès la 3e salle, marmottes dès la 6e. Boss : **Roi des slimes** 💡 (520 PV, rubis / émeraude, argent).
- Pierre : 26 cailloux ; arbres : 22 (dont chênes). Arbre géant / rocher géant : 40 coups, 30 bois + 8 chêne ou 25 pierres + 2 pierres précieuses. Labyrinthe : coffre 200-400 $ + 1 pierre précieuse ; maudit : 700-1 000 $ + 3.

## Lot 11 — Farm Ball : personnages et pouvoirs (gros) ☑
- [2] Chrono de 3 min, puis prolongation d'1 min en **mort subite** (le premier but gagne), puis fin du match (égalité possible).
- [2][3] Au début du match, on choisit son personnage parmi les habitants **qu'on connaît déjà**. Chacun a un rôle (tank, soigneur, corps à corps, contrôle, tireur…), une attaque à lui et un super puissant, décrits en une ligne à l'écran de choix. Inspiration : Brawl Stars et World of Warcraft (idées de pouvoirs, pas de noms ni de dessins repris).
- [2] ✅ 3 cartes de plus : canyon étroit, ville fantôme (beaucoup de caisses), prairie ouverte avec un ruisseau qui ralentit.
- [2] Duel en mode pouvoirs, chacun choisit un habitant : ✅ **en solo contre un bot et en multi contre un joueur**.
- Multi (à deux) : le choix du personnage part avec le lancement ; l'hôte fait tourner les pouvoirs.
- ✅ Rôles validés le 27/11 (valeurs 💡) :
  | Habitant | Rôle | Attaque | Super |
  |---|---|---|---|
  | Igor | Tank | Coup de marteau en arc | Charge qui renverse |
  | Harry | Tank | Coup d'épaule | Bouclier pour l'équipe (3 s) |
  | Hailey | Soigneuse | Tir qui soigne les alliés | Zone de soin |
  | Luna | Soigneuse / contrôle | Fiole | Nuage qui ralentit |
  | Remy | Corps à corps | Louche rapide | Tourbillon |
  | Jade | Corps à corps | Double coup | Bond sur une cible |
  | Myst | Contrôle | Orbe lent | Piège qui immobilise 2 s |
  | Ed | Contrôle | Tir qui repousse | Mur temporaire |
  | Suzie | Tireuse | Tir longue portée | Tir perçant |
  | Manu | Tireur | Rafale de 3 | Pluie de tirs sur une zone |
  | Franck, Rouky, Golgolas | plus tard | | |

### Fait (lot 11, v0.2.49) — valeurs 💡 à valider
- Écran de choix : mode (⚽ match 3 contre 3 ou ⚔️ duel) puis personnage parmi « Toi » et les habitants à qui on a déjà parlé ; une ligne par personnage (rôle, attaque, super). Les bots prennent des habitants au hasard.
- PV : Igor 260, Harry 250, Remy 190, Jade 180, Ed 170, Toi / Myst 160, Hailey / Luna / Manu 150, Suzie 140. Super après 4 touches.
- Chrono 3:00 ; à égalité, 1:00 de mort subite (premier but, ou premier KO en duel) ; sinon match nul, partie remboursée. Duel : 3 KO, sans ballon.
- Cartes : canyon étroit, ville fantôme (caisses), prairie au ruisseau (l'eau ralentit à 55 %). 6 cartes en tout.
- À deux : le mode de l'attente doit être le même ; le personnage du 2e joueur part avec « join », ceux de tous avec « start » ; l'hôte calcule les pouvoirs et envoie zones, murs et effets.

## Lot 12 — Village, maire et décor ☑
- [12] Ranch du maire : la maison paraît beaucoup plus grande. Dedans : cuisine américaine, salon avec bibliothèque, escalier, à l'étage 2 chambres, une salle de bain avec spa, un mini-musée.
- [28] Fontaine : on y jette 1 $ → une prédiction au hasard (« il existerait un zoo », « un jour tu sauras fabriquer des armes », « il paraît qu'il y a une licorne boss », « un fantôme rôde »…). Textes via `DIALOGUES_NOUVELLES.md`.
- [29] Panneau d'affichage : calendrier de l'année avec anniversaires, événements, rendez-vous, et des événements qu'on se planifie soi-même (`S.agenda`).
- [30] Dessiner le cocher et animer les chevaux de la diligence.

### Fait (lot 12, v0.2.50) — valeurs 💡 à valider
- Maison du Maire 24 × 14 (avant 9 × 7) : cuisine américaine (plans, îlot, table), salon (bibliothèque — la cachette est toujours derrière —, canapé), escalier ; étage 24 × 10 : 2 chambres, salle de bain avec spa, couloir du mini-musée (4 vitrines).
- Fontaine du rond-point : 1 $ → une prédiction parmi 10 (4 de l'utilisateur, 6 💡 🆕). Sans argent, on la regarde seulement.
- Grand panneau : onglet « L'année » (4 saisons × 30 jours) : anniversaires (💡 dates), débuts de saison, fêtes, et rendez-vous à soi (S.agenda, 60 au plus) qu'on note et efface ; ils apparaissent aussi dans « À venir ».
- Diligence : à l'arrêt, le cocher attend à côté (dessin du code) et les chevaux piaffent de temps en temps.

## Lot 13 — Clôture du patch 0.3.0 ☑ (robot : 2 orientations, 24 zones, 960 touchers, 0 erreur ; MANUEL et COMPLETION à jour)
- Robot (`node tools/robot.mjs`), tests complets, relecture de `docs/MANUEL.md` et `docs/COMPLETION.md`.
- `node tools/version.mjs minor` → **v0.3.0**, `docs/PATCHS.md` rempli, carnet, push.
