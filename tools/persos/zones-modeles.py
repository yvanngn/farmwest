# 06/12 (chantier atelier) : carte des parties des modèles de héros (vagabond, ranchero, mécano, aventurière…) d'après
# tools/persos/modeles.json : groupe de couleur (couleurs-modele.py) + bande de hauteur dans l'image → partie. Cheveux = masque.
# Même format que zones-heros.py (identifiant dans le rouge) → assets/sheets/<planche>.zones.webp
# Un modèle absent de modeles.json (nouveau personnage) reçoit des règles automatiques (regles_auto).
# Usage : python3 -I tools/persos/zones-modeles.py [<modèle> …] [--apercu <dossier>] [--auto]
import os, sys, json, importlib.util
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
spec = importlib.util.spec_from_file_location('couleurs_modele', os.path.join(ROOT, 'tools/persos/couleurs-modele.py')); CM = importlib.util.module_from_spec(spec); spec.loader.exec_module(CM)
COUL = {0: (30, 30, 30), 1: (240, 190, 150), 2: (120, 70, 30), 3: (220, 40, 40), 5: (40, 80, 220), 6: (40, 170, 60), 8: (255, 255, 0), 11: (150, 150, 160), 12: (200, 140, 60)}
BANDES = (('ciel', 0), ('tete', .36), ('torse', .62), ('jambes', .88), ('pieds', 9))

def bande(rel):
    for nom, lim in BANDES:
        if rel < lim: return nom
    return 'pieds'

def peau_seule(p):   # couleur de peau claire (rose ou hâlée), jamais celle de cheveux roux ou bruns
    r, g, b = p[:3]
    return CM.lum(p) >= 110 and r > g > b and 25 <= r - b <= 130 and g >= .62 * r

