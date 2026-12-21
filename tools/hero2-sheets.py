# 27/11 : deuxièmes modèles du héros et de l'héroïne, « le vagabond » et « la mécano » (planches Gemini :
# docs/sprites/heros-vagabond*.jpg, heroine-mecano*.jpg, fond magenta).
# Planche de marche 3 rangées (face, dos, profil gauche) × 4 ; même méthode que tools/hero-sheets.py (grille d'origine retrouvée,
# tête au centre de chaque case, masque des cheveux pour la couleur choisie). Écrit hero_hv_n dans src/render/sheets.js ;
# relancer ensuite python3 -I tools/stand-frames.py (colonne « debout ») et python3 -I tools/hair-mask-fix.py.
# Usage : python3 -I tools/hero2-sheets.py
import os, re, numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'tools/hero-sheets.py')).read().split('\nlines = []')[0]
ns = {'__file__': os.path.join(ROOT, 'tools/hero-sheets.py')}; exec(src, ns)
grid, pad, head_x, hair_mask, to_url, compose = ns['grid'], ns['pad'], ns['head_x'], ns['hair_mask'], ns['to_url'], ns['compose']
HEADFIX = {}   # 27/11 (nuit) : plus de tête reprise (le corps restait tourné vers la droite) : les cases 2 et 4 du vagabond sont retournées en entier
HS = {'hero_hv': 44, 'hero_fm': 40, 'hero_hr': 44, 'hero_fa': 42}   # 03/12 : le ranchero (chapeau compris) et l'aventurière   # 💡 vagabond un peu plus grand que le héros (42, grand et mince) ; mécano plus petite (décrite petite)
SHEETS = [   # nom, image, cases de profil dessinées vers la droite (→ retournées)
    ('hero_hv_n', 'docs/sprites/heros-vagabond-v3.png', ()),   # 21/12 : v3 = profil refait par Gemini (heros-vagabond-profil-gemini.jpg, tourné à gauche, torse de profil partout) ;   # 02/12 : v2 = corps des cases 1 et 3 retourné (torse dans le sens de la tête) ;   # profil : cases 2 et 4 dessinées entièrement vers la droite → retournées (27/11 nuit, demande de l'utilisateur)
    ('hero_fm_n', 'docs/sprites/heroine-mecano-v3.png', ()),   # 21/12 : v3 = profil refait par Gemini (heroine-mecano-profil-gemini.jpg)
    ('hero_hr_n', 'docs/sprites/heros-ranchero.jpg', ()),   # 03/12 : nouveau héros, le ranchero
    ('hero_fa_n', 'docs/sprites/heroine-aventuriere.jpg', ()),   # 03/12 : nouvelle héroïne, l'aventurière   # 01/12 : heroine-mecano-v2.png = l'original dont la tête des cases 2 et 4 (tournée à droite, corps à gauche) est retournée : tout regarde à gauche   # 27/11 (soir) : cases 1 et 3 tournées vers la gauche, 2 et 4 vers la droite → on ne retourne que 2 et 4 (avant : tout, d'où une tête à l'envers une image sur deux)
]
TOOLS = [   # outils (3 × 3 : lever, frapper, après) : nom, image, cases de profil vers la droite. Les éclats de Gemini sont gardés (choix de l'utilisateur).
    ('hero_hv_axe', 'docs/sprites/heros-vagabond-hache.jpg', ()),
    ('hero_hv_pick', 'docs/sprites/heros-vagabond-pioche.jpg', (0, 1, 2)),
    ('hero_fm_axe', 'docs/sprites/heroine-mecano-hache.jpg', (), (4, [[0, 1, 2], [0, 1, 2], [0, 1, 3]])),   # 27/11 : planche 3 × 4 (une case « debout » en trop par rangée) → on garde lever, frapper, après
    ('hero_fa_axe', 'docs/sprites/heroine-aventuriere-hache-v4.png', (0, 1, 2)),   # 21/12 : face (heroine-aventuriere-hache-face-gemini.jpg), dos (heroine-aventuriere-hache-dos-gemini.jpg) et profil refaits par Gemini (heroine-aventuriere-hache-profil-gemini.jpg, coup devant elle) ; 03/12 : Gemini, fond blanc, profil tourné à droite → retourné
    ('hero_fa_pick', 'docs/sprites/heroine-aventuriere-pioche.png', ()),   # 03/12 : Gemini (…-gemini.jpg), têtes de pioche de face et de dos refaites par Claude (vues de bout)
    ('hero_hr_axe', 'docs/sprites/heros-ranchero-hache.jpg', ()),   # 03/12 : Gemini, fond blanc, profil déjà vers la gauche
    ('hero_hr_pick', 'docs/sprites/heros-ranchero-pioche.jpg', (0, 1, 2)),   # 03/12 : Gemini, profil tourné à droite → retourné
    ('hero_fm_pick', 'docs/sprites/heroine-mecano-pioche-v2.png', ()),   # 01/12 : face et dos de heroine-mecano-pioche.png (ChatGPT) + profil refait (heroine-mecano-pioche-profil.png), tourné à gauche
]
def demag(c):   # fond magenta enfermé (entre les jambes) → transparent
    c = c.copy(); rgb = c[..., :3].astype(int); m = (rgb[..., 0] > 150) & (rgb[..., 2] > 150) & (rgb[..., 1] < 110)
    m |= (rgb[..., 0] - rgb[..., 1] > 50) & (rgb[..., 2] - rgb[..., 1] > 40)   # bords mêlés de magenta (contour violacé)
    c[m, 3] = 0; return c
