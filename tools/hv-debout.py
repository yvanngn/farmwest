# 28/11 : vagabond (hero_hv_n) — la case « debout » de profil (5e colonne, 3e rangée) reprenait la 4e case de marche,
# dont la tête (œil caché sous la frange) paraît à l'envers. On garde la tête et le buste de la 1re case et les jambes
# réunies de la 4e. Même opération sur l'image et sur le masque des cheveux. Idempotent : python3 -I tools/hv-debout.py
import os, re, io, base64
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = os.path.join(ROOT, 'src/render/sheets.js')
SW, SH, ROW, CUT = 27, 49, 2, 36
dec = lambda u: Image.open(io.BytesIO(base64.b64decode(u))).convert('RGBA')
def enc(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return base64.b64encode(b.getvalue()).decode()
def cell(im, i): return im.crop((i * SW, ROW * SH, (i + 1) * SW, (ROW + 1) * SH))
def fix(im):
    top, legs = cell(im, 0), cell(im, 3); c = Image.new('RGBA', (SW, SH), (0, 0, 0, 0))
    c.paste(top.crop((0, 0, SW, CUT)), (0, 0)); c.paste(legs.crop((0, CUT, SW, SH)), (0, CUT))
    out = im.copy(); out.paste(Image.new('RGBA', (SW, SH), (0, 0, 0, 0)), (4 * SW, ROW * SH)); out.paste(c, (4 * SW, ROW * SH)); return out
js = open(P).read(); lines = js.split('\n')
for k, l in enumerate(lines):
    if not l.startswith('  hero_hv_n:'): continue
    m = re.search(r"url: 'data:image/png;base64,([^']+)'", l); l = l.replace(m.group(1), enc(fix(dec(m.group(1)))), 1)
    mm = re.search(r"mask: 'data:image/png;base64,([^']+)'", l)
    if mm: l = l.replace(mm.group(1), enc(fix(dec(mm.group(1)))), 1)
    lines[k] = l
open(P, 'w').write('\n'.join(lines)); print('debout du vagabond refait')

# 04/12 : le jeu charge les planches en WebP sans perte (assets/sheets/, src/render/sheets.gen.js) : régénérés depuis sheets.js.
import subprocess as _sp, sys as _sys, os as _os
_sp.run([_sys.executable, "-I", _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "sheets-externes.py")], check=True)
