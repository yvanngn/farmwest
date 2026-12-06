# Prompts Gemini : gestes du mannequin (chantier atelier, lot 4)

Geste **« haut-bas »** du mannequin homme : il sert à la hache, à la pioche et au marteau. L'outil n'est **pas** dessiné : le jeu le met dans la main et le fait pivoter.
**3 demandes de 4 dessins** (face, dos, profil). Faire une demande à la fois et vérifier le résultat avant la suivante.
Joindre à chaque demande `assets/sheets/mq_hv_n.webp` (la planche du mannequin) comme modèle.
Les éclats viendront avec les outils : on les demandera dans la planche d'objets des outils.

---

## Demande 1 : de face

Joindre aussi, découpée seule, la **case « debout » de face** (rangée 1, 5e case) : c'est la référence stricte.

> Pixel art. Copy EXACTLY the character of the attached standing front cell: same head, face, hair, body, legs, boots,
> proportions, size, outline and flat mannequin colours (red shirt, magenta sleeves, blue trousers, green boots, yellow belt).
> STRICT FRONT VIEW in all 4 cells: the character looks straight at the viewer, both eyes visible, head, chest, hips and feet
> facing the viewer. The body does NOT turn, does NOT rotate, does NOT show its side or three-quarter view.
> The legs and feet stay exactly as in the standing cell, same position, same baseline. Only the ARMS (and a slight bend of the
> torso forward or back) change.
> Draw ONE row of 4 cells, same cell size as the attached sheet, transparent background.
> The 4 cells show a two-handed overhead swing, seen from the front, the hands staying on the vertical centre line of the body:
> 1) both fists together raised straight above the head; 2) fists together just above the forehead, elbows bent;
> 3) fists together in front of the belly; 4) fists together in front of the knees, torso slightly bent forward, head still facing the viewer.
> The two hands are closed fists touching each other, as if gripping one handle, but NOTHING is held: no tool, no stick, no line, no effect.
> Do not change the size of the character between cells. Same dark outline as the original. No text, no shadow, no background.

## Demande 2 : de dos

> Same as the attached sheet and the previous row, but the character is seen from the BACK.
> ONE row of 4 cells, same cell size, feet on the same baseline.
> Same 4 poses: 1) fists raised high above the head; 2) top of the swing; 3) striking, arms straight down in front (hidden by the body);
> 4) follow-through, fists low. Closed fists held together, nothing in the hands, no effect. Transparent background, no text.

## Demande 3 : de profil (vers la gauche)

> Same as the attached sheet, but the character is seen in LEFT profile (facing left), like row 3 of the attached sheet.
> ONE row of 4 cells, same cell size, feet on the same baseline.
> Same 4 poses: 1) both fists raised high behind the head; 2) top of the swing above the head; 3) striking: arms straight forward and
> down, fists in front of the body at knee height, body leaning forward; 4) follow-through, fists near the ground in front.
> Closed fists held together, nothing in the hands, no effect. Transparent background, no text.

---

Après chaque demande : déposer l'image dans `docs/sprites/gestes/` (`haut-bas-face.png`, `haut-bas-dos.png`, `haut-bas-profil.png`).
Claude la range dans la planche du mannequin (rangées 4 à 6), repère les mains et règle l'angle de l'outil image par image.
Si une case est ratée, ne redemander que cette case, avec une case réussie en référence.
