# 26/11 : complète les masques de cheveux des planches du héros : toute mèche de couleur « cheveux »
# touchant le masque (8 voisins) y est ajoutée, de proche en proche. Usage : python3 -I tools/hair-mask-fix.py [--check]
import re, base64, io, sys
from PIL import Image
F = 'src/render/sheets.js'; s = open(F).read(); bad = 0
def dec(u): return Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert('RGBA')
def skin(r, g, b): return r > 150 and g > 95 and r >= b and r - b > 22 and r - g < 95 and r - g > 4   # = isSkinPx (sprites.js)
def near(c, pal): return any(abs(c[0]-p[0]) + abs(c[1]-p[1]) + abs(c[2]-p[2]) <= 10 for p in pal)
for name in re.findall(r"\n  (hero_[hf]v?_\w+): \{", s):
    m = re.search(r"\n  " + name + r": \{[^\n]*", s); line = m.group(0)
    d = dict(re.findall(r"(url|mask): '(data:image/png;base64,[^']+)'", line))
    if 'mask' not in d: continue
    im, mk = dec(d['url']), dec(d['mask']); W, H = im.size; P, M = im.load(), mk.load()
    cin, cout = {}, {}
    for y in range(H):
        for x in range(W):
            if P[x, y][3]: c = P[x, y][:3]; t = cin if M[x, y][0] > 128 else cout; t[c] = t.get(c, 0) + 1
    pal = {c for c, n in cin.items() if n >= 2 * cout.get(c, 0)}   # couleurs surtout dans les cheveux (pas le contour ni le cuir)
    S0 = {(x, y) for y in range(H) for x in range(W) if M[x, y][0] > 128}
    low = {}
    for (x, y) in S0: low[x] = max(low.get(x, -1), y)   # bas des cheveux par colonne : on ne descend pas plus bas
    def ok(X, Y):
        c = P[X, Y][:3]
        if c[0] * .3 + c[1] * .59 + c[2] * .11 < 45 or skin(*c) or Y > low.get(X, -1) or not near(c, pal): return False
        n = sum(1 for a in (-1, 0, 1) for b in (-1, 0, 1) if (a or b) and 0 <= X + a < W and 0 <= Y + b < H and P[X + a, Y + b][3] and skin(*P[X + a, Y + b][:3]))
        return n < 4   # un œil, un sourcil : entouré de peau
    st = [(x, y, 0) for y in range(H) for x in range(W) if M[x, y][0] > 128]; add = 0
    while st:
        x, y, k = st.pop()
        if k >= 3: continue
        for a in (-1, 0, 1):
            for b in (-1, 0, 1):
                X, Y = x + a, y + b
                if 0 <= X < W and 0 <= Y < H and M[X, Y][0] <= 128 and P[X, Y][3] and ok(X, Y):
                    M[X, Y] = (255, 255, 255, 255); st.append((X, Y, k + 1)); add += 1
    print(name, '+', add); bad += add
    if '--check' not in sys.argv and add:
        o = io.BytesIO(); mk.save(o, 'PNG'); s = s.replace(d['mask'], 'data:image/png;base64,' + base64.b64encode(o.getvalue()).decode())
if '--check' in sys.argv: sys.exit(1 if bad else 0)
open(F, 'w').write(s)

# 04/12 : le jeu charge les planches en WebP sans perte (assets/sheets/, src/render/sheets.gen.js) : régénérés depuis sheets.js.
import subprocess as _sp, sys as _sys, os as _os
_sp.run([_sys.executable, "-I", _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "sheets-externes.py")], check=True)
