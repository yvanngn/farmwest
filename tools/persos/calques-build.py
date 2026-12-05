# 05/12 (essai « calques v3 ») : planches propres à partir des images Gemini de docs/sprites/calques/ :
#  corps chauve (marche 5 × 3), coiffures et gilet recalés case par case sur la tête / le buste, geste de pioche 3 × 3.
#  Sortie : assets/calques/*.webp (sans perte), même grille pour tous les calques d'une planche. Lancer : python3 -I tools/persos/calques-build.py
from PIL import Image
import numpy as np, json
D = 'docs/sprites/calques/'; O = 'assets/calques/'
K = 7.0 / 2   # 05/12 : 2 points par pixel du dessin Gemini (≈ 7 px) : on garde ses détails (moins « pixellisé »), le jeu réduit à l'affichage
SUB = 2
def load(n): return np.asarray(Image.open(D + n).convert('RGB')).astype(int)
def runs(ix, gap):
    r = []; s = p = ix[0]
    for i in ix[1:]:
        if i > p + gap: r.append((s, p)); s = i
        p = i
    r.append((s, p)); return r
def cells(mask, nr, nc, g=3):
    rr = runs(np.where(mask.any(1))[0], g)[:nr]; out = []
    for (y0, y1) in rr:
        cc = runs(np.where(mask[y0:y1 + 1].any(0))[0], 8)[:nc]
        out.append([(x0, y0, x1, y1) for (x0, x1) in cc])
    return out
