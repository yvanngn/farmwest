# 06/12 (chantier atelier) : groupes de couleurs d'un modèle de héros (ses 3 planches : marche, hache, pioche, ensemble), pour
# nommer ensuite chaque groupe (poncho, pantalon, bottes…) dans tools/persos/modeles.json, d'où tools/persos/zones-modeles.py
# fait la carte des parties. Groupes : k-moyennes sur les couleurs (pondérées par leur nombre de pixels), départ fixe, donc
# toujours les mêmes groupes pour les mêmes planches. Les cheveux (masque) et le contour (très sombre) sont mis à part.
# Usage : python3 -I tools/persos/couleurs-modele.py hero_hv [<mosaïque.png>]   (K groupes : variable d'environnement K, 14 par défaut)
import os, sys, json
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
lum = lambda p: p[0] * .3 + p[1] * .59 + p[2] * .11
GESTES = ('n', 'axe', 'pick')
SEUIL_CONTOUR = 40

def planches(modele):
    for g in GESTES:
        im = Image.open(f'{ROOT}/assets/sheets/{modele}_{g}.webp').convert('RGBA'); mk = Image.open(f'{ROOT}/assets/sheets/{modele}_{g}.mask.webp').convert('RGBA')
        yield g, im, mk

def cheveu(M, x, y): q = M[x, y]; return q[0] > 128 and q[1] < 80

def couleurs(modele):
    cols = {}
    for _, im, mk in planches(modele):
        P, M = im.load(), mk.load()
        for y in range(im.size[1]):
            for x in range(im.size[0]):
                p = P[x, y]
                if p[3] and lum(p) >= SEUIL_CONTOUR and not cheveu(M, x, y): cols[p[:3]] = cols.get(p[:3], 0) + 1
    return cols

def d2(a, b): return 2 * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + 3 * (a[2] - b[2]) ** 2

def kmoyennes(cols, k, tours=25):
    items = sorted(cols.items(), key=lambda t: -t[1]); cs = [items[0][0]]
    while len(cs) < k and len(cs) < len(items):   # départ : la couleur la plus éloignée des centres déjà pris (pondérée), déterministe
        best = max(items, key=lambda t: t[1] ** .5 * min(d2(t[0], c) for c in cs)); cs.append(best[0])
    cs = [list(map(float, c)) for c in cs]
    for _ in range(tours):
        acc = [[0, 0, 0, 0] for _ in cs]
        for c, n in items:
            i = min(range(len(cs)), key=lambda j: d2(c, cs[j])); a = acc[i]; a[0] += c[0] * n; a[1] += c[1] * n; a[2] += c[2] * n; a[3] += n
        cs = [[a[0] / a[3], a[1] / a[3], a[2] / a[3]] if a[3] else cs[i] for i, a in enumerate(acc)]
    return [tuple(round(v) for v in c) for c in cs]

def groupe(c, centres): return min(range(len(centres)), key=lambda j: d2(c, centres[j]))

def main():
    modele, out = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None
    K = int(os.environ.get('K', 14)); cols = couleurs(modele); centres = kmoyennes(cols, K)
    tot = [0] * len(centres)
    for c, n in cols.items(): tot[groupe(c, centres)] += n
    print(json.dumps({'modele': modele, 'centres': ['#%02x%02x%02x' % c for c in centres], 'pixels': tot}))
    if out:   # mosaïque : pour chaque groupe, la marche de face et de profil (image 0), groupe en magenta, reste estompé
        im = next(planches(modele))[1]; P = im.load(); sw = im.size[0] // 5; sh = im.size[1] // 3; Z = 3
        tile = Image.new('RGBA', (sw * 2 * Z + 6, sh * Z + 14)); mos = Image.new('RGBA', ((tile.size[0]) * 5, tile.size[1] * ((K + 4) // 5)), (40, 40, 40, 255))
        for k in range(len(centres)):
            t = Image.new('RGBA', (sw * 2, sh), (127, 179, 90, 255)); tp = t.load()
            for i, (ox, oy) in enumerate(((0, 0), (0, 2 * sh))):
                for y in range(sh):
                    for x in range(sw):
                        p = P[ox + x, oy + y]
                        if not p[3]: continue
                        hit = lum(p) >= SEUIL_CONTOUR and groupe(p[:3], centres) == k
                        tp[i * sw + x, y] = (255, 0, 255, 255) if hit else tuple(int(v * .45 + 110) for v in p[:3]) + (255,)
            t = t.resize((sw * 2 * Z, sh * Z), Image.NEAREST)
            X, Y = (k % 5) * tile.size[0], (k // 5) * tile.size[1]; mos.alpha_composite(t, (X, Y + 14))
            dr = ImageDraw.Draw(mos); dr.rectangle((X, Y, X + 30, Y + 12), fill=centres[k] + (255,)); dr.text((X + 34, Y), f'{k}  ({tot[k]} px)', fill=(255, 255, 255, 255))
        mos.save(out)
if __name__ == '__main__': main()
