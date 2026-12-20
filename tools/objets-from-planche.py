# 01/12 : planche d'objets fournie (Gemini, fond blanc, grille 4 × 3) → une icône par objet (assets/items/<id>.png, 64 × 64, fond transparent).
# Les cadres et légendes que Gemini ajoute parfois sont écartés (découpes à l'intérieur des cadres) ; les inscriptions peintes sur un objet
# (« FLOUR » sur le sac) sont effacées. Branchées par itemArt (src/render/itemart.js, liste IMG_ITEMS).
# Usage : python3 -I tools/objets-from-planche.py
import os, numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOTS = [dict(src='docs/sprites/objets-lot1.jpg', cells={
  'wood': (0, 0, 352, 256), 'stone': (352, 0, 704, 256), 'wheat': (704, 0, 1056, 256), 'corn': (1056, 0, 1408, 256),
  'carrot': (0, 256, 352, 512), 'egg': (352, 256, 704, 512), 'hay': (704, 256, 1056, 512), 'wool': (1056, 256, 1408, 512),
  'bread': (84, 536, 300, 716), 'flour': (426, 536, 642, 716), 'fish': (756, 536, 972, 716), 'berry': (1108, 536, 1322, 716)},
  erase={'flour': (480, 620, 590, 662)}),
  dict(src='docs/sprites/objets-lot2.jpg', cells={n: (300 * (i % 4), round(298.67 * (i // 4)), 300 * (i % 4 + 1), round(298.67 * (i // 4 + 1))) for i, n in enumerate(['wheat_seed', 'corn_seed', 'carrot_seed', 'hay_seed', 'straw', 'croissant', 'beef', 'ham', 'sausage', 'shrimp', 'salmon', 'truffle'])}, holes=('sausage', 'salmon')),
  dict(src='docs/sprites/objets-lot3.jpg', cells={n: (300 * (i % 4), round(298.67 * (i // 4)), 300 * (i % 4 + 1), round(298.67 * (i // 4 + 1))) for i, n in enumerate(['berry_cooked', 'mure', 'mure_grillee', 'chaudron', 'louche', 'bague_cuivre', 'potion_vie', 'tisane', 'bonnet', 'ragout', 'soupe_poisson', 'confiture_mures'])}, holes=('bague_cuivre', 'mure', 'tisane')),   # lot 3 : 1200 × 896   # lot 2 : 1200 × 896, sans cadre ni texte   # zones d'inscription à effacer (coordonnées de la planche)
  dict(src='docs/sprites/objets-lot4.jpg', cells={n: (300 * (i % 4), round(298.67 * (i // 4)), 300 * (i % 4 + 1), round(298.67 * (i // 4 + 1))) for i, n in enumerate(['radis', 'petits_pois', 'laitue', 'epinard', 'tomate', 'courgette', 'poivron', 'concombre', 'haricot', 'citrouille', 'pomme_de_terre', 'poireau'])}),   # 02/12 : lot 4, légumes
  dict(src='docs/sprites/objets-lot5.jpg', cells={n: (round(352.0 * (i % 4)), round(256.0 * (i // 4)), round(352.0 * (i % 4 + 1)), round(256.0 * (i // 4 + 1))) for i, n in enumerate(['betterave', 'chou', 'navet', 'panais', 'oignon', 'ail', 'chou_frise', 'paquerette', 'violette', 'muguet', 'coquelicot', 'bleuet'])}),   # 02/12 : lot 5, fin des légumes et fleurs
  dict(src='docs/sprites/objets-meubles.jpg', cells={n: (round(352.0 * (i % 4)), round(192.0 * (i // 4)), round(352.0 * (i % 4 + 1)), round(192.0 * (i // 4 + 1))) for i, n in enumerate(['tabouret', 'caisse', 'plante', 'table', 'chaise', 'armoire', 'etagere', 'tapis', 'lanterne', 'cheminee', 'bed', 'chest', 'chest_gold', 'peluche', 'peluche_geante', 'campfire'])}),   # 02/12 : meubles et objets de la maison
  dict(src='docs/sprites/objets-poissons.jpg', cells={n: (round(352.0 * (i % 4)), round(256.0 * (i // 4)), round(352.0 * (i % 4 + 1)), round(256.0 * (i // 4 + 1))) for i, n in enumerate(['gardon', 'carpe', 'brochet', 'anguille', 'sardine', 'maquereau', 'dorade', 'thon', 'pieuvre', 'omble', 'truite_givre', 'lotte_bleue'])}),   # 02/12 : poissons
  dict(src='docs/sprites/objets-ressources.jpg', cells={n: (round(352.0 * (i % 4)), round(192.0 * (i // 4)), round(352.0 * (i % 4 + 1)), round(192.0 * (i // 4 + 1))) for i, n in enumerate(['copper_ore', 'tin_ore', 'zinc_ore', 'cobalt_ore', 'nickel_ore', 'silver_ore', 'iron_ore', 'gold_ore', 'pepite', 'ruby', 'emerald', 'perle', 'pierre_lune', 'poudre_etoile', 'mandragore', 'oak_wood'])}),   # 02/12 : minerais et ressources rares
  dict(src='docs/sprites/objets-lot6.png', cells={n: (round(352.0 * (i % 4)), round(192.0 * (i // 4)), round(352.0 * (i % 4 + 1)), round(192.0 * (i // 4 + 1))) for i, n in enumerate(['rabbit_wool', 'sucre', 'shell_spiral', 'shell_fan', 'crab', 'bone', 'slime', 'griffe_marmotte', 'tissu', 'fence', 'cuir_sanglier', 'defense_sanglier', 'vanille', 'cacao', 'soie', 'cuir_fin'])}),   # 02/12 : lot 6 (texte « SUGAR » effacé du sac)
  dict(src='docs/sprites/objets-cuisine.png', cells={n: (round(256.0 * (i % 4)), round(256.0 * (i // 4)), round(256.0 * (i % 4 + 1)), round(256.0 * (i // 4 + 1))) for i, n in enumerate(['confiture_baies', 'crab_cooked', 'coconut', 'limonade', 'jus', 'coca', 'confiture_baies_sucree', 'confiture_mures_sucree', 'barbe_papa', 'chouchou', 'potion', 'potion_force', 'mangue', 'ananas', 'noix_coco', 'banane'])}),   # 02/12 : cuisine (étiquette du coca effacée)
  dict(src='docs/sprites/objets-lot7.png', cells={n: (round(352.0 * (i % 4)) + 6, round(192.0 * (i // 4)) + 6, round(352.0 * (i % 4 + 1)) - 6, round(192.0 * (i // 4 + 1)) - 6) for i, n in enumerate(['lavande', 'bruyere', 'souci', 'colchique', 'perce_neige', 'hellebore', 'edelweiss', 'manteau', 'bottes_vent', 'pantalon_force', 'cuirasse_sanglier', 'chapeau_fourrure', 'manteau_fourrure', 'massue_troll', 'backpack', 'tent'])}),   # 02/12 : lot 7 (fleurs, équipement, sac, tente ; grille noire effacée)
  dict(src='docs/sprites/objets-lotA.png', cells={n: (round(300.0 * (i % 4)), round(224.0 * (i // 4)), round(300.0 * (i % 4 + 1)), round(224.0 * (i // 4 + 1))) for i, n in enumerate(['radis_seed', 'petits_pois_seed', 'laitue_seed', 'epinard_seed', 'tomate_seed', 'courgette_seed', 'poivron_seed', 'concombre_seed', 'haricot_seed', 'citrouille_seed', 'pomme_de_terre_seed', 'poireau_seed', 'betterave_seed', 'chou_seed', 'navet_seed', 'panais_seed'])}),   # 03/12 : sacs de graines
  dict(src='docs/sprites/objets-lotB.png', cells={n: (round(300.0 * (i % 4)) + 6, round(298.6666666666667 * (i // 4)) + 6, round(300.0 * (i % 4 + 1)) - 6, round(298.6666666666667 * (i // 4 + 1)) - 6) for i, n in enumerate(['oignon_seed', 'ail_seed', 'chou_frise_seed', 'viande_marmotte', 'boussole_or', 'carte_tresor', 'plume_phenix', 'oeuf_dragon', 'lanterne_sable', 'graine_baobab'])}),   # 03/12 : graines et objets rares (grille effacée ; le sac de pièces n'est pas utilisé)
  dict(src='docs/sprites/musee-trex.jpg', cells={n: (round(281.6 * (i % 5)), round(384.0 * (i // 5)), round(281.6 * (i % 5 + 1)), round(384.0 * (i // 5 + 1))) for i, n in enumerate(['rx_crane', 'rx_machoire', 'rx_dent', 'rx_cotes', 'rx_bras', 'rx_patte', 'rx_bassin', 'rx_queue', 'rx_cou', 'rx_griffe'])}),   # 03/12 : squelette de T-rex
  dict(src='docs/sprites/musee-tableaux.jpg', cells={n: (round(281.6 * (i % 5)), [30, 395][i // 5], round(281.6 * (i % 5 + 1)), [338, 703][i // 5]) for i, n in enumerate(['tb_joconde', 'tb_nuit', 'tb_cri', 'tb_perle', 'tb_venus', 'tb_tournesols', 'tb_vague', 'tb_adam', 'tb_ronde', 'tb_napoleon'])}),   # 03/12 : tableaux western (légendes sous les cadres coupées)
  dict(src='docs/sprites/musee-plantes.png', cells={n: (round(281.6 * (i % 5)) + 4, round(384.0 * (i // 5)) + 4, round(281.6 * (i % 5 + 1)) - 4, round(384.0 * (i // 5 + 1)) - 4) for i, n in enumerate(['pl_rose', 'pl_cactus', 'pl_orchidee', 'pl_fougere', 'pl_lotus', 'pl_tournesol', 'pl_bonsai', 'pl_trefle', 'pl_dionee', 'pl_champi'])}),
  dict(src='docs/sprites/musee-egypte.png', cells={n: (round(281.6 * (i % 5)) + 4, round(384.0 * (i // 5)) + 4, round(281.6 * (i % 5 + 1)) - 4, round(384.0 * (i // 5 + 1)) - 4) for i, n in enumerate(['eg_masque', 'eg_scarabee', 'eg_canope', 'eg_ankh', 'eg_papyrus', 'eg_chat', 'eg_sphinx', 'eg_momie', 'eg_obelisque', 'eg_oeil'])}),
  dict(src='docs/sprites/musee-sculptures.png', cells={n: (round(281.6 * (i % 5)) + 4, round(384.0 * (i // 5)) + 4, round(281.6 * (i % 5 + 1)) - 4, round(384.0 * (i // 5 + 1)) - 4) for i, n in enumerate(['st_penseur', 'st_venus', 'st_david', 'st_victoire', 'st_moai', 'st_liberte', 'st_sphinx', 'st_discobole', 'st_pieta', 'st_nefertiti'])}),   # 03/12 : plantes, Égypte, sculptures (grilles et légendes effacées)
  dict(src='docs/sprites/musee-metaux.png', cells={n: (round(281.6 * (i % 5)), [20, 380][i // 5], round(281.6 * (i % 5 + 1)), [258, 638][i // 5]) for i, n in enumerate(['mt_meteorite', 'mt_pepite', 'mt_argent', 'mt_cuivre', 'mt_bismuth', 'mt_lunargent', 'mt_braisium', 'mt_givrite', 'mt_verdacier', 'mt_orichalque'])})]   # 03/12 : métaux rares (légendes effacées)
# 20/12 : poissons 2 (eau douce), grille 4 × 3 de 288 × 288
LOTS.append(dict(src='docs/sprites/objets-poissons2.jpg', cells={n: (288 * (i % 4), 288 * (i // 4), 288 * (i % 4 + 1), 288 * (i // 4 + 1)) for i, n in enumerate(['tanche', 'perche', 'carpe_koi', 'goujon', 'truite', 'ablette', 'chevesne', 'saumon', 'esturgeon', 'coregone', 'ombre', 'cristivomer'])}))
# 20/12 : poissons 3 (mer), grille 4 × 2 de 336 × 378
LOTS.append(dict(src='docs/sprites/objets-poissons3.jpg', cells={n: (336 * (i % 4), 378 * (i // 4), 336 * (i % 4 + 1), 378 * (i // 4 + 1)) for i, n in enumerate(['bar', 'sole', 'hippocampe', 'merlu', 'cabillaud', 'raie', 'homard', 'espadon'])}))
OUT = 64
import sys
SEUL = sys.argv[1:]   # 20/12 : ne refaire que les planches nommées (sinon toutes)
for lot in LOTS:
    if SEUL and not any(x in lot['src'] for x in SEUL): continue
    im = Image.open(os.path.join(ROOT, lot['src'])).convert('RGB'); A = np.array(im).astype(int)
    for nm, (x0, y0, x1, y1) in lot['cells'].items():
        a = A[y0:y1, x0:x1].copy()
        if nm in lot.get('erase', {}):
            ex0, ey0, ex1, ey1 = lot['erase'][nm]; z = a[ey0 - y0:ey1 - y0, ex0 - x0:ex1 - x0]; lum = z.sum(2) / 3
            cloth = np.median(z[lum > 185].reshape(-1, 3), 0); z[lum < cloth.mean() - 6] = cloth   # tout ce qui est plus sombre que la toile
        near = np.abs(a - 255).sum(2) <= 60
        lab, _ = ndimage.label(near); edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); edge.discard(0)
        bg = np.isin(lab, list(edge))
        if nm in lot.get('holes', ()): bg |= np.abs(a - 255).sum(2) <= 30   # blanc enfermé dans l'objet (trou de la couronne de saucisses…) → transparent
        for _ in range(2): bg |= ndimage.binary_dilation(bg) & ~bg & (a.sum(2) > 600)
        keep = ~bg; keep = ndimage.binary_opening(keep, iterations=1) | (keep & ~bg)
        lab2, n = ndimage.label(keep); big = np.argmax(ndimage.sum(keep, lab2, range(1, n + 1))) + 1 if n else 0
        keep = np.isin(lab2, [i + 1 for i in range(n) if ndimage.sum(keep, lab2, i + 1) > 60])   # écarte les miettes isolées
        o = Image.fromarray(np.dstack([a, keep * 255]).astype('uint8'), 'RGBA'); o = o.crop(o.getbbox())
        k = (OUT - 4) / max(o.size); o = o.resize((max(1, round(o.width * k)), max(1, round(o.height * k))), Image.BOX)
        p = np.array(o); p[..., 3] = np.where(p[..., 3] > 110, 255, 0); o = Image.fromarray(p, 'RGBA')
        c = Image.new('RGBA', (OUT, OUT), (0, 0, 0, 0)); c.paste(o, ((OUT - o.width) // 2, (OUT - o.height) // 2), o)
        c.save(os.path.join(ROOT, 'assets/items', nm + '.png')); print(nm, o.size)
