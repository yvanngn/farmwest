# Patch 0.4.0 — L'étal vivant (plan par lots)

Décidé avec l'utilisateur le 01/12. Objectif : rendre la vente à l'étal ludique **sans changer les routines des habitants**. Suzie devient la messagère de l'étal : elle reste à côté toute la journée, recueille les besoins des gens et envoie ses **pigeons voyageurs** porter les lots. Franck garde la **tournée de nuit** : l'argent arrive la nuit, avec le résumé des ventes. Les valeurs 💡 restent réglables. **Un lot par séance, dans l'ordre.**
Pour lancer un lot : « Farmwest : fais le lot N du patch 0.4.0 (docs/PATCH-0.4.0.md) ».

Règles pour chaque lot (comme 0.3.0) :
- Lire CLAUDE.md, la dernière séance de `docs/CARNET.md`, puis **seulement** la section du lot.
- Poser d'abord les questions ❓ du lot, puis coder. Un test par fonctionnalité, dans le fichier du système (`tests/stand*.test.js`), non lancé ici (l'Action tranche).
- Tous les textes au registre (🆕). Nouveau champ de `S` → `defaultState()`. Mettre à jour `tools/simulate.mjs` (économie).
- Fin de lot : cocher (☐ → ☑), carnet, `node tools/version.mjs "Lot N du patch 0.4.0"`, `node tools/build-index.mjs`, commit, push, vérifier l'Action.
- **Dernier lot** : `node tools/version.mjs minor` → **v0.4.0**, section dans `docs/PATCHS.md`, manuel (`docs/MANUEL.md`).

Fichiers concernés : `src/systems/stand.js`, `src/systems/etal.js`, `src/ui/board.js`, `src/ui/` (panneau de l'étal), `src/data/` (demandes, textes), place (`scenes.js`, `renderer.js`).

---

## Lot 1 — Suzie messagère et pigeons ☐
- Suzie reste à l'étal de 7 h à 19 h (elle y vient et en repart à pied, déjà fait). Son rôle est expliqué dans sa discussion (sujet « Les pigeons »).
- Un pigeonnier à côté de l'étal (décor `pigeonnier`) et le pigeon en vol (`pigeon`, 4 images) ; fanions du jour de marché (`fanions`, lot 7) : images demandées le 01/12. Quand un lot est vendu, un pigeon s'envole de l'étal (fx hors de `S`).
- Le délai de vente actuel devient « le temps du vol » : même logique, mise en scène nouvelle.
- Franck : inchangé, il apporte l'argent la nuit ; l'écran du matin montre le résumé.

## Lot 2 — Journal de vente lisible ☐
- `S.stand.log` affiché comme un carnet : « Hailey a pris 3 confitures de mûres, +24 $ », avec le nom de l'acheteur (habitant choisi selon ses goûts).
- Le résumé de la nuit (Franck) reprend ce journal : total, meilleur client, produit star.

## Lot 3 — Demandes du jour et goûts ☐
- Chaque matin, Suzie épingle 2 ou 3 💡 demandes sur le panneau d'affichage (« Ed cherche des œufs »), tirées des goûts (`tastes.js`) et de la saison.
- Un lot qui répond à une demande part plus vite et rapporte un bonus 💡 (+30 %) ; la demande reçoit le tampon « fait ».
- Un lot qui plaît à un habitant (goûts) part plus vite que la moyenne.

## Lot 4 — Cours du jour (prix qui bougent) ☐
- Chaque produit a un cours du jour (base × 💡 0,8 à 1,3). Il baisse quand on en vend beaucoup (saturation), et remonte doucement les jours suivants ; les demandes du jour le font monter.
- Affichage à l'étal : flèche ↑ / ↓ à côté du prix conseillé.
- Bulles de Suzie sur le prix : « bon prix ! », « un peu cher… », pour apprendre le juste prix.

## Lot 5 — Réputation de l'étal ☐
- Réputation de l'étal = un niveau (XP gagnée par vente, bonus si demande remplie, malus léger si les lots restent invendus parce que trop chers).
- Emplacements : 5 au départ, +1 par niveau, **plafond 15**. Les niveaux débloquent aussi des clients plus généreux (💡 +2 % par niveau).
- ✅ Le niveau de réputation s'affiche **dans le menu seulement**.

## Lot 6 — Enchères rapides ☐
- De temps en temps (💡 1 fois tous les 2 ou 3 jours), un lot rare ou de qualité déclenche une enchère : 2 ou 3 habitants intéressés (selon leurs goûts) surenchérissent pendant 💡 1 minute de jeu, avec des bulles et un compte à rebours à l'étal. Le meilleur prix l'emporte ; l'argent arrive la nuit, comme le reste.
- ✅ Le joueur peut refuser l'offre finale (le lot reste à l'étal).

## Lot 7 — Jour de marché ☐
- Un jour par semaine 💡 (samedi) : plus de demandes, pigeons plus rapides, petits fanions sur la place. Annoncé sur le calendrier et dans le courrier.
- Fin du patch : version mineure v0.4.0, PATCHS.md, manuel, liste de complétion.
