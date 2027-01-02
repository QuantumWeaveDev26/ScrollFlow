"""Fit existing stage lights, then gate each pose against fresh Chrome captures."""
import json, os, subprocess, sys, shutil
from pathlib import Path
from functools import lru_cache
import numpy as np
from fit_refined import propose,write_camera
from PIL import Image
import re
from fit_lighting import rows, load, loss, folder

rig = Path("src/lib/sceneLighting.json")
y,x=np.mgrid[0:45,0:80]
centres=[(20,22),(80,22),(20,78),(80,78),(50,50),(50,15),(50,85),(10,50),(90,50)]
weights=np.stack([np.maximum(0,1-np.hypot(((x+.5)/80-a/100)/(.68 if i<4 else .35),((y+.5)/45-b/100)/(.69 if i<4 else .42))) for i,(a,b) in enumerate(centres)],axis=-1).reshape(-1,9).astype('f')
def fit(pose, image, target):
    # Solve for changes to premultiplied light colours and opacity.
    # Recompute transmission through the overlapping lights for each trial.
    src=image.reshape(-1,3)
    ref=target.reshape(-1,3)
    prev=np.array(pose,dtype='f').reshape(9,4)
    rgb=prev[:,:3]
    alpha=prev[:,3]
    def light(a,c):
        transmission=np.cumprod((1-weights*a)[:,::-1],axis=1)[:,::-1]
        matrix=weights*np.column_stack([transmission[:,1:],np.ones(len(src),dtype='f')])
        return transmission[:,0,None],matrix,c*a[:,None]
    tr,w,v=light(alpha,rgb)
    base=np.clip((src-w@v)/tr,0,255)
    offset=src-(base*tr+w@v)
    current=src
    best=loss(image,target)
    result=pose
    for _ in range(3):
        delta=ref-current
        # Prefer flat regions over edges of objects, text and buttons.
        robust=1/np.sqrt(1+(delta/42)**2)
        updates=[]
        for channel in range(3):
            A=np.column_stack([w,-w*base[:,channel,None]/255])
            B=A.T*robust[:,channel]
            updates.append(np.linalg.solve(B@A+np.eye(18)*2,B@delta[:,channel]))
        adj=np.array(updates).T
        candidate=np.clip(v+adj[:9],0,255)
        strength=np.clip(np.maximum(candidate.max(axis=1)/255,alpha+adj[9:].mean(axis=1)/255),0,[.30]*4+[.20]*5)
        strength=np.round(strength,3)
        c=np.rint(np.clip(candidate/np.maximum(.001,strength[:,None]),0,255))
        tr,w,v=light(strength,c)
        current=np.clip(base*tr+w@v+offset,0,255)
        score=loss(current.reshape(image.shape),target)+.10*np.abs(strength-prev[:,3]).sum()
        if score<best-.01:
            result=[z for row,k in zip(c,strength) for z in [*map(int,row),round(float(k),3)]]
            best=score
        alpha=strength
    return result
def run(*args):
    subprocess.run(args,check=True)
def render(stage):
    run(shutil.which("npm.cmd" if os.name=="nt" else "npm"),"run","build")
    cmd=["node","scripts/capture-lighting.cjs",stage]
    attempt=subprocess.run(cmd,capture_output=True,text=True)
    if attempt.returncode:
        bad=[line.split()[1] for line in attempt.stderr.splitlines() if line.startswith("FAIL ")]
        if not bad or len(bad)+attempt.stdout.count("OK ")!=len(rows):
            raise RuntimeError(attempt.stderr[-1000:] or attempt.stdout[-1000:])
        for slug in bad: run(*cmd,slug)
@lru_cache(maxsize=5000)
def metric(slug,j,stage):
    def full(kind):
        with Image.open(folder/f"{slug}-{j}-{kind}.png") as im:
            return np.asarray(im.convert('RGB'),dtype='f')
    return loss(load(slug,j,stage),load(slug,j,'ref')),np.abs(full(stage)-full('ref')).mean()
def main():
    camera=Path("src/lib/sceneCorrections.json")
    camera_source=camera.read_bytes()
    original_camera=json.loads(camera_source)
    next_camera=json.loads(camera_source)
    source=rig.read_bytes()
    before=json.loads(source)
    after=json.loads(source)
    baseline=sys.argv[1] if len(sys.argv)>1 else "before-fit"
    if not re.fullmatch(r"[A-Za-z0-9_-]+",baseline): raise ValueError("Invalid stage")
    if baseline in ("proposal","verified","ref","trial"): raise ValueError("Reserved stage")
    for slug in rows:
        for j in range(13):
            if not (folder/f"{slug}-{j}-ref.png").is_file():
                raise FileNotFoundError(f"Missing reference: {slug} at pose {j}. See VISUAL-CORRECTION.md")
    if len(sys.argv)==1: render(baseline)
    for slug in rows:
        for j in range(13):
            image,ref=load(slug,j,baseline),load(slug,j,"ref")
            after[slug][j]=fit(before[slug][j],image,ref)
            if slug in next_camera:
                frame=next_camera[slug][j]
                propose(frame,image,ref)
                for key,limit in [(0,.1),(1,.1),(2,.18),(11,.3)]:
                    if len(frame)>key: frame[key]=max(-limit,min(limit,frame[key]))
    def write(data):
        write_camera(camera,next_camera)
        rig.write_text(json.dumps(data,separators=(',',':'))+'\n')
    try:
        write(after)
        render("proposal")
        for step in range(3):
            if step==2: metric.cache_clear()
            stage="proposal" if step==0 else "verified"
            rejected=0
            for slug in rows:
                for j in range(13):
                    old,raw=metric(slug,j,baseline)
                    new,actual=metric(slug,j,stage)
                    moved=slug in next_camera and next_camera[slug][j]!=original_camera[slug][j]
                    if (moved or after[slug][j]!=before[slug][j]) and (new>=old-.005 or actual>raw):
                        if moved: next_camera[slug][j]=original_camera[slug][j]
                        after[slug][j]=before[slug][j]
                        rejected+=1
                    elif new>old+.02 or actual>raw+.02:
                        raise RuntimeError(f"Unstable capture {slug} {j}")
            print("Rejected",rejected,flush=True)
            if not rejected and step: break
            write(after)
            render("verified")
        else: raise RuntimeError("Verification failed")
        run(sys.executable,"-B","scripts/review_lighting.py","verified",baseline)
    except BaseException:
        camera.write_bytes(camera_source)
        rig.write_bytes(source)
        raise
if __name__=="__main__": main()
