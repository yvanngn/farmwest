# Prompts Gemini — pièces du personnage en calques (personnalisation avancée)

Idée : Gemini dessine **chaque pièce seule** (coiffure, haut, bas, chapeau, accessoire) sur la même grille que le mannequin,
pile à sa place. Le jeu superpose ensuite les pièces sur le corps et les recolore (chaque pièce est dessinée en **nuances d'une
seule couleur** pour que la recoloration garde les ombres). Grille : 5 colonnes × 3 rangées, cases de 27 × 49 pixels
(R1 face, R2 dos, R3 profil gauche ; colonnes 1-4 marche, 5 debout).

Images à joindre à CHAQUE demande : `docs/sprites/calques-mannequin.png` (le modèle) et `docs/sprites/calques-gabarit.png` (la grille).

Ordre conseillé : 1) le corps sans cheveux (une fois), 2) les coiffures, 3) les vêtements, 4) les chapeaux et accessoires.
Une pièce par demande (Gemini se trompe s'il en a plusieurs à placer).

---

## 1. Le corps de base (une seule fois)

```
Pixel art sprite sheet for a cozy western farming game (Stardew Valley style). Cute, slightly cartoonish, NOT realistic.
Redraw the attached character sheet EXACTLY: same grid (5 columns × 3 rows, cells of 27 × 49 pixels, drawn upscaled ×6
with nearest-neighbor), same poses in every cell, same position, same size, same feet baseline, same outline, same colors.
Only ONE change: the character is completely BALD (no hair at all, a smooth round skin-colored head with a dark outline),
so that hairstyles can be added on top later. Keep the face, the eyes and the flat colored clothes exactly as they are.
Row 1 = front view, Row 2 = back view, Row 3 = left side profile. Columns 1-4 = walking, column 5 = standing.
Chunky pixel art, no anti-aliasing, flat shading, tinted dark outline.
Background: one single flat solid pure white (#FFFFFF) filling the whole image. Do NOT draw a checkerboard, do NOT make it transparent, no purple, no grey, no gradient. No shadow, no text.
```

## 2. Une coiffure (refaire la demande pour chaque coiffure)

Coiffures proposées 💡 : courts en bataille, longs lâchés, queue de cheval, chignon, tresse, couettes, afro, mulet de cow-boy, crête.

```
Pixel art sprite sheet for a cozy western farming game (Stardew Valley style). Cute, NOT realistic.
Draw ONLY the HAIR, nothing else: hairstyle = [ex. long loose hair down to the shoulders].
Use the attached grid template: 5 columns × 3 rows, every cell exactly 27 × 49 pixels (drawn upscaled ×6, nearest-neighbor).
In each cell, draw the hair exactly where it sits on the grey mannequin of the same cell (same head position, same size),
as if the mannequin wore it, following the head in every walking frame (it bobs 1 pixel on frames 2 and 4).
Row 1 = front view, Row 2 = back view (we see the back of the hair), Row 3 = left side profile.
Do NOT draw the face, the body, the grey mannequin, the grid lines or the cell labels: only the hair.
Draw the hair in shades of ONE neutral medium brown only (3 tones: light, base, dark), with a tinted dark outline.
Chunky pixel art, no anti-aliasing, flat shading.
Background: one single flat solid green (#2E8B2E) filling the whole image. No checkerboard, no transparency, no gradient, no shadow, no text.
```

## 3. Un vêtement (haut, par-dessus ou bas)

Pièces proposées 💡 : chemise à carreaux, chemise unie, gilet de cow-boy, veste en daim à franges, poncho, long manteau, salopette,
jean, pantalon en cuir avec jambières (chaps), jupe longue de pionnière, bottes à éperons.

```
Pixel art sprite sheet for a cozy western farming game (Stardew Valley style). Cute, NOT realistic.
Draw ONLY this piece of clothing, nothing else: [ex. a suede vest with fringes, open on the front].
Use the attached grid template: 5 columns × 3 rows, every cell exactly 27 × 49 pixels (drawn upscaled ×6, nearest-neighbor).
In each cell, draw the garment exactly where it sits on the grey mannequin of the same cell, fitted to its body and to its pose
(arms and legs move in the walking frames), as if the mannequin wore it.
Row 1 = front view, Row 2 = back view, Row 3 = left side profile. Columns 1-4 = walking, column 5 = standing.
Do NOT draw the head, the skin, the grey mannequin, the grid lines or the cell labels: only the garment.
Draw it in shades of ONE color only: pure red (3 tones: light, base, dark), with a tinted dark outline; small details
(buttons, buckles, fringes) in the same red shades.
Chunky pixel art, no anti-aliasing, flat shading.
Background: one single flat solid green (#2E8B2E) filling the whole image. No checkerboard, no transparency, no gradient, no shadow, no text.
```

## 4. Un chapeau ou un accessoire

Pièces proposées 💡 : chapeau de cow-boy, chapeau à large bord, sombrero, bonnet de fourrure, bandana noué au cou, foulard sur le nez,
lunettes rondes, lunettes de soleil, barbe, moustache en guidon, boucles d'oreilles.

```
Pixel art sprite sheet for a cozy western farming game (Stardew Valley style). Cute, NOT realistic.
Draw ONLY this accessory, nothing else: [ex. a cowboy hat with a curled brim and a band].
Use the attached grid template: 5 columns × 3 rows, every cell exactly 27 × 49 pixels (drawn upscaled ×6, nearest-neighbor).
In each cell, draw it exactly where it sits on the grey mannequin's head of the same cell, same size, following the head
(it bobs 1 pixel on frames 2 and 4). Row 1 = front, Row 2 = back, Row 3 = left side profile.
Do NOT draw the head, the hair, the grey mannequin, the grid lines or the cell labels: only the accessory.
Draw it in shades of ONE color only: pure red (3 tones), with a tinted dark outline.
Chunky pixel art, no anti-aliasing, flat shading.
Background: one single flat solid green (#2E8B2E) filling the whole image. No checkerboard, no transparency, no gradient, no shadow, no text.
```

---

À la réception : déposer l'image dans `docs/sprites/calques/<pièce>.png`. Claude la recale case par case sur le mannequin
(Gemini décale souvent de 1 à 3 pixels), retire le fond vert et l'ajoute au moteur de tenues (`src/render/tenue.js`).
