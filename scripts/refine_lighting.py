"""Fit residual stage lighting while preserving edge contrast and limiting opacity."""
from fit_lighting import rows,load,loss,np,json,Path
file=Path('src/lib/sceneLighting.json')
rig=json.loads(file.read_text())
v,u=np.mgrid[0:45,0:80]
def refine(slug,i):
 x=load(slug,i,'final')
 y=load(slug,i,'ref')
 fitted=[]
 for a,b in [(50,50),(50,15),(50,85),(10,50),(90,50)]:
  w=np.maximum(0,1-np.hypot(((u+.5)/80-a/100)/.35,((v+.5)/45-b/100)/.42)).astype('f')[:,:,None]
  baseline=loss(x,y)
  best=baseline
  color=[0]*4
  update=x
  mask=w[:,:,0]>.35
  for alpha in [.05,.1,.15,.2]:
   k=w*alpha
   rgb=np.clip(np.rint(np.median(((y-x)/np.maximum(k,.01)+x)[mask],axis=0)),0,255).astype(int).tolist()
   trial=x+k*(np.array(rgb,dtype='f')-x)
   score=loss(trial,y)+alpha*.42
   if score<best:
    best=score
    color=rgb+[alpha]
    update=trial
  fitted.extend(color)
  x=update
 return fitted
for slug in rows:
 for i,pose in enumerate(rig[slug]):
  pose[16:]=refine(slug,i)
 print(slug,flush=True)
file.write_text(json.dumps(rig,separators=(',',':'))+'\n')
