# 21/11 : planches Gemini « toutes les poses en une demande » (grille 4 × 3 : face, dos, profil). Claude corrige les écarts.
# Par personnage : nom de la planche, image, hauteur (px du monde), profil fourni tourné vers la droite (True → retourné),
# corrections du dos (images sans l'accessoire : haut du corps repris d'une autre image).
import os, re, numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'tools/hero-sheets.py')).read(); exec(src[:src.index('\nlines = []')])
PL = [
  dict(name='simplet_v2', path='docs/sprites/simplet-v2.jpg', H=44, flip=True, backfix={0: 1, 2: 3}),   # pioche absente de dos en 1 et 3
  dict(name='myst_v3', path='docs/sprites/myst-v3.jpg', H=44, flip=True, backfix={}),
  dict(name='jade_v3', path='docs/sprites/jade-v3.jpg', H=32, flip=False, backfix={}),   # enfant : même taille que l'ancienne Jade ; profil déjà vers la gauche
  dict(name='manu_v3', path='docs/sprites/manu-v3.jpg', H=44, flip=False, backfix={}, pflip=(1, 3)),   # 22/11 : le maire ; 02/12 : profil cases 2 et 4 dans l'autre sens → retournées (l'utilisateur)
  dict(name='luna_v3', path='docs/sprites/luna-v3.jpg', H=44, flip=False, backfix={}, speck=21),   # 22/11 : profil déjà vers la gauche  ; speck : pixels blancs entre la queue de cheval et l'épaule
  dict(name='hailey_v3', path='docs/sprites/hailey-v3.jpg', H=44, flip=False, backfix={}, pflip=(1, 2, 3)),   # 22/11 : profil : cases 2, 3 et 4 tournées vers la droite → retournées
  dict(name='merlin_v3', path='docs/sprites/merlin-v3.jpg', H=48, flip=False, backfix={}),   # 18/12 : Merlin le magicien (trois bandes Gemini assemblées : docs/sprites/merlin/) ; profil déjà vers la gauche ; grand avec son chapeau
  dict(name='ackbar_v3', path='docs/sprites/ackbar-v3.jpg', H=46, flip=False, backfix={}),   # 22/12 : Ackbar, le vieux trappeur (trois bandes Gemini assemblées : docs/sprites/ackbar/) ; profil déjà vers la gauche
  dict(name='junior_v3', path='docs/sprites/junior-v3.jpg', H=44, flip=False, backfix={}, keep=228),   # 22/12 : Junior, l'apprenti d'Ed (trois bandes Gemini : docs/sprites/junior/) ; keep : marinière et torchon blancs
  dict(name='redrhum_v3', path='docs/sprites/redrhum-v3.jpg', H=44, flip=False, backfix={}),   # 18/12 : Red Rhum (trois bandes Gemini assemblées : docs/sprites/redrhum/) ; profil déjà vers la gauche
  dict(name='billy_v3', path='docs/sprites/billy-v3.jpg', H=42, flip=False, backfix={}),   # 18/12 : Billy the Kick, hors-la-loi (trois bandes Gemini : docs/sprites/billy/) ; profil déjà vers la gauche
  dict(name='harry_v3', path='docs/sprites/harry-v3.jpg', H=46, flip=False, backfix={}, pflip=(1, 2, 3), speck=21),   # 22/11 : profil : cases 2, 3 et 4 tournées vers la droite → retournées
  dict(name='remy_v3', path='docs/sprites/remy-v3.jpg', H=44, flip=False, backfix={}, keep=228),   # 22/11 : le cuistot ; profil déjà vers la gauche ; keep : son tablier blanc n'est pas rongé
  dict(name='ed_v3', path='docs/sprites/ed-v3.jpg', H=46, flip=False, backfix={}, pflip=(3,), keep=228, untowel=(150, 150, 150)),   # 22/11 : profil case 4 tournée vers la droite → retournée ; torchon (présent sur une case sur deux) retiré
  dict(name='suzie_v3', path='docs/sprites/suzie-v3.jpg', H=42, flip=False, backfix={}, pflip=(3,), keep=228, speck=16),   # 22/11 : profil case 4 tournée vers la droite → retournée ; keep : tablier crème ; speck : pixels blancs le long des bras
  dict(name='franck_v3', path='docs/sprites/franck-v3.jpg', H=46, flip=False, backfix={}, pflip=(3,)),   # 25/11 : Franck, coursier de nuit (grand) ; profil case 4 tournée vers la droite → retournée
  dict(name='rouky_v3', path='docs/sprites/rouky-v3.jpg', H=42, flip=False, backfix={}, pflip=(3,)),   # 25/11 : Rouky, le vieux pêcheur (petit, trapu) ; profil case 4 tournée vers la droite → retournée
  dict(name='jojo_v3', path='docs/sprites/jojo-v3.jpg', H=44, flip=False, backfix={}, pflip=(2, 3)),   # 25/11 : Jojo, le shérif ; profil cases 3 et 4 tournées vers la droite → retournées
  dict(name='golgolas_v3', path='docs/sprites/golgolas-v3.jpg', H=42, flip=False, backfix={}, pflip=(2, 3), union=[(0, 2, 0), (0, 3, 0), (2, 1, 0)]),   # 25/11 : Golgolas ; profil 3-4 retournés ; bâton absent de face (cases 3-4) et de profil (case 2) → repris de la case 1
  dict(name='raoul_v3', path='docs/sprites/raoul-v3.jpg', H=46, flip=False, backfix={}, demag=True, pflip=(1, 2, 3)),   # 27/11 : Raoul le voyageur ; 02/12 : profil cases 2, 3 et 4 retournées (tout regarde à gauche) ; demag : fond magenta enfermé entre les jambes
  dict(name='sara_v3', path='docs/sprites/sara-v3.jpg', H=44, flip=True, backfix={}, pflip=(0,), demag=True),   # 27/11 : Sara, l'animalerie ; profil dessiné vers la droite (sauf case 1) → retourné
  dict(name='igor_v3', path='docs/sprites/igor-v3.jpg', H=46, flip=False, backfix={}, speck=21, pfix={3: 1}),   # 22/11 : le forgeron ; profil case 4 : corps à l'envers → pfix
  dict(name='cocher_v3', path='docs/sprites/cocher-v3.jpg', H=44, flip=False, backfix={}),   # 01/12 : le cocher (guichet de la gare, diligence) ; profil déjà vers la gauche
  dict(name='michou_v3', path='docs/sprites/michou-v3.jpg', H=44, flip=False, backfix={}),   # 01/12 : Michou, le magasin général ; profil déjà vers la gauche
  dict(name='gerald_v3', path='docs/sprites/gerald-v3.jpg', H=46, flip=False, backfix={}, keep=228),   # 01/12 : Gérald (grand) ; profil déjà vers la gauche ; keep : tablier blanc cassé non rongé
  dict(name='ivan_v3', path='docs/sprites/ivan-v3.png', H=44, flip=False, backfix={}, pflip=(3,)),   # 01/12 : Ivan, le musée ; profil case 4 tournée vers la droite → retournée ; ivan-v3.png = l'original (ivan-v3.jpg) dont le bras en trop de la case 2 du profil est effacé
  dict(name='lilly_v3', path='docs/sprites/lilly-v3.png', H=46, flip=False, backfix={}),   # 06/12 : Mme Lilly Mytooth, la maîtresse (assez grande) ; profil déjà vers la gauche ; case R1C2 redessinée (livre)
  dict(name='lony_v3', path='docs/sprites/lony-v3.jpg', H=34, flip=True, backfix={}, pflip=(1, 3)),   # 06/12 : Lony et Mister Bunny (enfant) ; fond vert ; profil : cases 1 et 3 vers la droite → retournées (pflip annule pour 2 et 4)
  dict(name='mary_v3', path='docs/sprites/mary-v3.png', H=44, flip=False, backfix={}),   # 01/12 : Mary, la bibliothèque ; foulard et pantalon bleus de 4 cases recolorés en rouge / marron (mary-v3.png, original mary-v3.jpg)
  dict(name='mikou_v3', path='docs/sprites/mikou-v3.png', H=44, flip=False, backfix={}),   # 02/12 : Mikou la poissonnière ; tête de la case profil 2 retournée (mikou-v3.png, original mikou-v3.jpg)
  dict(name='ani_chicken', path='docs/sprites/poule-v3.jpg', H=15, flip=False, backfix={}, pflip=(2, 3)),   # 02/12 : poule (Gemini) ; profil cases 3 et 4 tournées à droite → retournées
  dict(name='ani_rabbit', path='docs/sprites/lapin-v3.png', H=14, flip=False, backfix={}, pflip=(1, 2, 3)),   # 02/12 : lapin (Gemini, lapin-v3.jpg : 4e ligne en double, cadres et ombres effacés)
  dict(name='ani_pig', path='docs/sprites/cochon-v3.jpg', H=14, flip=False, backfix={}),   # 02/12 : cochon (Gemini) ; profil déjà vers la gauche
  dict(name='ani_sheep', path='docs/sprites/mouton-v3.jpg', H=16, flip=False, backfix={}, pflip=(2, 3)),   # 02/12 : mouton (Gemini) ; profil cases 3 et 4 tournées à droite → retournées
  dict(name='ani_cat', path='docs/sprites/chat-v3.jpg', H=19, flip=False, backfix={}, pflip=(0, 1)),   # 02/12 : chat (Gemini) ; profil cases 1 et 2 tournées à droite → retournées
  dict(name='ani_dog', path='docs/sprites/chien-v3.jpg', H=19, flip=False, backfix={}),   # 02/12 : chien (Gemini) ; profil déjà vers la gauche
  dict(name='ani_horse', path='docs/sprites/cheval-selle.jpg', H=30, flip=False, backfix={}, pflip=(0,)),   # 02/12 : cheval sellé (face, dos, profil ; pour monter à cheval, à venir) ; profil case 1 retournée
]
def defringe(c, n=3, keep=999):   # keep : au-dessus de cette clarté, le blanc est gardé (tablier blanc au bord du dessin)   # pixels gris clairs collés au fond (reste du blanc du JPEG) → transparents
    from scipy import ndimage
    c = c.copy()
    for _ in range(n):
        a = c[..., 3] > 0; rgb = c[..., :3].astype(int); edge = a & ndimage.binary_dilation(~a)
        grey = (rgb.max(2) - rgb.min(2) < 30) & (rgb.mean(2) > 120) & (rgb.min(2) < keep); c[edge & grey, 3] = 0
    return c
