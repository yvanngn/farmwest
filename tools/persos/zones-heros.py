# 06/12 (chantier atelier, décision de l'utilisateur : partir des planches du héros et de l'héroïne, qui ont le bon rendu) :
# carte des PARTIES de chaque image des planches hero_h / hero_f (marche, hache, pioche), pour recolorer chaque partie en gardant
# les ombres et poser des pièces par-dessus. Une carte = même taille que la planche, identifiant de la partie dans le rouge :
#   1 peau · 2 cheveux · 3 haut (chemise, manches) · 5 bas (salopette, pantalon) · 6 bottes · 8 yeux · 9 fer de l'outil · 10 bois de l'outil
#   (0 = contour et le reste : jamais recoloré). Mêmes numéros que src/render/tenue.js pour 1 à 7.
# Reconnaissance : masque des cheveux de la planche, puis couleur (mêmes règles que recolorHero de sprites.js), puis position dans
# l'image (bottes en bas ; dans les planches d'outil, le bois hors des bottes est le manche, le gris est le fer).
# Usage : python3 -I tools/persos/zones-heros.py [<dossier d'aperçu>]  → assets/sheets/<planche>.zones.webp (+ aperçus agrandis)
import os, re, sys, colorsys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PLANCHES = ['hero_h_n', 'hero_f_n', 'hero_h_axe', 'hero_h_pick', 'hero_f_axe', 'hero_f_pick']
COUL = {0: (30, 30, 30), 1: (240, 190, 150), 2: (120, 70, 30), 3: (220, 40, 40), 5: (40, 80, 220), 6: (40, 170, 60), 8: (255, 255, 0), 9: (180, 180, 200), 10: (200, 140, 60)}

def meta(name):
    src = open(os.path.join(ROOT, 'src/render/sheets.gen.js'), encoding='utf-8').read()
    m = re.search(name + r': \{ fw: \d+, fh: \d+, sw: (\d+), sh: (\d+), n: (\d+)', src)
    return int(m.group(1)), int(m.group(2)), int(m.group(3))

lum = lambda p: p[0] * .3 + p[1] * .59 + p[2] * .11
def skin(p): r, g, b = p[:3]; return r > 150 and g > 95 and r >= b and r - b > 22 and r - g < 95 and r - g > 4
def shirt(p): r, g, b = p[:3]; return r - g > 40 and r > 95 and r > b + 30
def over(p): r, g, b = p[:3]; return b > r + 8 and lum(p) >= 35
def grey(p): r, g, b = p[:3]; return max(p[:3]) - min(p[:3]) < 22 and lum(p) > 70
def wood(p):
    h, s, v = colorsys.rgb_to_hsv(*[c / 255 for c in p[:3]]); return 0.04 < h < 0.13 and s > 0.35 and v > 0.25
def white(p): return min(p[:3]) > 195

