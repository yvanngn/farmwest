# Chantier 5 — Idées en plus (préparé le 04/12/2026)

Mêmes règles que les chantiers précédents : outils hors du jeu, rien de visible pour le joueur sans accord, défauts francs
corrigés directement. Les lots qui touchent le **serveur** demandent un redéploiement de `server/` (l'Action le fait ; les
nouvelles tables se créent toutes seules au démarrage, `schema.sql` est rejouable).

## Lot I1 — « 🐞 Signaler un bug » ✅ (04/12)
- [x] ⚙ Réglages → 🐞 Signaler un bug : le texte du joueur + une **capture réduite** de l'écran (JPEG 640 px) + zone, position, date du jeu, niveau, argent, énergie, taille d'écran, 5 dernières erreurs. Le panneau se ferme pendant la capture (on voit le jeu).
- [x] Serveur : `bug_report` (table `ferme_bugs`), possible même sans profil connecté ; 5 rapports au plus par connexion.

## Lot I2 — Journal d'erreurs serveur ✅ (04/12)
- [x] Chaque erreur du téléphone (déjà notée sur l'appareil) part au serveur, **regroupée** (même message, même endroit = un envoi avec un compte), toutes les minutes ; gardée sur l'appareil hors ligne (`src/net/rapports.js`).
- [x] Serveur : `err_report` (table `ferme_erreurs`, une ligne par empreinte : nombre, joueurs touchés, version, première et dernière fois).

## Lot I3 — Tableau de bord admin ✅ première version (04/12)
- [x] Mode god → 🧭 → **📊 Tableau de bord** : joueurs en ligne et salons, joueurs, parties, sauvegardes de la semaine ; **où les joueurs s'arrêtent** (dernière journée connue) ; niveau atteint ; temps par zone ; bugs signalés avec capture (bouton « ✅ Corrigé ») ; erreurs regroupées.
- [ ] À ajouter : **quelles quêtes bloquent** (étape en cours de chaque joueur depuis N jours) → il faut l'envoyer dans le résumé du jour (I4).

## Lot I4 — Statistiques de jeu anonymes ✅ (04/12)
- [x] Un résumé par journée de jeu, **sans nom ni identifiant** (empreinte salée côté serveur) : temps réel par zone, ce qui a été fait dans la journée (bois, pierres, récoltes, fabrications, monstres, argent gagné et dépensé…), niveau, argent, zone. Table `ferme_stats_jour`.
- [x] ⚙ Réglages → ♿ Confort → « 📊 Statistiques anonymes » : **activées par défaut**, coupables. ❓ À confirmer (voir questions).

## Lot I5 — Sauvegarde dans le nuage renforcée ✅ (04/12)
- [x] **5 dernières journées** gardées par le serveur (`ferme_saves_hist`, choix de l'utilisateur) ; ⚙ → 💾 Sauvegardes → 🕘 Anciennes versions → ↩️ Revenir (la version actuelle va dans la copie de secours).
- [x] 📤 Exporter ma partie (fichier JSON) ; 📥 Importer (solo seulement).
- [ ] Historique : garder les **N dernières sauvegardes** par joueur et par partie (table `ferme_saves_hist`), une par jour de jeu au plus.
- [ ] Retour en arrière : depuis ⚙ (le joueur) et le tableau de bord (l'admin, pour un joueur qui signale un bug bloquant).
- [ ] Export / import d'une partie : fichier `.farmwest` (JSON compressé, signé pour éviter la triche en multi).

## Lot I6 — Anti-triche multijoueur ❌ abandonné (04/12 : « c'est un jeu entre amis »)
- [ ] Le serveur vérifie les sauvegardes d'une partie à plusieurs : argent et objets qui bondissent d'une sauvegarde à l'autre (au-delà de ce qu'une journée peut rapporter), duels (déjà vérifiés par le joueur touché : à faire côté serveur), marché (prix, quantités).
- [ ] Ce qui est suspect est **signalé** dans le tableau de bord (pas d'exclusion automatique).

## Lot I7 — Musique et sons par le code ✅ (04/12)
- [x] On **complète** dans le style western et harmonica : thèmes printemps, été, automne (l'hiver garde le sien), ville, saloon (piano), mine (carrière, dédale, caverne), forêt, mer (plage, port). Ambiances : vent (montagne, carrière du haut, route, hiver dehors), rivière (rond-point, centre-ville), mer, brouhaha du saloon.
- [ ] Thèmes par zone et par saison, ambiances (vent, rivière, saloon) générés par le code (Web Audio), sans fichier.
- [ ] Réglages : volume par catégorie (musique, ambiances, bruitages).

## Lot I8 — Génération de zones ✅ (04/12)
- [x] Carrière (le dédale de Simplet) : nouvelle à **chaque saison** ; dédale profond et forêt : **chaque semaine** ; graines = la date (mêmes pour tous les joueurs d'une partie). Le tracé de départ est celui d'avant. Ancien tracé oublié (cailloux, filons, arbres repoussent). Chemin garanti : `tests/zones-gen.test.js` (20 tracés chacun). La caverne tirait déjà une nouvelle salle à chaque visite : inchangée. La carrière du haut (dessinée d'après l'image de référence) ne change pas.
- [ ] Carrière, forêt et dédales qui changent selon des règles (graine par saison), avec **test de chemin garanti** (l'outil `tools/zones.mjs` du chantier 4 sert de vérificateur).

## Lot I9 — Routines des habitants vérifiées ✅ (04/12)
- [x] `tools/routines.mjs` → `docs/ROUTINES.md` : 21 habitants, une semaine au beau temps et sous la pluie. **Corrigé** : Ed, Remy et Rouky debout sur la table de leur salon ; habitants posés sur la même case en balade (décalés sur une case libre). Reste (sans gravité, l'outil regarde toutes les 5 min) : quelques changements de zone sans marche visible (Hailey, Ivan, Suzie).
- [ ] `tools/routines.mjs` : une semaine simulée pour chaque habitant : jamais bloqué, jamais à deux endroits à la fois, horaires cohérents avec les boutiques, chemin possible entre deux étapes.

## Lot I10 — Mode « partie rapide » ✅ (04/12)
- [x] Mode god → 🧭 → ⏩ Partie rapide : jour 30, 60, 90 ou 120, niveau 10, tous les outils, 20 000 $, 999 bois et pierres, forêts ouvertes, cabane et grange retapées. La partie d'avant est mise de côté (⚙ → Version de secours).
- [ ] Mode god → ⏩ Partie rapide : sauter au jour N avec tout débloqué (outils, niveaux, bâtiments, zones), pour vérifier les contenus de fin de jeu. Sur une **copie** de la partie, jamais sur la vraie.

## Lot I11 — Documentation technique ✅ (04/12)
- [x] `docs/TECHNIQUE.md` : l'essentiel en une page + la carte de tous les fichiers (rôle, exports, tests), générée par `node tools/doc-technique.mjs`.
- [ ] `docs/TECHNIQUE.md` : carte du code (systèmes, rendu, interface, réseau, serveur), cycle d'une image, sauvegarde, multijoueur, textes, planches, outils ; par où commencer pour chaque type de demande. Une partie générée (liste des systèmes, de leurs exports et de leurs tests).

## Lot I12 — Feuille de route en patchs 0.7, 0.8, 0.9 ✅ (04/12)
- [x] En tête de `docs/ROADMAP.md`, avec les questions à trancher avant chaque lot.
- [ ] `docs/ROADMAP.md` réorganisé : ce qui reste des chantiers 2 à 5, le contenu des mois 2 à 4, les combats (chantier 3), les tenues ; en lots courts, chacun avec ses questions préparées.

## Ordre proposé
I1 → I4 (faits) → I11 (documentation, aide toutes les séances suivantes) → I9 et I10 (outils de vérification) → I5 et I6 (serveur) → I8 → I7 → I12.

## Réponses de l'utilisateur (04/12)
1. Statistiques anonymes activées par défaut : ✅. 2. Sauvegardes : 5 versions. 3. Anti-triche : non (jeu entre amis). 4. Musique : on complète, western et harmonica. 5. Zones : carrière chaque saison ; dédale, forêt et caverne chaque semaine.

## Questions d'avant (réglées)
1. **Statistiques anonymes activées par défaut** (coupables dans ⚙) : d'accord ? Faut-il une phrase d'information au premier lancement ?
2. **Sauvegardes** : combien d'anciennes versions garder (7 jours de jeu ? 30 ?) ; l'export / import aussi en multijoueur ?
3. **Anti-triche** : signaler seulement (tableau de bord), ou bloquer la sauvegarde suspecte ?
4. **Musique** : quel style (western, guitare et harmonica ? chiptune ?) ; on remplace les musiques actuelles ou on ajoute ?
5. **Génération de zones** : lesquelles changent, et à quel rythme (chaque saison ? chaque jour pour les dédales) ?
