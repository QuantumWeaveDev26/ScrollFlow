from fit_lighting import Path,json,np,load,loss
import itertools,sys
file=Path('src/lib/sceneCorrections.json')
rig=json.loads(file.read_text())
backup=Path('data/camera-before.json')
if len(sys.argv)==1: backup.write_text(file.read_text())
old=json.loads(backup.read_text())
v,u=np.mgrid[0:45,0:80]
for slug,poses in rig.items():
 for j,pose in enumerate(poses):
  x,y=load(slug,j,'current'),load(slug,j,'ref')
  if len(sys.argv)>1:
   if loss(load(slug,j,sys.argv[1]),y)>=loss(x,y): poses[j]=old[slug][j]
   continue
  if slug=='heliotrope':
   pose[:3]=[0,0,0]
   continue
  best=loss(x,y)
  for dx,dy,z in itertools.product([0,-1,1,-2,2],[0,-1,1],[0,-.04,.04]):
   srcx=np.rint((u-39.5-dx)/(1+z)+39.5).astype(int).clip(0,79)
   srcy=np.rint((v-22-dy)/(1+z)+22).astype(int).clip(0,44)
   score=loss(x[srcy,srcx],y)+.06*(abs(dx)+abs(dy)+abs(z)*20)
   if score<best:
    best=score
    pose[:3]=[round(a+b,5) for a,b in zip(old[slug][j],[dx/80,dy/45,z])]
file.write_text("{\n"+",\n".join(' "' + slug + '": [\n'+",\n".join("  "+json.dumps(p,separators=(",",":")) for p in poses)+"\n ]" for slug,poses in rig.items())+"\n}\n")
