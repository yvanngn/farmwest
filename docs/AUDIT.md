# Audit de Farmwest — 25/11/2026 (après les corrections, v0.1.149)

Tests : 339 (tous verts). Parcours dans un vrai navigateur (`tools/audit.cjs`, 49 zones, 0 erreur JavaScript). Simulation : `node tools/simulate.mjs 120 12345` (3 profils).

## 1. Fait le 25/11
- **Bug** : une scène inconnue (ancienne sauvegarde, essai) figeait le jeu (`SCENES[scene].outdoor`) → retour à la ferme (renderer.js).
- `tools/audit.cjs` visite maintenant **toutes les zones du jeu** (liste tirée de `SCENES`), plus de zone supprimée.
- **Simulation** : l'étal façon Hay Day est décrit tel qu'il est (le prix ne décide que du délai) ; ventes à l'étal et reventes aux marchands comptées à part.
- **Courbe d'XP** : niveau 10 à 6 300 XP → atteint au **jour 101** (joueur moyen), contre le jour 33 avant.
- **Multijoueur** : ferme tirée au hasard parmi les libres. **Nom** : Cloud Jimny / Cloudy Jimny.
- **Myst** : traits et répliques 🆕 (timide, abandonné petit, cherche du travail, aime les animaux) ; **terrain réservé** au centre-ville et **quête « Le cabinet de Myst »** à 5 cœurs (construction au marteau, bâtiment « VÉTÉRINAIRE »).
- **Saloon Baloon** refait (image Gemini, réduite à la taille du jeu, nom dans l'image).
- MANUEL, COMPLETION, HANDOFF remis à jour.
- **Fontaine** refaite (image Gemini) et jets d'eau animés recalés.
- **Genre du héros** : accord aussi dans les choix de réponse, les étapes de quêtes et les rêves ; textes corrigés (ramené(e), reposé(e), emmené(e), visiteur/visiteuse, trésorier/trésorière, bâtisseur/bâtisseuse, Hailey « obligée »).
- **Black jack** : 5 parties par jour avec Franck. **Sucre de Jade** : 1 par jour. **Cabinet vétérinaire** : 1 200 bois + 600 pierres.
- Dialogues corrigés par l'utilisateur appliqués et validés ; `docs/DIALOGUES_NOUVELLES.md` ne contient que les 🆕.

## 2. Bugs et défauts restants
- **Épée introuvable** : elle n'est donnée qu'à l'ouverture de la caverne (`openWild`), qui est fermée (`CAVE_OPEN`). Dans le dédale profond, on se bat à mains nues.
- **Carte de la région** (image) : la fête foraine y est encore dessinée **au sud** du ranch, alors que le jeu la relie à l'est. À redessiner (voir § 6) ; `regionPos.parc` à recaler ensuite.

## 3. Incohérences restantes
- `UPGRADABLE` (data/tools.js) et le « magasin d'amélioration » existent encore alors que les paliers d'outils ont été remplacés par les compétences : à clarifier (que vend ce magasin ?).
- `src/systems/etal.js` parle encore de la décharge (supprimée).
- Manuel : la cabane agrandie ne change que l'intérieur.

## 4. Trous dans le jeu (❓ du carnet)
- Ghostbuster : objet pour parler à l'esprit. Caverne : quête d'ouverture (et l'épée avec). Diligence au niveau 10. Quête du magasin d'Ed. Enquête sur Manu.
- **Niveaux 2, 4, 6-9 ne débloquent rien** ; avec la nouvelle courbe, il y a de longs paliers (niveau 8 → 9 : 22 jours ; 9 → 10 : 31 jours) qu'il faudrait récompenser.
- Froid (manteau d'hiver) et météo sans effet ; cuisine du saloon fermée ; histoires d'Ed, Suzie, Jade, Jojo, du cocher.
- Le cabinet vétérinaire, une fois bâti, n'a pas encore de service (soins des animaux, vente de remèdes ?) ni d'intérieur.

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
| **Palmier** | dessiné par le code | moyenne |
| **Coup de pioche vertical** (face et dos) | le héros homme n'a pas de planche « pioche » (`hero_h_pick` absent ; seule l'héroïne en a une) | haute |
| **Cabinet vétérinaire** | façade western du code | basse (ou image comme le saloon) |
| **Cabane agrandie** (extérieur) | inchangée | basse |
| **Carte de la région** | fête foraine au mauvais endroit | haute |

## 7. Priorités proposées
1. Franck, Rouky, Jojo et la pioche verticale (prompts dans `docs/PROMPTS_GEMINI.md`).
2. Trancher l'épée (la donner plus tôt ?) et l'énergie ; récompenses des niveaux.
3. Flux de pierres (carrière) et débouchés de l'étal (plus de caisses à débloquer ?).
4. Services du cabinet vétérinaire de Myst.