def white_mask(a):   # 05/12 : fond blanc retiré par remplissage depuis les bords (garde le blanc des yeux), puis le liseré clair du JPEG
    from PIL import ImageDraw
    im = Image.fromarray(a.astype('uint8')); W, H = im.size
    for xy in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1), (W // 2, 0), (W // 2, H - 1), (0, H // 2), (W - 1, H // 2)]:
        if min(im.getpixel(xy)) > 180: ImageDraw.floodfill(im, xy, (255, 0, 255), thresh=70)
    b = np.asarray(im).astype(int); bg = (b[:, :, 0] == 255) & (b[:, :, 1] == 0) & (b[:, :, 2] == 255)
    for _ in range(3):   # pixels clairs et gris collés au fond : halo
        near = np.zeros_like(bg); near[1:] |= bg[:-1]; near[:-1] |= bg[1:]; near[:, 1:] |= bg[:, :-1]; near[:, :-1] |= bg[:, 1:]
        halo = near & ~bg & (a.min(2) > 150) & (a.max(2) - a.min(2) < 60)
        bg |= halo
    return ~bg
def green_mask(a): return ~(((abs(a[:, :, 0] - 46) < 45) & (abs(a[:, :, 1] - 139) < 50) & (abs(a[:, :, 2] - 46) < 45)) | ((a[:, :, 1] > a[:, :, 0] + 25) & (a[:, :, 1] > a[:, :, 2] + 25)))   # (franges vertes du JPEG aussi)
def sample(rgb, msk, w, h, k=None):   # 05/12 : réduit au pixel du dessin par blocs : un pixel est gardé s'il couvre assez son bloc (les fines mèches ne sautent plus), couleur = médiane du bloc
    k = k or K; out = np.zeros((h, w, 4), np.uint8)
    for y in range(h):
        y0, y1 = int(y * k), min(rgb.shape[0], int((y + 1) * k))
        for x in range(w):
            x0, x1 = int(x * k), min(rgb.shape[1], int((x + 1) * k))
            if y1 <= y0 or x1 <= x0: continue
            m = msk[y0:y1, x0:x1]
            if m.mean() >= .5 and k <= 2.5: out[y, x, :3] = rgb[y0:y1, x0:x1][m][0]; out[y, x, 3] = 255; continue   # (petite réduction : on recopie le pixel d'origine)
            if m.mean() >= .5:
                px = rgb[y0:y1, x0:x1][m]; q = (px // 24); keys = q[:, 0] * 10000 + q[:, 1] * 100 + q[:, 2]
                u, cnt = np.unique(keys, return_counts=True); best = px[keys == u[cnt.argmax()]]
                out[y, x, :3] = best.mean(0); out[y, x, 3] = 255   # 05/12 : la teinte la plus présente du bloc (net, pas de mélange)
    return out

def build(body_file, nr, nc, CW, CH, layers, name):
    B = load(body_file); bm = white_mask(B); bc = cells(bm, nr, nc)
    sheet = {k: Image.new('RGBA', (nc * CW, nr * CH), (0, 0, 0, 0)) for k in ['corps'] + [l[0] for l in layers] + [l[0] + '_arriere' for l in layers if l[2] in ('hairlong', 'vest')]}   # 05/12 : calques « arrière », dessinés sous le corps
    LC = {l[0]: (load(l[1]), None) for l in layers}
    for k in LC: a = LC[k][0]; m = green_mask(a); LC[k] = (a, m, cells(m, 3, 5, 8))
    def hauteur(x0, y0, x1, y1):   # hauteur du personnage (haut de la tête → bas des bottes), par case
        m = bm[y0:y1 + 1, x0:x1 + 1]; ys = np.where(m.any(1))[0]; return ys[-1] - ys[0]
    HT = [[hauteur(*bc[r][c]) for c in range(nc)] for r in range(nr)]
    ref = float(np.median(HT[0])); ROWK = [float(np.median(HT[r])) / ref for r in range(nr)] if nc == 5 else [1.0] * nr   # (geste : l'outil levé fausse la hauteur)
    global KREF
    if nc == 5: KREF = 2.0; build.figure = ref / KREF   # 05/12 (soir) : on garde le dessin de Gemini en quasi pleine définition (½), le jeu le réduit à l'affichage (lissé) : même rendu que l'image d'origine
    print(name, 'échelle par rangée', [round(v, 3) for v in ROWK])
    for r in range(nr):
        for c in range(nc):
            x0, y0, x1, y1 = bc[r][c]; M = 60
            X0, Y0 = x0 - M, y0 - M; W, H = x1 - x0 + 1 + 2 * M, y1 - y0 + 1 + M
            rgb = np.full((H, W, 3), 255, int); msk = np.zeros((H, W), bool)
            sub = B[y0:y1 + 1, x0:x1 + 1].copy(); sm = bm[y0:y1 + 1, x0:x1 + 1].copy()
            if nc == 5 and TETE < 1:   # 05/12 : tête de Gemini trop grosse : réduite, posée sur le cou (le corps ne bouge pas)
                sh_ = (sub[:, :, 0] > 160) & (sub[:, :, 1] < 90) & (sub[:, :, 2] < 90) & sm; rc_ = sh_.sum(1); n = int(np.where(rc_ > rc_.max() * .35)[0][0]) + 3
                hs, hm = sub[:n].copy(), sm[:n].copy(); cxs = np.where(hm.any(0))[0]; cx = (cxs[0] + cxs[-1]) / 2
                nh, nw = int(n * TETE), int(sub.shape[1] * TETE)
                yi_ = (np.arange(nh) / TETE).astype(int).clip(0, n - 1); xi_ = (np.arange(nw) / TETE).astype(int).clip(0, sub.shape[1] - 1)
                sub[:n] = 255; sm[:n] = False; ox_ = int(round(cx - cx * TETE))
                for yy in range(nh):
                    for xx in range(nw):
                        X = ox_ + xx
                        if 0 <= X < sub.shape[1] and hm[yi_[yy], xi_[xx]]: sub[n - nh + yy, X] = hs[yi_[yy], xi_[xx]]; sm[n - nh + yy, X] = True
            rgb[M:M + sub.shape[0], M:M + sub.shape[1]] = sub; msk[M:M + sub.shape[0], M:M + sub.shape[1]] = sm
            # tête : partie claire couleur peau la plus haute
            skin = (sub[:, :, 0] > 150) & (sub[:, :, 1] > 95) & (sub[:, :, 1] < 200) & (sub[:, :, 2] < 160) & (sub[:, :, 0] > sub[:, :, 2] + 40) & sm
            ys = np.where(skin.any(1))[0]; top = ys[0]; hb = top + int((ys[-1] - top) * .55)
            head = skin[top:hb]; hx = np.where(head.any(0))[0]; hcx, hw = (hx[0] + hx[-1]) / 2, hx[-1] - hx[0]
            wb = (sub.min(2) > 200) & (sub.max(2) - sub.min(2) < 45); wb[: hb] = False; msk[M:M + sub.shape[0], M:M + sub.shape[1]] &= ~wb   # blanc restant sous la tête (entre les jambes) : fond
            shirt = (sub[:, :, 0] > 160) & (sub[:, :, 1] < 90) & (sub[:, :, 2] < 90) & sm
            rc = shirt.sum(1); sy = np.where(rc > rc.max() * .35)[0]; sx = np.where(shirt[sy[0]:sy[-1] + 1].sum(0) > 2)[0]   # 05/12 : vraie chemise (pas quelques pixels rouges du visage)
            kc = KREF * ROWK[r]   # 05/12 : profil (et dos) ramenés à l'échelle de la face (médiane de la rangée)
            w, h = int(round(W / kc)), int(round(H / kc))
            ox = int(round(c * CW + CW / 2 - (M + hcx) / kc)); oy = int(r * CH + CH - 4 - h)   # 05/12 : calé sur le centre de la tête, pieds sur la même ligne
            sheet['corps'].alpha_composite(Image.fromarray(sample(rgb, msk, w, h, kc)), (ox, oy))
            for (k, f, kind) in layers:
                A, Am, Ac = LC[k]
                rr = min(r, 2) if nr == 3 else r; cc = min(c, 4)
                if kind == 'vest' and cc == 4: cc = 0   # 05/12 : le gilet « debout » de Gemini est raté : on prend celui du 1er pas
                if kind == 'hair' and nr == 3 and nc == 3: rr = r; cc = 4   # geste : on reprend la coiffure « debout » de la même vue
                hx0, hy0, hx1, hy1 = Ac[rr][cc]; part = A[hy0:hy1 + 1, hx0:hx1 + 1]; pm = Am[hy0:hy1 + 1, hx0:hx1 + 1].copy(); pm_full = pm.copy()   # pm_full : tout ce que Gemini a dessiné
                if kind == 'hairlong' and rr == 0:   # cheveux longs de face : on retire le fond derrière la tête (il cacherait la chemise)
                    hole = ~pm; hole[:, :2] = False; hole[:, -2:] = False
                    hy = np.where(hole[: int(pm.shape[0] * .6)].any(1))[0]
                    if len(hy):
                        hxs = np.where(hole[hy[0]:hy[-1] + 1].any(0))[0]; pm[hy[-1]:, hxs[0]:hxs[-1] + 1] = False
                if kind == 'vest' and rr == 0:   # gilet de face : l'intérieur (rouge foncé) laisse voir la chemise
                    dk = (part[:, :, 0] < 185) & (part[:, :, 1] < 45); cx0, cx1 = int(part.shape[1] * .3), int(part.shape[1] * .7); pm[:, cx0:cx1] &= ~dk[:, cx0:cx1]
                if kind in ('hair', 'hairlong'): s = (hw + (8 + (10 if kind == 'hairlong' else 0) if r < 2 else (14 if kind == 'hairlong' else 16))) / part.shape[1]   # 05/12 : de profil, assez large pour couvrir tout le crâne
                else: s = (sx[-1] - sx[0] + 1) * 1.04 / part.shape[1]
                ph, pw = max(1, int(part.shape[0] * s)), max(1, int(part.shape[1] * s))
                if kind == 'vest':   # 05/12 : le gilet s'arrête aux hanches (Gemini le dessine long : il cachait tout le pantalon)
                    belt = (sub[:, :, 0] > 170) & (sub[:, :, 1] > 140) & (sub[:, :, 2] < 100) & sm; by = np.where(belt.sum(1) > 3)[0]
                    if len(by): ph = max(1, int((by[-1] - sy[0]) * 1.3 + 4))
                yi = (np.arange(ph) / s).astype(int).clip(0, part.shape[0] - 1); xi = (np.arange(pw) / s).astype(int).clip(0, part.shape[1] - 1)
                yi = (np.arange(ph) * part.shape[0] / ph).astype(int).clip(0, part.shape[0] - 1)
                prgb, pmm, pmf = part[np.ix_(yi, xi)], pm[np.ix_(yi, xi)], pm_full[np.ix_(yi, xi)]
                lrgb = np.zeros((H, W, 3), int); lm = np.zeros((H, W), bool)
                if kind in ('hair', 'hairlong'):   # 05/12 : de profil (tourné à gauche), calé sur l'arrière du crâne (à droite)
                    px_ = int(M + hcx - pw / 2) if r < 2 else int(M + hx[-1] + (12 if kind == 'hairlong' else 6) - pw); py_ = int(M + top - ph * (.16 if kind == 'hairlong' else .08))
                else: px_ = int(M + (sx[0] + sx[-1]) / 2 - pw / 2); py_ = int(M + sy[0] - 2)
                if kind == 'hairlong' and rr == 0:   # 05/12 : le trou du visage des cheveux posé sur le visage (front au niveau du haut du trou)
                    hole = ~pmm; hole[:, :2] = False; hole[:, -2:] = False; hole[:2] = False; hy2 = np.where(hole[: int(ph * .55)].any(1))[0]
                    if len(hy2): hxs2 = np.where(hole[hy2[0]:hy2[-1] + 1].any(0))[0]; px_ = int(M + hcx - (hxs2[0] + hxs2[-1]) / 2); py_ = int(M + top - 4)
                lb = np.zeros((H, W), bool)   # 05/12 : ce qui passe DERRIÈRE le corps (arrière des cheveux longs, intérieur, dos et col du gilet)
                for yy in range(ph):
                    Y = py_ + yy
                    if 0 <= Y < H:
                        for xx in range(pw):
                            X = px_ + xx
                            if 0 <= X < W and pmf[yy, xx]:
                                if kind == 'vest' and not msk[Y, X]: continue   # 05/12 : le gilet ne dépasse pas de la silhouette du corps
                                lrgb[Y, X] = prgb[yy, xx]
                                behind = not pmm[yy, xx] or (kind == 'vest' and r != 1 and Y < M + sy[0] + 3)
                                if kind == 'hairlong' and r == 0 and M + hx[0] + 2 < X < M + hx[-1] - 2 and M + top + (hb - top) * .62 < Y and 0 <= Y - M < sub.shape[0] and 0 <= X - M < sub.shape[1] and skin[Y - M, X - M]: behind = True   # 05/12 : rien des cheveux sur le bas du visage
                                (lb if behind else lm)[Y, X] = True
                sheet[k].alpha_composite(Image.fromarray(sample(lrgb, lm, w, h, kc)), (ox, oy))
                if k + '_arriere' in sheet: sheet[k + '_arriere'].alpha_composite(Image.fromarray(sample(lrgb, lb, w, h, kc)), (ox, oy))
    meta = {'cw': CW, 'ch': CH, 'cols': nc, 'rows': nr}
    for k, im in sheet.items(): im.save(O + name + '_' + k + '.webp', 'WEBP', lossless=True)
    return meta
TETE = .85   # 05/12 : taille de la tête du corps (1 = dessin de Gemini)
L = [('bataille', 'cheveux-bataille.jpg', 'hair'), ('longs', 'cheveux-longs.jpg', 'hairlong'), ('gilet', 'gilet-franges.jpg', 'vest')]
meta = {'marche': build('base-chauve.jpg', 3, 5, 150, 205, L, 'marche'),
        'pioche': build('geste-pioche.jpg', 3, 3, 260, 245, [l for l in L if l[2] != 'vest'], 'pioche')}
meta['figure'] = build.figure   # hauteur du personnage dans la planche (pour l'échelle d'affichage)
json.dump(meta, open(O + 'calques.json', 'w')); print(meta)
