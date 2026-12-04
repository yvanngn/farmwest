# 04/12 (règle de l'utilisateur) : les décors du jeu (assets/decors/) sont en WebP SANS PERTE, jamais en PNG (−40 % à télécharger).
# Convertit chaque PNG de assets/decors/ en WebP sans perte, vérifie que tous les pixels sont identiques, puis supprime le PNG.
# Les outils de découpe (decors-from-planches.py, decor-fond-blanc.py, diligence-v2.py) produisent du PNG puis appellent ce script
# tout seuls ; après tout autre outil qui écrit un décor : python3 -I tools/decors-webp.py
# Un test (tests/decors.test.js) refuse tout PNG dans assets/decors/.
import os, io, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'assets', 'decors')

def convert(path):
    im = Image.open(path).convert('RGBA'); buf = io.BytesIO()
    im.save(buf, 'WEBP', lossless=True, quality=100, method=6, exact=True)   # exact : garde la couleur des pixels transparents
    if Image.open(io.BytesIO(buf.getvalue())).convert('RGBA').tobytes() != im.tobytes():
        raise SystemExit('WebP différent du PNG (rien n\'est supprimé) : ' + path)
    out = path[:-4] + '.webp'
    open(out, 'wb').write(buf.getvalue()); os.remove(path)
    return os.path.getsize(out)

def main():
    pngs = sorted(f for f in os.listdir(D) if f.endswith('.png'))
    for f in pngs:
        p = os.path.join(D, f); a = os.path.getsize(p); b = convert(p)
        print(f'{f} → {f[:-4]}.webp ({a // 1024} → {b // 1024} Ko)')
    if not pngs: print('décors : déjà tous en WebP')

if __name__ == '__main__': main()
