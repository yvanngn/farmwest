# 04/12 (prototype « personnages en calques », demande de l'utilisateur) : à partir d'une planche de personnage, trouve les ZONES
# (peau, cheveux, haut, manches, bas, bottes…) image par image et les POINTS D'ACCROCHE (tête, main), pour pouvoir recolorer
# chaque zone et accrocher chapeaux, casques, armes. Deux façons de reconnaître les zones :
#  - « mannequin » (planche Gemini à zones, docs/PROMPT_GEMINI_MANNEQUIN.md) : chaque zone a sa famille de teinte : exact ;
#  - « heros » (planches actuelles) : teinte + masque des cheveux + position dans la case : approché, pour le prototype.
# Sortie : <sortie>/zones.png (une couleur par zone, même grille), <sortie>/zones.json (accroches par image, statistiques).
# Usage : python3 -I tools/persos/zones.py <planche.png> <sortie> --grille 5x3 [--masque cheveux.png] [--mode heros|mannequin]
import sys, os, json, colorsys
from PIL import Image

ZONES = {   # identifiant → couleur d'affichage du masque (et teinte attendue dans un mannequin, en degrés)
  'peau': ((240, 190, 150), None), 'cheveux': ((120, 70, 30), None),
  'haut': ((220, 40, 40), 0), 'manches': ((230, 60, 200), 300), 'bas': ((40, 80, 220), 230),
  'bottes': ((40, 170, 60), 120), 'ceinture': ((240, 210, 40), 55), 'contour': ((20, 20, 20), None),
}

def hsv(p):
    r, g, b = [c / 255 for c in p[:3]]; h, s, v = colorsys.rgb_to_hsv(r, g, b); return h * 360, s, v

def zone_heros(p, y_rel, x_rel, hair):
    """Planches actuelles (approché) : cheveux par le masque, sinon teinte, puis position verticale dans la case."""
    if hair: return 'cheveux'
    h, s, v = hsv(p)
    if v < 0.32 and y_rel < 0.55: return 'contour'   # trait sombre autour de la tête et du poncho
    if v < 0.16: return 'contour'
    if 15 <= h <= 40 and s > 0.30 and v > 0.55 and y_rel < 0.72: return 'peau'      # visage, mains (orangé clair)
    if (170 <= h <= 260 and s < 0.45 and v > 0.30) or (s < 0.12 and v > 0.35 and y_rel < 0.75): return 'haut'   # poncho gris-bleu
    if y_rel > 0.86: return 'bottes'
    if y_rel > 0.62: return 'bas'
    return 'manches'

def zone_mannequin(p, y_rel, x_rel, hair):
    """Mannequin Gemini : une famille de teinte par zone (plusieurs nuances gardées pour l'ombrage)."""
    if hair: return 'cheveux'
    h, s, v = hsv(p)
    if v < 0.16: return 'contour'
    if s < 0.25: return 'peau' if v > 0.55 else 'contour'
    best, d = None, 999
    for z, (_, hue) in ZONES.items():
        if hue is None: continue
        dd = min(abs(h - hue), 360 - abs(h - hue))
        if dd < d: best, d = z, dd
    if 15 <= h <= 40 and v > 0.55 and d > 20: return 'peau'
    return best

def main():
    a = sys.argv[1:]
    src, out = a[0], a[1]; os.makedirs(out, exist_ok=True)
    cols, rows = [int(x) for x in (a[a.index('--grille') + 1] if '--grille' in a else '5x3').split('x')]
    mode = a[a.index('--mode') + 1] if '--mode' in a else 'heros'
    im = Image.open(src).convert('RGBA'); W, H = im.size; cw, ch = W // cols, H // rows
    mask = Image.open(a[a.index('--masque') + 1]).convert('RGBA') if '--masque' in a else None
    classify = zone_mannequin if mode == 'mannequin' else zone_heros
    Z = Image.new('RGBA', im.size, (0, 0, 0, 0)); px, zp = im.load(), Z.load(); mp = mask.load() if mask else None
    frames, counts = [], {}
    for r in range(rows):
        for c in range(cols):
            pts = {z: [] for z in ZONES}
            for y in range(r * ch, (r + 1) * ch):
                for x in range(c * cw, (c + 1) * cw):
                    p = px[x, y]
                    if p[3] < 128: continue
                    q = mp[x, y] if mp else None; hair = bool(q and q[0] > 200 and q[1] < 80 and q[2] < 80)   # masque des planches actuelles : rouge = cheveux (blanc = yeux)
                    z = classify(p, (y - r * ch) / ch, (x - c * cw) / cw, hair)
                    zp[x, y] = ZONES[z][0] + (255,); pts[z].append((x - c * cw, y - r * ch)); counts[z] = counts.get(z, 0) + 1
            cen = lambda L: [round(sum(p[0] for p in L) / len(L), 1), round(sum(p[1] for p in L) / len(L), 1)] if L else None
            body = [p for z in pts for p in pts[z] if z != 'contour']
            top = min((p[1] for p in body), default=0); bottom = max((p[1] for p in body), default=ch)
            head = pts['cheveux'] + [p for p in pts['peau'] if p[1] < top + (bottom - top) * 0.33]
            hands = [p for p in pts['peau'] if p[1] > top + (bottom - top) * 0.40]
            hand = None
            if hands:   # la main la plus éloignée du centre du corps (côté de l'outil en profil ; à droite de face)
                cx = sum(p[0] for p in body) / max(1, len(body))
                side = [p for p in hands if p[0] >= cx] or hands
                hand = cen(side)
            frames.append({'ligne': r, 'colonne': c, 'tete': cen(head), 'haut_tete': [cen(head)[0] if head else cw / 2, min((p[1] for p in head), default=top)],
                           'main': hand, 'pieds': bottom, 'zones': {z: len(v) for z, v in pts.items() if v}})
    Z.save(os.path.join(out, 'zones.png'))
    json.dump({'source': src, 'mode': mode, 'grille': [cols, rows], 'case': [cw, ch], 'images': frames, 'pixels': counts}, open(os.path.join(out, 'zones.json'), 'w'), ensure_ascii=False, indent=1)
    print(f'{rows * cols} images, zones : ' + ', '.join(f'{z} {n}' for z, n in sorted(counts.items(), key=lambda x: -x[1])))

if __name__ == '__main__': main()
