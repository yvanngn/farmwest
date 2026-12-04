# Escaliers de la carrière du haut, dessinés (plus d'image collée) sur docs/sprites/carriere_haut-v3.png (original, hors du jeu)
# -> docs/sprites/carriere_haut-v4.png (pleine qualité) -> assets/carriere_haut.webp (celle que le jeu affiche, 1200 × 896).
# 05/12 (l'utilisateur : « compare avec de vrais escaliers ») : une volée qui DESCEND en s'éloignant, vue d'en haut, montre :
#  - surtout les marches (le dessus), de plus en plus sombres et rapprochées en descendant (elles s'éloignent et s'enfoncent) ;
#  - le nez de chaque marche éclairé, et une bande d'ombre juste après (la contremarche, cachée, tombe dans l'ombre) ;
#  - deux joues de pierre de chaque côté, de plus en plus hautes (donc plus larges à l'écran) et sombres en descendant ;
#  - un léger rétrécissement vers le bas (perspective).
# Sur l'image, le haut est le FOND de la fosse : on descend vers le haut de l'écran. Une volée par falaise, 3 cases de large (x 36 à 38).
from PIL import Image, ImageDraw
B = Image.open('docs/sprites/carriere_haut-v3.png').convert('RGB')
f = B.width / 1200
T = 16 * f
X0, X1 = 36 * T, 39 * T
VOLEES = [(27, 29), (31, 33), (34.8, 36.2), (38, 40)]   # (case du haut, case du bas) de chaque falaise, du fond vers l'entrée
d = ImageDraw.Draw(B, 'RGBA')
mix = lambda a, b, t: tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
PIERRE, NEZ, OMBRE, JOUE = (198, 180, 142), (238, 224, 190), (46, 36, 28), (128, 120, 108)
for k, (ya, yb) in enumerate(VOLEES):
    prof = 1 - k / (len(VOLEES) - 1)          # 1 = volée la plus profonde (en haut de l'image), 0 = la première
    top, bot = round(ya * T - 3), round(yb * T + 3)
    h = bot - top
    n = max(5, round(h / (5.5 * f)))          # nombre de marches
    poids = [0.86 ** i for i in range(n)]      # i = 0 en bas (marche la plus haute, la plus proche) ; plus serrées en montant
    tot = sum(poids); ys = [bot]
    for p in poids: ys.append(ys[-1] - h * p / tot)
    cx, w0 = (X0 + X1) / 2, X1 - X0
    for i in range(n):
        t = i / (n - 1)                        # 0 en haut de la volée, 1 en bas de la volée
        y1, y2 = ys[i + 1], ys[i]              # y1 au-dessus (plus profond), y2 en dessous
        w = w0 * (1 - 0.18 * t) * (1 - 0.08 * prof)
        joue = w * (0.10 + 0.10 * t + 0.05 * prof)
        lum = (1 - 0.45 * t) * (1 - 0.25 * prof)
        xa, xb = cx - w / 2, cx + w / 2
        # joues de pierre (parois de la tranchée), plus sombres vers le bas
        for xs, xe, side in ((xa, xa + joue, 0), (xb - joue, xb, 1)):
            d.rectangle([xs, y1, xe, y2], fill=mix(JOUE, OMBRE, 0.25 + 0.45 * t + 0.15 * prof) + (255,))
            d.line([(xe if side == 0 else xs, y1), (xe if side == 0 else xs, y2)], fill=(20, 14, 10, 170), width=max(1, round(f)))
        # le dessus de la marche
        d.rectangle([xa + joue, y1, xb - joue, y2], fill=tuple(round(c * lum) for c in PIERRE) + (255,))
        # grain de la pierre
        for j in range(3):
            gx = xa + joue + (w - 2 * joue) * ((i * 37 + j * 53 + k * 11) % 100) / 100
            d.point((gx, y1 + (y2 - y1) * (0.3 + 0.2 * j)), fill=(70, 58, 44, 110))
        # ombre en haut de la marche (la contremarche de la marche du dessus, côté loin), puis le nez éclairé en bas
        sh = max(1.5 * f, (y2 - y1) * 0.32)
        d.rectangle([xa + joue, y1, xb - joue, y1 + sh], fill=OMBRE + (round(150 + 60 * t),))
        d.rectangle([xa + joue, y2 - max(1, f), xb - joue, y2], fill=mix(NEZ, PIERRE, 0.3 * t + 0.3 * prof) + (230,))
    # ombre portée des parois de la falaise sur la volée (plus marquée au fond)
    for i in range(round(4 * f)):
        a = round((70 + 60 * prof) * (1 - i / (4 * f)))
        d.line([(X0 - 1 + i, top), (X0 - 1 + i, bot)], fill=(18, 12, 8, a)); d.line([(X1 - i, top), (X1 - i, bot)], fill=(18, 12, 8, a // 2))
B.save('docs/sprites/carriere_haut-v4.png')
# 05/12 : le jeu charge un WebP à la taille de la grille (1200 × 896), qualité 90 : ~360 Ko au lieu de 2,8 Mo
B.resize((1200, 896), Image.LANCZOS).save('assets/carriere_haut.webp', 'WEBP', quality=90, method=6)
