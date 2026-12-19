# Audit Q2 — 04/12/2026 (v0.6.24, chantier qualité)

Outils : `npm run audit` (→ `docs/AUDIT-AUTO.md`), `node tools/fuzz-sauvegarde.mjs` (→ `docs/FUZZ-SAUVEGARDE.md`), `npm run perf` (→ `docs/PERF.md`).
Tests : 552 réussis, 0 échec (35 s).

## Corrections classées
| Gravité | Constat | État |
|---|---|---|
| **Grave** | Étal : une sauvegarde où `stand` ou `etal` existe sans tous ses champs fait **planter la nuit** (plus de jour suivant) | ✅ corrigé (champs complétés à la lecture, stand.js) + test |
| **Grave** | Animaux : `animals` à null fait planter la nuit | ✅ corrigé (animals.js) + test |
| Gênant | **221 textes écrits en dur** dans `src/systems` et `src/ui` (toasts, bulles) : pas modifiables dans l'éditeur ; ceux avec une variable n'apparaissent pas non plus dans `DIALOGUES.md` | ⏳ à déplacer dans les fichiers de données, système par système (liste dans `AUDIT-AUTO.md`) |
| Gênant | Chargement : **67 Mo, 701 fichiers** avant de jouer (toutes les planches préchargées) | ⏳ lot Q6 |
| Gênant | 35 champs de sauvegarde créés à la volée (hors `defaultState()`) | ✅ vérifié : 10 jours joués avec chacun vide, à `[]` ou à `0` : aucun plantage |
| **Grave** | Multi : **les objets posés par un autre joueur ne se ramassaient pas** en marchant dessus (trouvé par le test à deux) | ✅ corrigé (main.js) + test |
| Gênant | Heure partagée : un joueur **en avance sur le serveur** (sauvegarde plus loin que la partie) garde son heure locale jusqu'à ce que le serveur le rattrape (testé, comportement noté) | ⏳ à trancher : suivre l'heure du serveur sans reculer le jour ? |
| **Grave** | Journal : un `journal` sans sa liste faisait planter **chaque bulle d'info** | ✅ corrigé (journal.js) + test |
| Détail | `g.dropGone` et `g.toolWarned` (objets au sol en multi) grossissent pendant toute la séance | ⏳ Q6 (faible) |
| Détail | Restes du magasin d'amélioration (`UPGRADABLE`, `TIER_NAMES` dans menu.js) ; `etal.js` parle encore de la décharge | ⏳ lot Q7 |
| Détail | 49 exports jamais utilisés, `src/ui/textEditor.js` jamais chargé | ⏳ lot Q7 |

## Vérifié sans défaut
- Robot joueur (20 parties de 21 jours) : semaine du Maire, cabane, grange, four de Remy, fête, étal, chaudron : jamais bloqués ; la semaine se finit vers le jour 10 (pierre).
- Règles d'architecture : aucun `Math.random`, `Date.now` ni DOM direct dans `src/systems`.
- Objets au sol en multi : serveur qui tranche, demande perdue relancée après 3 s, outil d'un autre joueur refusé, sac plein → objet posé au sol.
- Pas de fuite d'éléments de la page : 423 éléments avant et après 18 changements de zone.
- Partie vide, partie d'avant chaque champ, chaque champ vidé : 10 journées sans erreur ni NaN.

## Limites de cet audit
Les outils couvrent la sauvegarde, les nuits, le temps qui passe et la structure du code. Les écarts solo / multi en jeu réel (heure, outils, visite) seront couverts par le test à deux (Q5), les quêtes bloquées par le robot joueur (Q4).

---

# Audit de Farmwest — 27/11/2026 (soir, v0.3.4)

Tests : 453 (tous verts) + serveur 2 (+ 2 avec PostgreSQL). Navigateur (`tools/audit.cjs`) : **83 zones**, 0 erreur JavaScript (seul le WebSocket local manque, sans serveur). Robot (paysage + portrait) : 0 erreur. Farm Ball à deux (`tools/arcade-duo.mjs`) : 15/15. Simulation : joueur moyen niveau 10 au jour 84.

## 1. Fait depuis le dernier audit (v0.3.1 → v0.3.4)
- **Mode god** sur demande (Réglages → « yvan »), **éditeur des textes en base**, en direct pour tous ; **🆕 à valider** : 137 textes du jeu écrits par Claude attendent la relecture de l'utilisateur (bouton jaune dans l'éditeur).
- **Répliques** : présentation d'abord, chacune une fois, puis phrase d'attente. **Intro** en train dans la campagne.
- Fermes ×3 arbres et fleurs ; récoltes au sol chez un voisin ; défi Farm Ball par les émojis ; « Liens » en portraits ; émojis : lapin, chat gris, chat blanc.
- Sprites : profils vérifiés (22 marches, 7 outils : tous dans le bon sens), sac à dos supprimé partout, 35 anciennes images et 4 outils retirés.

