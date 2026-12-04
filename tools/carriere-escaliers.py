# Pose les 4 volées d'escalier (docs/sprites/carriere_escalier.jpg, fournie par l'utilisateur) sur l'image de la carrière du haut :
# docs/sprites/carriere_haut-v3.png (image d'origine, hors du jeu) -> docs/sprites/carriere_haut-v4.png -> assets/carriere_haut.webp (celle que le jeu affiche).
# Une volée par falaise traversée, sur 3 cases de large (x 36 à 38 de la grille 75 × 56, 1 case = 16 px du jeu). Échelle naturelle, volée rognée au centre.
from PIL import Image, ImageEnhance, ImageDraw
# 04/12 (l'utilisateur) : effet de profondeur. Plus la volée est basse (au fond de la fosse), plus elle est étroite et sombre,
# avec l'ombre des parois sur les côtés ; les marches se resserrent aussi (perspective).
S = Image.open('docs/sprites/carriere_escalier.jpg').convert('RGB')
B = Image.open('docs/sprites/carriere_haut-v3.png').convert('RGB')
f = B.width / 1200
T = 16 * f
X0, X1 = 36 * T, 39 * T                         # 3 cases
SX0, SX1 = 220, 404                              # marches + rampe dans l'image fournie
s = (X1 - X0) / (SX1 - SX0)
# (case du haut, case du bas exclue) de chaque falaise sur la colonne 37, puis centre de la volée dans l'image fournie
VOLEES = [(27, 29, 285), (31, 33, 677), (34.8, 36.2, 1058), (38, 40, 1440)]
# 05/12 : le haut de l'IMAGE est le FOND de la fosse (on descend vers le nord) : la 1re volée de la liste est la plus basse.
LARG = [.55, .7, .85, 1.0]          # largeur relative (du fond de la fosse vers l'entrée)
LUM = [.55, .7, .85, 1.0]           # luminosité : sombre au fond
for k, (y0, y1, cy) in enumerate(VOLEES):
    dy0, dy1 = round(y0 * T - 3), round(y1 * T + 3)
    h = (dy1 - dy0) / s
    w = round((X1 - X0) * LARG[k]); x0 = round((X0 + X1) / 2 - w / 2)
    c = S.crop((SX0, round(cy - h / 2), SX1, round(cy + h / 2))).resize((w, dy1 - dy0), Image.LANCZOS)
    c = ImageEnhance.Brightness(c).enhance(LUM[k])
    B.paste(c, (x0, dy0))
    d = ImageDraw.Draw(B, 'RGBA'); sh = max(3, round(w * .12))   # ombre des parois de part et d'autre de la volée
    for i in range(sh):
        a = round(110 * (1 - i / sh) * (1.0 - 0.4 * k / 3))
        d.line([(x0 + i, dy0), (x0 + i, dy1)], fill=(20, 12, 6, a)); d.line([(x0 + w - 1 - i, dy0), (x0 + w - 1 - i, dy1)], fill=(20, 12, 6, a // 2))
B.save('docs/sprites/carriere_haut-v4.png')   # source pleine qualité (hors du jeu)
# 05/12 : le jeu charge un WebP à la taille de la grille (1200 × 896), qualité 90 : ~360 Ko au lieu de 2,8 Mo
B.resize((1200, 896), Image.LANCZOS).save('assets/carriere_haut.webp', 'WEBP', quality=90, method=6)
