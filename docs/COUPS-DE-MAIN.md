# Coups de main (validation à l'oral avec l'utilisateur, 17/12)

**Développé le 17/12 (nuit)** : `src/data/coupsdemain.js` (les 125, textes 🆕), `src/systems/coupsdemain.js` (tirage, panneau, discussion), `src/ui/coupjeux.js` (l'écran : 12 gestes et la course de Lony), `tests/coupsdemain.test.js`, robot `node tools/coups-main.mjs [filtre] [--images]`.
💡 à valider : amitié +30 (discussion 20, quête 80 ; Bynou : +10 à Ed, Suzie et Jade) ; une chance sur deux environ chaque matin ; fini à 22 h ; bague de Harry 2 % ; les habitants cachés ne demandent rien avant qu'on les ait rencontrés ; après deux jours sans, si aucun nouveau n'est possible, un déjà vu peut revenir ; à plusieurs, chaque joueur a son coup de main.

## Règles décidées par l'utilisateur
- **Un seul par jour au plus**, dans tout le village ; certains jours, aucun, mais **jamais plus de 2 jours de suite sans**.
- **Tirage sans remise** : on les voit tous une fois avant d'en revoir un.
- **5 par habitant** (24 habitants, 120 en tout), avec des objets, des lieux et des activités qui changent.
- Annoncé par un petit mot sur le **panneau d'affichage** et une icône **petite main** au-dessus de la tête (différente du « ! » des quêtes).
- 5 à 10 secondes, sans énergie ni pénalité ; disparaît le soir ; un peu d'amitié en plus.
- **Routines** (validé) : elles ne changent pas. On ne tire le matin que ce qui est possible ce jour-là ; le panneau dit où et jusqu'à quelle heure ; la petite main ne s'affiche que si l'habitant est arrêté au bon endroit ; il attend pendant le coup de main ; rien les jours de fête ni pendant une scène de l'histoire (jours non comptés dans la limite de 2).
- **Figurants** (validé) : quand un coup de main demande quelqu'un d'autre (dispute, client du saloon, patient…), ce sont des figurants sans nom (`data/figurants.js`), jamais un habitant pris dans sa routine.

## Liste (toute validée par l’utilisateur le 17/12 ; les textes restent 🆕)
1. Manu : ✅ papiers envolés · ✅ affiche de travers · ✅ retrouver son chapeau emporté par le vent · ✅ tenir le ruban d'une inauguration · ✅ l'aider à répéter son discours
2. Remy : ✅ marmite qui déborde · ✅ porter un plat · ✅ retrouver un ingrédient au marché · ✅ goûter et deviner ce qui manque · ✅ chasser une poule de la cuisine
3. Ed : ✅ faire glisser une chope · ✅ redresser les chaises · ✅ rouler un tonneau jusqu'au saloon · ✅ réaccorder le piano · ✅ retrouver un chapeau oublié et son propriétaire
4. Suzie : ✅ pain au bon moment · ✅ sac de farine · ✅ livrer une brioche encore chaude · ✅ éloigner les pigeons de l'étal · ✅ décorer un gâteau
5. Harry : ✅ fouiller la sciure devant l'atelier (clous, crayon, très rarement une petite bague) · ✅ tenir une planche sur un chantier en ville · ✅ ramasser les tuiles tombées d'un toit · ✅ planter un clou bien droit · ✅ lui apporter son mètre oublié
6. Igor : ✅ soufflet en rythme · ✅ tremper une pièce brûlante · ✅ rapporter un fer à cheval égaré · ✅ tenir le cheval pendant le ferrage · ✅ trier les clous par taille
7. Hailey : ✅ bandages · ✅ trousse jusqu'au patient · ✅ cueillir une plante qui soigne · ✅ rattraper un patient qui se sauve avant la piqûre · ✅ livrer un remède
8. Luna : ✅ oiseaux du potager · ✅ épouvantail · ✅ rattraper une poule échappée · ✅ refermer une barrière avant que la chèvre sorte · ✅ trier ses graines mélangées
9. Franck : ✅ enveloppe tombée · ✅ éclairer son chemin · ✅ deviner une adresse effacée · ✅ calmer un chien qui bloque le passage · ✅ porter un colis trop lourd
10. Myst : ✅ animal blessé · ✅ chat apeuré · ✅ retirer une épine d'une patte · ✅ remettre un oisillon dans son nid · ✅ donner le biberon à un agneau
11. Jojo : ✅ traces jusqu'à un objet volé · ✅ avis de recherche · ✅ retrouver les clés de la prison · ✅ raccompagner un client du saloon · ✅ calmer une dispute sur la place
12. Sara : ✅ rattraper un lapin · ✅ retrouver un de ses chats · ✅ brosser un poney · ✅ remplir les gamelles dans le bon ordre · ✅ ramener un chiot à sa maison
13. Gérald : ✅ caisse de légumes · ✅ mouches de la vitrine · ✅ récupérer une saucisse volée par un chien · ✅ cacher ses carottes quand un client arrive · ✅ peser une commande
14. Mikou : ✅ poisson qui saute · ✅ glace qui fond · ✅ éloigner une mouette · ✅ décharger une caisse au port · ✅ ranger les poissons par taille
15. Michou : ✅ boîtes qui tombent · ✅ rythme du ukulélé · ✅ retrouver une corde du ukulélé · ✅ compter la caisse · ✅ livrer un paquet oublié
16. Ivan : ✅ vase cassé · ✅ épousseter une vitrine · ✅ remettre un squelette dans l'ordre · ✅ redresser les tableaux · ✅ déterrer un fossile près du musée
17. Mary : ✅ ranger trois livres · ✅ trouver qui fait du bruit · ✅ retrouver un livre oublié sur un banc · ✅ recoller une page arrachée · ✅ tenir l'échelle
18. Mme Lilly : ✅ effacer le tableau · ✅ compter les craies · ✅ ramener un élève qui traîne · ✅ récupérer le ballon sur le toit · ✅ sonner la cloche à l'heure
19. Jade : ✅ cache-cache · ✅ cerf-volant · ✅ sauter à la corde · ✅ faire des ricochets · ✅ retrouver Stella, son doudou cochon
20. Rouky : ✅ démêler son filet · ✅ bâton à Rox · ✅ rattraper sa barque qui dérive · ✅ chercher des vers · ✅ retrouver sa botte dans l'eau
21. Simplet : ✅ wagonnet bloqué · ✅ trier les cailloux · ✅ rallumer sa lanterne · ✅ retrouver son casque · ✅ compter avec lui jusqu'à dix
22. Golgolas : ✅ arroser sans noyer · ✅ ranger ses pierres · ✅ attraper une luciole au crépuscule · ✅ rester immobile pour ne pas faire fuir un cerf · ✅ replanter une pousse
23. Merlin : ✅ fiole qui tombe · ✅ bonne couleur · ✅ rattraper son balai · ✅ rattraper son chapeau qui vole · ✅ retrouver un mot de sa formule
24. Lony : ✅ retrouver Mister Bunny · ✅ l'accompagner à l'école · ✅ chasser le monstre sous le lit · ✅ recoudre l'oreille de Mister Bunny · ✅ faire une course
25. Bynou (le chat) : ✅ le faire descendre d'un arbre · ✅ retrouver sa pelote de laine · ✅ le sortir d'un tonneau · ✅ le ramener chez Ed quand il s'est enfui · ✅ l'empêcher de voler un poisson chez Mikou

## Pistes techniques (💡 de Claude, pour la séance de développement)
- Quelques gestes réutilisables suffisent pour les 125 : fouiller des endroits, attraper ce qui bouge, appuyer au bon moment ou en rythme, porter d'un point à un autre, trier ou remettre dans l'ordre, retrouver quelqu'un ou quelque chose. Données `src/data/coupsdemain.js` (habitant, geste, lieu, texte), logique pure `src/systems/coupsdemain.js`, écran par `src/ui/minijeux.js` (événement `minijeu`).
- Icône au-dessus de la tête : à côté de `drawAskIcon` / `wantsTalk` (`renderer.js`). Parler : accroche dans `talk` (`social.js`), après les quêtes et la prime de Jojo. Lieu et heures : `routines.js`, `placeNPC`. Inconnus : `data/figurants.js`. Doudou cochon de Jade : Stella.
- Amitié : `data/amitie.js`. Textes au registre (`texts.js`), accords « (e) », tutoiement. Test : chaque lieu atteignable à pied, sans remise, jamais plus de 2 jours sans, rien les jours de fête.
- Publier : test ciblé, `version.mjs`, manuel, `export-dialogues.mjs`, `build-index.mjs`, push sur `main` (l'Action échoue à cause du paiement GitHub : normal). Fichier de test : `ESBUILD=/opt/npm-tools/node_modules/.bin/esbuild node tools/fichier-unique.mjs` → `sorties/farmwest-test.html`, à envoyer dans le chat.
