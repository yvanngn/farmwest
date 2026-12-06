# Prompt Gemini : essai du personnage en couches (chantier atelier, 06/12)

But de l'essai : savoir si Gemini peut redessiner **nos poses exactes** (même taille, mêmes jambes, même contour) en enlevant les
cheveux et les vêtements. Si oui, chaque pièce (coiffure, chapeau, poncho…) pourra ensuite être dessinée sur ce corps et posée
par le jeu sans décalage. Si non (poses ou taille qui changent), on garde les personnages tout prêts et on cherche autrement.

**1 demande de 4 dessins** : la marche de face du héros (4 cases).
Joindre `docs/sprites/couches/ref-marche-face.png` (les 4 cases de la planche actuelle, agrandies ×8).

---

> Pixel art, same style as the attached image. The attached image is ONE row of 4 cells: the front walk cycle of a farmer.
> Redraw EXACTLY the same 4 cells, same cell size, same character size, same pose in each cell (same legs, same feet position,
> same arms, same head shape and position, same face, same eyes, same dark outline), on a plain white background.
> Change ONLY this:
> 1) the character is BALD: no hair at all, a smooth round skull with the same skin colour, ears visible;
> 2) the clothes are replaced by a plain, tight, light grey undershirt (short sleeves) and plain, tight, mid grey shorts reaching
>    the knees, with no pattern, no straps, no buttons, no pockets; bare legs below the knees; same boots, painted plain dark grey.
> Keep the same shading style (light from the top left), the same outline thickness and colour, the same pixel size.
> Do not move, rotate, zoom or re-centre the character: each body part must stay at the same place in its cell.
> No hat, no tool, no text, no shadow on the ground.

---

Après la réponse : la découper avec `tools/persos/geste-gemini.py` (grille de pixels d'origine), puis comparer case par case avec
la planche actuelle (contour, position des pieds et de la tête). Résultat noté dans `docs/CHANTIER-ATELIER.md`.
