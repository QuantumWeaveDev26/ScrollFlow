from fit_lighting import rows,folder,Image,json,np,Path
file=Path("src/lib/sceneLighting.json")
rig=json.loads(file.read_text())
scores=[]
report=[]
for slug in rows:
 changes=[]
 for i in range(13):
  ref,old,new=[np.asarray(Image.open(folder/f"{slug}-{i}-{kind}.png").convert('RGB'),dtype='f') for kind in ['ref','final','refined']]
  a,b=[float(np.abs(x-ref).mean()) for x in (old,new)]
  if b>=a:
   rig[slug][i][16:]=[0]*20
   b=a
  changes.append((a,b))
  report.append((slug,i,a,b))
 scores.append(np.mean(changes,axis=0))
print('template improvements',sum(b<a for a,b in scores),'mean',np.mean(scores,axis=0),'poses',sum(b<a for _,_,a,b in report))
Path('data/fill-scores.json').write_text(json.dumps(report))
file.write_text(json.dumps(rig,separators=(',',':'))+'\n')
