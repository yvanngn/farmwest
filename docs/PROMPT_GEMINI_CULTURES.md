# Prompts Gemini : les cultures de l'agriculture (patch 0.7, lot 0.7.8)

**Comment faire :** une conversation Gemini par planche. Pour chaque planche, joins :
1. le gabarit `exemple-planche-cultures-N.png` (ou `exemple-planche-pommier-icones.png`) ;
2. une capture du jeu montrant un champ bêché, pour que Gemini voie l'échelle et le style ;
3. le saloon validé (`assets/decors/saloon.png`), comme référence de style.

Les icônes des légumes existent déjà dans le jeu : elles apparaissent dans la dernière colonne du gabarit. Les plantes du champ doivent leur ressembler.

---

## Prompt des planches 1 à 5 (légumes dans le champ)

> Dessine une planche de sprites en **pixel art** pour mon jeu de ferme Far West vu de dessus en 3/4 (style Stardew Valley), en reprenant **exactement la grille du gabarit joint** : une ligne par légume, et trois colonnes pour trois stades de croissance.
>
> - **Colonne 1, la pousse** : deux ou trois petites feuilles qui sortent de la terre.
> - **Colonne 2, le jeune plant** : le feuillage propre à ce légume, sans légume visible.
> - **Colonne 3, le plant mûr** : le légume est bien reconnaissable et ressemble à l'icône de la colonne « Référence ». Par exemple, le haut rouge du radis dépasse de la terre, les haricots pendent, la tomate est rouge sur son tuteur et la citrouille est posée au sol.
>
> Chaque plante est plantée dans le **petit carré de terre brune** dessiné au bas de sa case (une seule plante par case, centrée). Le plant mûr peut dépasser vers le haut de la case, mais ne doit pas déborder sur les côtés.
>
> **Fond blanc uni.** Ne dessine ni cadre, ni texte, ni ombre portée hors de la case. Ne recopie pas la colonne « Référence » et laisse-la vide. Garde la même lumière (venant d'en haut à gauche) et la même palette chaude que les icônes de référence, avec un contour sombre de 1 px.

Les légumes de chaque planche, déjà écrits dans les gabarits :
- **Planche 1 (agriculture niveau 2)** : radis, haricot vert, pomme de terre, oignon.
- **Planche 2 (niveau 3)** : carotte, courgette, betterave, ail.
- **Planche 3 (niveau 4)** : laitue, concombre, poireau, navet.
- **Planche 4 (niveau 5)** : petits pois, épinard, tomate, poivron.
- **Planche 5 (niveau 5)** : citrouille, chou, panais, chou frisé.

---

## Prompt de la planche 6 (pommier et icônes)

> Dessine une planche en **pixel art** (même style que la référence jointe) en suivant **exactement la grille du gabarit**.
>
> **Ligne 1, le pommier en trois stades :**
> 1. un **jeune pommier**, un arbuste d'une case de haut avec quelques feuilles ;
> 2. un **pommier adulte**, environ deux cases de haut, avec un tronc brun, un feuillage rond vert foncé et quelques reflets plus clairs ;
> 3. le **même pommier chargé de pommes rouges**, cinq à huit pommes bien visibles.
>
> Chaque arbre est vu de dessus en 3/4 et pose le pied en bas de sa case.
>
> **Ligne 2, trois icônes d'objet pour l'inventaire** (une par case, centrée, comme les icônes déjà dans le jeu) :
> 1. une **pomme** rouge avec une feuille ;
> 2. un **jeune pommier en motte**, dans un sac de toile ;
> 3. un **ticket à gratter western** : un carton jaune pâle avec une bordure à motifs, une zone argentée à moitié grattée et une pièce d'or. Pas de texte lisible.
>
> **Fond blanc uni**, ni cadre ni texte. La quatrième colonne reste vide.

---

## Une fois les planches faites

Envoie-moi les images. Je les découpe avec les outils du dépôt, comme pour les planches d'objets : chaque plante passe sur fond transparent, à la taille d'une case de champ, et le jeu les utilise à la place des plantes dessinées en code.
