# Patch 0.5.0 — La mairie au cœur de la ville (plan par lots)

Décidé avec l'utilisateur le 02/12. Le centre-ville s'agrandit : la **mairie** au centre, entourée d'un **cercle de promenade** ; elle sert de **registre de la ville**, de **guichet des permis**, de **salle des fêtes** et de **tableau des grands projets**. Manu reste au ranch ; un employé de mairie tient le guichet. Les valeurs 💡 restent réglables. **Un lot par séance, dans l'ordre.**
Pour lancer un lot : « Farmwest : fais le lot N du patch 0.5.0 (docs/PATCH-0.5.0.md) ».

Règles (comme 0.4.0) : CLAUDE.md, fin du carnet, seulement la section du lot ; questions ❓ d'abord ; un test par fonctionnalité (non lancé ici) ; textes au registre (🆕) ; nouveau champ de `S` → `defaultState()` ; fin de lot : cocher, carnet, `version.mjs`, `build-index.mjs`, push, Action. Dernier lot : `version.mjs minor` → v0.5.0, PATCHS.md, manuel.

---

## Lot 1 — Centre-ville agrandi ☑ (02/12 : 84 × 70 cases, quartiers comme demandé ; fontaine devant la mairie ; carte de la région non retouchée)
- Agrandir la scène `town` (scenes.js, `TOWN_B0`) : la mairie (`bat_mairie`, déjà dessinée) au centre, une place ronde avec une allée de promenade tout autour (bancs, lampadaires, fleurs), les bâtiments actuels redistribués autour.
- Mettre à jour les portes, les routines et trajets des habitants (routines.js, npcwalk.js), la carte de la région, les tests de position.
- ❓ Taille visée (ex. 1,5 × la ville actuelle) ? Quels bâtiments doivent rester à côté de quoi (gare, saloon, shérif…) ? La fontaine reste-t-elle au rond-point ou va-t-elle devant la mairie ?

## Lot 2 — Intérieur de la mairie et employé du guichet ⏸ (02/12 : Luna tient le guichet, 10 h – 16 h ; intérieur en suspens, fin de jeu)
- Scène intérieure : guichet, registre, tableau des projets, affiches des fêtes.
- Un employé de mairie (nouveau PNJ, routine 9 h – 17 h, planche Gemini à demander).
- ❓ Nouveau personnage ou habitant existant ? Nom et caractère ?

## Lot 3 — Registre de la ville ☑ (02/12 : histoire, plaque, records du joueur ; partage entre joueurs à faire)
- Plaques des fermes (nom, date d'arrivée), records de la ville (meilleure vente à l'étal, plus gros poisson, plus belle récolte, collection la plus complète), courte histoire de Farmwest (textes 🆕).
- Records partagés entre joueurs (serveur) ; en solo, ceux du joueur.

## Lot 4 — Guichet des permis ⏸ (02/12 : en suspens, fin de jeu)
- Les agrandissements payants passent par la mairie : nouvelles parcelles, bâtiments de la ferme, accès à certaines zones. Formulaire, prix, délai de chantier.
- ❓ Quels déblocages existants passent au guichet (et lesquels restent où ils sont) ?

## Lot 5 — Salle des fêtes : concours de saison ☑ (02/12 : printemps légume, été poisson, automne plat, hiver cueillette ; rival du village ; prix 3 × la valeur ; complète les fêtes existantes)
- Une fête par saison 💡 (plus beau légume, plus gros poisson, meilleure confiture…) : inscription à la mairie, dépôt de l'objet, jury le jour de la fête, prix (argent, objet rare, ruban dans le registre).
- Annoncé au calendrier et au courrier.
- ❓ Remplace ou complète les fêtes existantes ?

## Lot 6 — Tableau des grands projets ☑ (02/12 : 4 projets — lanternes, kiosque, puits, marché couvert — récompense en argent ; progression locale : partage serveur et effets visibles à faire)
- Chantiers communs de la ville (façon Centre communautaire) : chacun demande une liste de ressources ; tous les joueurs y contribuent ; une fois fini, il débloque quelque chose (pont réparé, nouvelle zone, marché couvert, kiosque…).
- Progression partagée (serveur), contributions visibles au registre.
- ❓ Liste des projets et de ce qu'ils débloquent.