def zones(name):
    im = Image.open(os.path.join(ROOT, 'assets/sheets', name + '.webp')).convert('RGBA')
    mk = Image.open(os.path.join(ROOT, 'assets/sheets', name + '.mask.webp')).convert('RGBA')
    W, H = im.size; sw, sh, n = meta(name); outil = not name.endswith('_n')
    P, M = im.load(), mk.load(); Z = Image.new('RGBA', (W, H)); zp = Z.load()
    # couleurs des cheveux, apprises là où le masque existe (certaines images des planches d'outil n'ont pas de masque)
    hairq = set()
    for y in range(H):
        for x in range(W):
            q = M[x, y]
            if P[x, y][3] and q[0] > 128 and q[1] < 80: hairq.add(tuple(v // 6 for v in P[x, y][:3]))
    masked = lambda x, y: M[x, y][0] > 128 and M[x, y][1] < 80
    for cy in range(H // sh):
        for cx in range(W // sw):
            box = [(x, y) for y in range(cy * sh, (cy + 1) * sh) for x in range(cx * sw, (cx + 1) * sw) if P[x, y][3] > 0]
            if not box: continue
            top = min(y for _, y in box); bot = max(y for _, y in box); hgt = bot - top + 1
            if not any(masked(x, y) for x, y in box):   # image sans masque : cheveux = couleurs de cheveux, en tache de 40 pixels ou plus, dans le haut
                cand = {(x, y) for x, y in box if (y - top) / hgt < .55 and tuple(v // 6 for v in P[x, y][:3]) in hairq and not skin(P[x, y])}
                extra = set(); seen = set()
                for p in cand:
                    if p in seen: continue
                    comp, st = [], [p]; seen.add(p)
                    while st:
                        a, b = st.pop(); comp.append((a, b))
                        for n2 in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                            if n2 in cand and n2 not in seen: seen.add(n2); st.append(n2)
                    if len(comp) >= 40: extra.update(comp)
                for x, y in extra: M[x, y] = (255, 0, 0, 255)
            # bottes : bas de la silhouette (12 %), ni peau ni salopette
            for x, y in box:
                p = P[x, y]; q = M[x, y]; rel = (y - top) / hgt
                if q[0] > 128 and q[1] < 80: z = 2
                elif skin(p): z = 1
                elif lum(p) < 40: z = 0
                elif rel > .86 and not over(p): z = 6
                elif shirt(p): z = 3
                elif over(p): z = 5
                elif outil and grey(p): z = 9
                elif outil and wood(p): z = 10
                elif rel > .80: z = 6
                else: z = 0
                zp[x, y] = (z, 0, 0, 255)
            # lissage par voisinage (2 passes) : carreaux clairs de la chemise pris pour de la peau → chemise ; pixel isolé au bord des
            # cheveux → cheveux ; bois de l'outil pris pour des bottes (collé au manche) → bois
            for _ in range(2):
                cur = {(x, y): zp[x, y][0] for x, y in box}
                for x, y in box:
                    z = cur[(x, y)]; nb = [cur.get((x + a, y + b)) for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b]
                    k = lambda v: sum(1 for t in nb if t == v)
                    if z == 1 and k(3) >= 3 and k(1) <= 2: zp[x, y] = (3, 0, 0, 255)
                    elif z in (3, 6, 10) and k(2) >= 5: zp[x, y] = (2, 0, 0, 255)
                    elif z == 3 and k(2) >= 2 and k(3) <= 2: zp[x, y] = (2, 0, 0, 255)   # bord roux des cheveux
                    elif z == 3 and k(1) + k(8) >= 3 and k(3) <= 2: zp[x, y] = (0, 0, 0, 255)   # paupières, ombres du visage : jamais recolorées
                    elif z == 9 and (k(9) == 0 or k(9) == 1 and k(1) + k(8) + k(3) + k(5) >= 3): zp[x, y] = (0, 0, 0, 255)   # gris isolé (blanc des yeux, bouton) : pas le fer
                    elif z == 6 and outil and (k(10) + k(9)) >= 2 and k(6) <= 2: zp[x, y] = (10, 0, 0, 255)
            # yeux : pixel coloré (ni peau, ni blanc, ni noir) collé à un reflet blanc entouré de peau, dans le haut de la silhouette
            for x, y in box:
                p = P[x, y]
                if (y - top) / hgt > .45 or skin(p) or white(p) or lum(p) < 15: continue
                for a in (-1, 0, 1):
                    for b in (-1, 0, 1):
                        X, Y = x + a, y + b
                        if (a or b) and 0 <= X < W and 0 <= Y < H and white(P[X, Y]) and P[X, Y][3]:
                            near = sum(1 for i in range(-2, 3) for j in range(-2, 3) if 0 <= X + i < W and 0 <= Y + j < H and P[X + i, Y + j][3] and skin(P[X + i, Y + j]))
                            if near >= 6: zp[x, y] = (8, 0, 0, 255)   # bien entouré de peau (au bord du visage, c'est une mèche)
    return im, Z

def main():
    out = sys.argv[1] if len(sys.argv) > 1 else None
    for name in PLANCHES:
        im, Z = zones(name)
        Z.save(os.path.join(ROOT, 'assets/sheets', name + '.zones.webp'), lossless=True, quality=100, method=6)
        cnt = {}
        for p in Z.getdata():
            if p[3]: cnt[p[0]] = cnt.get(p[0], 0) + 1
        print(name, im.size, {k: cnt[k] for k in sorted(cnt)})
        if out:
            os.makedirs(out, exist_ok=True); W, H = im.size
            vis = Image.new('RGBA', (W * 2, H), (255, 255, 255, 255)); vis.alpha_composite(im, (0, 0))
            vz = Image.new('RGBA', (W, H)); zp, vp = Z.load(), vz.load()
            for y in range(H):
                for x in range(W):
                    if zp[x, y][3]: vp[x, y] = COUL.get(zp[x, y][0], (255, 0, 255)) + (255,)
            vis.alpha_composite(vz, (W, 0)); vis.resize((W * 8, H * 4), Image.NEAREST).save(os.path.join(out, name + '.png'))

if __name__ == '__main__': main()
