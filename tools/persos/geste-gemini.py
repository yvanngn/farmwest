# 06/12 (chantier atelier) : range un geste dessiné par Gemini (cases de 4) dans la grille du mannequin.
# Chaque case : fond (damier ou blanc, même en JPEG) retiré par remplissage depuis les bords, couleurs ramenées à celles du
# mannequin (donc zones connues : chaque couleur du mannequin a sa zone), mise à l'échelle du mannequin debout (pieds au sol,
# centrée sur les bottes), mains repérées (peau hors du visage).
# Usage : python3 -I tools/persos/geste-gemini.py <sortie> <image:case> [<image:case> ...]   (case de 1 à 4, dans l'ordre du geste)
# Sortie : <sortie>/geste.png, geste.zones.png (rangée de 5 cases sw × sh, la 5e = la 1re), geste.json (accroches), apercu.png / apercu.gif
import sys, os, json, base64, re, io, colorsys, cmath
from collections import Counter, deque
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MQ = 'mq_hv_n'
PAD = 8

def mannequin():
    src = open(os.path.join(ROOT, 'src/render/sheets.gen.js'), encoding='utf-8').read()
    m = re.search(MQ + r': \{ fw: (\d+), fh: (\d+), sw: (\d+), sh: (\d+)', src)
    fw, fh, sw, sh = map(int, m.groups())
    im = Image.open(os.path.join(ROOT, 'assets/sheets', MQ + '.webp')).convert('RGBA')
    z = Image.open(os.path.join(ROOT, 'assets/sheets', MQ + '.zones.webp')).convert('RGBA')
    return im, z, sw, sh

def palette(im, z):
    cnt = Counter(); zone = {}
    for p, q in zip(im.getdata(), z.getdata()):
        if p[3] < 128: continue
        c = p[:3]; cnt[c] += 1; zone.setdefault(c, Counter())[q[0]] += 1
    cols = [c for c, n in cnt.items() if n >= 2]
    return cols, {c: zone[c].most_common(1)[0][0] for c in cols}

def nearest(c, cols, cache):
    if c in cache: return cache[c]
    best = min(cols, key=lambda k: (k[0] - c[0]) ** 2 * 3 + (k[1] - c[1]) ** 2 * 4 + (k[2] - c[2]) ** 2 * 2)
    cache[c] = best; return best

def is_bg(p):
    h, s, v = colorsys.rgb_to_hsv(p[0] / 255, p[1] / 255, p[2] / 255)
    return s < 0.14 and v > 0.5

def clean(cell, is_bg=is_bg):
    W, H = cell.size; px = cell.load(); bg = [[False] * W for _ in range(H)]; q = deque()
    for x in range(W): q.extend([(x, 0), (x, H - 1)])
    for y in range(H): q.extend([(0, y), (W - 1, y)])
    while q:
        x, y = q.popleft()
        if x < 0 or y < 0 or x >= W or y >= H or bg[y][x]: continue
        p = px[x, y]
        if not is_bg(p) and not (p[0] < 40 and p[1] < 40 and p[2] < 40 and (x < 12 or x > W - 13)): continue   # traits de séparation des cases
        bg[y][x] = True; q.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])
    return bg

def grid(px, bg, W, H, axis, lo=8.0, hi=13.0):
    """Taille et décalage du pixel du dessin le long d'un axe : transformée de Fourier des contrastes entre pixels voisins (personnage seul)."""
    n = W if axis == 'x' else H; g = [0.0] * n
    for i in range(1, n):
        for j in range(0, H if axis == 'x' else W, 2):
            if axis == 'x':
                if bg[j][i] or bg[j][i - 1]: continue
                a, b = px[i, j], px[i - 1, j]
            else:
                if bg[i][j] or bg[i - 1][j]: continue
                a, b = px[j, i], px[j, i - 1]
            g[i] += abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2])
    best = (0, lo, 0j); p = lo
    while p <= hi:
        z = sum(g[i] * cmath.exp(2j * cmath.pi * (i - .5) / p) for i in range(1, n) if g[i])
        if abs(z) > best[0]: best = (abs(z), p, z)
        p = round(p + .01, 2)
    return best[1], (cmath.phase(best[2]) / (2 * cmath.pi) * best[1]) % best[1]

