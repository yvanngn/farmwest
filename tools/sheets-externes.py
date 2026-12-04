# 04/12 (performances, sans perte de qualité) : les planches des personnages sont incrustées en data URL dans src/render/sheets.js
# (2,4 Mo de JavaScript à télécharger et à décoder au démarrage). sheets.js reste la SOURCE des outils de découpe (ils le lisent
# et le réécrivent) ; ce script en tire, pour le jeu :
#   assets/sheets/<planche>[.mask].webp  : WebP SANS PERTE (pixels identiques, vérifiés un par un) ;
#   src/render/sheets.gen.js             : mêmes champs, adresses des fichiers au lieu des data URL (+ empreinte : cache à jour).
# À lancer après tout outil qui modifie sheets.js : python3 -I tools/sheets-externes.py   (tests/sheets.test.js vérifie l'accord).
import os, re, io, sys, base64, hashlib
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src/render/sheets.js'); OUT = os.path.join(ROOT, 'src/render/sheets.gen.js'); D = os.path.join(ROOT, 'assets/sheets')
DRY = '--essai' in sys.argv

js = open(SRC, encoding='utf-8').read()
os.makedirs(D, exist_ok=True)
keep, total_in, total_out = set(), 0, 0
def repl_line(line):
    global total_in, total_out
    m = re.match(r'^(\s*)([A-Za-z_0-9]+): \{', line)
    if not m: return line
    name = m.group(2)
    def one(mm):
        global total_in, total_out
        field, data = mm.group(1), mm.group(2)
        raw = base64.b64decode(data); total_in += len(mm.group(0))
        im = Image.open(io.BytesIO(raw)); im.load()
        mode = 'RGBA' if im.mode in ('RGBA', 'LA', 'P', 'PA') or 'transparency' in im.info else 'RGB'
        ref = im.convert('RGBA').tobytes()
        buf = io.BytesIO(); im.convert('RGBA').save(buf, 'WEBP', lossless=True, quality=100, method=6, exact=True)
        if Image.open(io.BytesIO(buf.getvalue())).convert('RGBA').tobytes() != ref: raise SystemExit(f'{name}.{field} : WebP différent (rien n\'est écrit)')
        fn = f'{name}{"" if field == "url" else "." + field}.webp'; keep.add(fn); total_out += len(buf.getvalue())
        if not DRY: open(os.path.join(D, fn), 'wb').write(buf.getvalue())
        h = hashlib.md5(data.encode()).hexdigest()[:8]   # empreinte de la planche d'origine (même calcul dans tests/sheets.test.js)
        return f"{field}: 'assets/sheets/{fn}?h={h}'"
    return re.sub(r"\b(url|mask|zones): 'data:image/png;base64,([A-Za-z0-9+/=]+)'", one, line)

gen = '\n'.join(repl_line(l) for l in js.split('\n'))
gen = ('// FICHIER GÉNÉRÉ par tools/sheets-externes.py depuis src/render/sheets.js : ne pas modifier à la main.\n'
       '// Le jeu charge ce fichier (planches en WebP sans perte dans assets/sheets/) ; les outils de découpe travaillent sur sheets.js.\n') + gen
print(f'planches : {total_in / 1048576:.2f} Mo en data URL → {total_out / 1048576:.2f} Mo en WebP sans perte ({len(keep)} fichiers)')
if not DRY:
    open(OUT, 'w', encoding='utf-8').write(gen)
    for f in os.listdir(D):
        if f not in keep: os.remove(os.path.join(D, f))   # planche retirée de sheets.js
    print('écrit', os.path.relpath(OUT, ROOT))
