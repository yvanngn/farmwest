# 19/12 : décors de la montagne d'après la planche Gemini de l'utilisateur (docs/sprites/decors/montagne-1.jpg, fond vert).
# Découpe (fond retiré, qualité d'origine), ramenés à 4 × leur largeur d'affichage, puis WebP sans perte.
import sys, subprocess
sys.path.insert(0, 'tools')
from PIL import Image
import importlib.util
spec = importlib.util.spec_from_file_location('dp', 'tools/decors-from-planches.py'); dp = importlib.util.module_from_spec(spec)
sys.argv = ['x', '--lib']; spec.loader.exec_module(dp)
# nom : (largeur d'affichage en pixels du monde) ; repérés par la position du centre (colonne, rangée) dans la grille 4 × 3
NOMS = {(0, 0): ('mt_sapin', 26), (1, 0): ('mt_sapin_petit', 18), (2, 0): ('mt_sapin2', 26), (3, 0): ('mt_buisson', 14),
        (0, 1): ('mt_rocher', 28), (1, 1): ('mt_caillou', 14), (2, 1): ('mt_pilier', 16), (3, 1): ('mt_eboulis', 32),
        (0, 2): ('mt_achillee', 10), (1, 2): ('mt_trou_peche', 16), (2, 2): ('mt_belvedere', 32), (3, 2): ('mt_panneau', 12)}
# 20/12 : deuxième planche (grottes, bords du lac gelé, corniches), grille 4 × 2
NOMS2 = {(0, 0): ('mt_grotte_eboulis', 128), (1, 0): ('mt_grotte_ouverte', 128), (2, 0): ('mt_grotte_planches', 64), (3, 0): ('mt_grotte_petite', 64),
         (0, 1): ('mt_lac_bord', 32), (1, 1): ('mt_lac_coin', 32), (2, 1): ('mt_corniche', 32), (3, 1): ('mt_corniche_coin', 32)}
PLANCHES = [('docs/sprites/decors/montagne-1.jpg', NOMS, 3), ('docs/sprites/decors/montagne-2.jpg', NOMS2, 2)]
for src, noms, rangs in PLANCHES:
  im, fg, comps = dp.cut(src)
  W, H = im.size
  for c in comps:
    k = (int((c['x0'] + c['x1']) / 2 / (W / 4)), int((c['y0'] + c['y1']) / 2 / (H / rangs)))
    if k not in noms: continue
    n, w = noms[k]; out = f'assets/decors/{n}.png'; dp.save(im, fg, c, out)
    a = Image.open(out).convert('RGBA'); px = a.load()   # trous intérieurs : le vert du fond retiré aussi
    for y in range(a.height):
        for x in range(a.width):
            r, g_, b, al = px[x, y]
            if n in ('mt_belvedere', 'mt_buisson', 'mt_panneau') and al and ((r - 46) ** 2 + (g_ - 139) ** 2 + (b - 46) ** 2) ** .5 < 70: px[x, y] = (r, g_, b, 0)
    w0 = w * 4
    if a.width > w0: a = a.resize((w0, max(1, round(a.height * w0 / a.width))), Image.LANCZOS)
    a.save(out); print(n, a.size)
subprocess.run([sys.executable, '-I', 'tools/decors-webp.py'], check=True)
