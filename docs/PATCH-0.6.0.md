# Patch 0.6.0 — Multijoueur solide et début expliqué (plan par lots)

Relevé par l'utilisateur le 03/12 après un test à plusieurs. Mêmes règles que 0.4.0 / 0.5.0. **Un lot par séance, dans l'ordre.**
Pour lancer un lot : « Farmwest : fais le lot N du patch 0.6.0 (docs/PATCH-0.6.0.md) ».

## Lot 1 — Objets au sol visibles ☐
- Les objets tombés au sol ne se voient plus (constaté en multi, peut-être aussi en solo). Chercher la cause (dessin, partage réseau), corriger, test.

## Lot 2 — Heure du serveur ☐
- En partie à plusieurs, le serveur donne l'heure du jeu : tous les joueurs voient la même heure (jour, saison). En solo, rien ne change.
- ❓ Si un joueur dort, la nuit passe-t-elle pour tous (tous au lit, ou la nuit passe à l'heure normale) ?

## Lot 3 — Plus de téléportation des habitants ☐
- Un habitant qui change de lieu (ex. Hailey de l'étal au ranch) marche jusqu'à la sortie puis entre dans l'autre zone, vite si besoin, au lieu de disparaître. Même trajet vu par tous les joueurs.

## Lot 4 — Téléphone qui chauffe ☐
- Mesurer le coût d'une image (dessin, mise à jour, réseau) ; baisser le rafraîchissement quand rien ne bouge (ex. 30 → 20 images/s au repos), moins d'envois réseau, caches.

## Lot 5 — Émojis recadrés ☐
- Les émojis (smileys) qui dépassent de leur bulle ou de leur bouton : recadrer.

## Lot 6 — Onglet Outils et tuto des outils ☐
- Onglet 🛠️ Outils dans le sac : les outils obtenus et ce qu'ils font.
- Tuto : au ramassage d'un outil, le sac s'ouvre sur l'onglet Outils, explication, puis le héros devant un arbre (hache) ou un caillou (pioche) pour essayer. De même pour la pelle, la faucille, le marteau, la canne et l'épée.
