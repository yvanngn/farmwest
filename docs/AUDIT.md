# Audit de Farmwest — 27/11/2026 (lots 7 à 10 du patch 0.3.0, v0.2.48)

Tests : 444 (tous verts). Parcours dans un vrai navigateur (`tools/audit.cjs`, **81 zones**, 0 erreur JavaScript : seul le WebSocket local manque, sans serveur). Simulation : `node tools/simulate.mjs 120 12345` → joueur moyen **niveau 10 au jour 84**, niveau 11 à la fin, 28 567 $ (docs/SIMULATION.md).

## 1. Corrigé pendant cet audit (27/11)
- **Toutes les boutiques plantaient** (marché, Michou, saloon, boulangerie… : « x is not defined ») depuis la v0.2.44 : un commentaire avalait `const x = it(k)` dans `shopGrid` (et le `if` de `patternGrid`). Corrigé.
- **Pastilles « nouveau » figées** depuis la v0.2.46 (lot 7) : le même genre de commentaire avalait la mise à jour des pastilles dans `syncDots`. Corrigé.
- `tools/audit.cjs` ouvrait encore le magasin d'amélioration (supprimé) et s'arrêtait : remplacé par magasin général, troll et saloon.
- ⚠️ **Règle** : ne jamais écrire de code après un commentaire `//` sur la même ligne (3 fois en 2 jours). Un scan simple (commentaire suivi de code) est à lancer avant chaque commit.

## 2. Bugs et défauts restants
- **Carte de la région** (image) : la fête foraine y est encore au sud du ranch ; la **grande forêt** y est placée à la main (💡 au-dessus de la forêt).
- **Chez un voisin**, sa maison s'affiche avec le plan de départ (sans ses pièces ajoutées) : les niveaux de maison ne sont pas encore envoyés aux autres joueurs.
- **Pièces de la maison vides** : pas encore de meubles à poser (étage et cave compris).
- **Caverne** (lot 10) : les salles changent à chaque passage ; ce qu'on y laisse (cailloux, coffre) est perdu en sortant. Le Roi des slimes est dessiné par le code.

## 3. Incohérences restantes
- `UPGRADABLE` (data/tools.js) existe encore alors que le magasin d'amélioration a disparu.
- `src/systems/etal.js` parle encore de la décharge (supprimée).
- Le grand arbre de la forêt et celui de la grande forêt demandent la même hache : le second pourrait demander plus (💡).

## 4. Trous dans le jeu (❓ du carnet)
- Ghostbuster : objet pour parler à l'esprit. Diligence au niveau 10. Quête du magasin d'Ed. Enquête sur Manu.
- **Niveaux 2, 4, 6-9 ne débloquent rien** ; longs paliers entre 8 et 10.
- Froid (manteau d'hiver) et météo sans effet ; cuisine du saloon fermée ; histoires d'Ed, Suzie, Jade, Jojo, du cocher.
- Cabinet vétérinaire : pas de service ni d'intérieur.
- Grande forêt : les composants des sangliers (cuir, défenses) ne servent encore à rien chez Igor (patrons à créer ?).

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

## 7. Priorités proposées
0. Lot 11 (Farm Ball), puis meubles des pièces de la maison et maison des voisins.
1. Franck, Rouky, Jojo, troll et sangliers (prompts dans `docs/PROMPTS_GEMINI.md`).
2. Trancher l'épée (la donner plus tôt ?) et l'énergie ; récompenses des niveaux.
3. Flux de pierres (carrière) et débouchés de l'étal (plus de caisses à débloquer ?).
4. Services du cabinet vétérinaire de Myst.
