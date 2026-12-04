# 04/12 (prototype « personnages en calques ») : recompose un personnage à partir d'une planche + ses zones (tools/persos/zones.py) :
# recoloration par zone en GARDANT la luminosité (les ombres et reflets du dessin d'origine restent), puis calques accrochés
# (chapeau sur le haut de la tête, épée dans la main) image par image. Les calques ici sont dessinés en code pour le prototype ;
# la version finale prendra des petites planches Gemini (docs/PROMPT_GEMINI_MANNEQUIN.md).
# Usage : python3 -I tools/persos/composer.py <planche.png> <dossier zones> <sortie.png> [--tenue nom] [--chapeau] [--epee]
import sys, os, json, colorsys
from PIL import Image, ImageDraw

TENUES = {   # zone → teinte cible (r, g, b) ; None = zone inchangée
  'origine': {},
  'fermier': {'haut': (70, 120, 200), 'manches': (200, 180, 140), 'bas': (110, 80, 50), 'bottes': (70, 50, 35)},
  'chevalier': {'haut': (170, 175, 190), 'manches': (130, 135, 150), 'bas': (90, 90, 110), 'bottes': (60, 60, 70)},
  'tisseur': {'haut': (160, 50, 60), 'manches': (230, 200, 120), 'bas': (60, 70, 60), 'bottes': (90, 60, 40)},
}
ZONE_DE = {(240, 190, 150): 'peau', (120, 70, 30): 'cheveux', (220, 40, 40): 'haut', (230, 60, 200): 'manches',
           (40, 80, 220): 'bas', (40, 170, 60): 'bottes', (240, 210, 40): 'ceinture', (20, 20, 20): 'contour'}

def recolore(p, cible):
    """Garde la luminosité du pixel d'origine, prend la teinte et la saturation de la cible."""
    _, l0, _ = colorsys.rgb_to_hls(*[c / 255 for c in p[:3]])
    h, lc, s = colorsys.rgb_to_hls(*[c / 255 for c in cible])
    l = max(0, min(1, l0 * (0.55 + lc)))   # suit l'ombrage d'origine, éclairci ou assombri selon la cible
    r, g, b = colorsys.hls_to_rgb(h, l, s)
    return (round(r * 255), round(g * 255), round(b * 255), p[3])

def chapeau(d, x, y, face):
    """Chapeau de paille 13 px posé sur le haut de la tête (x, y = haut du crâne)."""
    C, F, O = (215, 180, 90), (170, 130, 60), (70, 45, 20)
    d.rectangle([x - 8, y + 3, x + 8, y + 4], fill=C, outline=O)          # bord
    d.rectangle([x - 5, y - 2, x + 5, y + 3], fill=C, outline=O)          # calotte
    d.line([x - 4, y + 2, x + 4, y + 2], fill=(150, 40, 40) if face else F)   # ruban

def epee(d, x, y, sens):
    """Épée tenue dans la main (x, y), lame vers le haut et de côté."""
    L, G, O = (210, 215, 225), (150, 110, 40), (40, 40, 50)
    tip = (x + 7 * sens, y - 13)
    d.line([x, y, tip[0], tip[1]], fill=O, width=3); d.line([x, y, tip[0], tip[1]], fill=L, width=1)
    d.line([x - 2, y - 1 + (1 if sens > 0 else -1), x + 2, y + 1], fill=G, width=2)   # garde

def main():
    a = sys.argv[1:]
    src, zdir, out = a[0], a[1], a[2]
    tenue = TENUES[a[a.index('--tenue') + 1]] if '--tenue' in a else {}
    im = Image.open(src).convert('RGBA'); Z = Image.open(os.path.join(zdir, 'zones.png')).convert('RGBA')
    meta = json.load(open(os.path.join(zdir, 'zones.json'))); cw, ch = meta['case']
    px, zp = im.load(), Z.load()
    for y in range(im.height):
        for x in range(im.width):
            q = zp[x, y]
            if q[3] == 0: continue
            z = ZONE_DE.get(q[:3]); c = tenue.get(z)
            if c: px[x, y] = recolore(px[x, y], c)
    scale = 3; big = im.resize((im.width * scale, im.height * scale), Image.NEAREST)
    for f in meta['images']:
        ox, oy = f['colonne'] * cw, f['ligne'] * ch
        # calques dessinés à l'échelle du jeu (1 px = 1 px de planche) dans une case élargie, puis agrandis
        m = 10; cal = Image.new('RGBA', (cw + 2 * m, ch + 2 * m), (0, 0, 0, 0)); dc = ImageDraw.Draw(cal)
        if '--epee' in a and f['main'] and f['ligne'] != 1:   # de dos l'épée est cachée par le corps
            hx, hy = f['main']; epee(dc, round(hx) + m, round(hy) + m, -1 if f['ligne'] == 2 else 1)
        if '--chapeau' in a and f['haut_tete']:
            hx, hy = f['haut_tete']; chapeau(dc, round(hx) + m, round(hy) + m - 1, f['ligne'] == 0)
        big.alpha_composite(cal.resize((cal.width * scale, cal.height * scale), Image.NEAREST), ((ox - m) * scale, (oy - m) * scale)) if ox >= m and oy >= m else None
        if ox < m or oy < m:   # case du bord : on rogne le calque
            cx, cy = max(0, m - ox), max(0, m - oy); cal = cal.crop((cx, cy, cal.width, cal.height))
            big.alpha_composite(cal.resize((cal.width * scale, cal.height * scale), Image.NEAREST), ((ox - m + cx) * scale, (oy - m + cy) * scale))
    big.save(out); print('écrit', out)

if __name__ == '__main__': main()
