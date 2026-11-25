# 25/11 (demande de l'utilisateur) : plus de sac à dos sur le héros. Les planches des coups d'outil (hache, pioche)
# en avaient encore un, de dos et de profil : le buste y est remplacé par celui de la planche de marche (sans sac).
# Lancer : python3 -I tools/no-backpack.py   (met à jour les PNG et src/render/sheets.js)
import os, re, base64, io, colorsys
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def cells(a, nc, nr):
    h, w = a.shape[0] // nr, a.shape[1] // nc
    return [[a[r*h:(r+1)*h, c*w:(c+1)*w] for c in range(nc)] for r in range(nr)], h, w
def bbox(c):
    ys, xs = np.where(c[..., 3] > 0); return ys.min(), ys.max(), xs.min(), xs.max()
def head_cx(c):   # centre de la tête : colonnes opaques du quart haut de la silhouette
    y0, y1, _, _ = bbox(c); band = c[y0:y0 + (y1 - y0) // 3, :, 3] > 0; xs = np.where(band.any(0))[0]; return (xs.min() + xs.max()) / 2
def brownish(p):
    h, s, v = colorsys.rgb_to_hsv(*(p[:3] / 255)); return 0.02 <= h <= 0.12 and s > 0.35 and v < 0.5
def dark(p): return max(p[:3]) < 70
def fix(name, walk, nc, nr):
    path = os.path.join(ROOT, 'assets/sprites', name + '.png'); A = np.array(Image.open(path).convert('RGBA'))
    W = np.array(Image.open(os.path.join(ROOT, 'assets/sprites', walk + '.png')).convert('RGBA'))
    G, h, w = cells(A, nc, nr); WG, wh, ww = cells(W, 4, 3)
    for r in (1, 2):   # dos et profil
        src = WG[r][0]; sy0, sy1, _, _ = bbox(src); scx = head_cx(src)
        top = sy0 + int((sy1 - sy0) * .42); bot = sy0 + int((sy1 - sy0) * .78)   # bande du buste (sous la tête, au-dessus des jambes)
        for c in range(nc):
            cell = G[r][c]; y0, y1, _, _ = bbox(cell); dx = int(round(head_cx(cell) - scx)); dy = y1 - sy1
            for y in range(top, bot):
                ty = y + dy
                if not 0 <= ty < h: continue
                for x in range(cell.shape[1]):
                    sx = x - dx
                    inside = 0 <= sx < src.shape[1] and src[y, sx, 3] > 0
                    if inside and brownish(cell[ty, x].astype(float)): cell[ty, x] = src[y, sx]
                    elif not inside and cell[ty, x, 3] > 0 and (brownish(cell[ty, x].astype(float)) or (r == 2 and x - dx > src.shape[1] // 2 and dark(cell[ty, x].astype(float)))): cell[ty, x, 3] = 0   # profil : contour du sac, derrière le dos
    Image.fromarray(A).save(path)
    buf = io.BytesIO(); Image.fromarray(A).save(buf, 'PNG'); url = 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()
    p = os.path.join(ROOT, 'src/render/sheets.js'); js = open(p).read()
    js = re.sub(r"(\n  " + name + r": \{[^\n]*?url: ')[^']*(')", lambda m: m.group(1) + url + m.group(2), js); open(p, 'w').write(js)
    print('sans sac :', name)
for name, walk in [('hero_h_axe', 'hero_h_n'), ('hero_f_axe', 'hero_f_n'), ('hero_f_pick', 'hero_f_n')]:
    fix(name, walk, 3, 3)
