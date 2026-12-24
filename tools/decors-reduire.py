# 25/12 : réduit les décors trop grands SANS perte visible. Pour chaque décor mesuré (sorties/decors-taille.json, tools/decors-taille.mjs),
# taille d'affichage la plus grande = largeur dans le monde × 8 (échelle maximale du jeu, zoom « Proche » sur grand écran).
# Le jeu réduit déjà les images par moitiés successives (scaled, decors.js) : on enlève seulement les moitiés qu'il ferait de toute façon
# (l'image garde au moins 2 × la taille d'affichage la plus grande, en moyenne de 2 × 2 pixels comme le jeu). WebP sans perte.
# Usage : python3 -I tools/decors-reduire.py [--essai]
import json, sys, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
M = json.load(open(os.path.join(R, 'sorties/decors-taille.json')))['max']
essai = '--essai' in sys.argv; gain = 0
# images aussi dessinées directement (bandes découpées, meubles des intérieurs, légumes, chevaux…) : jamais réduites
import re, glob
BRUT = set(); PREF = ('meuble_', 'lg_', 'mt_', 'jr_', 'cheval', 'pigeon', 'diligence', 'train', 'boss_', 'ani_', 'mob_')
for f in glob.glob(os.path.join(R, 'src/render/*.js')):
    if f.endswith('decors.js'): continue
    for l in open(f, encoding='utf8'):
        if 'drawImage' in l or 'naturalWidth' in l or 'naturalHeight' in l: BRUT.update(re.findall(r"decor\('([a-z0-9_]+)'\)", l))
for n, w in sorted(M.items()):
    p = os.path.join(R, 'assets/decors', n + '.webp')
    if not os.path.exists(p) or n in BRUT or n.startswith(PREF): continue
    im = Image.open(p); W, H = im.size; besoin = w * 8; k = 0
    while W / (2 ** (k + 1)) >= 2 * besoin and W / (2 ** (k + 1)) >= 32: k += 1
    if not k: continue
    av = os.path.getsize(p); nw, nh = W >> k, H >> k
    out = im.convert('RGBA').resize((nw, nh), Image.BOX)
    if not essai:
        out.save(p, 'WEBP', lossless=True, quality=100, method=6)
        gain += av - os.path.getsize(p)
    print(f'{n}: {W}×{H} → {nw}×{nh} (affiché au plus {besoin:.0f} px)')
print('gagné', gain // 1024, 'Ko')