if os.environ.get('ONLY'): PL = [d for d in PL if d['name'] in os.environ['ONLY'].split(',')]   # 25/11 : ONLY=franck_v3 → une seule planche
lines = []
for d in PL:
    F, B, P = grid(os.path.join(ROOT, d['path']))[:3]
    B = [compose(B[d['backfix'][i]], c, .5) if i in d['backfix'] else c for i, c in enumerate(B)]
    if d['flip']: P = [c[:, ::-1].copy() for c in P]
    P = [c[:, ::-1].copy() if i in d.get('pflip', ()) else c for i, c in enumerate(P)]   # 22/11 : cases de profil dessinées dans le mauvais sens
    P = [compose(P[d['pfix'][i]], c[:, ::-1].copy(), .5) if i in d.get('pfix', {}) else c for i, c in enumerate(P)]   # 22/11 : corps tourné à droite, tête à gauche → corps retourné, tête et buste repris d'une autre case
    rows = [[defringe(c, keep=d.get('keep', 999)) for c in r] for r in (F, B, P)]
    if d.get('untowel'):   # 22/11 : Gemini n'a dessiné le torchon blanc que sur certaines cases (il clignotait) → retiré partout, repeint de la couleur de la chemise
        def untowel(c):
            c = c.copy(); rgb = c[..., :3].astype(int); a = c[..., 3] > 0; h = c.shape[0]
            wt = a & (rgb.min(2) > 185); wt[:int(h * .3)] = False; wt[int(h * .7):] = False
            shirt = a & (np.abs(rgb - np.array(d['untowel'])).sum(2) < 60)
            if shirt.any(): c[wt, :3] = np.median(c[shirt][:, :3], 0).astype('uint8')
            return c
        rows = [[untowel(c) for c in r] for r in rows]
    W = int(np.ceil(2 * max(max(head_x(c), c.shape[1] - head_x(c)) for r in rows for c in r))) + 2; Hh = max(c.shape[0] for r in rows for c in r)
    sh = np.zeros((Hh * 3, W * 4, 4), 'uint8')
    for ri, r in enumerate(rows):
        for ci, c in enumerate(r): sh[ri * Hh:(ri + 1) * Hh, ci * W:(ci + 1) * W] = pad(c, W, Hh)
    for (ri, dst, src) in d.get('union', ()):   # 25/11 : objet (bâton) oublié par Gemini sur une case : pixels de la case source à gauche du corps, là où la case cible est vide
        S0 = sh[ri * Hh:(ri + 1) * Hh, src * W:(src + 1) * W]; D0 = sh[ri * Hh:(ri + 1) * Hh, dst * W:(dst + 1) * W]
        m = (S0[..., 3] > 0) & (D0[..., 3] == 0); m[:, W // 2 - 3:] = False; D0[m] = S0[m]
    if d.get('speck'):   # 22/11 : pixels blancs enfermés (entre cheveux et épaule) sous la ligne des yeux → transparents
        yy = np.arange(sh.shape[0]) % Hh; sh[(sh[..., :3].min(2) > 235) & (sh[..., 3] > 0) & (yy[:, None] >= d['speck']), 3] = 0
    if d.get('demag'):   # 27/11 : fond magenta (#FF00FF) resté enfermé (entre les jambes, sous le manteau) → transparent
        rgb = sh[..., :3].astype(int); sh[(rgb[..., 0] > 150) & (rgb[..., 2] > 150) & (rgb[..., 1] < 110), 3] = 0
    Image.fromarray(sh).save(os.path.join(ROOT, f"assets/sprites/{d['name']}.png"))
    lines.append(f"  {d['name']}: {{ fw: {round(W * d['H'] / Hh)}, fh: {d['H']}, sw: {W}, sh: {Hh}, n: 4, url: '{to_url(sh)}' }}"); print(d['name'], W, Hh)
p = os.path.join(ROOT, 'src/render/sheets.js'); js = open(p).read()
js = re.sub(r"\n  (" + '|'.join(d['name'] for d in PL) + r"): \{[^\n]*", '', js)
head, tail = js.rsplit('};', 1); head = head.rstrip().rstrip(',')
open(p, 'w').write(head + ',\n' + ',\n'.join(lines) + '\n};' + tail)

# 04/12 : le jeu charge les planches en WebP sans perte (assets/sheets/, src/render/sheets.gen.js) : régénérés depuis sheets.js.
import subprocess as _sp, sys as _sys, os as _os
_sp.run([_sys.executable, "-I", _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "sheets-externes.py")], check=True)
