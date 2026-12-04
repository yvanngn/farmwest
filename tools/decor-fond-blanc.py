# 01/12 : décor fourni par l'utilisateur (Gemini, fond blanc #FFFFFF) → assets/decors/<nom>.png à fond transparent.
# Le blanc relié aux bords devient transparent (celui du dessin, entouré de contour, est gardé), puis recadrage serré.
# Usage : python3 -I tools/decor-fond-blanc.py docs/sprites/decors/<image>.jpg assets/decors/<nom>.png [tolérance] [trous]   (trous : le blanc enfermé, ex. grillage, devient transparent aussi)
import sys, numpy as np
from PIL import Image
from scipy import ndimage
src, out = sys.argv[1], sys.argv[2]; tol = int(sys.argv[3]) if len(sys.argv) > 3 else 60
a = np.array(Image.open(src).convert('RGB')).astype(int)
near = np.abs(a - 255).sum(2) <= tol
lab, _ = ndimage.label(near); edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); edge.discard(0)
bg = np.isin(lab, list(edge))
if len(sys.argv) > 4: bg |= np.abs(a - 255).sum(2) <= 30
for _ in range(2):   # liseré clair laissé par le JPEG autour du contour
    ring = ndimage.binary_dilation(bg) & ~bg & (a.sum(2) > 600)
    bg |= ring
rgba = np.dstack([a, (~bg) * 255]).astype('uint8'); im = Image.fromarray(rgba, 'RGBA'); im = im.crop(im.getbbox()); im.save(out); print(out, im.size)

# 04/12 (règle de l'utilisateur) : les décors du jeu sont en WebP sans perte : conversion automatique en fin de découpe.
import subprocess as _sp, sys as _sys, os as _os
_sp.run([_sys.executable, "-I", _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "decors-webp.py")], check=True)
