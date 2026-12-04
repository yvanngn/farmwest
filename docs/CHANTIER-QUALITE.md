# Chantier « Qualité et stabilité » (demande du 04/12/2026)

Règle : **les outils d'audit et d'analyse tournent hors du jeu** (Node, Chrome sans écran piloté de l'extérieur). Ils ne
changent rien au code du jeu, donc aucun impact sur les performances des joueurs. Un lot à la fois, dans l'ordre.

## Lot Q1 — Socle d'outils ✅ (04/12)
- [x] `tools/lib/chrome.mjs` : lanceur Chrome commun (serveur de fichiers, CDP, **3 essais** si Chrome ne démarre pas, nettoyage). Le robot l'utilise.
- [x] `tools/audit-code.mjs` (`npm run audit`, ~4 s) → `docs/AUDIT-AUTO.md` : analyse statique, sans navigateur, quelques secondes :
  fichiers JS jamais importés, exports jamais utilisés, images d'`assets/` jamais citées, fichiers trop gros,
  champs de `S` écrits par le code mais absents de `defaultState()` (perdus ou non migrés), règles d'architecture
  (`Math.random` / `Date.now` / DOM dans `src/systems/`), commentaires « plus tard / provisoire ».
- [x] `tools/perf.mjs` (`npm run perf`, ~2 min) → `docs/PERF.md` : le jeu dans Chrome en téléphone (CPU ralenti × 4), zone par zone :
  temps par image (médiane, 95 %, pire), tâches longues, mémoire, octets réseau. Mesuré de l'extérieur (CDP).

Premiers constats (pour Q2, Q6 et Q7) :
- Chargement : **67 Mo et 701 fichiers** avant de pouvoir jouer (toutes les planches préchargées) ; 36 images de plus de 300 Ko.
- Script du jeu : 11 à 17 % du processeur (téléphone ralenti × 4) ; la **forêt** et la **ferme** sont les plus coûteuses ; images à 67-83 ms au p95 dans les zones chargées (but : 50 ms).
- Nœuds de la page : de 1 000 à 1 500 au fil des zones (fuite possible d'éléments du HUD ou des bulles, à vérifier).
- 49 exports jamais utilisés, 1 fichier jamais chargé (`src/ui/textEditor.js`), 35 champs de sauvegarde créés à la volée, 7 systèmes sans test direct, 0 entorse aux règles d'architecture.

## Lot Q2 — Audit complet système par système ✅ (04/12, voir `docs/AUDIT.md`)
- [x] `tools/fuzz-sauvegarde.mjs` : 150+ variantes de sauvegarde, 10 journées chacune ; 3 plantages de la nuit trouvés et corrigés.
- [x] Contrôle « textes en dur » ajouté à l'audit (221 trouvés).
Lecture de chaque système avec `AUDIT-AUTO.md` en appui : bugs, cas oubliés, écarts solo / multi, champs de
sauvegarde perdus → liste de corrections classées (grave / gênant / détail) dans `docs/AUDIT.md`, puis corrections.

## Lot Q3 — Couverture de tests ✅ (04/12)
- [x] Carte système → tests dans `AUDIT-AUTO.md` (7 fichiers sans test direct au départ).
- [x] Heure partagée : 6 cas limites (plusieurs jours d'un coup, messages invalides, heure plafonnée, nuit du joueur au lit jouée une fois, « late » → clinique, serveur en retard).
- [x] Journal et troncs de la forêt : tests directs ; **journal incomplet qui faisait planter chaque bulle d'info** corrigé.
- [x] Sauvegardes : `tests/sauvegarde-fuzz.test.js` (fuzz complet à chaque push).
- Déjà couverts avant : objets au sol (5), outils d'un autre joueur, duel (6), visite de ferme (8), maison du voisin (5), échanges (2).
Carte « système → tests » (générée par `audit-code.mjs`), puis tests manquants, surtout le multi : heure partagée,
objets au sol, outils, duel, visite de ferme.

## Lot Q4 — Robot « joueur » ✅ (04/12)
- [x] `tools/joueur.mjs [jours] [graine]` → `docs/JOUEUR.md` (0,5 s pour 21 jours) : 17 stratégies (tente, outils, fête du Maire, parler, bois, carrière, four de Remy, cabane et grange, outils de la grange, panneau, cadeau, baies, chaudron, étal…), mêmes fonctions que les gestes du joueur.
- [x] Classement de chaque quête principale : finie / ⏳ en cours / ⛔ bloquée / pas jouée par le robot ; plantages ; refus du jeu.
- [x] `tests/joueur.test.js` : 3 parties de 21 jours à chaque push, la semaine du Maire doit être finie, rien de bloqué.
- Constat (20 parties) : semaine du Maire finie **vers le jour 10** en médiane (7 à 20), freinée par la pierre (la carrière se vide, 12 cailloux par jour ensuite). Aucun blocage venant du jeu.
- Pas encore jouées par le robot : champ (bêcher, semer, récolter), Rouky, forge, Golgolas, monstres.
`tools/joueur.mjs` : joue vraiment avec des objectifs (semaine du Maire, cabane, vendre à l'étal…) en appelant les
actions du jeu ; à chaque objectif, délai maximal ; rapport des quêtes bloquées et de l'étape où ça coince.

## Lot Q5 — Test à deux automatisé ✅ (04/12)
- [x] `tools/lib/banc.mjs` : vrai serveur de jeu + relais `/ws` ; `tools/duo.mjs [minutes]` → `docs/DUO.md` (~2 min pour une heure de jeu).
- [x] Parcours d'un vrai joueur : profil, PIN, « Créer une partie à plusieurs », « Rejoindre par code », choix de la ferme dans la bulle.
- [x] 17 vérifications : partie et fermes, présence, visite (arbres identiques), objets au sol (posés, vus, ramassés, disparus chez l'autre), heure partagée (relevée toutes les 5 s), nuit (attente, nuit passée chez les deux, même heure au réveil), erreurs JavaScript.
- [x] Dans l'Action (job « serveur », PostgreSQL).
- **Bug trouvé et corrigé** : un joueur qui marchait sur un objet posé par un AUTRE joueur ne le ramassait pas (main.js ne réclamait au serveur que s'il avait lui-même un objet sur la case). Test ajouté (netdrops.test.js).
`tools/duo.mjs` : deux Chrome + le vrai serveur (PostgreSQL de l'Action) jouent ensemble une heure de jeu accélérée
(nuit, outils, objets, visite) ; comparaison des deux états à intervalles réguliers → rapport des écarts.

## Lot Q6 — Performances téléphone ✅ en grande partie (04/12)
- [x] Mesure corrigée : on ne compte que le vrai premier chargement (l'outil chargeait tout deux fois) : **31 Mo, 351 fichiers**.
- [x] Profil du processeur par zone (CDP) : la forêt redessinait chaque arbre pixel par pixel à chaque image (~50 `fillRect` par arbre). **Arbres de la forêt pré-rendus** (saison × variante), dessin identique au pixel près (vérifié) : temps de script de la forêt −42 % (491 → 283 ms sur 6 s).
- [x] Images recompressées **sans perte** (pixels identiques, vérifié image par image) : 34,7 → 32,2 Mo (−7 %).
- [x] Pas de fuite d'éléments de la page (423 avant / après 18 changements de zone).
- [x] **Décors en WebP sans perte** (accord de l'utilisateur) : 117 images, pixels identiques (vérifié), 26 → 16 Mo ; premier chargement **31 → 22,9 Mo**. Règle : `tools/decors-webp.py` appelé par les outils de découpe, test qui refuse tout autre format, règle dans CLAUDE.md.
- [x] **Planches des personnages en fichiers** (04/12) : le jeu ne charge plus `sheets.js` (2,4 Mo de JavaScript) mais `sheets.gen.js` (7 Ko) et 67 WebP sans perte (1,3 Mo, pixels vérifiés). Premier chargement **22,9 → 21,9 Mo**, et plus de grosse chaîne à décoder au démarrage.
- Décors chargés zone par zone : **écarté** (le démarrage n'attend pas les décors ; les charger à l'entrée d'une zone ferait apparaître le dessin de secours un instant : perte de qualité).
- [x] **Messages à l'écran dans le registre** (04/12, demande de l'utilisateur) : 216 messages déplacés dans `src/data/messages.js`, modifiables dans l'éditeur (« Messages : <système> ») ; test qui refuse les textes en dur.
D'après `docs/PERF.md` : rendu (caches, culling), réseau (fréquence et taille des messages), chauffe / batterie.
Chaque optimisation mesurée avant / après avec `tools/perf.mjs`.

## Lot Q7 — Nettoyage ✅ (04/12)
- [x] 18 fonctions et utilitaires orphelins retirés (`smartTool`, `chooseFarm`, `hammerTile`, `startStair`, `selIcon`, `isPen`…), chacun vérifié absent du code, des tests et des outils ; `src/ui/textEditor.js` (jamais chargé) supprimé ; imports du magasin d'amélioration retirés de `menu.js` ; commentaire de la décharge retiré d'`etal.js`.
- [x] `carriere_haut-v3.png` (2,7 Mo, source de `tools/carriere-escaliers.py`) déplacée dans `docs/sprites/` : plus copiée sur le VPS.
- [x] Audit corrigé : il signalait à tort `$` (de `dom.js`) comme inutilisé (bornes de mots fausses pour un nom avec `$`).
- Gardés exprès : constantes de données et textes non utilisés (`BOTS`, `BEACH_NAMES`, `TOO_WEAK`, réglages 💡), valeurs que l'utilisateur peut vouloir réutiliser. Commentaires « plus tard » : 81, dont 45 dans `sheets.js` (notes des planches), laissés.
D'après `AUDIT-AUTO.md` : code mort, images inutilisées, fichiers trop gros, commentaires périmés.

## Lot Q8 — Tests plus rapides ✅ (04/12, à confirmer dans l'Action)
- [x] Envoi qui ne touche que `docs/` ou des `.md` : plus aucun test ni déploiement (le carnet, la roadmap, les rapports).
- [x] Test à deux dans son propre job (sa base PostgreSQL), en parallèle des tests du serveur ; dépendances npm du serveur en cache.
- [x] Délais maximaux : robot 6 min, test à deux 8 min (un Chrome bloqué ne fige plus l'Action).
- [x] Robot fiabilisé (lot Q1) : lanceur commun, 3 essais si Chrome ne démarre pas, options anti-plantage en conteneur.
- Mesures locales : tests du jeu 35 s (566), robot ~1 min, test à deux ~2 min, robot joueur < 1 s par partie. Le job le plus long fixe l'attente.
Action GitHub : cache npm, Chrome préinstallé, tests découpés en parallèle, robot fiabilisé (lanceur commun).
