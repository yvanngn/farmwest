# Farmwest — documentation technique

Pour qu'une nouvelle séance reparte vite sans relire tout le code. À lire avec `CLAUDE.md` (les règles du projet) ; la carte
des fichiers, plus bas, est générée (`node tools/doc-technique.mjs`).

## En une minute
- **Jeu** : JavaScript sans framework ni étape de compilation, modules ES chargés par le navigateur. `play.html` est la page de
  travail ; `index.html` en est la copie publiée (`node tools/build-index.mjs`). Version : `node tools/version.mjs` (à chaque patch).
- **Serveur** (`server/`) : Node + WebSocket (`ws`) + PostgreSQL. Comptes et profils, parties, sauvegardes, salon multijoueur,
  horloge partagée, marché, textes et prix communs, rapports des joueurs. `schema.sql` se rejoue au démarrage (tables créées seules).
- **Tests** : `npm test` (≈ 580 tests `node --test`, ≈ 40 s). Les tests du serveur demandent `DATABASE_URL` (PostgreSQL).
- **Livraison** : patchs `git format-patch` appliqués par l'utilisateur (`git am`) ; toujours partir de `origin/main` à jour.
  L'Action GitHub (`.github/workflows/deploy.yml`) teste, puis déploie le site (rsync) et le serveur sur le VPS.

## Le cycle d'une image (`src/main.js`)
1. `g` = l'objet du jeu (`src/core/game.js`) : `g.S` l'état sauvegardé, `g.bus` les évènements, `g.npcs`, `g.enemies`…
2. Boucle `requestAnimationFrame` : déplacement (`systems/movement.js`), temps (`systems/time.js` : `tickTime`, `newDay`),
   4 fois par seconde les « tics » (étal, lettres, quêtes, semaine du Maire…), puis le dessin (`render/renderer.js`).
3. L'interface (`src/ui/`) écoute `g.bus` (`'inv'`, `'toast'`, `'say'`, `'open'`…) et appelle les systèmes.
- **Règle d'architecture** : `src/systems/` = logique pure (pas de DOM, pas de `Math.random` ni `Date.now` : `g.rnd`, `g.now`),
  donc testable et jouable par le robot. L'audit (`npm run audit`) le vérifie.
- ⚠️ Dans `main.js`, ce qui utilise `store` (localStorage) ou `net` se crée **après** leur déclaration (sinon le jeu ne démarre pas).

