#!/usr/bin/env python3
# 27/11 : trot du cheval de la diligence (profil gauche) calculé par squelette (outil Trotteur, tools/trotteur-core.cjs)
# au lieu des 2 poses Gemini. Lancer : python3 -I tools/diligence-trot.py
# Entrée : assets/decors/diligence_gauche.png (case 1). Sorties :
#   assets/decors/diligence_caisse.png : la case 1 sans le cheval (caisse, cocher, timon)
#   assets/decors/diligence_trot.png   : 8 images de trot du cheval, côte à côte (marge PAD autour du cheval)
import collections, json, os, subprocess, sys, tempfile
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'assets', 'decors')
CELL, CUT = 432, (0, 95, 200, 253)        # zone du cheval dans la case 1
PAD, N = 12, 8                            # src/render/decors.js : COACH_HPAD, COACH_HFRAMES
cell = Image.open(os.path.join(D, 'diligence_gauche.png')).convert('RGBA').crop((0, 0, CELL, 253))
# --- cheval seul : la plus grande tache dans la zone, sans le bas de la caisse ---
h = cell.crop(CUT); px = h.load(); W, H = h.size
for y in range(H):
    for x in range(W):
        if (x >= 135 and y < 42) or x >= 198: px[x, y] = (0, 0, 0, 0)
seen, best = set(), []
for sx in range(W):
    for sy in range(H):
        if px[sx, sy][3] and (sx, sy) not in seen:
            q, comp = collections.deque([(sx, sy)]), []; seen.add((sx, sy))
            while q:
                x, y = q.popleft(); comp.append((x, y))
                for a, b in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):
                    if 0 <= a < W and 0 <= b < H and (a, b) not in seen and px[a, b][3]: seen.add((a, b)); q.append((a, b))
            if len(comp) > len(best): best = comp
keep = set(best)
for y in range(H):
    for x in range(W):
        if (x, y) not in keep: px[x, y] = (0, 0, 0, 0)
bb = h.getbbox(); horse = h.crop(bb); ox, oy = CUT[0] + bb[0], CUT[1] + bb[1]
assert (ox, oy) == (1, 107), (ox, oy)     # COACH_HORSE dans decors.js
# --- caisse : la case sans le cheval ---
cp, hp = cell.load(), horse.load()
for y in range(horse.height):
    for x in range(horse.width):
        if hp[x, y][3]:
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    X, Y = x + ox + dx, y + oy + dy
                    if 0 <= X < CELL and Y < 253 and not (X >= 135 and Y < 137): cp[X, Y] = (0, 0, 0, 0)
for y in range(101, 253):
    for x in range(135): cp[x, y] = (0, 0, 0, 0)
cell.save(os.path.join(D, 'diligence_caisse.png'))
# --- trot par squelette (mêmes réglages que Trotteur : trot, 8 images) ---
with tempfile.TemporaryDirectory() as t:
    js = os.path.join(t, 'run.cjs'); inp = os.path.join(t, 'in.json'); out = os.path.join(t, 'out.json')
    json.dump({'w': horse.width, 'h': horse.height, 'd': list(horse.tobytes())}, open(inp, 'w'))
    open(js, 'w').write(f"""const C=require({json.dumps(os.path.join(ROOT,'tools','trotteur-core.cjs'))}),fs=require('fs');
const S=JSON.parse(fs.readFileSync({json.dumps(inp)})),T=C.TEMPLATES.cheval,d=Uint8ClampedArray.from(S.d);
const j=C.fitRig(T,S.w,S.h,d,true),o=C.computeSkin(T.bones,S.w,S.h,d,j,null),dl=C.dilate(T.bones,S.w,S.h,d,o,2),A=T.anims.trot,P={{}};
for(const k in A.params)P[k]=A.params[k][0];const fr=[];
for(let i=0;i<{N};i++){{const r=C.renderFrame({{bones:T.bones,W:S.w,H:S.h,d,joints:j,owner:o,dil:dl}},C.frameAt(A,i,{N},P),{PAD});fr.push({{w:r.w,h:r.h,d:Array.from(r.data)}});}}
fs.writeFileSync({json.dumps(out)},JSON.stringify(fr));""")
    subprocess.run(['node', js], check=True)
    fr = json.load(open(out))
fw, fh = fr[0]['w'], fr[0]['h']
sheet = Image.new('RGBA', (fw * N, fh))
for i, f in enumerate(fr): sheet.paste(Image.frombytes('RGBA', (fw, fh), bytes(f['d'])), (i * fw, 0))
sheet.save(os.path.join(D, 'diligence_trot.png'))
print('diligence_trot.png', sheet.size, '· diligence_caisse.png', cell.size)