## 2. Bugs et défauts restants
- **Hache d'un autre joueur** (signalé, non reproduit) : le code n'autorise que les outils de sa propre ferme. À revoir si ça recommence (où, qui sur quelle ferme).
- **Peu de répliques** : la plupart des habitants ont moins de 8 conversations + histoires (Golgolas 2, Suzie 2, Gérald, Ivan, Jade, Mary 3…). Avec « chaque réplique une fois », ils passent vite à leur phrase d'attente. → à remplir dans l'éditeur (ou chantier « dialogues »).
- **Scène `shop_upgrades`** et `UPGRADABLE` (data/tools.js) : restes du magasin d'amélioration supprimé.
- **Carte de la région** (image) : fête foraine au mauvais endroit, grande forêt placée à la main.
- **Chez un voisin**, sa maison s'affiche avec le plan de départ (niveaux de maison pas envoyés). Pièces de la maison vides (pas de meubles).
- **Caverne** : une salle quittée est perdue. Roi des slimes, sangliers, troll, cocher : dessinés par le code (prompts Gemini prêts : `PROMPT_GEMINI_27-11-soir.md`).
- Un message (« Brr… il fait glacial ») reste affiché quand on se téléporte de la montagne vers une autre zone.

## 3. Incohérences restantes
- `src/systems/etal.js` parle encore de la décharge (supprimée).
- `docs/DIALOGUES_NOUVELLES.md` et l'éditeur peuvent différer : l'éditeur (en base) fait foi ; le fichier ne connaît que les validations du dépôt.

## 4. Trous dans le jeu
- Ghostbuster : objet pour parler à l'esprit. Diligence au niveau 10. Quête du magasin d'Ed. Enquête sur Manu. « L'argent qui disparaît » (an 2).
- **Niveaux 2, 4, 6-9** ne débloquent presque rien ; longs paliers entre 8 et 10.
- Froid et météo sans effet ; cuisine du saloon fermée ; cabinet vétérinaire sans service ; composants des sangliers sans usage.

## 5. Équilibrage (simulation, 120 jours)
| Profil | Niveau 10 | Argent final | Remarque |
|---|---|---|---|
| Tranquille | jamais (niveau 4) | 18 836 $ | trop lent : le joueur détendu reste au niveau 4 |
| Moyen | jour 101 | 34 378 $ | conforme à l'objectif |
| Acharné | jour 100 | 53 563 $ | même rythme que le moyen : l’énergie plafonne la journée, jouer plus longtemps ne fait pas monter plus vite |
- **L'énergie arrête 111 journées sur 120** (joueur moyen) : on se couche avant 18 h. ❓ énergie du carnet.
- **Pierre** : il manque des cailloux 93 jours sur 120 (12 par jour à la carrière). Le rocher de 10 000 coups, la météorite de 5 000 coups et les 500 pierres de Golgolas restent très longs.
- **Minerais** : argent au jour 114, **or jamais**.
- **Économie** : 43 % des revenus partent encore chez les marchands à 20 % (21 127 $) parce que l'étal n'écoule que 10 objets par passage ; beaucoup d'argent, peu de dépenses.
- Pêche, amitié, quêtes du jour et animaux ne sont pas simulés.

## 6. Dessins à refaire ou améliorer
| Quoi | État actuel | Priorité |
|---|---|---|
| **Franck** | « pixel moderne » du code, pas de planche | haute |
| **Rouky** (pêcheur) | « pixel moderne » du code | haute |
| **Jojo** (shérif) | « pixel moderne » du code | haute |
| **Golgolas** | « pixel moderne » du code | moyenne |
| **Le cocher** | ancienne image | moyenne |
| **Rox, chiens, chats (Bynou)** | dessinés par le code | moyenne |
| **Chevaux** (ranch, diligence à l'arrêt) | dessinés par le code | moyenne |
| **Animaux de ferme** (poule, lapin, cochon, mouton) | dessinés par le code | moyenne |
| **Marmotte à grandes griffes**, monstres | dessinés par le code | moyenne |
| **Sangliers, Grand Sanglier, troll des bois, cerfs, lapins** (grande forêt, lot 9) | dessinés par le code | moyenne |
| **Palmier** | dessiné par le code | moyenne |
| **Coup de pioche vertical** (face et dos) | le héros homme n'a pas de planche « pioche » (`hero_h_pick` absent ; seule l'héroïne en a une) | haute |
| **Cabinet vétérinaire** | façade western du code | basse (ou image comme le saloon) |
| **Maison** (extérieur) | ne change pas avec les niveaux (étage, cave) | moyenne |
| **Carte de la région** | fête foraine au mauvais endroit | haute |
| **Montagne** (19/12) : sapins enneigés, massif rocheux, entrée de la grotte (éboulis, glace), lac gelé et trous de pêche, belvédères, entrées des grottes de mont_grottes, achillée des crêtes | tout dessiné par le code | haute |
| **Halloween** (19/12) : 12 costumes de monstres portés par les habitants, citrouilles, bougies, toiles, chauves-souris, fantômes, lanternes | émojis | haute |

## 7. Priorités proposées
0. Relire les 137 textes 🆕 dans l'éditeur ; puis meubles des pièces de la maison et maison des voisins.
1. Franck, Rouky, Jojo, troll et sangliers (prompts dans `docs/PROMPTS_GEMINI.md`).
2. Trancher l'épée (la donner plus tôt ?) et l'énergie ; récompenses des niveaux.
3. Flux de pierres (carrière) et débouchés de l'étal (plus de caisses à débloquer ?).
4. Services du cabinet vétérinaire de Myst.
