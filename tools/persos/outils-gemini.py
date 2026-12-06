# 06/12 (chantier atelier, lot 4) : planche d'outils Gemini (3 × 3, docs/PROMPT_GEMINI_OUTILS.md) → outils à la taille du jeu.
# Même méthode que geste-gemini.py : fond retiré, grille de pixels d'origine retrouvée, une couleur par pixel (au centre), couleurs gardées.
# Point tenu de chaque outil = milieu du bas du manche.
# Usage : python3 -I tools/persos/outils-gemini.py <image> <sortie>  → <sortie>/outils.png (outils côte à côte), outils.json, apercu.png
import sys, os, json
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
G = {'__file__': os.path.join(os.path.dirname(os.path.abspath(__file__)), 'geste-gemini.py')}; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'geste-gemini.py'), encoding='utf-8').read().split("\ndef main():")[0], G)

ECH = 0.70   # 💡 taille des outils : manche ≈ la moitié du corps (l'utilisateur : « trop gros » à 1)
NOMS = [['hache', 'pioche', 'marteau'], ['epee', 'canne', 'bouchon'], ['copeaux', 'eclats_pierre', 'etincelles']]

def gris_pur(p): return max(p) - min(p) < 12 and sum(p) > 380
FACE = ('hache', 'pioche', 'marteau')
def face(n, sp, bot):
    """06/12 (l'utilisateur : levé, on doit voir l'outil de face) : l'outil vu par le personnage de face pendant le geste haut-bas.
    Le fer reste entier, vu de face ; le manche part vers l'arrière (levé) ou vers nous (frappe) : raccourci de moitié (une
    ligne sur deux), ce qui donne la perspective sans perdre la forme. Tenu au bas du manche."""
    w, h = sp.size; q = sp.load(); h0, h1 = min(bot), max(bot)
    wide = [y for y in range(h) if sum(1 for x in range(w) if q[x, y][3]) > (h1 - h0 + 1) + 2]
    head_end = max(wide) + 1 if wide else 0
    rows = list(range(head_end)) + list(range(head_end, h))[1::2]
    out = Image.new('RGBA', (w, len(rows))); o = out.load()
    for j, y in enumerate(rows):
        for x in range(w): o[x, j] = q[x, y]
    return {'n': n + '_face', 'img': out, 'grip': [(h0 + h1) // 2, len(rows) - 1]}

def main():
    src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
    im = Image.open(src).convert('RGB'); W, H = im.size; cw, ch = W // 3, H // 3
    items = []
    for r in range(3):
        for c in range(3):
            m = 6; cell = im.crop((c * cw + m, r * ch + m, (c + 1) * cw - m, (r + 1) * ch - m)); w, h = cell.size; px = cell.load()
            bg = G['clean'](cell, gris_pur if r == 2 else G['is_bg'])   # éclats clairs (étincelles) : seul le gris pur du damier est du fond
            if sum(not v for row in bg for v in row) < 200: print(NOMS[r][c], 'vide'); continue
            gy, oy = G['grid'](px, bg, w, h, 'y', 6.0, 14.0); gx, ox = G['grid'](px, bg, w, h, 'x', gy, gy)
            # 06/12 (l'utilisateur : outils trop gros) : Gemini dessine les outils avec un pixel plus fin que le personnage. On les
            # ramène au pixel du personnage (ECH) par blocs : chaque pixel du jeu prend la couleur la plus présente de son bloc
            # (jamais de mélange de couleurs), le contour sombre gagne s'il couvre la moitié de ce qui est dessiné dans le bloc.
            P = gy / ECH; art = {}
            for j in range(int((h - oy) / P)):
                for i in range(int((w - ox) / P)):
                    blk = [px[a, b] for b in range(int(oy + j * P), int(oy + (j + 1) * P)) for a in range(int(ox + i * P), int(ox + (i + 1) * P)) if not bg[b][a]]
                    n = int(P) ** 2
                    if len(blk) * (6 if r == 2 else 2) < n: continue   # éclats (3e rangée) : petits points, gardés dès qu'ils couvrent 1/6 du bloc
                    dark = [p for p in blk if sum(p) < 200]
                    pick = dark if len(dark) * 2 >= len(blk) else [p for p in blk if sum(p) >= 200] or blk
                    buck = {}
                    for p in pick: buck.setdefault((p[0] // 28, p[1] // 28, p[2] // 28), []).append(p)
                    best = max(buck.values(), key=len)
                    art[(i, j)] = tuple(round(sum(p[k] for p in best) / len(best)) for k in range(3))
            if not art: print(NOMS[r][c], 'trop petit, ignoré'); continue
            x0 = min(i for i, _ in art); x1 = max(i for i, _ in art); y0 = min(j for _, j in art); y1 = max(j for _, j in art)
            sp = Image.new('RGBA', (x1 - x0 + 1, y1 - y0 + 1)); sq = sp.load()
            for (i, j), col in art.items(): sq[i - x0, j - y0] = col + (255,)
            bot = [i - x0 for (i, j) in art if j == y1]
            items.append({'n': NOMS[r][c], 'img': sp, 'grip': [round(sum(bot) / len(bot)), y1 - y0], 'grille': round(gy, 2)})
            print(NOMS[r][c], 'grille %.2f' % gy, 'taille', sp.size, 'tenu', items[-1]['grip'])
            if NOMS[r][c] in FACE: items.append(face(NOMS[r][c], sp, bot))
    Wt = sum(it['img'].size[0] + 2 for it in items); Ht = max(it['img'].size[1] for it in items)
    sheet = Image.new('RGBA', (Wt, Ht)); x = 0; meta = {}
    for it in items:
        sheet.paste(it['img'], (x, 0)); w, h = it['img'].size
        meta[it['n']] = {'f': [x, 0, w, h], 'ax': it['grip'][0], 'ay': it['grip'][1]}; x += w + 2
    sheet.save(os.path.join(out, 'outils.png')); json.dump(meta, open(os.path.join(out, 'outils.json'), 'w'), indent=1)
    big = Image.new('RGBA', (Wt * 8, Ht * 8), (200, 220, 180, 255)); big.alpha_composite(sheet.resize((Wt * 8, Ht * 8), Image.NEAREST)); big.save(os.path.join(out, 'apercu.png'))

if __name__ == '__main__': main()
