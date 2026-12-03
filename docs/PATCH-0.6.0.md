# Patch 0.6.0 — Multijoueur solide et début expliqué (plan par lots)

Relevé par l'utilisateur le 03/12 après un test à plusieurs. Mêmes règles que 0.4.0 / 0.5.0. **Un lot par séance, dans l'ordre.**
Pour lancer un lot : « Farmwest : fais le lot N du patch 0.6.0 (docs/PATCH-0.6.0.md) ».

## Lot 1 — Objets au sol visibles ☑ (03/12 : un objet réclamé sans réponse du serveur restait caché ; il réapparaît au bout de 3 s)
- Les objets tombés au sol ne se voient plus (constaté en multi, peut-être aussi en solo). Chercher la cause (dessin, partage réseau), corriger, test.

## Lot 2 — Heure du serveur ☑ (03/12 : horloge par partie sur le serveur ; la nuit passe quand tous sont au lit)
- En partie à plusieurs, le serveur donne l'heure du jeu : tous les joueurs voient la même heure (jour, saison). En solo, rien ne change.
- ✅ La nuit passe quand tous les joueurs présents sont au lit ; à 1 h, le jour change pour tous.

## Lot 3 — Plus de téléportation des habitants ☑ (03/12 : tout saut de lieu devient un trajet à pied de 8 min de jeu)
- Un habitant qui change de lieu (ex. Hailey de l'étal au ranch) marche jusqu'à la sortie puis entre dans l'autre zone, vite si besoin, au lieu de disparaître. Même trajet vu par tous les joueurs.

## Lot 4 — Téléphone qui chauffe ☑ (03/12 : 20 images/s au repos, 45 en mouvement au doigt, 1,6 Mpx au plus)
- Mesurer le coût d'une image (dessin, mise à jour, réseau) ; baisser le rafraîchissement quand rien ne bouge (ex. 30 → 20 images/s au repos), moins d'envois réseau, caches.

## Lot 5 — Émojis recadrés ☑ (03/12 : boutons ronds et pastilles recadrés ; émoji au-dessus de la tête dans une bulle, plus haut)
- Les émojis (smileys) qui dépassent de leur bulle ou de leur bouton : recadrer.

## Lot 6 — Onglet Outils et tuto des outils ☑ (03/12 : onglet 🛠️ Outils du sac ; conseil puis sac ouvert sur l'outil à chaque nouvel outil)
- Onglet 🛠️ Outils dans le sac : les outils obtenus et ce qu'ils font.
- Tuto : au ramassage d'un outil, le sac s'ouvre sur l'onglet Outils, explication, puis le héros devant un arbre (hache) ou un caillou (pioche) pour essayer. De même pour la pelle, la faucille, le marteau, la canne et l'épée.
