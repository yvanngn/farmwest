# 24/11 (règle de l'utilisateur) : un personnage arrêté se tient debout, jambes droites, quelle que soit son orientation.
# Les planches de marche n'ont que des pas (1re et 3e cases : grand pas ; 2e et 4e : jambes réunies mais un genou levé).
# Cet outil ajoute à chaque planche de marche (n: 4) une 5e colonne « debout » et note `stand: 4` dans sheets.js :
#  - de face et de dos : la 1re case, dont le bas (jambes) est rendu symétrique autour du milieu de la tête
#    (on garde la moitié dont le pied descend le plus bas) ;
#  - de profil : la case dont les pieds s'écartent le moins (jambes réunies), le pied le plus bas d'abord.
# Le masque des cheveux du héros reçoit exactement la même opération.
# À relancer après tout outil qui réécrit une planche : python3 -I tools/stand-frames.py  (ne refait pas une planche déjà traitée).
import os, re, io, base64, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'src/render/sheets.js')

def dec(u): return Image.open(io.BytesIO(base64.b64decode(u))).convert('RGBA')
def enc(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return base64.b64encode(b.getvalue()).decode()

def mirror_legs(c, side, top, cx):
    o = c.copy(); px = o.load(); src = c.load(); sw, sh = c.size
    for y in range(top, sh):
        for x in range(sw):
            if (x < cx) == (side == 0): continue
            mx = int(round(2 * cx - 1 - x))
            px[x, y] = src[mx, y] if 0 <= mx < sw else (0, 0, 0, 0)
    return o

def plan(img, sw, sh, row):
    """Ce qu'on fait pour la rangée : ('mir', side, top, cx) ou ('col', i)."""
    cells = [img.crop((i * sw, row * sh, (i + 1) * sw, (row + 1) * sh)) for i in range(4)]
    if row < 2:
        c = cells[0]; b = c.getbbox(); top = b[1] + int((b[3] - b[1]) * .62)
        head = c.crop((0, b[1], sw, b[1] + int((b[3] - b[1]) * .3))).getbbox(); cx = (head[0] + head[2]) / 2
        best = max((0, 1), key=lambda s: mirror_legs(c, s, top, cx).getbbox()[3])
        return ('mir', best, top, cx)
    def spread(c):
        b = c.getbbox(); band = c.crop((0, b[3] - max(4, (b[3] - b[1]) // 4), sw, b[3])).getbbox()
        return (band[2] - band[0], -b[3])
    return ('col', min(range(4), key=lambda i: spread(cells[i])))

# 24/11 : profils où la case « jambes réunies » lève encore un genou (Igor, Myst) : on part de cette case et on efface,
# sous les genoux, tout ce qui dépasse de la jambe posée au sol (le pied levé disparaît, il ne reste qu'une jambe droite).
PROFILE_TRIM = {'igor_v3': 1, 'myst_v3': 3}
def trim_profile(c, sw, sh):
    b = c.getbbox(); h = b[3] - b[1]; bot = c.crop((0, b[3] - 3, sw, b[3])).getbbox(); a0, a1 = bot[0], bot[2]
    o = c.copy(); px = o.load(); top = b[1] + int(h * .74)
    for y in range(top, sh):
        for x in range(sw):
            if x < a0 - 1 or x >= a1 + 1: px[x, y] = (0, 0, 0, 0)
    return o

def apply(img, sw, sh, plans):
    out = Image.new('RGBA', (sw * 5, img.height), (0, 0, 0, 0)); out.paste(img, (0, 0))
    for row, p in enumerate(plans):
        if p[0] == 'mir': cell = mirror_legs(img.crop((0, row * sh, sw, (row + 1) * sh)), *p[1:])
        elif p[0] == 'trim': cell = trim_profile(img.crop((p[1] * sw, row * sh, (p[1] + 1) * sw, (row + 1) * sh)), sw, sh)
        else: cell = img.crop((p[1] * sw, row * sh, (p[1] + 1) * sw, (row + 1) * sh))
        out.paste(cell, (4 * sw, row * sh))
    return out

js = open(P).read(); lines = js.split('\n'); done = []
for k, line in enumerate(lines):
    m = re.match(r"  (\w+): \{ fw: \d+, fh: \d+, sw: (\d+), sh: (\d+), n: 4,( stand: 4,)? url: 'data:image/png;base64,([^']+)'", line)
    if not m: continue
    name, sw, sh = m.group(1), int(m.group(2)), int(m.group(3)); img = dec(m.group(5))
    redo = m.group(4) and name in PROFILE_TRIM and '--refaire' in sys.argv   # planche déjà traitée : on refait sa colonne debout
    if m.group(4) and not redo: continue
    if redo: img = img.crop((0, 0, 4 * sw, img.height))
    if img.width != 4 * sw: continue
    plans = [plan(img, sw, sh, r) for r in range(3)]
    if name in PROFILE_TRIM: plans[2] = ('trim', PROFILE_TRIM[name])
    line = line.replace(m.group(5), enc(apply(img, sw, sh, plans)), 1)
    mm = re.search(r"mask: 'data:image/png;base64,([^']+)'", line)
    if mm: mk = dec(mm.group(1)); line = line.replace(mm.group(1), enc(apply(mk.crop((0, 0, 4 * sw, mk.height)) if redo else mk, sw, sh, plans)), 1)
    lines[k] = line if redo else line.replace(', n: 4,', ', n: 4, stand: 4,', 1); done.append(name)
open(P, 'w').write('\n'.join(lines))
print('debout ajouté :', ', '.join(done) or 'rien (déjà fait)')

# 04/12 : le jeu charge les planches en WebP sans perte (assets/sheets/, src/render/sheets.gen.js) : régénérés depuis sheets.js.
import subprocess as _sp, sys as _sys, os as _os
_sp.run([_sys.executable, "-I", _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "sheets-externes.py")], check=True)