## L'état et la sauvegarde
- `src/core/state.js` : `defaultState()` (tous les champs), `migrate()` (vieilles sauvegardes). Un champ nouveau = l'ajouter à
  `defaultState()` (l'audit signale les champs créés à la volée).
- `src/net/save.js` : sauvegarde locale (localStorage, par partie) + serveur (`save_write`), la plus récente gagne ; conflit gardé
  de côté (⚙ → Version de secours). Le serveur garde **les 5 dernières journées** (`ferme_saves_hist`, ⚙ → Anciennes versions).
- Export / import d'une partie : ⚙ → Sauvegardes (fichier JSON ; import en solo seulement).

## Multijoueur
- `src/net/multiplayer.js` : salon de la partie (présence, positions, évènements `bc`), objets au sol partagés (`claim`), combats
  à plusieurs et duels. `server/clock.js` : l'heure est celle du serveur ; la nuit passe quand tous dorment.
- On ne rejoint une partie à plusieurs qu'avec un personnage neuf.

## Contenu
- **Textes** : tout texte affiché vient du registre (`src/data/messages.js`, `MSG`, `fill`) ; modifiables dans l'éditeur du mode god ;
  un texte écrit par Claude est 🆕 « à valider » (empreinte dans `src/data/valides.js`).
- **Planches de personnages** : sources dans `src/render/sheets.js` (data URL), servies en WebP sans perte (`sheets.gen.js` +
  `assets/sheets/`) par `python3 -I tools/sheets-externes.py`. Décors : `assets/decors/*.webp` (WebP sans perte obligatoire).
- **Tenues** : `src/render/tenue.js` (mannequin + zones + accroches), atelier `atelier.html`, essai dans le mode god.
- **Zones** : `src/world/scenes.js` (`LAYOUTS`, `SCENES` : tailles et portes). Forêt et dédale profond changent chaque semaine,
  carrière chaque saison (`syncForest`, `syncZones`) ; collisions : `src/world/map.js` (`isSolid`).
- **Habitants** : `src/data/npcs.js` (fiches), `src/data/routines.js` (journées), placement `systems/social.js` (`placeNPC`).
- **Son** : `src/audio/audio.js`, tout synthétisé (Web Audio) : un thème par saison et par grand lieu, ambiances (vent, rivière, mer, saloon).

## Les outils (hors du jeu, aucun coût pour le joueur)
| Besoin | Outil | Rapport |
|---|---|---|
| Analyse statique du code | `npm run audit` | `docs/AUDIT-AUTO.md` |
| Performances (téléphone ralenti) | `npm run perf` | `docs/PERF.md` |
| Sauvegardes abîmées | `node tools/fuzz-sauvegarde.mjs` | `docs/FUZZ-SAUVEGARDE.md` |
| Robot joueur (une partie) | `node tools/joueur.mjs [jours] [graine] [profil]` | `docs/JOUEUR.md` |
| Équilibrage (centaines de parties) | `node tools/simu-massive.mjs`, `node tools/reglages.mjs` | `docs/EQUILIBRAGE-MASSIF.md`, `docs/PROPOSITIONS-REGLAGES.md` |
| Deux joueurs réels | `node tools/duo.mjs` (base PostgreSQL) | `docs/DUO.md` |
| Écrans (paysage, contrastes, daltonisme) | `node tools/ecrans.mjs [tailles] [--texte tres]` | `docs/ECRANS.md` |
| Zones et chemins | `node tools/zones.mjs` | `docs/ZONES.md` |
| Tutoriel | `node tools/tuto.mjs` | `docs/TUTORIEL.md` |
| Routines des habitants | `node tools/routines.mjs` | `docs/ROUTINES.md` |
| Manuel du jeu, complétion | `node tools/manuel-jeu.mjs`, `node tools/completion.mjs` | onglet ❓ Aide, `docs/COMPLETION.md` |
| Cette carte | `node tools/doc-technique.mjs` | ce fichier |

## Par où commencer
- **Un bug signalé** : mode god → 🧭 → 📊 Tableau de bord (capture, position, état, erreurs) ; reproduire avec la téléportation
  ou ⏩ Partie rapide ; corriger dans `src/systems/` avec un test.
- **Un réglage d'équilibrage** : la valeur est dans `src/data/` (marquée 💡 si proposée par Claude) ; mesurer avant / après avec
  `tools/reglages.mjs` ; jamais appliqué sans l'accord de l'utilisateur.
- **Un nouvel écran** : `src/ui/` + une entrée dans le menu (`ui/menu.js`) ; vérifier avec `tools/ecrans.mjs`.
- **Une nouvelle zone** : `LAYOUTS` + `SCENES` (portes) dans `scenes.js`, dessin dans `render/` ; vérifier avec `tools/zones.mjs`.

## Carte des fichiers

<!-- carte:debut : généré par node tools/doc-technique.mjs, ne pas modifier à la main -->

### Cœur — `src/core/` (5 fichiers)

| Fichier | Rôle | Exports | Testé par |
|---|---|---|---|
| events.js | Bus d'événements : les systèmes n'accèdent jamais au DOM, ils émettent | 1 | — |
| game.js | Contexte de jeu passé à tous les systèmes. | 1 | debut, helpers.js, jouable |
| genre.js | 23/11 (règle de l'utilisateur) : les textes qui parlent du héros s'accordent tout seuls à son genre (look.body : 'h' ou 'f'). | 2 | genre |
| hash.js | 27/11 (soir) : empreinte courte d'un texte (pour savoir s'il a été validé par l'utilisateur sans garder tout le texte). | 1 | — |
| state.js | État sauvegardé d'un joueur. Tout ce qui doit persister vit ici, rien d'autre. | 4 | atelier-perso, camp, carriere, completion … |

### Systèmes (logique pure, testable) — `src/systems/` (107 fichiers)

| Fichier | Rôle | Exports | Testé par |
|---|---|---|---|
| actions.js | Aiguillage d'une action sur une tuile, selon la scène (ferme ou intérieur). | 7 | cachette, camp, carriere, cheat … |
| admin.js | Mode test (admin) : réservé à Yvan pour tester. Pas dans la sauvegarde : activé sur l'appareil (réglages ⚙ + code). | 13 | cheat, debut, rapports |
| alchemy.js | 25/11 (demande de l'utilisateur) — niveau 9 : l'alchimie avec Luna. Un courrier de Luna invite le joueur ; | 8 | alchemy |
| animals.js | Gestion d'animaux façon Stardew (poules, lapins, moutons, chats). | 5 | animals, sauvegarde-fuzz, world-animals-market |
| battle.js | Lot 30a (décision de l'utilisateur, 21/11) : combat au tour par tour avec jauge (façon « ATB »). | 23 | battle, dedale, duel, forge … |
| bigrock.js | Lot 29 (demande de l'utilisateur, 20/11) : l'énorme rocher au centre du dédale de la carrière. | 13 | carriere, dedale |
| blockers.js | 19/11 (demande de l'utilisateur) : la forêt n'est plus bloquée par le niveau mais par un énorme arbre en travers du chemin, | 7 | journal-blockers |
| bodies.js | 24/11 (demande de l'utilisateur) : les habitants et les animaux ont un « corps » : le héros ne passe plus au travers. | 3 | bodies |
| brawl.js | 25/11 (demande de l'utilisateur) : borne d'arcade du saloon — « Farm Ball », un foot à 3 contre 3 façon Brawl Ball. | 29 | arcade-duo, brawl, perso, stats |
| brawlchars.js | 27/11 (lot 11 du patch 0.3.0, [2][3]) : Farm Ball — les personnages. On choisit un habitant qu'on connaît déjà ; | 5 | brawl, nuit27 |
| bynou.js | 23/11 (demande de l'utilisateur) : Bynou, le petit chat de la famille d'Ed (Ed, Suzie, Jade). Il traîne devant la maison | 11 | saloon |
| cachette.js | 25/11 (demande de l'utilisateur) : la première pièce cachée, chez Manu (maison du ranch). Quand on atteint le maximum | 9 | cachette |
| calendar.js | 19/11 : le grand panneau de la place : météo du jour et des 3 jours suivants, événements à venir. Logique pure. | 9 | village |
| camp.js | Campement du début : la tente se pose à côté de la cabane ; y dormir ne rend que 50 % de l'énergie | 12 | camp, clinic |
| cave.js | 27/11 (lot 10 du patch 0.3.0, [9]) : la caverne sombre refaite. Chaque salle est environ 20 fois plus grande qu'avant | 17 | wild |
| chantier.js | 27/11 (lot 5 du patch 0.3.0, [1], demande de l'utilisateur) : chaque chantier (cabane, grange, poulailler…) affiche, pour chaque | 2 | netdrops |
| chests.js | Coffres posés au sol (sur sa ferme) : on y range ce qu'on veut. Logique pure. | 10 | cachette, chests, farmview, patch07b |
| clairiere.js | 04/12 (demande de l'utilisateur) : la grande clairière, zone FIXE entre la ferme et la forêt-labyrinthe : une prairie fleurie. | 1 | — |
| clinic.js | À bout de forces (énergie à 0) : on se réveille à la clinique, soigné par Hailey, avec 10 % de frais. | 4 | clinic |
| coach.js | 25/11 (niveau 10, demande de l'utilisateur) : la diligence. Un arrêt (panneau) dans chaque grande zone ; à partir du | 6 | coach, escalier |
| cold.js | Froid de la montagne : sans manteau d'hiver, la vie descend doucement. | 3 | equip, fishing |
| collection.js | 01/12 (demande de l'utilisateur) : collection façon Stardew — objets déjà trouvés (S.seen), ventes par objet (S.sold : | 7 | collection, mairie |
| combat.js | — | 7 | combat-resources, progression, wild |
| cooking.js | Recettes connues (fabriquées n'importe où), feux de camp, cuisson et buissons à baies. Logique pure. | 11 | chests, cooking, debut, level … |
| coopjob.js | 25/11 (demande de l'utilisateur) : une fois la cabane retapée, Harry (charpentier et menuisier) propose de retaper le | 8 | coopjob |
| counters.js | 27/11 (lot 4 du patch 0.3.0, [4] et [6], décisions de l'utilisateur) : les comptoirs. Un habitant à son comptoir n'est nulle | 14 | counters, routines |
| craftquests.js | Lot 9 : quêtes secondaires de fabrication. Les habitants (en discutant : « Une demande ? ») et le panneau d'affichage | 9 | craftquests |
| cuisine.js | 04/12 (demande de l'utilisateur) : la cuisine western de la cabane. Une fois la cabane retapée, Harry (le charpentier) | 10 | patch07b |
| daily.js | Quête journalière du panneau : une par jour, dès le 2e jour. Logique pure. | 3 | daily |
| dedale.js | Lot 30b (demande de l'utilisateur, 20–21/11) : le dédale profond, premier sous-sol, sous le trou de l'énorme rocher. | 10 | dedale |
| duel.js | 25/11 (demande de l'utilisateur) : duel entre deux joueurs, pour le fun, avec le combat simple de la caverne. | 10 | duel |
| ecole.js | 06/12 (niveau 9, demande de l'utilisateur) : l'école du centre-ville et l'enfant mystérieux. | 17 | ecole |
| economy.js | Argent : vente, boutique, fabrication. | 21 | audio, collection, coopjob, counters … |
| entree.js | 30/11 (soir) : toucher une entrée (porte, façade d'un magasin, y compris la partie du dessin qui dépasse du plan) : on y va et on entre tout de suite, | 1 | batiments, entree |
| equip.js | 19/11 (demande de l'utilisateur) : équipement (menu → 🎽 Équipement). Emplacements : tête, corps, pieds, accessoire. | 8 | economy, equip, forge |
| etal.js | 20/11 (demande de l'utilisateur) : quête « Le premier étal ». Logique pure. | 14 | counters, quetes2011 |
| examine.js | Commentaire du héros sur un élément du décor qu'on ne peut pas prendre. | 1 | ergonomie, examine |
| fantome.js | 04/12 (demande de l'utilisateur) : la quête du fantôme, refaite. Au nord de la ferme, le sentier (panneau : ↑ la carrière, | 23 | ghost |
| farming.js | Cultures façon Hay Day : temps réel, sans arrosage, glisser pour planter / récolter. | 11 | agriculture, audio, champ, ergonomie … |
| farms.js | 19/11 (demande de l'utilisateur) : les 4 fermes et leurs sorties. Disposition (voir FARM_LINKS dans world/map.js) : | 5 | acces, farms |
| farmview.js | 25/11 (demande de l'utilisateur) : en multijoueur, on voit EXACTEMENT la ferme d'un autre joueur quand on la visite : | 19 | farmview, home, multi-maison |
| fete.js | 22/11 (demande de l'utilisateur) : la fête d'accueil chez le Maire. Logique pure (g.rnd, pas de DOM). | 33 | debut, fete, fetes, level … |
| fetes.js | 04/12 (demande de l'utilisateur, patch 0.7) : les fêtes de l'année. Chaque année, à la fin de la saison : | 42 | fetes |
| fishing.js | Pêche : mélange Zelda (on lance, on voit l'ombre du poisson tourner autour du bouchon puis mordre) | 11 | fishing |
| foret.js | Forêt : chaque jour, des champignons de la saison poussent au pied des arbres. | 15 | debut, nature |
| forge.js | 25/11 (niveau 7, demande de l'utilisateur) : la forge d'Igor. Un courrier invite à aller le voir ; il explique qu'il faut | 11 | forge |
| furniture.js | 27/11 (soir, chantier « la maison », choix de l'utilisateur) : les meubles. Ils se fabriquent seulement (à l'établi), puis on | 13 | furniture |
| gforet.js | 27/11 (lot 9 du patch 0.3.0, [25]) : la grande forêt. Arbres de plusieurs essences (objets qu'on coupe, ils repoussent), | 18 | gforet |
| ghost.js | Quête « Ghostbuster » : 1re nuit un hululement, 2e nuit un « hoooou », 3e nuit on va voir sur la ferme : | 3 | ghost |
| golgolas.js | Lot 13 (décrit par l'utilisateur le 18/11) : Golgolas, vieil elfe ermite, a un centre au sud de la gare (zone cachée, barrée au | 16 | golgolas, patch07b |
| grange.js | La grange de la maison : un ensemble de tunnels. On y trouve les outils de départ | 8 | debut |
| grattage.js | 04/12 (demande de l'utilisateur) : le ticket à gratter, 10 $ chez Michou. On le gratte dans le sac. | 4 | fetes |
| home.js | 27/11 (lot 8 du patch 0.3.0, [18]) : la maison qui grandit. Logique pure (pas de DOM). | 14 | home |
| horses.js | 27/11 (lot 4 du patch 0.3.0, [13], demande de l'utilisateur) : les chevaux du ranch se déplacent naturellement : ils marchent, | 4 | horses |
| igorvisit.js | 03/12 (demande de l'utilisateur) : plus de marteau au départ. Au réveil du jour 2, Igor vient sur la ferme, donne le marteau, | 4 | igorvisit |
| intro.js | Farmwest, lot 3 : nouveau début de partie. Logique pure (pas de DOM). | 24 | debut, farms, igorvisit, jouable |
| inventory.js | Sac à cases : chaque case contient au plus stackSize(S) unités d'un même objet. | 26 | collection, combat-resources, cooking, economy … |
| jobs.js | Métiers (forgeron, alchimiste, couturier, joaillier, cuisinier) : XP gagnée en fabriquant ou en cuisinant. Logique pure. | 4 | debut, pots |
| journal.js | 19/11 (demande de l'utilisateur) : le journal, posé sur la table de la cabane. Il garde les 200 dernières activités du joueur | 8 | journal-blockers |
| level.js | Lot 8 : expérience (XP) et niveaux du joueur. Logique pure (pas de DOM) ; l'XP vit dans S.pxp. | 21 | coach, combat-resources, coopjob, craftquests … |
| mail.js | 18/11 (demande de l'utilisateur) : le lendemain du jour où l'on trouve la pelle, un courrier arrive dans la boîte aux lettres | 17 | alchemy, carriere, champ, forge … |
| mairie.js | 02/12 (patch 0.5.0, lots 3, 5 et 6) : la mairie — registre de la ville, concours de saison (salle des fêtes), grands | 12 | mairie |
| market.js | Panneau d'affichage du village : 6 emplacements de demandes, mieux payées que le bac. | 15 | wild, world-animals-market |
| mounds.js | Lot 12 : petits tas de terre à creuser à la pelle. Une vingtaine par zone extérieure (sauf la gare et le centre-ville), | 9 | mounds, multi-maison, outils, zonetrees |
| movement.js | Déplacement avec glissement le long des obstacles (axe par axe). | 7 | bodies, farms, farmview, jouable … |
| museum.js | 25/11 (demande de l'utilisateur) — niveau 8 : le musée, à l'est du ranch. On rapporte les objets volés trouvés | 13 | museum |
| nature.js | Nature : fleurs à cueillir, cailloux et filons à piocher (ferme, forêt, Caverne sombre ; jamais en ville), | 13 | carriere, debut, dedale, escalier … |
| netclock.js | 03/12 (patch 0.6.0, lot 2, demande de l'utilisateur) : à plusieurs, l'heure vient du serveur (server/clock.js), la même pour | 5 | netclock |
| netdrops.js | 27/11 (lot 5 du patch 0.3.0, [1], demande de l'utilisateur) : en partie à plusieurs, les objets par terre (bois, pierre, | 10 | netdrops |
| npcwalk.js | 27/11 (nuit, chantier « Habitants vivants », lot 2) : un habitant ne saute plus d'un lieu à l'autre, il y marche. | 12 | counters, npcwalk, routines |
| pages.js | 29/11 : les 100 pages égarées du livre de la cabane (quête). Logique pure : g.rnd(), g.bus.emit. | 6 | pages |
| parc.js | Parc d'attractions (caché) : manèges (on paie, on se détend, le temps passe, un peu d'énergie revient), | 18 | parc |
| placement.js | 27/11 (lot 7 du patch 0.3.0, [19], demande de l'utilisateur) : on place soi-même poulailler, porcherie, chenil, bergerie sur sa | 5 | — |
| plage.js | 29/11 (demande de l'utilisateur) : la plage : chaque jour, des coquillages (2 sortes) et des crabes sur le sable ; on les ramasse | 4 | plage |
| player.js | Manger / boire un objet consommable. | 10 | clinic, combat-resources, cooking, economy … |
| players.js | 26/11 (demande de l'utilisateur) : en partie à plusieurs, qui joue sur cette carte — sa ferme, son argent, son XP, son | 3 | farms |
| pots.js | Patrons (achetés en magasin → recette apprise) et chaudron : on le pose sur la ferme, on y met des ingrédients, | 12 | debut, forge, patch07b, pots … |
| prixCommun.js | 30/11 (demande de l'utilisateur) : onglet « 💰 Prix » de l'éditeur commun (window.COMMON, option `prix`). Le service commun ne connaît pas | 4 | prixCommun |
| quarry.js | 19/11 (demande de l'utilisateur) : la carrière, au nord des fermes, remplace les cailloux de la ferme. Ses cailloux et filons | 5 | — |
| quests.js | Quêtes principales. Les étapes se déduisent de l'état de la partie (rien de plus à sauvegarder). | 3 | carriere, champ, clinic, debut … |
| raoul.js | 25/11 (demande de l'utilisateur) : Raoul le voyageur tient la halle du marché 2 soirs de suite par semaine (tirés au hasard, | 11 | raoul, sheets |
| reach.js | 20/11 (demande de l'utilisateur) : avec un outil en main, on vise la cible la plus proche devant soi (pas seulement la case | 4 | acces, outils |
| redrhum.js | 04/12 (demande de l'utilisateur) : la quête de l'année 2 : RED RHUM, jeune homme plein de vie qui cherche une vie rustique, | 11 | redrhum |
| registreCommun.js | Adaptation de farmwest au moteur d'éditeur commun (zedtk.com/atelier : services/common). | 3 | registre-commun |
| repair.js | Réparation des bâtiments délabrés (cabane, grange) et outils trouvés dehors. Logique pure. | 11 | debut, farms, home, rapports |
| resources.js | Bois et pierre. La puissance de l'outil (palier) retire autant de PV par coup | 8 | combat-resources, debut, ergonomie, level … |
| resto.js | Farmwest (lot 5) : le restaurant du centre-ville. Le four du cuistot est en panne ; le réparer au marteau | 5 | fete, quetes2011, social |
| rouky.js | Lot 12 : Rouky, le vieux pêcheur, et son chien Rox (cabane du pêcheur, ancienne station balnéaire). | 14 | fishing, rouky |
| saloon.js | 23/11 (demande de l'utilisateur) : le saloon d'Ed — bar, scène, table de jeu, cuisine (on y entrera plus tard). | 15 | saloon |
| skills.js | Expérience de minage et amélioration des outils (forge). | 14 | agriculture, debut, progression, world-animals-market |
| social.js | Liens sociaux avec les PNJ. Les répliques d'histoire se débloquent avec l'amitié, une par jour. | 34 | cachette, carriere, clinic, counters … |
| stair.js | 29/11 (demande de l'utilisateur) : l'escalier de la carrière du haut. Simplet propose de creuser, en ligne droite, 20 marches | 12 | escalier, igorvisit |
| stand.js | 19/11 (demande de l'utilisateur) : l'étal du centre-ville, à côté de la fontaine, remplace le bac de vente (façon Hay Day). | 43 | quetes2011, sauvegarde-fuzz, stand |
| stats.js | 27/11 (lot 3 du patch 0.3.0, [8], demande de l'utilisateur) : statistiques du joueur (menu → 📊 Statistiques). | 5 | stats, week1 |
| succes.js | 04/12 (demande de l'utilisateur) : succès et trophées. Des objectifs à long terme (collections, records, amitiés…), | 5 | museum, patch07b |
| texts.js | 27/11 (soir, demande de l'utilisateur) : tous les textes du jeu modifiables depuis le jeu (mode god), enregistrés en base et | 20 | nuit27, pages, registre-commun, social … |
| time.js | Temps qui passe, jours, saisons, sommeil. | 12 | clinic, combat-resources, fete, netclock … |
| tooltuto.js | 03/12 (patch 0.6.0, lot 6, demande de l'utilisateur) : à chaque nouvel outil, un conseil explique comment s'en servir et le | 4 | tooltuto |
| trade.js | 27/11 (nuit, demande de l'utilisateur) : échange entre deux joueurs, « façon troc ». Logique pure (pas de DOM). | 7 | trade |
| uidots.js | 26/11 (refonte validée par l'utilisateur) : pastilles — sur ⭐ quand une quête a avancé depuis la dernière fois qu'on a | 7 | interface |
| veto.js | 25/11 (demande de l'utilisateur) : Myst, renfermé et timide, aime les animaux et finira par ouvrir le cabinet | 7 | veto |
| weather.js | r ∈ [0,1) — injecté pour les tests. | 10 | patch07b, time-weather |
| week1.js | 27/11 (soir, chantier « début du jeu », choix de l'utilisateur) : la première semaine. Chaque matin, du jour 1 au jour 7, | 9 | week1 |
| wild.js | Zone de combat (Caverne sombre, la « mine ») : salles façon Zelda Game Boy, monstres par salle, | 16 | battle, debut, dedale, gforet … |
| wishes.js | 27/11 (lot 12, [28]) : la fontaine du rond-point. On y jette 1 $ et elle murmure une prédiction au hasard. | 3 | texts, village |
| zonetrees.js | 25/11 (demande de l'utilisateur) : couper les arbres du centre-ville et du ranch, et les palmiers de la plage (qui lâchent | 4 | zonetrees |
| zoo.js | 25/11 (demande de l'utilisateur) — niveau 12 : le zoo, au sud du musée. Fermé avant le niveau 12 ; une lettre du Maire | 6 | zoo |

### Données — `src/data/` (48 fichiers)

| Fichier | Rôle | Exports | Testé par |
|---|---|---|---|
| aide-deblocage.js | 04/12 (demande de l'utilisateur) : l'onglet ❓ Aide se débloque petit à petit, au fil de la découverte du jeu (sinon il | 2 | completion |
| aide.js | 28/11 (demande de l'utilisateur) : textes de tutoriel et d'explication, modifiables dans l'éditeur des textes (groupe « Tutoriel et explications »). | 1 | texts |
| animals.js | Animaux façon Stardew : nourrir + caresser chaque jour → produit tous les `every` jours. | 1 | animals, sauvegarde-fuzz, world-animals-market |
| arcadetexts.js | 27/11 (nuit) : textes du choix du personnage au Farm Ball (🆕, dans l'éditeur, groupe « Farm Ball »). | 1 | — |
| avatars.js | 28/11 : portraits proposés pour les profils (« Qui joue ? »). L'avatar « look » = le personnage du joueur dans le jeu. | 2 | profils |
| batiments.js | 01/12 : bâtiments du centre-ville qui ne s'ouvrent pas encore (lettre sur le plan → nom et message à l'écran) | 1 | batiments |
| bios.js | 27/11 (lot 3 du patch 0.3.0, [27], demande de l'utilisateur) : la bio de chaque habitant, dévoilée morceau par morceau : | 2 | social, texts |
| birthdays.js | 27/11 (lot 12, [29]) : anniversaires des habitants (saison 0-3, jour 1-30). 💡 dates choisies par Claude, à valider. | 2 | routines |
| buildings.js | Bâtiments vendus par le charpentier. 27/11 (lot 7 du patch 0.3.0, choix de l'utilisateur) : plus d'emplacement imposé : on les | 5 | debut, economy, escalier, regionmap … |
| clavier.js | 03/12 (demande de l'utilisateur) : barre au-dessus du clavier du téléphone (registre, groupe AUTRES). | 1 | — |
| collectiontexts.js | 01/12 (demande de l'utilisateur) : la collection du carnet (objets trouvés, ombres pour ceux qui restent à trouver). | 1 | — |
| crops.js | Cultures façon Hay Day : grow = secondes réelles, yield = quantité récoltée. | 1 | agriculture, counters, patch07b |
| daily.js | Quête journalière du panneau d'affichage (dès le 2e jour). Le 1er jour de quête est toujours simple. | 3 | daily |
| etaltexts.js | 01/12 (patch 0.4.0, l'étal vivant) : textes de l'étal, de Suzie la messagère et de ses pigeons (éditeur de textes). | 2 | — |
| examine.js | Textes quand on interagit avec un élément du décor qu'on ne peut pas prendre (le héros commente). | 1 | ergonomie, examine |
| fish.js | Poissons. 04/12 (demande de l'utilisateur) : chaque eau a ses poissons, et chaque saison les siens ; eau douce (étang de la | 3 | fishing |
| forest.js | Zone de bois à l'est de la ferme : essences d'arbres, types de pierres, limites. | 7 | combat-resources, nature |
| furniture_data.js | 27/11 (soir) : les meubles de la maison (voir src/systems/furniture.js). 💡 formes, coûts, niveaux. | 1 | multi-maison |
| heartscenes.js | 27/11 (nuit, chantier « Habitants vivants », lot 5) : scènes de cœurs. Quand on parle à un habitant qui a atteint | 2 | — |
| igorvisit.js | 03/12 (demande de l'utilisateur) : au réveil du jour 2, Igor le forgeron vient aider (registre, groupe AUTRES). Textes 🆕. | 1 | igorvisit |
| items.js | Registre des objets. p = prix de vente, buy = prix boutique, seed = culture produite, eat = effets. | 6 | cachette, champ, combat-resources, cooking … |
| jobs.js | Métiers : tout le monde peut les pratiquer et monter en niveau (10 niveaux). 💡 seuils et gains proposés par Claude. | 3 | debut, pots |
| look.js | Farmwest 7e bis : vêtements western (vides = aucun) | 13 | perso |
| mairietexts.js | 02/12 (patch 0.5.0) : textes de la mairie (registre, permis, salle des fêtes, grands projets). Variables entre accolades. | 1 | — |
| messages.js | 04/12 (demande de l'utilisateur) : messages à l'écran (bulles d'info, bulles du héros) sortis du code, un groupe par système. | 1 | ghost, textes-registre |
| nature.js | Nature : fleurs à cueillir, cailloux et filons à piocher, partout sauf en ville. | 7 | carriere, debut, dedale, escalier … |
| netclock.js | 03/12 (patch 0.6.0, lot 2) : textes de l'heure partagée (registre, groupe AUTRES). | 1 | netclock |
| npcs.js | Habitants. story = répliques qui dévoilent leur vie, une nouvelle par jour au plus, | 36 | cachette, carriere, clinic, coopjob … |
| outils.js | 03/12 (patch 0.6.0, lot 6, demande de l'utilisateur) : onglet Outils du sac et tuto de chaque outil (registre, groupe AUTRES). | 1 | — |
| pages.js | 29/11 (demande de l'utilisateur) : les 100 pages égarées du livre de la cabane. On les trouve en creusant les petits tas de | 3 | pages |
| patterns.js | soon: true = patron pas encore disponible (affiché « Bientôt »). Seul le chaudron est en vente pour l'instant. | 4 | level, saloon, zonetrees |
| persotexts.js | 05/12 (demande de l'utilisateur, inspiré de SAMS) : textes de la personnalisation avancée du héros (éditeur de textes). | 1 | — |
| questinfo.js | 01/12 (demande de l'utilisateur) : fiche des quêtes pour le mode god — à quel niveau elles apparaissent et ce qui les déclenche. | 1 | — |
| raoul.js | 25/11 (demande de l'utilisateur) : Raoul le voyageur — fruits exotiques et composants rares (pour des fabrications à venir). | 4 | raoul, sheets |
| recipes.js | Recettes qu'on connaît et qu'on fabrique n'importe où (onglet « Recettes »). Au début : seulement le feu. | 9 | chests, cooking, economy, furniture … |
| relics.js | 25/11 (demande de l'utilisateur) — niveau 8 : le musée. Tout a été volé ; les objets sont uniques et se trouvent | 2 | museum |
| repairs.js | Bâtiments délabrés au début : on les rafistole en déposant bois et pierres (jauges). | 6 | debut, farms |
| requests.js | Lot 7 — demandes du panneau d'affichage, avec un code couleur par famille. | 6 | wild, world-animals-market |
| routines.js | 27/11 (nuit, chantier « Habitants vivants », lot 1 : routines ; valeurs 💡 codées directement, à corriger par l'utilisateur). | 3 | routines |
| shops.js | Commerces du village : ils ne vendent que les patrons (data/patterns.js) et les ingrédients de base. | 5 | counters, economy, farming, fetes … |
| tastes.js | 27/11 (nuit, chantier « Habitants vivants », lot 4) : goûts complétés 💡 (ceux qui n'en avaient pas, et un objet adoré | 3 | — |
| tips.js | 27/11 (nuit, demande de l'utilisateur) : astuces du jeu, une au hasard dans le journal de la cabane. | 1 | — |
| tools.js | Paliers d'outils et niveaux de minage. | 13 | combat-resources, progression |
| tradetexts.js | 27/11 (nuit) : textes de l'échange entre joueurs (🆕, dans l'éditeur, groupe « Échange entre joueurs »). {nom} = l'autre joueur. | 2 | — |
| valides.js | Généré par tools/export-dialogues.mjs : empreintes (src/core/hash.js) des textes validés par l’utilisateur. Ne pas modifier à la main. | 1 | — |
| veggies.js | 27/11 (lot 4 du patch 0.3.0, [6], demande de l'utilisateur) : légumes de saison vendus en graines au magasin général de Michou | 5 | agriculture, counters |
| wild.js | Zone de combat façon Zelda Game Boy : « la Caverne sombre » (la « mine »), étage 1. | 8 | battle, debut, dedale, gforet … |
| zoo.js | 25/11 — niveau 12 : les enclos du zoo (données pures). | 1 | zoo |

### Monde (cartes, zones) — `src/world/` (5 fichiers)

| Fichier | Rôle | Exports | Testé par |
|---|---|---|---|
| carriere_haut_layout.js | Plan de la carrière du haut : 75 × 56 tuiles de 16 px (1200 × 896 px, la taille exacte de l'image assets/carriere_haut.jpg). | 1 | — |
| map.js | 05/12 (l'utilisateur) : cabane (7 × 5) et grange (6 × 5) plus grandes et descendues de 3 cases ; tout le reste en découle. | 54 | acces, camp, cheat, chests … |
| quarrymouth.js | 19/11 : numéro du jour pour la carrière (les gros cailloux repoussent au bout de quelques jours). | 1 | — |
| scenes.js | Scènes : la ferme (extérieur) et les intérieurs des bâtiments. | 85 | acces, batiments, bodies, carriere-plan … |
| zonetrees.js | 25/11 (demande de l'utilisateur) : les arbres isolés du centre-ville et du ranch, et les palmiers de la plage, se coupent | 3 | zonetrees |

### Rendu (dessin) — `src/render/` (27 fichiers)

| Fichier | Rôle | Exports | Testé par |
|---|---|---|---|
| calques.js | 05/12 (essai « calques v3 », demande de l'utilisateur) : le héros assemblé à partir de pièces dessinées par Gemini | 9 | perso |
| decors.js | Lot 32 (21/11) : décors dessinés d'après les planches fournies par l'utilisateur (docs/sprites/decors/*.jpg → | 22 | decors |
| emocats.js | 27/11 (soir, demande de l'utilisateur) : deux émojis maison, un chat gris et un chat blanc (il n'existe pas d'émoji de chat | 3 | — |
| folk.js | Personnages en « pixel moderne » (32 × 64), validés le 18/11 d'après la planche de référence (docs/personnages-reference.jpg). | 11 | ergonomie, folk, perso, social |
| furniture.js | 27/11 (soir) : dessin des meubles posés dans la maison (pixel art du code). r = rotation (0-3) ; vu du dessus, légère face. | 3 | furniture |
| ground.js | Couche statique pré-rendue (sol texturé, rivages, clôtures, bâtiments). | 9 | — |
| heroDoll.js | Héros en « poupée de sprites » (17/11) : dessiné pixel par pixel dans l'esprit des planches de l'utilisateur | 6 | — |
| interiors.js | Intérieurs pré-rendus (maison, poulailler, porcherie, bergerie) à partir des plans de world/scenes.js. | 1 | decors |
| itemart.js | 19/11 : icônes d'objets refaites en « pixel moderne » (32 × 32, comme les personnages) : formes vectorielles rendues en pixels | 3 | — |
| itemicons.js | Farmwest (7f) : icônes d'objets en pixel art (16×16, contour sombre), à la place des émojis dans le sac, les | 1 | — |
| mapimage.js | 05/12 : carte v6 (plan à l'échelle tiré du code, docs/plan-zones-code.png) — docs/carte-region-v6.jpg, 1024 × 1024 = 64 × 64 cases de 16 px | 1 | regionmap |
| paperdoll.js | Farmwest (18/11) : « poupée » des personnages dessinée par le code, dans le style validé sur Manu. | 6 | paperdoll |
| perso.js | 06/12 (chantier atelier, décision de l'utilisateur) : personnalisation totale du héros À PARTIR DES PLANCHES QUI ONT LE BON | 22 | atelier-perso |
| pixel.js | Outils pixel art partagés : ombrage, disques pixelisés, contours, cache de sprites. | 13 | terrain |
| pixfont.js | Petite police pixel (3 × 5) pour les enseignes et panneaux dessinés dans le décor : | 4 | ergonomie |
| plageloot.js | 29/11 : coquillages et crabes de la plage (dessinés par code, petits). Le crabe se dandine un peu sur le côté. | 1 | — |
| props.js | 18/11 (soir) : décors animés au niveau des personnages « pixel moderne » : même moteur (formes vectorielles → pixels, | 9 | — |
| quarry.js | 19/11 : décors de la carrière (gravier gris-beige, parois en terrasses) et de la carrière profonde (canyon de grès rouge, | 3 | — |
| regionmap.js | Lot 10 : carte de la région refaite comme docs/carte-region-farmwest.jpg, pré-rendue en grand (88 × 48 cases de 16 px, | 8 | regionmap |
| renderer.js | 03/12 : image des objets lâchés au sol (et leur contour sombre, préparé une fois) | 1 | counters, netdrops, perso, robustesse |
| sprites.js | Sprites pixel art procéduraux, ombrés et contourés, mis en cache. | 32 | debut, perso, sheets |
| tenue.js | 04/12 (demande de l'utilisateur) : personnages personnalisables (« tenues »). Un MANNEQUIN (planche Gemini où chaque partie | 20 | sheets, tenue |
| terrain.js | Farmwest (lot 7a) : palette Far West et peintres de sol partagés par toutes les zones (pré-rendu, une fois par saison). | 23 | terrain |
| town.js | Centre du village pré-rendu : place pavée, halle du marché, panneau d'affichage, | 6 | — |
| trainimg.js | 20/11 : train fourni par l'utilisateur (docs/sprites/train.jpg), vu de dessus, locomotive en bas (il arrive du nord). 32 × 279 px. | 1 | — |
| west.js | Farmwest (lot 2) : décors pré-rendus des nouvelles zones — rond-point, ranch du Maire, zone portuaire. | 3 | — |
| wild.js | Terres sauvages pré-rendues : herbe plus sombre et touffue, arbres serrés en bordure, | 8 | battle, debut, dedale, gforet … |

### Interface — `src/ui/` (40 fichiers)

| Fichier | Rôle | Exports | Testé par |
|---|---|---|---|
| arcade.js | 25/11 : écran de la borne d'arcade « Farm Ball » (saloon). Terrain vertical, on joue en bas (bleus). | 1 | — |
| battle.js | Lot 30a : écran de combat au tour par tour (fond de la zone, héros à gauche, monstres à droite, menu en bas). | 1 | battle, dedale, duel, forge … |
| board.js | Panneau d'affichage du village : demandes à code couleur (chantier, fête, habitant, caravane), | 1 | — |
| calendarPanel.js | 19/11 : fenêtre du grand panneau de la place : météo (aujourd'hui + 3 jours) et événements à venir. | 1 | — |
| cheatPanel.js | 25/11 (demande de l'utilisateur) : menu de test d'Yvan — se téléporter partout (même les zones pas encore ouvertes), | 1 | — |
| chestPanel.js | Fenêtre d'un coffre : le sac à gauche, le coffre à droite ; toucher une case déplace une pile (ou tout, avec « Tout »). | 1 | — |
| confort.js | 04/12 (chantier 4 « ergonomie », lot U4, décisions de l'utilisateur) : réglages de confort, mémorisés sur l'appareil. | 10 | ergonomie |
| controls.js | Commandes tactiles : joystick analogique (gauche), bouton d'action + accès aux roues (droite). | 1 | ergonomie, social, world-multiplayer |
| customize.js | Écran de personnalisation du personnage. | 3 | — |
| dialog.js | Bulle de dialogue en bas de l'écran (charte Witch'rok) : nom coloré en police de titre, | 1 | robustesse |
| dom.js | 04/12 (l'utilisateur) : sur téléphone, la bulle de dialogue est en haut et le message passait dessus : on le pose juste dessous. | 2 | — |
| emotes.js | 25/11 (demande de l'utilisateur) : en partie à plusieurs, quand un autre joueur est tout près, un bouton 😊 apparaît | 7 | perso, robustesse, save |
| gamesPanel.js | Fenêtre des parties : nouvelle partie (solo, créer à plusieurs, rejoindre avec un code) et « Mes parties ». | 1 | farms |
| homePanel.js | 27/11 (lot 8 du patch 0.3.0, [18]) : choix de la forme de la nouvelle pièce, sur une grille simple. | 1 | — |
| hotbar.js | Barre d'outils toujours visible en bas de l'écran (comme Stardew) : un appui = l'outil en main. | 1 | — |
| hud.js | HUD compact (nom, argent, heure, météo, énergie, vie) + icône du bouton d'action. | 5 | ergonomie |
| icons.js | Icône HTML d'un outil ou d'un objet : image pixel pour les outils dessinés, émoji sinon. | 1 | — |
| input.js | Clavier (ZQSD / WASD / flèches) + tactile/souris (toucher pour aller, glisser pour planter/récolter). | 1 | — |
| install.js | 24/11 (demande de l'utilisateur) : Farmwest s'installe comme une application sur Android (sans store) : | 3 | — |
| inventoryGrid.js | Sac en cases (remplace la roue des objets) : on range à la main en faisant glisser une case sur une autre, | 1 | — |
| kbbar.js | 03/12 (demande de l'utilisateur) : sur téléphone, le clavier cachait le champ où l'on écrit (nom, chat, titre du coffre…). | 1 | robustesse |
| mairiePanel.js | 02/12 (patch 0.5.0) : la mairie — registre de la ville, permis, salle des fêtes (concours), grands projets. | 1 | — |
| mapView.js | Carte de la ferme : vue d'ensemble dézoomée, 4 niveaux de zoom, | 1 | — |
| menu.js | Menu : sac, fabrication, boutique, forge, marché, liens. | 6 | ergonomie, farms, interface, quests … |
| minijeux.js | 04/12 (patch 0.7, fêtes de l'année) : les mini-jeux des fêtes, dans un panneau. Noël : chifoumi, morpion, puissance 4, pendu | 1 | — |
| night.js | Lot 8 : transition de la nuit quand on dort — l'énergie remonte sous nos yeux, le héros fait un rêve | 1 | social |
| parcPanel.js | Stands du parc : jauge de visée qui va et vient ; on appuie quand le curseur est dans la zone dorée (3 essais). | 1 | — |
| parcShow.js | Attractions du parc avec leur propre écran : grande roue (un tour complet en nacelle), maison hantée | 1 | — |
| potPanel.js | 20/11 : le chaudron, façon Breath of the Wild : on choisit jusqu'à 5 ingrédients dans le sac, « Cuire », et on découvre le plat. | 1 | — |
| profiles.js | 28/11 : écran « Qui joue ? » (profils façon Netflix). Le profil EST le compte : nom + avatar + code PIN (obligatoire, choisi à la création), sur le se | 1 | — |
| repairPanel.js | Fenêtre « réparation » devant un bâtiment délabré : jauges de bois et de pierres, coche verte quand c'est plein. | 1 | — |
| screen.js | Plein écran et verrouillage de l'orientation (Android ; sur iPhone, le navigateur ne le permet pas). | 8 | ergonomie, screen |
| sellPanel.js | Bac de vente : on coche ce qu'on vend et la quantité ; total affiché avant de vendre ; historique des ventes. | 1 | — |
| settingsPanel.js | Menu ⚙ : musique et bruitages réglés séparément (couper, volume, pourcentage), mémorisés. | 8 | ergonomie |
| standPanel.js | 19/11 : l'étal (façon Hay Day), sur la place du panneau. | 2 | — |
| title.js | Écran titre façon Witch'rok, version Far West : coucher de soleil, mesas, cactus, virevoltant, dessinés par le code, | 2 | ergonomie, profils, robustesse |
| tradePanel.js | 27/11 (nuit, demande de l'utilisateur) : fenêtre d'échange entre deux joueurs (logique : src/systems/trade.js). | 1 | — |
| update.js | 25/11 (v0.2.0) : mise à jour du jeu pendant qu'il est ouvert. Le jeu regarde de temps en temps (et à chaque retour | 4 | save |
| wheel.js | Roues de sélection : outils (avec palier) et objets du sac (places vides visibles). | 1 | — |
| xpfeed.js | 05/12 (demande de l'utilisateur) : l'XP et les passages de niveau ne passent plus par la bulle d'info du bas (elle cachait | 1 | — |

### Réseau — `src/net/` (7 fichiers)

| Fichier | Rôle | Exports | Testé par |
|---|---|---|---|
| games.js | Parties : solo ou multijoueur (créée avec un code, rejointe avec ce code). Une sauvegarde par joueur et par partie. | 20 | farms, save |
| market.js | Marché entre joueurs (serveur de jeu, 25/11 ; avant : Supabase). Les objets mis en vente quittent le sac (séquestre) ; | 1 | wild, world-animals-market |
| multiplayer.js | Multijoueur : salon de la partie sur le serveur de jeu (positions diffusées + présence : nom, apparence). | 13 | debut, duel, netdrops, world-animals-market … |
| rapports.js | 04/12 (chantier 5) : ce que le jeu remonte au serveur pour que l'administrateur corrige et équilibre d'après le vrai jeu. | 5 | rapports |
| refCache.js | 30/11 : UN SEUL référentiel de ce que le jeu tient de la base (service commun) : les textes modifiés et les prix modifiés, gardés sur | 5 | refCache |
| save.js | Sauvegarde : plusieurs « adaptateurs » (local, cloud). On écrit partout, | 7 | farmview, save |
| server.js | 25/11/2026 : connexion au serveur de jeu Farmwest (WebSocket, sur le VPS) — remplace Supabase. | 14 | profils, save |

### Son — `src/audio/` (2 fichiers)

| Fichier | Rôle | Exports | Testé par |
|---|---|---|---|
| audio.js | Moteur audio 100 % synthétisé (Web Audio) : musiques originales par ambiance, | 1 | — |
| settings.js | Réglages audio (purs, testables) + choix de l'ambiance selon l'état du jeu. | 8 | audio |

### Serveur — `server/` (4 fichiers)

| Fichier | Rôle | Exports | Testé par |
|---|---|---|---|
| clock.js | 03/12 (patch 0.6.0, lot 2, demande de l'utilisateur) : en partie à plusieurs, le serveur donne l'heure du jeu, la même pour tous. | 6 | — |
| db.js | Farmwest — accès à la base (PostgreSQL). Toutes les règles (qui peut lire / écrire quoi) sont ici, côté serveur. | 11 | farms |
| server.js | Farmwest — serveur de jeu (25/11/2026) : une connexion WebSocket par joueur, sur /farmwest/ws (Nginx la transmet ici). | 1 | profils, save |
| textesCommuns.js | Textes du jeu tenus par le service commun (zedtk.com/atelier) au lieu de la base de farmwest. | 1 | textes-communs |

### Outils (hors du jeu) — `tools/` (46 fichiers)

| Fichier | Rôle | Exports | Testé par |
|---|---|---|---|
| arcade-duo.mjs | 26/11 (demande de l'utilisateur) : test de bout en bout de Farm Ball à deux. Deux navigateurs (un par joueur), leurs messages | — | — |
| audit-code.mjs | 04/12 (chantier qualité, lot Q1) : audit statique du code, sans navigateur, en quelques secondes. | — | — |
| build-index.mjs | Génère index.html (GitHub Pages) à partir de play.html (page claude.ai) : même contenu, avec doctype et <head>. | — | ergonomie |
| carriere-escaliers.py | Escaliers de la carrière du haut, dessinés (plus d'image collée) sur docs/sprites/carriere_haut-v3.png (original, hors du jeu) | — | — |
| cavalier-essai.py | Cavalier : tout est ramené à l'échelle du jeu (fw/fh de sheets.js), ancré sur la selle et la taille du héros. | — | — |
| completion.mjs | 04/12 (chantier 4, lot U5) : remet à jour la partie automatique de docs/COMPLETION.md (voir tools/lib/completion-core.mjs). | — | completion |
| decor-fond-blanc.py | 01/12 : décor fourni par l'utilisateur (Gemini, fond blanc #FFFFFF) → assets/decors/<nom>.png à fond transparent. | — | — |
| decors-from-planches.py | Lot 32 (21/11) : découpe les planches de décors fournies (docs/sprites/decors/*.jpg) en images à fond transparent | — | — |
| decors-webp.py | 04/12 (règle de l'utilisateur) : les décors du jeu (assets/decors/) sont en WebP SANS PERTE, jamais en PNG (−40 % à télécharger). | — | — |
| diligence-trot.py | !/usr/bin/env python3 | — | — |
| diligence-v2.py | 21/11 : diligence d'après les 3 bandes Gemini (docs/sprites/decors/dilig-v2/{profil,face,dos}.jpg), 4 images de trot chacune. | — | — |
| doc-technique.mjs | 04/12 (chantier 5, lot I11) : la carte du code de docs/TECHNIQUE.md, générée (dossier par dossier : chaque fichier, sa | — | — |
| duo.mjs | 04/12 (chantier qualité, lot Q5) : test à deux automatisé, sur le VRAI serveur de jeu (server/server.js + PostgreSQL). | — | netdrops |
| ecrans.mjs | 04/12 (chantier 4 « ergonomie », lot U2) : audit des écrans. Lance le vrai jeu dans Chrome (sans écran), à plusieurs tailles | — | — |
| equilibrage.mjs | 20/11 (demande de l'utilisateur) : compte rendu d'équilibrage de Farmwest, à lancer À LA MAIN (skill « compte-rendu-equilibrage »). | — | — |
| esprit-sheet.py | 21/11 : l'esprit de la vieille femme d'après la planche générée par l'utilisateur (docs/sprites/esprit-v2.jpg, fond vert) : | — | — |
| export-dialogues.mjs | Exporte toutes les répliques des PNJ dans docs/DIALOGUES.md, avec 🆕 sur celles pas encore validées. | — | — |
| fuzz-sauvegarde.mjs | 04/12 (chantier qualité, lot Q2) : sauvegardes anciennes ou abîmées → le jeu tient-il ? | — | sauvegarde-fuzz |
| hair-mask-fix.py | 26/11 : complète les masques de cheveux des planches du héros : toute mèche de couleur « cheveux » | — | — |
| hero-sheets.py | 19/11 : héros et héroïne d'après les planches fournies (docs/sprites/heros.jpg, heroine.jpg : JPEG agrandis × ~5). | — | — |
| hero2-sheets.py | 27/11 : deuxièmes modèles du héros et de l'héroïne, « le vagabond » et « la mécano » (planches Gemini : | — | — |
| hv-debout.py | 28/11 : vagabond (hero_hv_n) — la case « debout » de profil (5e colonne, 3e rangée) reprenait la 4e case de marche, | — | — |
| joueur.mjs | 04/12 (chantier qualité, lot Q4) : robot « joueur ». Il joue une vraie partie, dans Node, avec les vrais systèmes du jeu : | — | joueur |
| manuel-jeu.mjs | 04/12 (chantier 4, lot U5, accord de l'utilisateur : manuel dans le jeu) : docs/MANUEL.md → src/data/manuel.gen.js, lu par | 1 | completion |
| migrer-valides-commun.mjs | Envoie au service commun les textes déjà relus par l'utilisateur (src/data/valides.js), par lots. | — | — |
| objets-from-planche.py | 01/12 : planche d'objets fournie (Gemini, fond blanc, grille 4 × 3) → une icône par objet (assets/items/<id>.png, 64 × 64, fond transparent). | — | — |
| perf.mjs | 04/12 (chantier qualité, lot Q1) : mesure des performances « téléphone », zone par zone, de l'extérieur du jeu. | — | — |
| planches-v3.py | 21/11 : planches Gemini « toutes les poses en une demande » (grille 4 × 3 : face, dos, profil). Claude corrige les écarts. | — | — |
| reglages.mjs | 04/12 (chantier 2, lot E3) : propositions de réglages CHIFFRÉES. Chaque scénario est joué par le robot (vrais systèmes du jeu) | 1 | — |
| robot.mjs | 26/11 (demande de l'utilisateur : le jeu ne répondait plus au toucher) : un « robot » qui joue n'importe comment. | — | — |
| routines.mjs | 04/12 (chantier 5, lot I9) : routines des habitants vérifiées. Une semaine entière (lundi → dimanche, beau temps puis pluie) | — | routines |
| sheets-externes.py | 04/12 (performances, sans perte de qualité) : les planches des personnages sont incrustées en data URL dans src/render/sheets.js | — | — |
| simu-massive.mjs | 04/12 (chantier 2, lot E2) : simulations massives avec le robot joueur (vrais systèmes du jeu, tools/lib/joueur-core.mjs). | — | — |
| simulate.mjs | 20/11 (demande de l'utilisateur) : moteur de simulation rapide de Farmwest. | — | level, simulation |
| sprite-from-jpeg-grid.py | 19/11 : planche fournie en JPEG agrandi d'un facteur non entier (ici ×3,75) → planche du jeu SANS PERTE de dessin : | — | — |
| sprite-from-planche.py | Planches fournies par l'utilisateur (docs/sprites/<nom>.png, pixel art agrandi) → assets/sprites/<nom>.png | — | — |
| sprite-from-reference.py | Planches de sprites tirées de docs/personnages-reference.jpg : découpe, fond retiré, réduction, contour coloré, | — | — |
| sprite-from-sheets.py | Planches de marche fournies par l'utilisateur (docs/sprites/*.jpg) → planches du jeu (assets/sprites/<nom>.png). | 1 | — |
| stand-fix.py | 27/11 (lot 1 du patch 0.3.0, bug [10] et [11]) : retouches de la colonne « debout » (5e) faite par tools/stand-frames.py. | — | — |
| stand-frames.py | 24/11 (règle de l'utilisateur) : un personnage arrêté se tient debout, jambes droites, quelle que soit son orientation. | — | — |
| textes-vers-registre.mjs | 04/12 (demande de l'utilisateur) : déplace les textes écrits en dur dans le code (toasts, bulles, « pop ») vers le registre des | 1 | textes-registre |
| tuto.mjs | 04/12 (chantier 4 « ergonomie », lot U1) : le tutoriel vérifié. Le robot joueur (vrais systèmes du jeu, sans navigateur) joue | — | — |
| version.mjs | Semver horodaté de Farmwest. | — | ergonomie, save |
| world-map.mjs | 20/11 (demande de l'utilisateur) : la carte « telle qu'elle est vraiment » dans le jeu : chaque zone extérieure dessinée | — | — |
| world-map.py | 20/11 : dessine docs/carte-reelle.png à partir de docs/carte-reelle.json (tools/world-map.mjs). | — | — |
| zones.mjs | 04/12 (chantier 4 « ergonomie », lot U3) : chaque zone du jeu, capturée à plusieurs heures, et vérifiée à pied. | — | — |

### Outils : bibliothèques — `tools/lib/` (4 fichiers)

| Fichier | Rôle | Exports | Testé par |
|---|---|---|---|
| banc.mjs | 04/12 (chantier qualité, lot Q5) : banc d'essai multijoueur. Lance le VRAI serveur de jeu (server/server.js, base PostgreSQL | 1 | — |
| chrome.mjs | 04/12 (chantier qualité, lot Q1) : lanceur Chrome commun aux outils (robot, perf, joueur, test à deux). | 8 | — |
| completion-core.mjs | 04/12 (chantier 4, lot U5) : la partie de docs/COMPLETION.md tirée des données du jeu (quêtes, outils, bâtiments, animaux, | 2 | completion |
| joueur-core.mjs | 04/12 (chantier 2, lot E1) : moteur du robot joueur (tools/joueur.mjs, tools/simu-massive.mjs). Il joue une partie neuve avec les | 3 | — |

<!-- carte:fin -->
