# Prompt Gemini : planche des outils (chantier atelier, lot 4)

Une seule demande (ce sont des objets : 9 dessins). Le jeu met chaque outil dans la main du mannequin et le fait pivoter avec le geste.
Joindre :
1. `docs/sprites/gestes/ref-mains.png` : le mannequin, poings levés et poings au ventre (pour la taille des mains et l'échelle des pixels) ;
2. `docs/sprites/gestes/ref-style-outils.png` : la hache et la pioche actuelles du héros (pour le style et la longueur du manche).

---

> Pixel art item sheet, exactly the same pixel size, style, palette softness and dark outline as the attached character
> (one pixel of the items = one pixel of the character). Western farm game. Transparent background, no text, no shadow.
> Grid of 3 columns × 3 rows, equal square cells, one item centred in each cell.
> Tools are drawn STRAIGHT UP: handle vertical, the head / blade / tip at the top, the end of the handle at the bottom of the
> cell (that is where the hand holds it). Seen from the side, flat, not in perspective. Handle length about half the height of
> the character, like the axe and pickaxe in the second attached image.
> Row 1: wood-cutting AXE (iron head, wooden handle); PICKAXE (iron head pointing left and right, wooden handle);
> HAMMER (iron head, wooden handle).
> Row 2: cowboy SWORD / sabre (steel blade up, brass guard, leather grip at the bottom); FISHING ROD (thin bamboo rod with a
> reel near the bottom, the line hanging free from the tip); a small red-and-white FISHING BOBBER alone.
> Row 3, small hit effects, each one alone and centred: WOOD CHIPS flying (3 to 4 light brown chips); STONE SHARDS and dust
> (grey); bright SPARKS (yellow-white, small star shapes).
> Same dark outline as the character, clean pixels, no anti-aliased blur.

---

Après la demande : déposer l'image dans `docs/sprites/gestes/outils.png` (ou `.jpg`).
Claude la découpe sur la grille de pixels d'origine, garde les couleurs, et règle pour chaque outil le point tenu (bas du manche).
Si un outil est raté, ne redemander que lui, avec un outil réussi en référence.
