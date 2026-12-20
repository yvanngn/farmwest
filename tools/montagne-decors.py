# 19/12 : décors de la montagne d'après la planche Gemini de l'utilisateur (docs/sprites/decors/montagne-1.jpg, fond vert).
# Découpe (fond retiré, qualité d'origine), ramenés à 4 × leur largeur d'affichage, puis WebP sans perte.
import sys, subprocess
sys.path.insert(0, 'tools')
from PIL import Image
import importlib.util
spec = importlib.util.spec_from_file_location('dp', 'tools/decors-from-planches.py'); dp = importlib.util.module_from_spec(spec)
sys.argv = ['x', '--lib']; spec.loader.exec_module(dp)
# nom : (largeur d'affichage en pixels du monde) ; repérés par la position du centre (colonne, rangée) dans la grille 4 × 3
NOMS = {(0, 0): ('mt_sapin', 26), (1, 0): ('mt_sapin_petit', 18), (2, 0): ('mt_sapin2', 26), (3, 0): ('mt_buisson', 14),
        (0, 1): ('mt_rocher', 28), (1, 1): ('mt_caillou', 14), (2, 1): ('mt_pilier', 16), (3, 1): ('mt_eboulis', 32),
        (0, 2): ('mt_achillee', 10), (1, 2): ('mt_trou_peche', 16), (2, 2): ('mt_belvedere', 32), (3, 2): ('mt_panneau', 12)}
# 20/12 : deuxième planche (grottes, bords du lac gelé, corniches), grille 4 × 2
NOMS2 = {(0, 0): ('mt_grotte_eboulis', 128), (1, 0): ('mt_grotte_ouverte', 128), (2, 0): ('mt_grotte_planches', 64), (3, 0): ('mt_grotte_petite', 64),
         (0, 1): ('mt_lac_bord', 32), (1, 1): ('mt_lac_coin', 32), (2, 1): ('mt_corniche', 32), (3, 1): ('mt_corniche_coin', 32)}
# 20/12 : troisième planche (buissons de la montagne, fond blanc), grille 4 × 2 : avec fruits, puis sans
NOMS3 = {(0, 0): ('mt_airelle', 17), (1, 0): ('mt_genevrier', 17), (2, 0): ('mt_eglantier', 17), (3, 0): ('mt_sureau', 17),
         (0, 1): ('mt_airelle_vide', 17), (1, 1): ('mt_genevrier_vide', 17), (2, 1): ('mt_eglantier_vide', 17), (3, 1): ('mt_sureau_vide', 17)}
# 20/12 : planche du cimetière (fond vert), grille 4 × 2
NOMS4 = {(0, 0): ('cim_caveau', 80), (1, 0): ('cim_caveau_ouvert', 80), (2, 0): ('cim_tombe', 12), (3, 0): ('cim_croix', 10),
         (0, 1): ('cim_butte', 16), (1, 1): ('cim_ange', 16), (2, 1): ('cim_grille', 32), (3, 1): ('cim_arbre_mort', 28)}
# 20/12 : planche de Halloween (fond vert), grille 4 × 3
NOMS5 = {(0, 0): ('hw_citrouille', 14), (1, 0): ('hw_citrouille2', 14), (2, 0): ('hw_citrouilles', 24), (3, 0): ('hw_foin', 20),
         (0, 1): ('hw_bougies', 14), (1, 1): ('hw_lanterne', 12), (2, 1): ('hw_toile', 16), (3, 1): ('hw_chauve_souris', 14),
         (0, 2): ('hw_fantome', 14), (1, 2): ('hw_epouvantail', 16), (2, 2): ('hw_fausse_tombe', 12), (3, 2): ('hw_chaudron', 16)}
