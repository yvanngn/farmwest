# Prompt Gemini : planche « mannequin » (personnages en calques)

But : une planche du corps du héros où **chaque zone de vêtement a sa couleur franche**, pour que `tools/persos/zones.py --mode mannequin`
découpe les zones sans erreur. Le jeu recolore ensuite chaque zone (en gardant les ombres) et accroche chapeaux, casques et armes.

Joindre l'image actuelle du héros (planche `hero_hv_n`, `hero_h_n` ou `hero_fm_n`) comme modèle de style.

---

> Pixel art sprite sheet, exactly the same style, proportions, palette softness and outline as the attached character sheet.
> Same grid: 5 columns × 3 rows, transparent background, one character per cell, cell size identical to the attached sheet.
> Row 1: facing the viewer (4 walking frames + 1 standing). Row 2: seen from the back. Row 3: left profile.
> Same face and hair as the attached character. But the clothes are a plain "mannequin" outfit with FLAT, DISTINCT colours,
> each zone shaded only with darker/lighter shades of its own colour:
> - shirt / torso: pure red
> - sleeves: magenta
> - trousers: blue
> - boots: green
> - belt: yellow
> - skin (face, hands): natural skin tone; hair: the same as the attached sheet.
> No cape, no poncho, no hat, nothing held in the hands, hands clearly visible and slightly away from the body.
> Dark outline around the whole body like the original. Do not add any text.

---

Ensuite, pour chaque calque (chapeau, casque, armure, épée), même grille et même style, **objet seul sur fond transparent**,
placé comme s'il était porté par le mannequin. L'outil repère la tête et la main du mannequin image par image et y accroche le calque.
