# Pose les 4 volées d'escalier (docs/sprites/carriere_escalier.jpg, fournie par l'utilisateur) sur l'image de la carrière du haut :
# docs/sprites/carriere_haut-v3.png (image d'origine, hors du jeu) -> assets/carriere_haut-v4.png (celle que le jeu affiche).
# Une volée par falaise traversée, sur 3 cases de large (x 36 à 38 de la grille 75 × 56, 1 case = 16 px du jeu). Échelle naturelle, volée rognée au centre.
from PIL import Image
S = Image.open('docs/sprites/carriere_escalier.jpg').convert('RGB')
B = Image.open('docs/sprites/carriere_haut-v3.png').convert('RGB')
f = B.width / 1200
T = 16 * f
X0, X1 = 36 * T, 39 * T                         # 3 cases
SX0, SX1 = 220, 404                              # marches + rampe dans l'image fournie
s = (X1 - X0) / (SX1 - SX0)
# (case du haut, case du bas exclue) de chaque falaise sur la colonne 37, puis centre de la volée dans l'image fournie
VOLEES = [(27, 29, 285), (31, 33, 677), (34.8, 36.2, 1058), (38, 40, 1440)]
for y0, y1, cy in VOLEES:
    dy0, dy1 = round(y0 * T - 3), round(y1 * T + 3)
    h = (dy1 - dy0) / s
    c = S.crop((SX0, round(cy - h / 2), SX1, round(cy + h / 2))).resize((round(X1) - round(X0), dy1 - dy0), Image.NEAREST)
    B.paste(c, (round(X0), dy0))
B.save('assets/carriere_haut-v4.png')
