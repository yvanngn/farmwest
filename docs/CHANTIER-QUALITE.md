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

## Lot Q2 — Audit complet système par système
Lecture de chaque système avec `AUDIT-AUTO.md` en appui : bugs, cas oubliés, écarts solo / multi, champs de
sauvegarde perdus → liste de corrections classées (grave / gênant / détail) dans `docs/AUDIT.md`, puis corrections.

## Lot Q3 — Couverture de tests
Carte « système → tests » (générée par `audit-code.mjs`), puis tests manquants, surtout le multi : heure partagée,
objets au sol, outils, duel, visite de ferme.

## Lot Q4 — Robot « joueur »
`tools/joueur.mjs` : joue vraiment avec des objectifs (semaine du Maire, cabane, vendre à l'étal…) en appelant les
actions du jeu ; à chaque objectif, délai maximal ; rapport des quêtes bloquées et de l'étape où ça coince.

## Lot Q5 — Test à deux automatisé
`tools/duo.mjs` : deux Chrome + le vrai serveur (PostgreSQL de l'Action) jouent ensemble une heure de jeu accélérée
(nuit, outils, objets, visite) ; comparaison des deux états à intervalles réguliers → rapport des écarts.

## Lot Q6 — Performances téléphone
D'après `docs/PERF.md` : rendu (caches, culling), réseau (fréquence et taille des messages), chauffe / batterie.
Chaque optimisation mesurée avant / après avec `tools/perf.mjs`.

## Lot Q7 — Nettoyage
D'après `AUDIT-AUTO.md` : code mort, images inutilisées, fichiers trop gros, commentaires périmés.

## Lot Q8 — Tests plus rapides
Action GitHub : cache npm, Chrome préinstallé, tests découpés en parallèle, robot fiabilisé (lanceur commun).
