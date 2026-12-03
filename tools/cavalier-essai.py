# Cavalier : tout est ramené à l'échelle du jeu (fw/fh de sheets.js), ancré sur la selle et la taille du héros.
import numpy as np, colorsys, json, sys
from PIL import Image
D='/tmp/claude-0/-home-claude/321c2fb6-8420-57b6-bdd7-a623f32a5537/scratchpad'
HEROES={'hero_h_n':(27,42,31,48),'hero_f_n':(32,42,36,48),'hero_hv_n':(24,44,27,49),'hero_fm_n':(22,40,27,49)}
ADJ={'hero_h_n': {'dy': 1, 'waist': .74}, 'hero_f_n': {'dy': 1, 'waist': .74}, 'hero_hv_n': {'waist': .70}, 'hero_fm_n': {'waist': .70}}   # réglages au cas par cas (03/12 : héros et héroïne classiques remontés)
if len(sys.argv)>1: ADJ.update(json.loads(sys.argv[1]))
HORSE_H=40   # hauteur du cheval monté, en pixels du jeu (le héros fait ~42)
src=Image.open('docs/sprites/jambes-cavalier.jpg').convert('RGB'); a=np.array(src).astype(int); m=a.min(axis=2)<200
rg=Image.fromarray(np.dstack([a,np.where(m,255,0)]).astype('uint8'),'RGBA'); W0=src.width
def recolor(im):
  b=np.array(im).astype(float)
  for y in range(b.shape[0]):
    for x in range(b.shape[1]):
      r,g,bl,al=b[y,x]
      if al==0: continue
      v=(r+g+bl)/3
      if v<45: continue
      b[y,x,:3]=np.array(colorsys.hsv_to_rgb(.6,.45,min(1,v/255*.85)) if v>100 else colorsys.hsv_to_rgb(.06,.55,v/255*.9))*255
  return Image.fromarray(b.astype('uint8'),'RGBA')
crop=lambda p:p.crop(p.getbbox())
LEG=[crop(recolor(rg.crop((0,0,int(W0*.35),src.height)))), crop(recolor(rg.crop((int(W0*.36),0,int(W0*.71),src.height)))), crop(recolor(rg.crop((int(W0*.8),0,W0,src.height))))]
def fit(im,h): t=h/im.height; return im.resize((max(1,round(im.width*t)),max(1,round(h))),Image.NEAREST)
hor=Image.open('assets/sprites/ani_horse.png').convert('RGBA')
def horse(row):
  c=crop(hor.crop((0,row*42,63,(row+1)*42))); return fit(c,HORSE_H if row==2 else HORSE_H*1.05)
SADDLE={0:(.5,.09),1:(.5,.26),2:(.60,.30)}   # position de la selle dans le cheval (x, y en fraction)
def rider(name, row):
  fw,fh,sw,sh=HEROES[name]; A=ADJ.get(name,{})
  h=Image.open(f'assets/sprites/{name}.png').convert('RGBA')
  cell=crop(h.crop((0,row*sh,sw,(row+1)*sh))); cell=fit(cell, cell.height*fh/sh)   # à l'échelle du jeu
  waist=round(cell.height*A.get('waist',.66)); torso=cell.crop((0,0,cell.width,waist))
  ho=horse(row); can=Image.new('RGBA',(90,80)); ox=(90-ho.width)//2; oy=80-ho.height-2
  sx,sy=SADDLE[row]; seatX=ox+round(ho.width*sx); seatY=oy+round(ho.height*sy)
  tx=seatX-torso.width//2+(A.get('dx',0) if row==2 else 0); ty=seatY-torso.height+A.get('dy',2)
  legs=Image.new('RGBA',can.size); LH=cell.height*.42
  if row==2:
    p=fit(LEG[2],LH*1.15); legs.alpha_composite(p,(seatX-p.width//2-1,seatY-3))
  else:
    pl=LEG[row]; w=pl.width; L=crop(pl.crop((0,0,w//2,pl.height)).rotate(55,expand=True,resample=Image.NEAREST)); R=crop(pl.crop((w//2,0,w,pl.height)).rotate(-55,expand=True,resample=Image.NEAREST))
    L=fit(L,LH); R=fit(R,LH); hb=ho.getbbox(); half=torso.width*.32
    ly=seatY-2+(round(ho.height*.23) if row==0 else 0); legs.alpha_composite(L,(round(seatX-half-L.width+3),ly)); legs.alpha_composite(R,(round(seatX+half-3),ly))
  bg=Image.new('RGBA',can.size,(90,140,70,255))
  if row==0: bg.alpha_composite(torso,(tx,ty)); bg.alpha_composite(ho,(ox,oy)); bg.alpha_composite(legs)
  else: bg.alpha_composite(ho,(ox,oy)); bg.alpha_composite(legs); bg.alpha_composite(torso,(tx,ty))
  # repère : le héros debout à côté, pour l'échelle
  return bg
names=list(HEROES)
o=Image.new('RGBA',(4*90+30,len(names)*80),(90,140,70,255))
for j,n in enumerate(names):
  fw,fh,sw,sh=HEROES[n]; h=Image.open(f'assets/sprites/{n}.png').convert('RGBA'); st=crop(h.crop((0,0,sw,sh))); st=fit(st,st.height*fh/sh)
  o.alpha_composite(st,(5,j*80+80-st.height-2))
  for i,row in enumerate([0,1,2]): o.alpha_composite(rider(n,row),(30+i*90+20,j*80))
o.resize((o.width*4,o.height*4),Image.NEAREST).save(D+'/cavaliers.png')
