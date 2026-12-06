# 06/12 (chantier atelier) : aperçu du moteur src/render/perso.js sans navigateur (voir perso-apercu.mjs).
# Usage : python3 -I tools/persos/perso-apercu.py <sortie.png> '<réglages JSON : [[planche, réglage], …]>' [zoom]
import os, sys, json, subprocess, tempfile
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
out, essais = sys.argv[1], json.loads(sys.argv[2]); k = int(sys.argv[3]) if len(sys.argv) > 3 else 4
tmp = os.environ.get('PERSO_BRUT') or tempfile.mkdtemp(); os.makedirs(tmp, exist_ok=True)
for name in {e[0] for e in essais}:
    im = Image.open(os.path.join(ROOT, 'assets/sheets', name + '.webp')).convert('RGBA'); z = Image.open(os.path.join(ROOT, 'assets/sheets', name + '.zones.webp')).convert('RGBA')
    open(os.path.join(tmp, name + '.rgba'), 'wb').write(im.tobytes()); open(os.path.join(tmp, name + '.zones.rgba'), 'wb').write(z.tobytes())
    json.dump({'w': im.size[0], 'h': im.size[1]}, open(os.path.join(tmp, name + '.json'), 'w'))
subprocess.run(['node', os.path.join(ROOT, 'tools/persos/perso-apercu.mjs'), tmp, json.dumps(essais)], check=True, cwd=ROOT)
ims = []
for i in range(len(essais)):
    m = json.load(open(os.path.join(tmp, f'out{i}.json'))); ims.append(Image.frombytes('RGBA', (m['w'], m['h']), open(os.path.join(tmp, f'out{i}.rgba'), 'rb').read()))
W = max(i.size[0] for i in ims); H = sum(i.size[1] for i in ims)
o = Image.new('RGBA', (W, H), (127, 179, 90, 255)); y = 0
for i in ims: o.alpha_composite(i, (0, y)); y += i.size[1]
o.resize((W * k, H * k), Image.NEAREST).save(out)
