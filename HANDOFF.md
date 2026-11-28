# Farmwest — reprise du projet (à jour le 28/11/2026, v0.3.20)

Pour reprendre dans n'importe quel compte Claude : « Reprends Farmwest depuis le dépôt yvanngn/farmwest, lis CLAUDE.md, HANDOFF.md, docs/ROADMAP.md et docs/CARNET.md, puis demande la suite (feuille de route : voir « Plus tard » et les ❓ du carnet). »

## Où est quoi
- **Code** : dépôt GitHub `yvanngn/farmwest` (branche `main`). CLAUDE.md et README.md font foi.
- **Jeu en ligne** : GitHub Pages https://yvanngn.github.io/farmwest/ (index.html généré depuis play.html par `node tools/build-index.mjs`).
- **Page claude.ai « Farmwest »** : artefact multi-fichiers (index.html tiré de play.html + `src/` + `css/`), (https://claude.ai/artifact/QLpkFecSF5zoEtGHa418oD). Ne plus la mettre à jour : elle reste en 0.2.x (dernière publication le 20/11) et n'est pas maintenue. Le mode en ligne n'y marche pas (pas de serveur de jeu) : le jeu à plusieurs passe par zedtk.com.
- **Personnages** : les habitants avec une planche Gemini (`look.planche` → `src/render/sheets.js`) : Manu, Luna, Hailey, Harry, Remy, Myst, Ed, Igor, Jade, Suzie, Simplet, le héros et l'héroïne. **Restent en « pixel moderne » dessiné par le code** (`src/render/folk.js`) : **Franck, Rouky, Golgolas, Jojo, le cocher** — à refaire (voir `docs/AUDIT.md`, § dessins). Décors d'après images fournies : `assets/decors/` (saloon refait le 25/11, fontaine à refaire). Écran titre « pixel crépuscule » (`src/ui/title.js`).
- **Feuille de route** : `docs/ROADMAP.md`. **Manuel du joueur** : `docs/MANUEL.md`. **Liste de complétion** : `docs/COMPLETION.md` (les deux remis à jour le 25/11, à tenir à jour à chaque lot). **Audit** (bugs, incohérences, trous, équilibrage, dessins à refaire) : `docs/AUDIT.md`. **Simulation** : `docs/SIMULATION.md` (`node tools/simulate.mjs 120 12345`). **Mémoire** : `docs/CARNET.md`. **Versions** : `docs/VERSIONS.md`. **Dialogues** : `docs/DIALOGUES.md` (répliques 🆕 en attente de relecture). **Prompts Gemini** pour les dessins : `docs/PROMPTS_GEMINI.md`.
- **Tests** : `npm test` (node:test, 339 tests). **Test dans un vrai navigateur** : `python3 -m http.server 8080` puis `node tools/audit.cjs` (toutes les zones du jeu, erreurs JS, captures dans /tmp/farmwest-audit).
- **Publication** : si la session a un accès GitHub (token fine-grained sur le seul dépôt), commit et push directs. Sans accès : commit local, `git format-patch -1`, et le patch à appliquer sur la machine de l'utilisateur avec `git am` puis `git push`. Le push sur main déclenche le déploiement sur le serveur de jeu.

## Règles de l'utilisateur (résumé ; détail dans CLAUDE.md)
- Un lot à la fois ; poser d'abord les ❓ du lot. Fin de lot : tests, `node tools/version.mjs "note"` (patch seulement ; la note est gardée dans docs/VERSIONS.md depuis la v0.1.51), build-index, commit + push, roadmap et carnet à jour, captures d'écran.
- Jeu uniquement responsive (téléphone, tablette). Pixel art dessiné par le code, niveau Stardew ou mieux (référence : docs/carte-region-farmwest.jpg).
- Pas d'histoire ni de PNJ inventés : seulement ce que l'utilisateur décrit ; idées de Claude marquées 💡.
- Répliques nouvelles = 🆕 dans src/data/npcs.js ; dès 100, envoyer docs/DIALOGUES.md pour relecture.
- Zip seulement sur demande. SQL : seulement la partie nouvelle.
- Systèmes (`src/systems`) sans DOM ni Math.random / Date.now ; un test par fonctionnalité dans le fichier du système.
- Ne jamais renommer la clé de sauvegarde `ferme_save_v1` ni le préfixe des tables `ferme_`.

## Décisions du 25/11
- Multijoueur : chaque nouveau joueur est affecté **au hasard** à une ferme libre (`homeLot`, src/systems/intro.js) ; en solo, la ferme principale.
- Nom par défaut : **Cloud Jimny** (homme), **Cloudy Jimny** (femme).
- La fête foraine est **à l'est du ranch** (seule entrée, à l'ouest). L'image de la carte de la région la montre encore au sud : à redessiner.
- **Myst** : renfermé, timide, peu sûr de lui, semble avoir été abandonné petit ; cherche du travail mais effraie les patrons ; aime les animaux. **Quête « Le cabinet de Myst »** (src/systems/veto.js) : à 5 cœurs, bâtir le cabinet vétérinaire sur le terrain réservé du centre-ville (`TOWN_B.P`, 1 200 bois + 600 pierres).
- Courbe d'XP : niveau 10 vers le 100e jour (6 300 XP).

## Hébergement et serveur de jeu (25/11)
- Jeu en ligne : **https://zedtk.com/farmwest/** (VPS ; adresse, système et comptes d'accès : voir `deploy/README.md`, hors dépôt pour les identifiants). Chaque push sur main : tests (jeu + serveur avec une vraie base), copie du site et du serveur, redémarrage (`.github/workflows/deploy.yml`, secrets `VPS_HOST`, `VPS_SSH_KEY`). Mode d'emploi : `deploy/README.md`.
- **Serveur de jeu** (`server/`, Node.js + `ws` + `pg`) : remplace Supabase (repartis de zéro, décision du 25/11). Une connexion WebSocket par joueur sur `/farmwest/ws` : parties (création, code, ferme libre au hasard), sauvegardes, marché entre joueurs, salon de la partie (présence, positions, combats, rocher). **Joueur reconnu par son nom** (choix du 25/11, sans mot de passe pour l'instant) : le même nom sur un autre appareil reprend sa partie ; majuscules, accents et espaces ne comptent pas ; le dernier nom est gardé dans le navigateur (`ferme_nom`). Client : `src/net/server.js`. Base PostgreSQL `farmwest` sur le VPS (`server/schema.sql`), sauvegardée chaque nuit.
- GitHub Pages et la page claude.ai n'ont pas de serveur : le jeu y tourne hors ligne (sauvegarde de l'appareil).
