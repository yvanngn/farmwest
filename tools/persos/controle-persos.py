# 06/12 (chantier atelier) : planche de contrôle du moteur src/render/perso.js, SANS navigateur.
# Pour chaque personnage tout prêt (PERSO_MODELES), une série fixe de réglages (couleurs extrêmes, chaque chapeau, barbe,
# coiffure, foulard…) rendue sur la marche (debout face, dos, profil), la hache et la pioche → sorties/controle/<modèle>.png
# Un nouveau personnage ajouté à PERSO_MODELES est contrôlé tout seul.
# Usage : python3 -I tools/persos/controle-persos.py [<modèle> …] [--zoom 3]
import os, sys, json, re, subprocess, tempfile
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MARGE = 8
args = sys.argv[1:]; zoom = 3
if '--zoom' in args: i = args.index('--zoom'); zoom = int(args[i + 1]); del args[i:i + 2]
modeles = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import { PERSO_MODELES } from './src/render/perso.js'; console.log(JSON.stringify(PERSO_MODELES))"], cwd=ROOT, check=True, capture_output=True, text=True).stdout)
src = open(os.path.join(ROOT, 'src/render/sheets.gen.js'), encoding='utf-8').read()

def meta(name):
    m = re.search(name + r': \{ fw: \d+, fh: \d+, sw: (\d+), sh: (\d+), n: (\d+)', src); return int(m.group(1)), int(m.group(2)), int(m.group(3))

def essais(k, M):
    h, parts = M['sexe'] == 'h', M['parties']
    def c(**v): return {p: v[p] for p in v if p in parts}
    L = [
        {},
        {'chapeau': 'cowboy', 'barbe': 'courte' if h else '', 'moustache': h, 'c': c(peau='#f6d2b4', cheveux='#eeeeea', yeux='#3a6ab0', haut='#f4f4f0', dessus='#f0f0ec', manches='#e8e8e4', bas='#f2f2ee', bottes='#ece8e0', chapeau='#f0ece4')},
        {'chapeau': 'bonnet', 'chapeauC': '#2c5a8a', 'barbe': 'longue' if h else '', 'c': c(peau='#5a3422', cheveux='#141414', yeux='#2a2a2a', haut='#1a1a1c', dessus='#18181a', manches='#202022', bas='#141416', bottes='#101010', chapeau='#151515')},
        {'chapeau': 'paille', 'coiffure': 'longue', 'foulard': True, 'c': c(cheveux='#e8c860', peau='#e0a878', haut='#c0392b', dessus='#2f7a5a', bas='#3a4a8a')},
        {'chapeau': 'bandana', 'coiffure': 'queue', 'rousseur': True, 'ceinture': True, 'c': c(cheveux='#b8482a', peau='#f4c8a0', manches='#a8343c', bottes='#7a5a3a', chapeau='#7a2a8a')},
        {'coiffure': 'chignon', 'barbe': 'courte' if h else '', 'barbeC': '#8a8a8a', 'c': c(cheveux='#7a7a7a', haut='#e0b030', dessus='#8a3aa8', bas='#2c2c32')},
        {'chapeau': 'cowboy', 'coiffure': 'longue', 'bas': 'pantalon', 'ceinture': True, 'foulard': True, 'foulardC': '#3a5a9a', 'c': c(cheveux='#5a3a22', haut='#4a8a3a', bas='#6a4a2a')},
        {'chapeau': 'bonnet', 'coiffure': 'chignon', 'moustache': h, 'c': c(cheveux='#d8a850')},
    ]
    return [dict(e, base=k) for e in L]

def main():
    out = os.path.join(ROOT, 'sorties/controle'); os.makedirs(out, exist_ok=True); tmp = tempfile.mkdtemp()
    for k in args or list(modeles):
        noms = [f'hero_{k}_n', f'hero_{k}_axe', f'hero_{k}_pick']
        for name in noms:
            im = Image.open(os.path.join(ROOT, 'assets/sheets', name + '.webp')).convert('RGBA'); z = Image.open(os.path.join(ROOT, 'assets/sheets', name + '.zones.webp')).convert('RGBA')
            open(os.path.join(tmp, name + '.rgba'), 'wb').write(im.tobytes()); open(os.path.join(tmp, name + '.zones.rgba'), 'wb').write(z.tobytes())
            json.dump({'w': im.size[0], 'h': im.size[1]}, open(os.path.join(tmp, name + '.json'), 'w'))
        E = essais(k, modeles[k]); job = [[n, e] for e in E for n in noms]
        subprocess.run(['node', os.path.join(ROOT, 'tools/persos/perso-apercu.mjs'), tmp, json.dumps(job)], check=True, cwd=ROOT)
        lignes = []
        for i in range(len(E)):
            cases = []
            for j, name in enumerate(noms):
                sw, sh, n = meta(name); m = json.load(open(os.path.join(tmp, f'out{i * 3 + j}.json')))
                im = Image.frombytes('RGBA', (m['w'], m['h']), open(os.path.join(tmp, f'out{i * 3 + j}.rgba'), 'rb').read()); H = sh + MARGE
                sel = [(4, 0), (4, 1), (4, 2), (1, 0)] if j == 0 else [(0, 0), (1, 0), (2, 0), (1, 1), (1, 2)]
                for cx, cy in sel: cases.append(im.crop((cx * sw, cy * H, cx * sw + sw, cy * H + H)))
            lignes.append(cases)
        W = sum(c.size[0] + 2 for c in lignes[0]); Hh = max(c.size[1] for c in lignes[0]) + 2
        o = Image.new('RGBA', (W, Hh * len(lignes)), (127, 179, 90, 255))
        for r, cases in enumerate(lignes):
            x = 0
            for c in cases: o.alpha_composite(c, (x, r * Hh + Hh - 2 - c.size[1])); x += c.size[0] + 2
        o.resize((o.size[0] * zoom, o.size[1] * zoom), Image.NEAREST).save(os.path.join(out, f'{k}.png')); print(k, o.size)

if __name__ == '__main__': main()
