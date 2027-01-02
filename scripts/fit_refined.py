from fit_lighting import Path,json,np,load,loss
import sys
v,u=np.mgrid[0:45,0:80].astype("f")

def propose(pose,x,y):
  best=loss(x,y)
  state=np.zeros(4)
  for k,step in [(3,.022),(0,.004),(1,.007),(2,.011)]:
   start=state.copy()
   for sign in [-1,1,-2,2]:
    s=start.copy()
    s[k]+=step*sign
    dx,dy,z,e=s
    a=((u-39.5-dx*80)/(1+z)+39.5).clip(0,78.999)
    b=((v-22-dy*45)/(1+z)+22).clip(0,43.999)
    i=a.astype(int);m=b.astype(int)
    r=(a-i)[:,:,None].astype('f');t=(b-m)[:,:,None].astype('f')
    trial=(x[m,i]*(1-r)+x[m,i+1]*r)*(1-t)+(x[m+1,i]*(1-r)+x[m+1,i+1]*r)*t
    score=loss(np.clip(trial*(1+e),0,255),y)+.7*np.abs(s).sum()
    if score<best: best,state=score,s
  if state.any():
   if len(pose)==11:pose.append(0)
   for k,d in zip([0,1,2,11],state):pose[k]=round(float(pose[k]+d),5)
  return pose

def write_camera(file,rig):
  file.write_text("{\n"+",\n".join(' "' + slug + '": [\n'+",\n".join("  "+json.dumps(p,separators=(",",":")) for p in poses)+"\n ]" for slug,poses in rig.items())+"\n}\n")


if __name__=="__main__":
    file=Path("src/lib/sceneCorrections.json")
    rig=json.loads(file.read_text())
    backup=Path("data/zoom-camera.json")
    if len(sys.argv)==1: backup.write_text(file.read_text())
    old=json.loads(backup.read_text())
    for slug,poses in rig.items():
        for j,pose in enumerate(poses):
            x,y=load(slug,j,"zoom"),load(slug,j,"ref")
            if len(sys.argv)==1: propose(pose,x,y)
            elif loss(load(slug,j,sys.argv[1]),y)>=loss(x,y): poses[j]=old[slug][j]
    write_camera(file,rig)