def tool_hair(sh, ref, Hh, tol=40, minpx=12):   # cheveux des coups d'outils : couleurs de cheveux de la marche (tolérance plus large), jamais le gris du fer ni le bois clair du manche
    from scipy import ndimage
    rgb = sh[..., :3].astype(int); a = sh[..., 3] > 0; inner = ndimage.binary_erosion(a, iterations=1)
    d = np.min([np.abs(rgb - c).sum(2) for c in ref], 0); sat = rgb.max(2) - rgb.min(2)
    yy = (np.arange(sh.shape[0]) % Hh)[:, None]; cand = inner & (d < tol) & (sat > 28) & (yy < Hh * .62)   # pas plus bas que la tête
    lab, n = ndimage.label(cand); keep = []
    for i, sl in enumerate(ndimage.find_objects(lab)):   # une mèche commence en haut de la case (les mains, les brassards et le manche, plus bas, sont exclus)
        if sl is not None and (lab[sl] == i + 1).sum() >= minpx and sl[0].start % Hh < Hh * .45: keep.append(i + 1)
    return np.isin(lab, keep)
def goggles(sh):   # lunettes d'aviateur : laiton (jaune-brun clair), verres gris-bleu, monture grise — pas des cheveux
    rgb = sh[..., :3].astype(float) / 255; mx, mn = rgb.max(2), rgb.min(2); l = (mx + mn) / 2; sat = (mx - mn) / np.maximum(1e-6, 1 - np.abs(2 * l - 1))
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]; hue = np.degrees(np.arctan2(np.sqrt(3) * (g - b), 2 * r - g - b)) % 360
    from scipy import ndimage
    m = (sat < .28) | ((hue > 36) & (hue < 70) & (l > .42)) | (b > r)
    return ndimage.binary_dilation(m, iterations=0) if False else m