# 20/12 : costumes de Halloween (fond vert), une rangée de 4 par planche
NOMS6 = {(0, 0): ('cos_loupgarou', 18), (1, 0): ('cos_vampire', 22), (2, 0): ('cos_momie', 18), (3, 0): ('cos_meduse', 24)}
NOMS7 = {(0, 0): ('cos_kraken', 21), (1, 0): ('cos_zombie', 19), (2, 0): ('cos_mortvivant', 21), (3, 0): ('cos_squelette', 18)}
NOMS8 = {(0, 0): ('cos_diable', 21), (1, 0): ('cos_extraterrestre', 17), (2, 0): ('cos_insecte', 21), (3, 0): ('cos_gorille', 18)}
# 20/12 : légumes mûrs dans le champ (fond blanc), grille 4 × 3
NOMS9 = {(i % 4, i // 4): ('lg_' + n, 16) for i, n in enumerate(['radis', 'haricot', 'pomme_de_terre', 'oignon', 'carrot', 'courgette', 'betterave', 'ail', 'laitue', 'concombre', 'poireau', 'navet'])}
NOMS10 = {(i % 4, i // 4): ('lg_' + n, w) for i, (n, w) in enumerate([('petits_pois', 16), ('epinard', 16), ('tomate', 16), ('poivron', 16), ('citrouille', 20), ('chou', 16), ('panais', 16), ('chou_frise', 16), ('pommier_jeune', 14), ('pommier', 34), ('pommier_fruits', 34)])}   # la 12e case (la pomme) → assets/items/pomme.png, faite une fois à la main
NOMS11 = {(i % 4, i // 4): ('nl_' + n, w) for i, (n, w) in enumerate([('sapin', 32), ('sapin_petit', 16), ('cadeau', 12), ('cadeaux', 20), ('bonhomme', 16), ('bougies', 14), ('ruban', 12), ('luge', 24), ('couronne', 14), ('lanterne', 12), ('sucre_orge', 8), ('chocolat', 20)])}
NOMS12 = {(i % 4, i // 4): ('pl_' + n, w) for i, (n, w) in enumerate([('palmier', 24), ('parasol', 24), ('transat', 16), ('feu', 16), ('lanternes', 32), ('ballons', 12), ('guitare', 16), ('scene', 32), ('seau', 14), ('chateau', 16), ('ballon', 12), ('torche', 8)])}
NOMS13 = {(i % 4, i // 4): ('fl_' + n, w) for i, (n, w) in enumerate([('charrette', 28), ('tonneau', 14), ('tulipes', 12), ('marguerites', 12), ('arche', 32), ('fanions', 32), ('arrosoir', 12), ('semis', 16), ('bouquet', 12), ('couronne', 14), ('banc', 28), ('panneau', 12)])}
PLANCHES = [('docs/sprites/decors/fleurs-1.jpg', NOMS13, 3), ('docs/sprites/decors/plage-1.jpg', NOMS12, 3), ('docs/sprites/decors/noel-1.jpg', NOMS11, 3), ('docs/sprites/decors/legumes-2.jpg', NOMS10, 3), ('docs/sprites/decors/legumes-1.jpg', NOMS9, 3), ('docs/sprites/decors/costumes-3.jpg', NOMS8, 1), ('docs/sprites/decors/costumes-2.jpg', NOMS7, 1), ('docs/sprites/decors/costumes-1.jpg', NOMS6, 1), ('docs/sprites/decors/halloween-1.jpg', NOMS5, 3), ('docs/sprites/decors/cimetiere-1.jpg', NOMS4, 2), ('docs/sprites/decors/montagne-3.jpg', NOMS3, 2), ('docs/sprites/decors/montagne-1.jpg', NOMS, 3), ('docs/sprites/decors/montagne-2.jpg', NOMS2, 2)]
for src, noms, rangs in PLANCHES:
  im, fg, comps = dp.cut(src)
  W, H = im.size
  comps = sorted(comps, key=lambda c: (c['x1'] - c['x0']) * (c['y1'] - c['y0']), reverse=True); vus = set()   # 20/12 : le plus gros morceau de chaque case (une vrille détachée est ignorée)
  for c in comps:
    k = (int((c['x0'] + c['x1']) / 2 / (W / 4)), int((c['y0'] + c['y1']) / 2 / (H / rangs)))
    if k not in noms or k in vus: continue
    vus.add(k)
    n, w = noms[k]; out = f'assets/decors/{n}.png'; dp.save(im, fg, c, out)
    a = Image.open(out).convert('RGBA'); px = a.load()   # trous intérieurs : le vert du fond retiré aussi
    for y in range(a.height):
        for x in range(a.width):
            r, g_, b, al = px[x, y]
            if n in ('mt_belvedere', 'mt_buisson', 'mt_panneau', 'cim_caveau', 'cim_caveau_ouvert', 'cim_grille', 'cim_arbre_mort', 'cim_croix', 'cim_ange', 'hw_toile', 'hw_lanterne', 'hw_epouvantail', 'hw_chauve_souris', 'nl_luge') and al and ((r - 46) ** 2 + (g_ - 139) ** 2 + (b - 46) ** 2) ** .5 < 70: px[x, y] = (r, g_, b, 0)
            if n.startswith('mt_eglantier') and al and min(r, g_, b) > 244: px[x, y] = (r, g_, b, 0)   # 20/12 : le blanc du fond pris entre les branches
    w0 = w * 4
    if a.width > w0: a = a.resize((w0, max(1, round(a.height * w0 / a.width))), Image.LANCZOS)
    a.save(out); print(n, a.size)
subprocess.run([sys.executable, '-I', 'tools/decors-webp.py'], check=True)
