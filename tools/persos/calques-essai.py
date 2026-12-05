from PIL import Image
import numpy as np
def cells(a, mask, nr=3, nc=5, g=8):
    cols=np.where(mask.any(0))[0]; rows=np.where(mask.any(1))[0]
    def runs(ix,gap):
        r=[];s=p=ix[0]
        for i in ix[1:]:
            if i>p+gap: r.append((s,p)); s=i
            p=i
        r.append((s,p)); return r
    rr=runs(rows,g); out=[]
    for (y0,y1) in rr[:nr]:
        sub=mask[y0:y1+1]; cc=runs(np.where(sub.any(0))[0],8)
        out.append([(x0,y0,x1,y1) for (x0,x1) in cc[:nc]])
    return out
B=np.asarray(Image.open('docs/sprites/calques/base-chauve.jpg').convert('RGB')).astype(int)
Hh=np.asarray(Image.open('docs/sprites/calques/cheveux-bataille.jpg').convert('RGB')).astype(int)
bm=B.min(2)<200
green=(abs(Hh[:,:,0]-46)<40)&(abs(Hh[:,:,1]-139)<45)&(abs(Hh[:,:,2]-46)<40)
hm=~green
bc=cells(B,bm,g=3); hc=cells(Hh,hm)
print([len(r) for r in bc],[len(r) for r in hc])
out=Image.new('RGB',(5*200,3*360),'white')
for r in range(3):
  for c in range(5):
    x0,y0,x1,y1=bc[r][c]; cell=B[y0:y1+1,x0:x1+1].copy(); cm=bm[y0:y1+1,x0:x1+1]
    # tête : lignes du haut ; centre et largeur de la tête
    top=np.where(cm.any(1))[0][0]; head=cm[top:top+int((y1-y0)*.38)]
    hx=np.where(head.any(0))[0]; hcx=(hx[0]+hx[-1])/2; hw=hx[-1]-hx[0]
    X0,Y0,X1,Y1=hc[r][c]; hair=Hh[Y0:Y1+1,X0:X1+1]; hmask=hm[Y0:Y1+1,X0:X1+1]
    # échelle : largeur des cheveux ≈ largeur de la tête + 2 px du jeu (~14 px ici)
    s=(hw+10)/hair.shape[1] if r<2 else (hw+8)/hair.shape[1]
    hi=Image.fromarray(hair.astype('uint8')).resize((max(1,round(hair.shape[1]*s)),max(1,round(hair.shape[0]*s))),Image.NEAREST)
    mi=Image.fromarray((hmask*255).astype('uint8')).resize(hi.size,Image.NEAREST)
    ci=Image.fromarray(cell.astype('uint8'))
    ox=int(hcx-hi.width/2) + (0 if r<2 else -4); oy=top-int(hi.height*.08)
    ci.paste(hi,(ox,oy),mi)
    out.paste(ci.resize((ci.width*200//200, ci.height)), (c*200+(200-ci.width)//2, r*360+(360-ci.height)//2))
out=out.resize((out.width//2,out.height//2),Image.NEAREST); out.save('/tmp/claude-0/s/677431183373/scratchpad/compo.png')
