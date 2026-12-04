# 27/11 (lot 1 du patch 0.3.0, bug [10] et [11]) : retouches de la colonne « debout » (5e) faite par tools/stand-frames.py.
# - COPY : de face / de dos, l'objet porté (pioche de Simplet) cassait la symétrie des jambes → la case debout reprend la 1re case.
# - SIDE : de profil, la case debout reprend la case indiquée (jambes réunies, aucun genou levé).
# - WHITE : pixels blancs isolés (restes du fond du JPEG) → transparents.
# Usage : python3 -I tools/stand-fix.py   (idempotent)
import re, io, base64, os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = os.path.join(ROOT, 'src/render/sheets.js')
FIX = {
    'simplet_v2': dict(COPY=(0, 1), WHITE=True),
    'luna_v3': dict(LEG=3), 'jojo_v3': dict(LEG=3), 'igor_v3': dict(LEG=3),   # [11] de profil, la jambe paraissait levée
}
if os.environ.get('SIDE'): pass
def dec(u): return Image.open(io.BytesIO(base64.b64decode(u))).convert('RGBA')
def enc(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return base64.b64encode(b.getvalue()).decode()
s = open(P).read()
for name, f in FIX.items():
    m = re.search(r"(\n  " + name + r": \{[^\n]*?url: 'data:image/png;base64,)([^']+)'", s); S = dict(re.findall(r"(sw|sh|stand): (\d+)", m.group(0)))
    im = dec(m.group(2)); sw, sh, st = int(S['sw']), int(S['sh']), int(S['stand'])
    for r in f.get('COPY', ()):
        im.paste(im.crop((0, r * sh, sw, (r + 1) * sh)), (st * sw, r * sh))
    for r, c in f.get('SIDE', {}).items():
        im.paste(im.crop((c * sw, r * sh, (c + 1) * sw, (r + 1) * sh)), (st * sw, r * sh))
    if f.get('LEG') is not None:   # profil debout : la case « jambes réunies », sans le pied levé (on ne garde sous le genou que la jambe posée)
        c = f['LEG']; cell = im.crop((c * sw, 2 * sh, (c + 1) * sw, 3 * sh)); px = cell.load()
        rows = [y for y in range(sh) if any(px[x, y][3] for x in range(sw))]; bot = max(rows)
        xs = [x for x in range(sw) if px[x, bot][3] or px[x, bot - 1][3]]; x0, x1 = min(xs) - 1, max(xs) + 1   # pied posé (touche le sol)
        knee = bot - int(sh * .2)
        for y in range(knee, bot + 1):
            for x in range(sw):
                if px[x, y][3] and not (x0 <= x <= x1): px[x, y] = (0, 0, 0, 0)
        im.paste(Image.new('RGBA', (sw, sh)), (st * sw, 2 * sh)); im.paste(cell, (st * sw, 2 * sh))
    if f.get('WHITE'):
        px = im.load(); W, H = im.size
        for y in range(H):
            for x in range(W):
                p = px[x, y]
                if p[3] and min(p[:3]) > 225: px[x, y] = (0, 0, 0, 0)
    s = s.replace(m.group(0), m.group(1) + enc(im) + "'"); print('retouché', name)
open(P, 'w').write(s)

# 04/12 : le jeu charge les planches en WebP sans perte (assets/sheets/, src/render/sheets.gen.js) : régénérés depuis sheets.js.
import subprocess as _sp, sys as _sys, os as _os
_sp.run([_sys.executable, "-I", _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "sheets-externes.py")], check=True)