NOT_HAIR = {'hero_fm_n': goggles}
lines = []; REF = {}
for name, path, pflip in SHEETS:
    F, B, L = grid(os.path.join(ROOT, path), 4, 3)[:3]
    L = [c[:, ::-1].copy() if i in pflip else c for i, c in enumerate(L)]
    L = [compose(L[HEADFIX[name][i]], c, .42) if i in HEADFIX.get(name, {}) else c for i, c in enumerate(L)]
    rows = [[demag(c) for c in r] for r in (F, B, L)]
    W = int(np.ceil(2 * max(max(head_x(c), c.shape[1] - head_x(c)) for r in rows for c in r))) + 2; Hh = max(c.shape[0] for r in rows for c in r)
    sh = np.zeros((Hh * 3, W * 4, 4), 'uint8')
    for ri, r in enumerate(rows):
        for ci, c in enumerate(r): sh[ri * Hh:(ri + 1) * Hh, ci * W:(ci + 1) * W] = pad(c, W, Hh)
    hair, _ = hair_mask(sh, W, Hh, 4)
    if name in NOT_HAIR: hair &= ~NOT_HAIR[name](sh)   # 27/11 : objets dans les cheveux (lunettes de la mécano) : hors du masque
    mk = np.zeros_like(sh); mk[..., 0] = hair * 255; mk[..., 3] = 255
    Image.fromarray(sh).save(os.path.join(ROOT, f'assets/sprites/{name}.png'))
    H = HS[name.rsplit('_', 1)[0]]; REF[name.rsplit('_', 1)[0]] = _
    lines.append(f"  {name}: {{ fw: {round(W * H / Hh)}, fh: {H}, sw: {W}, sh: {Hh}, n: 4, url: '{to_url(sh)}', mask: '{to_url(mk)}' }}")
    print(name, W, Hh, 'cheveux', int(hair.sum()))
for name, path, pflip, *pk in TOOLS:   # comme les coups d'outils de tools/hero-sheets.py (tête alignée, échelle prise sur le dos en frappe)
    if not os.path.exists(os.path.join(ROOT, path)): continue
    G = grid(os.path.join(ROOT, path), pk[0][0] if pk else 3, 3)
    if pk: G = [[G[ri][ci] for ci in cs] for ri, cs in enumerate(pk[0][1])]
    rows = [G[0], G[1], [c[:, ::-1].copy() if i in pflip else c for i, c in enumerate(G[2])]]
    rows = [[demag(c) for c in r] for r in rows]
    Hh = max(c.shape[0] for r in rows for c in r); half = max(max(head_x(c), c.shape[1] - head_x(c)) for r in rows for c in r); W = int(np.ceil(half * 2)) + 2
    sh = np.zeros((Hh * 3, W * 3, 4), 'uint8')
    for ri, r in enumerate(rows):
        for ci, c in enumerate(r):
            h, w = c.shape[:2]; x = int(round(W / 2 - head_x(c))); x = max(0, min(W - w, x)); sh[ri * Hh + Hh - h:ri * Hh + Hh, ci * W + x:ci * W + x + w] = c[:, :W - x] if w > W - x else c
    base = name.rsplit('_', 1)[0]; hair = tool_hair(sh, REF[base], Hh)
    if base == 'hero_fm': hair &= ~goggles(sh)   # les lunettes de la mécano ne prennent pas la couleur des cheveux
    mk = np.zeros_like(sh); mk[..., 0] = hair * 255; mk[..., 3] = 255
    H = HS[base]; ref = rows[1][2].shape[0]
    Image.fromarray(sh).save(os.path.join(ROOT, f'assets/sprites/{name}.png'))
    lines.append(f"  {name}: {{ fw: {round(W * H / ref)}, fh: {round(Hh * H / ref)}, sw: {W}, sh: {Hh}, n: 3, url: '{to_url(sh)}', mask: '{to_url(mk)}' }}")
    print(name, W, Hh, 'cheveux', int(hair.sum()))
p = os.path.join(ROOT, 'src/render/sheets.js'); js = open(p).read()
js = re.sub(r"\n  (" + '|'.join(t[0] for t in SHEETS + TOOLS) + r"): \{[^\n]*", '', js)
head, tail = js.rsplit('};', 1); open(p, 'w').write(head.rstrip().rstrip(',') + ',\n' + ',\n'.join(lines) + '\n};' + tail)

# 04/12 : le jeu charge les planches en WebP sans perte (assets/sheets/, src/render/sheets.gen.js) : régénérés depuis sheets.js.
import subprocess as _sp, sys as _sys, os as _os
_sp.run([_sys.executable, "-I", _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "sheets-externes.py")], check=True)
