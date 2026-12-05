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

---

## 5. Les gestes d'outils (pioche, hache, marteau, épée) — 05/12

Principe : **une planche de geste par outil**, avec le corps chauve aux couleurs de zones ET l'outil dans la main (couleurs réelles).
Le jeu recolore les zones (chemise, manches, pantalon, bottes, ceinture) aux couleurs choisies, et pose la coiffure et le chapeau
sur la tête, retrouvée automatiquement dans chaque image (comme pour la marche). Les vêtements par-dessus (gilet, poncho…)
ne sont pas montrés pendant le coup (une demi-seconde) ; on pourra demander leur version « geste » plus tard.
Même grille que les gestes actuels : **3 colonnes × 3 rangées** (C1 lever, C2 frapper, C3 après ; R1 face, R2 dos, R3 profil gauche).

Images à joindre : `docs/sprites/calques/base-chauve.jpg` + le geste de l'héroïne comme modèle de poses
(`docs/sprites/heroine-pioche-v2.jpg` pour la pioche et le marteau, `docs/sprites/heroine-hache-v2.jpg` pour la hache).

```
The first attached image is my bald character sheet (walking). The second is a tool animation sheet of another character: copy its POSES exactly.
Draw the SAME bald character as in the first image (same head, same face, same body, same flat zone colors: red shirt, magenta sleeves,
blue trousers, green boots, yellow belt, same outline, same pixel size) doing this tool animation: [swinging a PICKAXE down onto the ground].
Grid: 3 columns × 3 rows, every cell the same size, character centered, feet on the same baseline.
Column 1 = raising the tool high above the head, Column 2 = striking down (impact), Column 3 = recovery after the hit.
Row 1 = front view, Row 2 = back view, Row 3 = left side profile. The 3 cells of a row must all be different.
The tool is drawn in its real colors (wooden handle, grey metal head) and held firmly in both hands. Keep the small impact sparks on column 2.
No hair, no hat, no extra clothes. Chunky pixel art, no anti-aliasing, flat shading, tinted dark outline.
Background: one single flat solid pure white (#FFFFFF) filling the whole image. Do NOT draw a checkerboard, do NOT make it transparent, no purple, no grey, no gradient. No shadow, no text.
```
Remplacer la phrase entre crochets : `swinging an AXE sideways into a tree trunk` (avec le modèle de la hache), `hitting with a HAMMER on a wooden plank in front of him` (modèle de la pioche), `slashing with a SWORD in a wide arc in front of him` (modèle de la pioche, une seule main sur l'épée).

## Retours sur les premières pièces (05/12)
- Cheveux longs : de face, Gemini a rempli l'arrière des cheveux (brun foncé) entre les mèches : posé sur le corps, il cacherait la chemise. Demander deux calques : « FRONT layer: only the hair in front of the shoulders and around the face » puis « BACK layer: only the hair that falls behind the back ». Pour une coiffure courte, un seul calque suffit.
- Gilet à franges : de face, l'intérieur du gilet est rempli de rouge foncé ; il doit rester vert (la chemise se voit entre les pans). Ajouter : « the opening of the vest in front must stay green background, do not fill it ».
