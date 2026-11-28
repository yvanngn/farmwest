# Règles pour Claude — Farmwest (moteur Ferme)

## Économie, modèle, tests (règles de l'utilisateur : elles passent avant tout le reste, sans qu'il les redise)
- **Économie maximale (26/11)** : réflexion courte, lire seulement les morceaux de fichiers utiles, lancer uniquement le test concerné (le robot et les tests à deux tournent dans l'Action), captures seulement si indispensables, pas de vérifications en double, réponses brèves.
- **Fichiers longs : jamais en entier.** Ce fichier est chargé tout seul ; `README.md` seulement s'il est utile à la demande. `docs/CARNET.md` (≈ 88 Ko) : lire les dernières entrées (`tail -c 5000`) ou chercher avec `grep`, puis ajouter une entrée courte en fin de séance. Même chose pour `docs/ROADMAP.md` (≈ 57 Ko) : `grep` du lot concerné.
- **Choix du modèle (26/11)** : Claude prend le modèle le moins cher qui suffit. Lectures et recherches larges → agent `Explore`/`haiku` (seulement si > ~5 lectures, sinon soi-même) ; résumés → `haiku` ; planification → `sonnet` ; **tests, correctifs de tests et petits correctifs → `sonnet`/`haiku`, jamais le modèle le plus puissant** ; code difficile (réseau, multijoueur) → modèle principal. Barème : `docs/OPTIMISATION-MODELES.md`.
- **Test instable (28/11)** : un test qui échoue au hasard se corrige **une seule fois**. D'abord lire le log de l'Action (`gh run view <id> -R yvanngn/farmwest --log-failed`) et le code du jeu concerné, et chercher toutes les causes possibles avant de modifier. Puis **au plus une relance locale** ; jamais de boucle de dizaines de lancements pour mesurer un taux d'échec : l'Action tranche. Si le test échoue encore dans l'Action, une nouvelle correction d'après le nouveau log. **Au bout de ~2 minutes de test local ou de 2 lancements du même test sans succès, s'arrêter et en parler à l'utilisateur.**
- Toute fonctionnalité ou correction = un test dans le fichier du système concerné ; lancer uniquement ce fichier.

## Le projet
- Le jeu s'appelle **Farmwest** (ancien nom : Farm'tastic), thème **Far West**. Dépôt `yvanngn/farmwest`. Le jeu des joueurs est celui du VPS (https://zedtk.com/farmwest/) ; la page claude.ai (`play.html`) et GitHub Pages ne sont que des copies de test, sans multijoueur.
- **Patch en cours : `docs/PATCH-0.3.0.md`** (un lot par séance, dans l'ordre ; prioritaire sur la roadmap). Chaque patch a son plan `docs/PATCH-x.y.z.md` et son résumé pour les joueurs dans `docs/PATCHS.md` (une section par patch).
- **Feuille de route : `docs/ROADMAP.md`**. Un lot à la fois, dans l'ordre, sur demande ; poser d'abord les questions ❓ du lot. En fin de lot : cocher la roadmap, compléter le carnet, tenir à jour le manuel du joueur (`docs/MANUEL.md`) et la liste de complétion (`docs/COMPLETION.md`), signaler combien de textes 🆕 ont été ajoutés.
- Carte de la région et style graphique visé : `docs/carte-region-farmwest.jpg`.
- Ne pas renommer la clé de sauvegarde (`ferme_save_v1`) ni le préfixe des tables (`ferme_`, base du serveur de jeu) : les parties existantes seraient perdues.

## Architecture
- `src/systems/` ne touche JAMAIS le DOM ni `Math.random`/`Date.now` directement : utiliser `g.bus.emit`, `g.rnd()`, `g.now()`.
- Tout ce qui persiste vit dans `g.S` (sérialisable JSON) ; l'éphémère (ennemis, autres joueurs, fx) vit hors de `S`.
- Nouveau champ dans `S` → valeur par défaut dans `defaultState()` (la migration complète les vieilles sauvegardes). Changement incompatible → incrémenter `CFG.VERSION` et migrer dans `migrate()`.
- Réseau : jamais d'écriture base à chaque frame. Positions = Broadcast (≤ 10 Hz, seulement si changement) ; identité = Presence ; base = sauvegarde (30 s) et objets partagés.
- Rendu : sol statique pré-rendu, culling des tuiles visibles, HUD ≤ 4×/s. Ne jamais remettre `requestAnimationFrame(loop)` à la fin de la boucle (une erreur figerait le jeu). Dans une écoute globale (`addEventListener` sur window/document), vérifier que `e.target` est un élément.
- Mode test et menu 🧭 : réservés au joueur « Yvan » (`isTester`, `src/systems/admin.js`).

## Personnages et sprites
- Les personnages sont affichés d'après des **planches fournies par l'utilisateur** (générées avec Gemini) : `look.planche` → `SHEETS` dans `src/render/sheets.js`, dessin par `drawNpcPlanche`. Concerne Manu, Luna, Hailey, Harry, Remy, Myst, Ed, Igor, Jade, Suzie, Simplet, l'esprit et les héros / héroïnes (`hero_*`, cheveux recolorables). Les outils de découpe sont dans `tools/` (`planches-v3.py`, `hero-sheets.py`, `hero2-sheets.py`…), les images d'origine dans `docs/sprites/`.
- **Qualité gardée telle quelle** : grille d'origine retrouvée, toutes les couleurs et le contour d'origine, seul le fond devient transparent. Ne pas réduire l'image, ne pas réduire les couleurs, ne pas recontourer une planche fournie. Le jeu l'affiche à une hauteur du monde donnée (champs `sw`/`sh` de `sheets.js`).
- Toutes les planches sont **préchargées au démarrage** (`preloadSheets`, main.js) et le **profil droit est un miroir préparé une fois** (`mirrored`) : ne pas retourner les images à chaque frame. `sheets.js` ne garde que les planches utilisées (test `tests/sheets.test.js`) : retirer une planche abandonnée.
- **Pose debout** : à l'arrêt, tout personnage se tient debout jambes droites. Après tout outil qui réécrit une planche, lancer `python3 -I tools/stand-frames.py` (5e colonne « debout », `stand: 4`). Les habitants immobiles ne suivent pas le héros du regard ; ils ne le regardent que pendant la discussion.
- **Éclats de Gemini** : les petits éclats dessinés sur la frappe des coups d'outils sont gardés, pour tous les personnages ; on les demande dans les prompts d'outils.
- Franck, Rouky et Golgolas n'ont pas de planche : style « pixel moderne » décrit par `CAST` dans `src/render/folk.js` (`look.folk` dans `src/data/npcs.js` ; les silhouettes, coiffures, chapeaux et vêtements disponibles sont listés dans `folk.js`). Style visé : `docs/personnages-reference.jpg`. Le dessin par code (`paperdoll.js`, `rawChar`) ne sert que de secours.

## Textes et dialogues
- **Tous les textes passent par le registre** (`src/systems/texts.js`) : en base, modifiables par l'utilisateur dans l'éditeur, repérés 🆕. Jamais de texte en dur dans le code : le mettre dans un fichier de données (objet ou liste exporté, `{nom}`… pour les variables) et l'ajouter au registre (groupe `AUTRES`). Les répliques des PNJ sont dans `src/data/npcs.js`.
- `node tools/export-dialogues.mjs` écrit `docs/DIALOGUES.md` (répliques, quêtes, courrier, conseils de tuto, messages à l'écran) avec 🆕 sur ce qui n'est pas validé, et régénère `src/data/valides.js`. Écrire les textes en chaîne simple (sans `${}`) pour qu'ils soient repris ; ne jamais mettre 🆕 dans le texte du jeu.
- **Tout texte écrit par Claude est « nouveau » (🆕)** tant que l'utilisateur ne l'a pas validé à la main. L'utilisateur valide dans le jeu : mode god (Réglages → « yvan ») → ✏️ Textes → 🆕 À valider. Ses validations et corrections sont en base (`ferme_texts`, clé `meta.valides`) et valent pour tout le monde sans pousser de version. Ne jamais ajouter soi-même à `tools/dialogues_valides.txt` ni lancer `--valider` sans qu'il l'ait demandé ; ne jamais présenter un texte comme validé. Après chaque `--valider`, relancer l'export (il régénère `valides.js`).
- **Tutoiement** : tout le monde se tutoie (habitants entre eux et avec le héros).
- **Genre du héros** (`src/core/genre.js`, appliqué aux bulles et aux messages) : « fatigué(e) », « prêt(e) », « un(e) débutant(e) » (marque du féminin entre parenthèses, collée au mot), ou « {masculin|féminin} » pour deux formes différentes. Ne jamais écrire un accord qui ne vaut que pour un homme.
- Discussions comme dans Witch'rok : la réplique du jour reste en tête, puis le choix des sujets du PNJ (`topics`) et « Rien. ».

## Versions et déploiement
- Semver horodaté dans `src/version.js` (écran titre et ⚙ Réglages) ; historique dans `docs/VERSIONS.md`. **À chaque publication** : `node tools/version.mjs "courte note"` (patch +1, heure de Paris), puis `node tools/build-index.mjs`, puis committer et pousser. **Mineure / majeure : jamais de moi-même**, seulement sur demande (`minor` / `major`).
- `index.html` et `sw.js` sont **générés** depuis `play.html` par `node tools/build-index.mjs` (un test vérifie la synchronisation ; le nom du cache suit la version : toujours relancer après `version.mjs`).
- **Un `git push` sur `main` met le jeu en ligne** : l'Action `.github/workflows/deploy.yml` lance les tests (`npm test`, puis ceux du serveur avec une vraie base PostgreSQL), le robot et le test à deux, copie le site sur le VPS et redémarre le serveur de jeu (`server/`, service `farmwest`). Si un test échoue, rien n'est déployé : vérifier l'onglet Actions après un push. Détails du VPS : `deploy/README.md` ; secrets GitHub : `VPS_HOST`, `VPS_SSH_KEY`.
- Les tests du serveur (`server/test/`) ne tournent pas dans la séance Claude (pas de module `pg` ni de base) mais dans l'Action ; la logique côté jeu se teste aussi dans `tests/` avec un faux serveur.
- **Robot de test** : `node tools/robot.mjs [tours] [graine]` touche l'écran au hasard dans toutes les zones (paysage et portrait) ; le lancer après un changement d'interface.
- **Remettre toutes les parties à zéro** (sur demande seulement) : changer `RESET_EPOCH` (`server/db.js`) et `LOCAL_RESET` (`src/net/save.js`), puis pousser. Le serveur efface parties, fermes, sauvegardes et marché à son démarrage ; chaque appareil efface ses sauvegardes locales ; les noms des joueurs restent.
- **Application Android** : Farmwest s'installe comme application web (`manifest.webmanifest`, `icons/`, `sw.js`). Paysage par défaut ; iPhone non visé.

## Équilibrage
- Compte rendu **seulement quand l'utilisateur le demande** (skill « compte-rendu-equilibrage ») : `node tools/equilibrage.mjs [jours] [graines]` (3 profils × 3 parties) écrit les constats dans `docs/EQUILIBRAGE.md` et l'historique dans `docs/equilibrage/<date>.json` ; Claude complète « Analyse et recommandations ». Ne jamais changer une valeur du jeu sans l'accord de l'utilisateur.
- Quand un système change (prix, XP, énergie, nouvelle activité), mettre à jour `tools/simulate.mjs` s'il le concerne.
