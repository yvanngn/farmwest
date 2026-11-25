# Prompts Gemini pour les dessins de Farmwest

Mode d’emploi : joindre à Gemini une capture du jeu là où va le dessin, et le saloon validé (`assets/decors/saloon.png`) comme référence de style. Un dessin par demande. Échelle du jeu : cases de 16×16 px, personnages d’environ 32 px. Le résultat (fond magenta) est réduit à la taille du jeu par Claude.

## Saloon (validé le 25/11)

```
You are a pixel artist for Farmwest, a cozy western farming game (Stardew Valley-like). I attached a screenshot of the town: redraw ONLY the saloon (the red-brown building with the "BALOON" sign) so it matches the OTHER buildings in that screenshot, especially the "CHARPENTIER" building on its left. The current saloon is too fine and too detailed compared to them.

STYLE (match the screenshot exactly):
- True pixel art with chunky pixels: crisp square pixels, no anti-aliasing, no blur, no smooth gradients, no painterly texture, no photo-like detail.
- Same pixel density as the carpenter building: the game uses 16x16 px tiles and characters about 32 px tall. Keep detail coarse; a window is only a few pixels wide.
- Top-down 3/4 view, like the carpenter building: we see the front facade and a slice of the roof from above. Not a straight front elevation.
- Muted, slightly desaturated warm palette taken from the screenshot (weathered wood browns, dark slate-blue roof tones, sandy ground). 16 to 20 colors max.
- Light from the top-left; simple 2-3 tone shading per material; a dark blue-grey outline like the other buildings, never pure black.
- Small soft ground shadow at the bottom only.

THE SALOON:
- Native size: 112 x 96 px (7 tiles wide, 6 tiles tall), the door at the bottom center.
- Two-story western saloon in weathered reddish-brown wooden planks, flat false-front facade rising above the roof.
- Large wooden sign board under the balcony reading "BALOON" in simple cream-yellow pixel letters (blocky, readable at native size).
- Upper floor: 3 small windows with a warm glow and a balcony with a simple railing.
- Ground floor: covered porch with a short red-and-cream striped awning, 2 posts, swinging half-doors in the center, one window on each side with warm light.
- Small props in front: one barrel on the right, a horse hitching rail on the left.
- No characters, no animals, no extra scenery.

OUTPUT:
- One single image of the saloon alone, on a flat solid magenta background (#FF00FF) for easy removal; no text other than the sign, no frame, no watermark.
- Draw it at native size 112x96, then upscale x8 with nearest-neighbor (final image 896x768) so every game pixel is an 8x8 block.
```

## Fontaine de la place de la cavalerie (validée le 25/11)

Joindre : capture de la place (`reference_place_cavalerie.png`) + le saloon validé.

```
You are a pixel artist for Farmwest, a cozy western farming game (Stardew Valley-like). I attached two images:
1) a screenshot of the "Place de la Cavalerie" in the game, with the current fountain in the middle;
2) the new saloon I already approved ("BALOON").
Redraw ONLY the fountain so it matches the style of the approved saloon and of the town buildings: the current fountain is too fine and too detailed, it does not fit the game.

STYLE (match the approved saloon exactly):
- True pixel art with chunky pixels: crisp square pixels, no anti-aliasing, no blur, no smooth gradients, no painterly texture, no photo-like detail.
- Same pixel density as the saloon: the game uses 16x16 px tiles and characters about 32 px tall. Keep detail coarse.
- Top-down 3/4 view like the saloon: we see the front of the basin and the inside of the water from slightly above.
- Muted, slightly desaturated warm palette like the saloon (warm sandstone, weathered bronze, soft turquoise water). 16 to 20 colors max.
- Light from the top-left; 2-3 tones per material; dark warm-brown outline like the saloon, never pure black.
- Small soft ground shadow at the bottom only.

THE FOUNTAIN:
- Native size: 88 x 76 px (about 5.5 tiles wide), centered, the basin resting on the bottom edge.
- A wide round (or softly lobed) basin of warm sandstone blocks, with a low rim we can see inside.
- In the center, a short stone pedestal with a bronze statue of a rearing horse on top (the place is named after the cavalry). Keep the horse simple and readable at native size: a clear silhouette, a few shading tones.
- Turquoise water in the basin in 3 tones with a few white glints. Two thin water streams fall from the top of the pedestal into the basin, one on each side, curving outward (the game adds animated drops on top, so keep the streams thin and simple).
- Two small water troughs or spouts on the front left and right of the basin are welcome, but keep the shape compact.
- No characters, no animals besides the statue, no sign, no extra scenery.

OUTPUT:
- One single image of the fountain alone, on a flat solid magenta background (#FF00FF) for easy removal; no text, no frame, no watermark.
- Draw it at native size 88x76, then upscale x8 with nearest-neighbor (final image 704x608) so every game pixel is an 8x8 block.
```

## Suite (même structure : STYLE + sujet + OUTPUT)
Franck, Rouky, Jojo, Golgolas, le cocher (4 directions × 4 images de marche + 1 image debout, case 32×32) ; coup de pioche vertical du héros homme (face et dos, 4 images) ; Rox, chiens, chats ; chevaux ; animaux de ferme ; palmier ; carte de la région (fête foraine à l’est du ranch). Voir `docs/AUDIT.md` § 6.