def bbox(bg):
    H, W = len(bg), len(bg[0]); ys = [y for y in range(H) if not all(bg[y])]
    xs = [x for x in range(W) if any(not bg[y][x] for y in range(H))]
    return min(xs), min(ys), max(xs), max(ys)

def main():
    out = sys.argv[1]; specs = sys.argv[2:]; os.makedirs(out, exist_ok=True)
    mim, mz, sw, sh = mannequin(); cols, zone_of = palette(mim, mz); cache = {}
    # hauteur et pieds du mannequin debout de face (rangée 0, 5e case)
    st = mim.crop((4 * sw, 0, 5 * sw, sh)); a = [(x, y) for y in range(sh) for x in range(sw) if st.getpixel((x, y))[3] > 128]
    m_top, m_bot = min(p[1] for p in a), max(p[1] for p in a); m_h = m_bot - m_top + 1
    stz = mz.crop((4 * sw, 0, 5 * sw, sh)); hxs = [x for y in range(sh) for x in range(sw) if stz.getpixel((x, y))[3] > 128 and stz.getpixel((x, y))[0] == 2]
    m_hw = max(hxs) - min(hxs) + 1
    cells = []
    for s in specs:
        path, k = s.split(':')[:2]; im = Image.open(path).convert('RGB'); W, H = im.size; k = int(k) - 1
        cell = im.crop((k * W // 4, 0, (k + 1) * W // 4, H)); bg = clean(cell); cells.append((cell, bg, bbox(bg)))
    # échelle par image source : sa 3e case (bras baissés, corps droit) donne la hauteur du corps
    refs = {}
    for s in specs:
        path = s.split(':')[0]
        if path in refs or len(s.split(':')) > 2: continue
        im = Image.open(path).convert('RGB'); W, H = im.size; c3 = im.crop((2 * W // 4, 0, 3 * W // 4, H)); b3 = clean(c3); p3 = c3.load()
        x0, y0, x1, y1 = bbox(b3); rows_w = []
        for y in range(y0, y0 + (y1 - y0) // 3, 2):   # largeur des cheveux, ligne la plus large du haut du corps : ne dépend pas de la pose
            hx = [x for x in range(x0, x1 + 1) if not b3[y][x] and zone_of[nearest(p3[x, y], cols, cache)] == 2]
            if len(hx) > 10: rows_w.append(max(hx) - min(hx) + 1)
        rows_w.sort(); refs[path] = m_hw / rows_w[int(len(rows_w) * .9)]
    sh = sh + PAD; m_bot += PAD   # place en haut pour les bras levés (toute la planche du mannequin gagne PAD lignes)
    row = Image.new('RGBA', (sw * 5, sh)); zrow = Image.new('RGBA', (sw * 5, sh)); acc = []
    for i, (cell, bg, (x0, y0, x1, y1)) in enumerate(cells):
        px = cell.load(); W, H = cell.size
        # 06/12 (l'utilisateur : « garder la qualité ») : grille d'origine retrouvée (comme tools/hero-sheets.py), une couleur
        # par pixel du dessin, prise au centre de ce pixel, couleurs d'origine gardées (pas de réduction de palette).
        gy, oy = grid(px, bg, W, H, 'y'); gx, ox = grid(px, bg, W, H, 'x', gy, gy)   # pixels carrés : la taille trouvée en hauteur (plus sûre) sert aussi en largeur
        xs = [ox + gx * (k + .5) for k in range(int((W - ox) / gx))]; ys = [oy + gy * (k + .5) for k in range(int((H - oy) / gy))]
        art = {}
        for j, y in enumerate(ys):
            for i2, x in enumerate(xs):
                X, Y = int(x), int(y)
                if bg[Y][X]: continue
                pts = [px[xx, yy] for yy in (Y - 1, Y, Y + 1) for xx in (X - 1, X, X + 1) if 0 <= xx < W and 0 <= yy < H and not bg[yy][xx]]
                art[(i2, j)] = tuple(round(sum(p[k] for p in pts) / len(pts)) for k in range(3))
        ab = max(j for _, j in art); feet = [i2 for (i2, j) in art if j >= ab - 2]; acx = (min(feet) + max(feet) + 1) // 2   # entier : un arrondi de .5 ferait tomber deux colonnes sur la même
        out_c = Image.new('RGBA', (sw, sh)); zc = Image.new('RGBA', (sw, sh)); op, zp = out_c.load(), zc.load()
        for (i2, j), c in art.items():
            tx = i2 - acx + sw // 2; ty = j - ab + m_bot
            if 0 <= tx < sw and 0 <= ty < sh: op[tx, ty] = c + (255,); zp[tx, ty] = (zone_of[nearest(c, cols, cache)], 0, 0, 255)
        print('case', i + 1, 'grille %.2f × %.2f' % (gx, gy), 'hauteur', ab - min(j for _, j in art) + 1, 'mannequin', m_h)
        # mains : pixels de peau (zone 1) hors du plus grand morceau de peau du haut (le visage)
        skin = {(x, y) for y in range(sh) for x in range(sw) if zp[x, y][3] and zp[x, y][0] == 1}
        comps, seen = [], set()
        for p in skin:
            if p in seen: continue
            comp, q = [], [p]; seen.add(p)
            while q:
                x, y = q.pop(); comp.append((x, y))
                for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    n2 = (x + d[0], y + d[1])
                    if n2 in skin and n2 not in seen: seen.add(n2); q.append(n2)
            comps.append(comp)
        hair = [(x, y) for y in range(sh) for x in range(sw) if zp[x, y][3] and zp[x, y][0] == 2]
        hy = sum(p[1] for p in hair) / max(1, len(hair)); hx = sum(p[0] for p in hair) / max(1, len(hair))
        face = min(comps, key=lambda c: abs(sum(p[1] for p in c) / len(c) - hy - 4) + abs(sum(p[0] for p in c) / len(c) - hx)) if comps else []
        hands = [p for c in comps if c is not face and len(c) >= 2 for p in c]
        mx = round(sum(p[0] for p in hands) / len(hands)) if hands else sw // 2
        my = round(sum(p[1] for p in hands) / len(hands)) if hands else sh // 2
        top = min((p[1] for p in hair), default=0)
        acc.append([round(hx), top, mx, my])
        row.paste(out_c, (i * sw, 0)); zrow.paste(zc, (i * sw, 0))
    row.paste(row.crop((0, 0, sw, sh)), (4 * sw, 0)); zrow.paste(zrow.crop((0, 0, sw, sh)), (4 * sw, 0)); acc.append(acc[0])
    row.save(os.path.join(out, 'geste.png')); zrow.save(os.path.join(out, 'geste.zones.png'))
    json.dump({'accroches': acc, 'pad': PAD}, open(os.path.join(out, 'geste.json'), 'w'))
    # aperçus : rangée ×6 avec la main marquée, et GIF animé
    big = Image.new('RGBA', (sw * 5 * 6, sh * 6), (200, 220, 180, 255)); big.alpha_composite(row.resize((sw * 30, sh * 6), Image.NEAREST))
    for i, a in enumerate(acc):
        for d in range(-1, 2): big.putpixel(((i * sw + a[2]) * 6 + 3 + d, a[3] * 6 + 3), (0, 0, 0, 255)); big.putpixel(((i * sw + a[2]) * 6 + 3, a[3] * 6 + 3 + d), (0, 0, 0, 255))
    big.save(os.path.join(out, 'apercu.png'))
    fr = [Image.new('RGBA', (sw * 6, sh * 6), (200, 220, 180, 255)) for _ in range(4)]
    for i in range(4): fr[i].alpha_composite(row.crop((i * sw, 0, (i + 1) * sw, sh)).resize((sw * 6, sh * 6), Image.NEAREST))
    fr[0].save(os.path.join(out, 'apercu.gif'), save_all=True, append_images=fr[1:], duration=[220, 160, 120, 300], loop=0)
    print('échelles', refs, 'accroches', acc)

if __name__ == '__main__': main()