def carte(modele, geste, regles, centres):
    im = Image.open(f'{ROOT}/assets/sheets/{modele}_{geste}.webp').convert('RGBA'); mk = Image.open(f'{ROOT}/assets/sheets/{modele}_{geste}.mask.webp').convert('RGBA')
    src = open(os.path.join(ROOT, 'src/render/sheets.gen.js'), encoding='utf-8').read()
    import re; m = re.search(f'{modele}_{geste}' + r': \{ fw: \d+, fh: \d+, sw: (\d+), sh: (\d+)', src); sw, sh = int(m.group(1)), int(m.group(2))
    P, M = im.load(), mk.load(); W, H = im.size; Z = Image.new('RGBA', (W, H)); zp = Z.load(); memo = {}
    for cy in range(H // sh):
        for cx in range(W // sw):
            x0, y0 = cx * sw, cy * sh; ht, bot = None, None
            for y in range(y0, y0 + sh):
                n = sum(1 for x in range(x0, x0 + sw) if P[x, y][3] and CM.cheveu(M, x, y))
                if n >= 3 and ht is None: ht = y
                if any(P[x, y][3] for x in range(x0, x0 + sw)): bot = y
            if ht is None or bot is None: continue
            for y in range(y0, y0 + sh):
                b = bande((y - ht) / max(1, bot - ht))
                for x in range(x0, x0 + sw):
                    p = P[x, y]
                    if not p[3]: continue
                    k = memo.get(p[:3])
                    if k is None: k = memo[p[:3]] = CM.groupe(p[:3], centres)
                    r = next((r for r in regles if k in r[0] and (r[1] == '*' or b in r[1].split(','))), None)
                    rel = (y - ht) / max(1, bot - ht)
                    if r and len(r) > 4 and r[3] == 'force' and rel > r[4]: r = None   # « force » borné en hauteur (sourcils et yeux sous le bord du chapeau : jamais du chapeau)
                    if CM.cheveu(M, x, y) and r and r[2] == 1 and b == 'tete' and peau_seule(p): z = 1   # masque qui déborde sur le visage (pioche de face de l'aventurière)
                    elif CM.cheveu(M, x, y): z =r[2] if r and len(r) > 3 and r[3] == 'force' and CM.lum(p) >= CM.SEUIL_CONTOUR and max(p[:3]) - min(p[:3]) >= .25 * max(p[:3]) else 2   # masque des cheveux, sauf règle « force » (chapeau coloré que le masque déborde ; des cheveux gris ou noirs restent des cheveux)
                    elif CM.lum(p) < CM.SEUIL_CONTOUR: z = 0
                    else: z = r[2] if r else 0
                    zp[x, y] = (z, 0, 0, 255)
            # lissage : pixel coloré isolé au milieu d'une autre partie (5 voisins sur 8 ou plus) → cette partie
            cur = {(x, y): zp[x, y][0] for y in range(y0, y0 + sh) for x in range(x0, x0 + sw) if zp[x, y][3]}
            for (x, y), z in cur.items():
                if z == 0: continue
                nb = [cur.get((x + a, y + b)) for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b]
                for v in set(nb):
                    if v and v != z and nb.count(v) >= 5: zp[x, y] = (v, 0, 0, 255); break
            # planches d'outil : une petite tache isolée d'un vêtement (fer de la hache, manche) est l'outil, du même gris ou du même
            # brun que le vêtement : jamais recolorée
            if geste != 'n':
                vu = set()
                for (x, y) in list(cur):
                    z = zp[x, y][0]
                    if z not in (3, 4, 5, 11) or (x, y) in vu: continue
                    comp, st = [], [(x, y)]; vu.add((x, y))
                    while st:
                        a, b = st.pop(); comp.append((a, b))
                        for q in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1), (a + 1, b + 1), (a - 1, b - 1), (a + 1, b - 1), (a - 1, b + 1)):
                            if q in cur and q not in vu and zp[q][0] == z: vu.add(q); st.append(q)
                    gris = sum(1 for q in comp if max(P[q][:3]) - min(P[q][:3]) < .22 * max(P[q][:3])) > len(comp) * .6
                    if len(comp) < 45 and gris:
                        for q in comp: zp[q] = (0, 0, 0, 255)
            # yeux : pixel coloré collé à un reflet blanc entouré de peau, dans la tête
            for y in range(y0, y0 + sh):
                for x in range(x0, x0 + sw):
                    p = P[x, y]
                    if not p[3] or CM.lum(p) < 15 or min(p[:3]) > 195 or zp[x, y][0] in (1, 2): continue
                    if (y - ht) / max(1, bot - ht) > .4: continue
                    for a in (-1, 0, 1):
                        for b in (-1, 0, 1):
                            X, Y = x + a, y + b
                            if (a or b) and x0 <= X < x0 + sw and y0 <= Y < y0 + sh and P[X, Y][3] and min(P[X, Y][:3]) > 195:
                                if sum(1 for i in range(-2, 3) for j in range(-2, 3) if x0 <= X + i < x0 + sw and y0 <= Y + j < y0 + sh and zp[X + i, Y + j][3] and zp[X + i, Y + j][0] == 1) >= 6: zp[x, y] = (8, 0, 0, 255)
    return im, Z

