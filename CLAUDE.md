# Règles pour Claude — Farmwest (moteur Ferme)

## Reprendre le projet (le HANDOFF a été fusionné ici le 04/12)
« Reprends Farmwest » : ce fichier, puis la fin de `docs/CARNET.md` et le plan du patch en cours ; faire le point, puis demander la suite.
- **Documents** (dans `docs/`) : `CARNET.md` (mémoire, questions ❓, idées 💡), `ROADMAP.md`, `PATCH-*.md` / `PATCHS.md`, `MANUEL.md`, `COMPLETION.md`, `DIALOGUES.md`, `VERSIONS.md`, `PARCOURS.md`, `AUDIT.md`, `SIMULATION.md`, `TECHNIQUE.md`, `PROMPTS_GEMINI.md`. Hébergement : `deploy/README.md`.

## Règles de l'utilisateur sur le contenu
- Pas d'histoire ni de PNJ inventés : seulement ce que l'utilisateur décrit ; les idées de Claude sont marquées 💡.
- Jeu uniquement responsive (téléphone, tablette) ; pixel art niveau Stardew ou mieux.
- Zip seulement sur demande. SQL : seulement la partie nouvelle.

## Économie, modèle, tests (règles de l'utilisateur : elles passent avant tout le reste, sans qu'il les redise)
- **Économie maximale (26/11)** : réflexion courte, lire seulement les morceaux de fichiers utiles, tests ciblés avant push seulement (voir « Tests avant push »), captures seulement si indispensables, pas de vérifications en double, réponses brèves.
- **Fichiers longs : jamais en entier.** Ce fichier est chargé tout seul ; `README.md` seulement s'il est utile à la demande. `docs/CARNET.md` (≈ 88 Ko) : lire les dernières entrées (`tail -c 5000`) ou chercher avec `grep`, puis ajouter une entrée courte en fin de séance. Même chose pour `docs/ROADMAP.md` (≈ 57 Ko) : `grep` du lot concerné.
- **Choix du modèle (26/11)** : Claude prend le modèle le moins cher qui suffit. Lectures et recherches larges → agent `Explore`/`haiku` (seulement si > ~5 lectures, sinon soi-même) ; résumés → `haiku` ; planification → `sonnet` ; **tests, correctifs de tests et petits correctifs → `sonnet`/`haiku`, jamais le modèle le plus puissant** ; code difficile (réseau, multijoueur) → modèle principal. Barème : `docs/OPTIMISATION-MODELES.md`.
- **⚠️ PRIORITÉ — Jamais d'attente bloquante (19/12, règle de l'utilisateur)** : après un push, **un seul** `gh run list -R yvanngn/farmwest -L 1`, **sans `sleep`** ni boucle d'attente. Si l'Action tourne encore, ne pas attendre : continuer ou répondre, et regarder le résultat plus tard (à la demande de l'utilisateur ou avant le push suivant). Ne jamais lancer de commande qui bloque la séance pour attendre quelque chose qui tourne ailleurs.
- **Test instable (28/11)** : un test qui échoue au hasard se corrige **une seule fois**. D'abord lire le log de l'Action (`gh run view <id> -R yvanngn/farmwest --log-failed`) et le code du jeu concerné, et chercher toutes les causes possibles avant de modifier. Jamais de boucle de lancements pour mesurer un taux d'échec : l'Action tranche. Si le test échoue encore dans l'Action, une nouvelle correction d'après le nouveau log. **Au bout de 2 échecs du même test dans l'Action, s'arrêter et en parler à l'utilisateur.**
- **Tests avant push (12/12, décision de l'utilisateur : l'Action plantait presque à chaque fois, elle remplace l'ancienne règle « ne pas lancer les tests »)** : avant chaque `git push`, `node tools/test-modifies.mjs` lance **seulement les tests des fichiers modifiés** (tests modifiés + tests qui portent le nom du fichier ou l'importent), **60 s au plus** : au-delà, on abandonne ce contrôle et on pousse (l'Action tranche). Un test qui échoue se corrige avant le push. Pas de test complet ni de boucle de lancements. Claude écrit toujours le test de chaque fonctionnalité. L'Action (`deploy.yml`) exécute tout à chaque push sur `main` et **ne déploie que si tout passe** ; après le push, `gh run list -R yvanngn/farmwest -L 1`, puis `gh run view <id> -R yvanngn/farmwest --log-failed` si échec.

## Le projet
- Le jeu s'appelle **Farmwest** (ancien nom : Farm'tastic), thème **Far West**. Dépôt `yvanngn/farmwest`. Le jeu des joueurs est celui du VPS (https://zedtk.com/farmwest/) ; la page claude.ai (`play.html`) et GitHub Pages ne sont que des copies de test, sans multijoueur.
- **Patch en cours : `docs/PATCH-0.7.md`** (un lot par séance, dans l'ordre ; prioritaire sur la roadmap). Chaque patch a son plan `docs/PATCH-<numéro>.md` et son résumé pour les joueurs dans `docs/PATCHS.md` (une section par patch).
- **Feuille de route : `docs/ROADMAP.md`**. Un lot à la fois, dans l'ordre, sur demande ; poser d'abord les questions ❓ du lot. En fin de lot : cocher la roadmap, compléter le carnet, tenir à jour le manuel du joueur (`docs/MANUEL.md`) et la liste de complétion (`docs/COMPLETION.md`), signaler combien de textes 🆕 ont été ajoutés.
- Carte de la région et style graphique visé : `docs/carte-region-farmwest.jpg`.
- Ne pas renommer la clé de sauvegarde (`ferme_save_v1`) ni le préfixe des tables (`ferme_`, base du serveur de jeu) : les parties existantes seraient perdues.

## Architecture
- `src/systems/` ne touche JAMAIS le DOM ni `Math.random`/`Date.now` directement : utiliser `g.bus.emit`, `g.rnd()`, `g.now()`.
- Tout ce qui persiste vit dans `g.S` (sérialisable JSON) ; l'éphémère (ennemis, autres joueurs, fx) vit hors de `S`.
- Nouveau champ dans `S` → valeur par défaut dans `defaultState()` (la migration complète les vieilles sauvegardes). Changement incompatible → incrémenter `CFG.VERSION` et migrer dans `migrate()`.
- Réseau : jamais d'écriture base à chaque frame. Positions = Broadcast (≤ 10 Hz, seulement si changement) ; identité = Presence ; base = sauvegarde (30 s) et objets partagés.
- Rendu : sol statique pré-rendu, culling des tuiles visibles, HUD ≤ 4×/s. Ne jamais remettre `requestAnimationFrame(loop)` à la fin de la boucle (une erreur figerait le jeu). Dans une écoute globale (`addEventListener` sur window/document), vérifier que `e.target` est un élément.
- Mode god et menu 🧭 : ouverts à qui tape le mot « yvan » dans les Réglages (`src/systems/admin.js`).
- **Serveur de jeu** (`server/`, Node.js + `ws` + `pg`, base PostgreSQL) : WebSocket `wss://zedtk.com/farmwest/ws` (parties, sauvegardes, profils avec code PIN, marché, salon). Client : `src/net/server.js`. Sans serveur (GitHub Pages, claude.ai) : solo, sauvegarde de l'appareil. Plus de Supabase.
- Toute nouvelle table qui référence une table vidée par une remise à zéro s'ajoute aux `truncate` de `server/db.js` (sinon le serveur ne démarre pas).

## Personnages et sprites
- Les personnages sont affichés d'après des **planches fournies par l'utilisateur** (générées avec Gemini) : `look.planche` → `SHEETS` dans `src/render/sheets.js`, dessin par `drawNpcPlanche`. Concerne Manu, Luna, Hailey, Harry, Remy, Myst, Ed, Igor, Jade, Suzie, Simplet, Mme Lilly, Lony (avec Mister Bunny), l'esprit et les héros / héroïnes (`hero_*`, cheveux recolorables). Les outils de découpe sont dans `tools/` (`planches-v3.py`, `hero-sheets.py`, `hero2-sheets.py`…), les images d'origine dans `docs/sprites/`.
- **Qualité gardée telle quelle** : grille d'origine retrouvée, toutes les couleurs et le contour d'origine, seul le fond devient transparent. Ne pas réduire l'image, ne pas réduire les couleurs, ne pas recontourer une planche fournie. Le jeu l'affiche à une hauteur du monde donnée (champs `sw`/`sh` de `sheets.js`).
- **Planches en fichiers (04/12)** : `sheets.js` (data URL) reste la source des outils de découpe, mais le jeu charge `sheets.gen.js` + `assets/sheets/*.webp` (WebP sans perte), générés par `python3 -I tools/sheets-externes.py` (appelé tout seul en fin des outils qui écrivent `sheets.js`). `tests/sheets.test.js` refuse un `sheets.gen.js` périmé.
- Toutes les planches sont **préchargées au démarrage** (`preloadSheets`, main.js) et le **profil droit est un miroir préparé une fois** (`mirrored`) : ne pas retourner les images à chaque frame. `sheets.js` ne garde que les planches utilisées (test `tests/sheets.test.js`) : retirer une planche abandonnée.
- **Pose debout** : à l'arrêt, tout personnage se tient debout jambes droites. Après tout outil qui réécrit une planche, lancer `python3 -I tools/stand-frames.py` (5e colonne « debout », `stand: 4`). Les habitants immobiles ne suivent pas le héros du regard ; ils ne le regardent que pendant la discussion.
- **Demandes à Gemini (règle de l'utilisateur, 05/12)** : au plus **4 dessins par demande pour une animation de personnage** (une planche entière lui coûte tous les crédits et se rate). Ne redemander que les cases fausses, découpées de la planche (dossier `docs/sprites/calques/a-refaire/`), avec une case de référence. Objets et décors : jusqu'à 12 dessins par demande.
- **Éclats de Gemini** : les petits éclats dessinés sur la frappe des coups d'outils sont gardés, pour tous les personnages ; on les demande dans les prompts d'outils.
- Franck, Rouky, Golgolas, Jojo et le cocher ont aussi leur planche ; le « pixel moderne » (`src/render/folk.js`) et `paperdoll.js` ne servent que de secours ou aux habitants sans planche.

## Décors en WebP (règle de l'utilisateur, 04/12)
- **Les images de `assets/decors/` sont en WebP SANS PERTE, jamais en PNG ni en JPEG** (−40 % à télécharger, pixels identiques). Les outils de découpe produisent du PNG puis appellent tout seuls `tools/decors-webp.py` (conversion, vérification pixel par pixel, PNG supprimé). Tout autre outil qui écrit un décor : finir par `python3 -I tools/decors-webp.py`. `tests/decors.test.js` refuse tout autre format (et le WebP avec perte). Décor redessiné sous le même nom : augmenter `DECOR_REV` (`decors.js`).

## Textes et dialogues
- **Messages à l'écran** (`emit('toast' | 'say' | 'pop')`) : dans `src/data/messages.js` (`MSG.<système>.<clé>`, `fill(MSG.…, { nom })` pour les variables), jamais en dur : `tests/textes-registre.test.js` le refuse.
- **Tous les textes passent par le registre** (`src/systems/texts.js`) : en base, modifiables par l'utilisateur dans l'éditeur, repérés 🆕. Jamais de texte en dur dans le code : le mettre dans un fichier de données (objet ou liste exporté, `{nom}`… pour les variables) et l'ajouter au registre (groupe `AUTRES`). Les répliques des PNJ sont dans `src/data/npcs.js`.
- `node tools/export-dialogues.mjs` écrit `docs/DIALOGUES.md` (répliques, quêtes, courrier, conseils de tuto, messages à l'écran) avec 🆕 sur ce qui n'est pas validé, et régénère `src/data/valides.js`. Écrire les textes en chaîne simple (sans `${}`) pour qu'ils soient repris ; ne jamais mettre 🆕 dans le texte du jeu.
- **Tout texte écrit par Claude est « nouveau » (🆕)** tant que l'utilisateur ne l'a pas validé à la main. L'utilisateur valide dans le jeu : mode god (Réglages → « yvan ») → ✏️ Textes → 🆕 À valider. Ses validations et corrections sont en base (`ferme_texts`, clé `meta.valides`) et valent pour tout le monde sans pousser de version. Ne jamais ajouter soi-même à `tools/dialogues_valides.txt` ni lancer `--valider` sans qu'il l'ait demandé ; ne jamais présenter un texte comme validé. Après chaque `--valider`, relancer l'export (il régénère `valides.js`).
- **Tutoiement** : tout le monde se tutoie (habitants entre eux et avec le héros).
- **Genre du héros** (`src/core/genre.js`, appliqué aux bulles et aux messages) : « fatigué(e) », « prêt(e) », « un(e) débutant(e) » (marque du féminin entre parenthèses, collée au mot), ou « {masculin|féminin} » pour deux formes différentes. Ne jamais écrire un accord qui ne vaut que pour un homme.
- Discussions comme dans Witch'rok : la réplique du jour reste en tête, puis le choix des sujets du PNJ (`topics`) et « Rien. ».

## Versions et déploiement
- Semver horodaté dans `src/version.js` (écran titre et ⚙ Réglages) ; historique dans `docs/VERSIONS.md`. **À chaque publication** : `node tools/version.mjs "courte note"` (patch +1, heure de Paris), puis `node tools/build-index.mjs`, puis committer et pousser. **Mineure / majeure : jamais de moi-même**, seulement sur demande (`minor` / `major`).
- `index.html` et `sw.js` sont **générés** depuis `play.html` par `node tools/build-index.mjs` (un test vérifie la synchronisation ; le nom du cache suit la version : toujours relancer après `version.mjs`).
- **Un `git push` sur `main` met le jeu en ligne** : l'Action `.github/workflows/deploy.yml` lance les tests (4 jobs en parallèle : jeu, serveur, test à deux, robot ; le déploiement attend les quatre ; rien ne tourne si l'envoi ne touche que `docs/` ou des `.md`) (`npm test`, puis ceux du serveur avec une vraie base PostgreSQL), le robot et le test à deux, copie le site sur le VPS et redémarre le serveur de jeu (`server/`, service `farmwest`). Si un test échoue, rien n'est déployé : vérifier le résultat de l'Action après chaque push (voir « Tests délégués à GitHub »). Détails du VPS : `deploy/README.md` ; secrets GitHub : `VPS_HOST`, `VPS_SSH_KEY`.
- Les tests du serveur (`server/test/`) ne tournent que dans l'Action (pas de module `pg` ni de base dans la séance) ; la logique côté jeu se teste dans `tests/` avec un faux serveur, également lancée par l'Action.
- **Robot de test** : `node tools/robot.mjs [tours] [graine]` touche l'écran au hasard dans toutes les zones (paysage et portrait) ; il tourne dans l'Action à chaque push, donc pas besoin de le lancer ici. Le test à deux de Farm Ball (`tools/arcade-duo.mjs`) ne tourne plus dans l’Action (15/12, décision de l’utilisateur) : à lancer à la main si besoin.
- **Remettre toutes les parties à zéro** (sur demande seulement) : changer `RESET_EPOCH` (`server/db.js`) et `LOCAL_RESET` (`src/net/save.js`), puis pousser. Le serveur efface parties, fermes, sauvegardes et marché à son démarrage ; chaque appareil efface ses sauvegardes locales ; les noms des joueurs restent.
- **Application Android** : Farmwest s'installe comme application web (`manifest.webmanifest`, `icons/`, `sw.js`). Paysage par défaut ; iPhone non visé.

## Outils qualité (04/12, chantier `docs/CHANTIER-QUALITE.md`)
- Tous hors du jeu (aucun impact sur ses performances). Lanceur Chrome commun : `tools/lib/chrome.mjs` (3 essais, téléphone émulé, nouvelle partie en mode test) : tout nouvel outil navigateur s'en sert.
- `npm run audit` (~4 s) → `docs/AUDIT-AUTO.md` : code mort, images inutilisées, gros fichiers, champs de sauvegarde hors `defaultState()`, règles d'architecture, systèmes sans test. Peut se lancer dans la séance.
- `npm run perf` (~2 min) → `docs/PERF.md` + `docs/perf/<date>.json` : script % / CPU % / p95 par zone, téléphone ralenti × 4 ; compare à la mesure précédente de mêmes réglages. À lancer avant et après chaque optimisation.

- `node tools/joueur.mjs [jours] [graine]` (< 1 s) → `docs/JOUEUR.md` : robot qui joue avec des objectifs et signale les quêtes bloquées. Nouvelle quête principale → lui ajouter une stratégie (`STRATS`). `node tools/fuzz-sauvegarde.mjs` : sauvegardes anciennes ou abîmées.
- `DATABASE_URL=… node tools/duo.mjs [minutes]` (~2 min) → `docs/DUO.md` : deux joueurs sur le vrai serveur (banc `tools/lib/banc.mjs`). Tourne dans l'Action (job « serveur »).
- Équilibrage (chantier 2) : moteur `tools/lib/joueur-core.mjs` (`playGame({ days, seed, profil, reglages })`), `node tools/simu-massive.mjs [parties] [jours]` → `docs/EQUILIBRAGE-MASSIF.md`, `node tools/reglages.mjs` → `docs/PROPOSITIONS-REGLAGES.md` (réglages d'essai en mémoire, jamais écrits dans le jeu). Rapport : `docs/RAPPORT-EQUILIBRAGE.md`.

## Équilibrage
- Compte rendu **seulement quand l'utilisateur le demande** (skill « compte-rendu-equilibrage ») : `node tools/equilibrage.mjs [jours] [graines]` (3 profils × 3 parties) écrit les constats dans `docs/EQUILIBRAGE.md` et l'historique dans `docs/equilibrage/<date>.json` ; Claude complète « Analyse et recommandations ». Ne jamais changer une valeur du jeu sans l'accord de l'utilisateur.
- Quand un système change (prix, XP, énergie, nouvelle activité), mettre à jour `tools/simulate.mjs` s'il le concerne.

## Tenues (personnages personnalisables, 04/12)
- Un **mannequin** (planche Gemini à zones de couleur franche, `docs/PROMPT_GEMINI_MANNEQUIN.md`) + sa **carte des zones** (`mq_hv_n` dans `sheets.js`, champ `zones`, id 1 peau … 7 ceinture dans le rouge) + ses **accroches** (tête, main, par image) suffisent pour toutes les tenues.
- Moteur unique : `src/render/tenue.js` (recoloration qui garde les ombres, chapeau et outil accrochés, planche composée une fois par tenue). Utilisé par le jeu (`L.tenue` dans le look, dessiné par `drawHeroPlanche`) et par `atelier.html` (lien dans le mode god → 👕 Tenue).
- Le look voyage déjà en entier en multi et dans la sauvegarde : rien d'autre à faire pour qu'une tenue soit vue des autres.
- Outils de préparation : `tools/persos/zones.py` (zones et accroches), `tools/persos/composer.py` (aperçus).
- **L'atelier est l'écran du personnage (décision de l'utilisateur, 06/12 soir)** : boutons 👕 Atelier puis ✨ Personnalisation avancée ; un look de l'ancien mode simple est repris dans l'atelier à l'ouverture (`versAtelier`, customize.js).
- **Atelier des personnages, moteur actuel (décision de l'utilisateur, 06/12 après-midi)** : base = **les planches du héros et de l'héroïne** (`hero_h_*`, `hero_f_*` : marche, hache, pioche), qui ont le bon rendu. Moteur `src/render/perso.js` (`L.perso` dans le look) :
  - **personnages tout prêts** (demande de l'utilisateur) : les 6 héros dessinés (`PERSO_MODELES` : h, hv, hr, f, fm, fa), tels quels par défaut, puis personnalisés ; chaque modèle dit quelles parties il propose ;
  - carte des parties par planche (`assets/sheets/<planche>.zones.webp` ; 1 peau, 2 cheveux, 3 haut, 4 manches, 5 bas, 6 bottes, 8 yeux, 9 fer, 10 bois, 11 dessus, 12 chapeau) : classiques par `python3 -I tools/persos/zones-heros.py`, autres modèles par `python3 -I tools/persos/zones-modeles.py` d'après `tools/persos/modeles.json` (groupes de couleurs de `couleurs-modele.py` + bande de hauteur ; mosaïque des groupes pour les nommer) ; recoloration qui garde les ombres ;
  - **outil en couches (suite voulue par l'utilisateur)** : corps chauve en vêtements simples redessiné par Gemini sur nos poses exactes, puis chaque pièce dessinée par Gemini dessus ; essai : `docs/PROMPT_GEMINI_COUCHES.md` ;
  - repères trouvés image par image dans la carte (tête, yeux, visage, cou, taille ; une tache de peau collée au manche ou au haut des cheveux est une main) ;
  - pièces dessinées par le code en attendant Gemini : chapeaux, coiffures (longue = texture des cheveux d'origine prolongée), barbe, moustache, rousseur, foulard, ceinture, salopette/pantalon ;
  - planche composée une fois par réglage et par geste (cache), marge de 8 lignes en haut pour les chapeaux ;
  - vérifier un changement sans navigateur : `python3 -I tools/persos/perso-apercu.py sortie.png '<réglages>' 3` (+ `perso-reperes.mjs` pour les repères). Tests : `tests/atelier-perso.test.js`.
  - **Objectif de l'utilisateur (06/12 soir)** : pas d'outil complet, mais les personnages tout prêts avec toutes les nuances et accessoires **sans aucun défaut**. Après tout changement du moteur : `python3 -I tools/persos/controle-persos.py` (8 réglages extrêmes × debout face/dos/profil + hache + pioche, par personnage → `sorties/controle/<modèle>.png` ; `--profils` : profils seuls, plus gros) et regarder chaque planche.
  - **Nouveau personnage tout prêt** : ses planches `hero_<clé>_n/_axe/_pick` (+ masques), puis `python3 -I tools/persos/zones-modeles.py hero_<clé>` (sans règles dans `modeles.json`, carte automatique : peau claire, chapeau tout en haut, puis haut/bas/bottes par bande), une ligne dans `PERSO_MODELES` (champ `coiffures` si certaines ne lui vont pas), son nom dans `persotexts.js`, puis la planche de contrôle. Corriger une partie mal classée par une règle dans `modeles.json`.
  - Chapeaux du code posés au front (écart cheveux → yeux de la planche), cheveux effacés seulement sous le chapeau, manches d'outil levés gardés (`marqueManches`) ; barbe de la couleur des cheveux par défaut.
- **Ancien essai mannequin (mis de côté le 06/12)** : les règles ci-dessous restent pour `tenue.js` et les prompts de gestes.
  - Base = **mannequin + pièces** (les calques v3 sont abandonnés). Pièces accrochées à la tête, au corps ou à la main (`TENUE_PIECES`), image par image ; une planche composée par tenue, jamais recalculée à chaque frame.
  - **3 gestes** pour 5 outils : haut-bas (hache, pioche, marteau), côté (épée), lancer (canne). L'outil est une image posée dans la main, qui pivote avec l'angle de l'accroche ; Gemini dessine le geste **mains vides** (poings serrés).
  - Planche de mannequin : groupes de 3 rangées (face, dos, profil gauche) × 5 colonnes ; groupe 0 la marche, puis un groupe par geste (`GESTES`). Accroche par image : `[têteX, têteY, mainX, mainY, angle°]`.
  - **Qualité** : un geste Gemini se découpe avec `tools/persos/geste-gemini.py` sur la **grille de pixels d'origine** (une couleur par pixel du dessin, prise en son centre, couleurs d'origine gardées). Jamais de rééchantillonnage ni de réduction de palette : ça salit le dessin. Toutes les cases d'un geste doivent venir de dessins à la même échelle (sinon la tête change de taille) ; une case dessinée à une autre échelle se redemande.
  - Prompts de gestes : `docs/PROMPT_GEMINI_GESTES.md` (vue imposée, corps qui ne tourne pas, case « debout » jointe en référence). Au plus 4 dessins par demande.
  - Aperçu à montrer à l'utilisateur : un artefact (animation, choix de l'outil), après avoir vérifié soi-même l'image agrandie.

## Ergonomie (chantier 4, 04/12)
- Audits hors jeu : `node tools/ecrans.mjs [tailles] [--texte grand|tres]` (écrans, paysage, contrastes, daltonisme → `docs/ECRANS.md`), `node tools/zones.mjs` (zones et chemins → `docs/ZONES.md`), `node tools/tuto.mjs` (premières fois → `docs/TUTORIEL.md`). Captures dans `sorties/` (hors dépôt).
- **Manuel** : après toute modification de `docs/MANUEL.md`, lancer `node tools/manuel-jeu.mjs` (onglet ❓ Aide du jeu) ; après un changement de quêtes, outils, bâtiments, animaux, poissons ou métiers, lancer `node tools/completion.mjs`. Les tests refusent un fichier en retard.
- Un conseil qui dit « appuie sur ✋ » ou « glisse le doigt » dit aussi quoi faire au clavier (Espace) et à la souris (clic maintenu) : `tools/tuto.mjs` les compte.
- Réglages de confort : `src/ui/confort.js` (taille du texte, vibrations activées par défaut, animations réduites).

## Rapports des joueurs (chantier 5, 04/12)
- `src/net/rapports.js` : erreurs du téléphone (regroupées, envoyées toutes les minutes), « 🐞 Signaler un bug » (⚙), statistiques anonymes par journée (réglage, activées par défaut). Serveur : `bug_report`, `err_report`, `stats_jour`, `admin_stats` / `bug_fait` (mode god) ; tables `ferme_bugs`, `ferme_erreurs`, `ferme_stats_jour` (créées au démarrage).
- Tableau de bord : mode god → 🧭 → 📊. Plan et questions : `docs/CHANTIER-IDEES.md`.
- ⚠️ Dans `main.js`, tout ce qui utilise `store` ou `net` se crée APRÈS leur déclaration (une erreur à cet endroit empêche le jeu de démarrer).
