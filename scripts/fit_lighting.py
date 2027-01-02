import json, numpy as np
from pathlib import Path
from PIL import Image
folder=Path("data/lighting")
rows=["sprig"]+[r["slug"] for r in json.load(open("data/scenes.json"))]
def load(slug,j,kind):
 return np.asarray(Image.open(folder/f"{slug}-{j}-{kind}.png").convert("RGB").resize((80,45),Image.Resampling.LANCZOS),dtype=np.float32)
def loss(x,y):
 return np.abs(x-y).mean()+.3*np.abs(np.abs(np.diff(x,axis=1))-np.abs(np.diff(y,axis=1))).mean()
def fit(x,y):
 out=[]
 v,u=np.mgrid[0:45,0:80]
 for a,b in [(20,22),(80,22),(20,78),(80,78)]:
  w=np.maximum(0,1-np.hypot(((u+.5)/80-a/100)/.68,((v+.5)/45-b/100)/.69)).astype('f')[:,:,None]
  c=loss(x,y)
  best=[0,0,0,0]
  updated=x
  mask=w[:,:,0]>.28
  for alpha in [.06,.12,.18,.24,.3]:
   blend=alpha*w
   rgb=np.clip(np.rint(np.median(((y-x)/np.maximum(.01,blend)+x)[mask],axis=0)),0,255).astype(int).tolist()
   trial=x+blend*(np.array(rgb,dtype='f')-x)
   err=loss(trial,y)+alpha*.8
   if err<c:
    c=err
    best=rgb+[alpha]
    updated=trial
  x=updated
  out+=best
 return out
if __name__=='__main__':
 result={}
 for slug in rows:
  result[slug]=[fit(load(slug,j,'base'),load(slug,j,'ref')) for j in range(13)]
 Path('src/lib/sceneLighting.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