def regles_auto(modele, centres):
    # Nouveau personnage sans règles dans modeles.json : chaque groupe de couleur (hors masque des cheveux) est classé d'après
    # sa couleur et sa place. Peau claire → peau ; au-dessus des cheveux (chapeau) → chapeau ; sinon la bande décide :
    # torse → haut, jambes → bas, pieds → bottes. Les règles écrites dans modeles.json passent avant (corrections à la main).
    st, pe, ma, mt, hx = {}, {}, {}, {}, {}
    for g in CM.GESTES:
        im = Image.open(f'{ROOT}/assets/sheets/{modele}_{g}.webp').convert('RGBA'); mk = Image.open(f'{ROOT}/assets/sheets/{modele}_{g}.mask.webp').convert('RGBA')
        src = open(os.path.join(ROOT, 'src/render/sheets.gen.js'), encoding='utf-8').read()
        import re; m = re.search(f'{modele}_{g}' + r': \{ fw: \d+, fh: \d+, sw: (\d+), sh: (\d+)', src); sw, sh = int(m.group(1)), int(m.group(2))
        P, M = im.load(), mk.load(); W, H = im.size
        for cy in range(H // sh):
            for cx in range(W // sw):
                x0, y0 = cx * sw, cy * sh; ht, bot = None, None
                for y in range(y0, y0 + sh):
                    if ht is None and sum(1 for x in range(x0, x0 + sw) if P[x, y][3] and CM.cheveu(M, x, y)) >= 3: ht = y
                    if any(P[x, y][3] for x in range(x0, x0 + sw)): bot = y
                if ht is None or bot is None: continue
                for y in range(y0, y0 + sh):
                    rel = (y - ht) / max(1, bot - ht); b = bande(rel)
                    for x in range(x0, x0 + sw):
                        p = P[x, y]
                        if not p[3] or CM.lum(p) < CM.SEUIL_CONTOUR: continue
                        k = CM.groupe(p[:3], centres)
                        if CM.cheveu(M, x, y):   # dans le masque : tout en haut et coloré → peut-être un chapeau que le masque déborde
                            ma[k] = ma.get(k, 0) + 1; mt[k] = mt.get(k, 0) + (1 if rel < .14 and max(p[:3]) - min(p[:3]) >= .25 * max(p[:3]) else 0); continue
                        st.setdefault(k, {}); st[k][b] = st[k].get(b, 0) + 1; pe[k] = pe.get(k, 0) + (1 if peau_seule(p) else 0); hx[k] = hx.get(k, 0) + (1 if rel < .14 else 0)
    n = lambda k: sum(st.get(k, {}).values())
    chap = [k for k in set(st) | set(ma) if (n(k) and hx.get(k, 0) > .4 * n(k)) or (ma.get(k, 0) > 60 and mt.get(k, 0) > .75 * ma[k])]   # surtout tout en haut : chapeau
    peau = [k for k in st if k not in chap and pe.get(k, 0) > .6 * n(k)]
    autres = [k for k in st if k not in peau and k not in chap]
    R = [[peau, '*', 1]] if peau else []
    if chap: R.append([chap, 'ciel,tete', 12, 'force', .25])
    return R + [[autres, 'torse', 3], [autres, 'jambes', 5], [autres, 'pieds', 6]]

def main():
    args = [a for a in sys.argv[1:] if a != '--auto']; out = None
    if '--apercu' in args: i = args.index('--apercu'); out = args[i + 1]; del args[i:i + 2]
    cfg = json.load(open(os.path.join(ROOT, 'tools/persos/modeles.json'), encoding='utf-8'))
    # tous les modèles : planches hero_<clé>_n/_axe/_pick avec leur masque, sauf les classiques (zones-heros.py)
    tous = sorted(f[:-7] for f in os.listdir(f'{ROOT}/assets/sheets') if f.startswith('hero_') and f.endswith('_n.webp') and f[:-7] not in ('hero_h', 'hero_f')
                  and all(os.path.exists(f'{ROOT}/assets/sheets/{f[:-7]}_{g}{e}') for g in CM.GESTES for e in ('.webp', '.mask.webp')))
    for modele in args or tous:
        centres = CM.kmoyennes(CM.couleurs(modele), 14)
        auto = modele not in cfg or '--auto' in sys.argv   # --auto : essai des règles automatiques sur un modèle déjà réglé
        regles = (regles_auto(modele, centres) if auto else cfg[modele])
        if auto: print(modele, 'règles automatiques :', regles)
        for g in CM.GESTES:
            im, Z = carte(modele, g, regles, centres)
            Z.save(f'{ROOT}/assets/sheets/{modele}_{g}.zones.webp', lossless=True, quality=100, method=6)
            cnt = {}
            for p in Z.getdata():
                if p[3]: cnt[p[0]] = cnt.get(p[0], 0) + 1
            print(f'{modele}_{g}', {k: cnt[k] for k in sorted(cnt)})
            if out:
                os.makedirs(out, exist_ok=True); W, H = im.size
                vis = Image.new('RGBA', (W * 2, H), (255, 255, 255, 255)); vis.alpha_composite(im, (0, 0))
                vz = Image.new('RGBA', (W, H)); zp, vp = Z.load(), vz.load()
                for y in range(H):
                    for x in range(W):
                        if zp[x, y][3]: vp[x, y] = COUL.get(zp[x, y][0], (255, 0, 255)) + (255,)
                vis.alpha_composite(vz, (W, 0)); vis.resize((W * 6, H * 3), Image.NEAREST).save(f'{out}/{modele}_{g}.png')

if __name__ == '__main__': main()
