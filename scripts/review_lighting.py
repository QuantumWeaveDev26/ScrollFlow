import json,sys
from fit_lighting import rows,load,loss,folder,Path
import re
stage=sys.argv[1]
baseline=sys.argv[2] if len(sys.argv)>2 else 'base'
if not all(re.fullmatch("[A-Za-z0-9_-]+",name) for name in [baseline,stage]):
 raise ValueError("Invalid capture stage")
lights=Path('src/lib/sceneLighting.json')
keys=json.loads(lights.read_text())
report=[]
for slug in rows:
 scores=[]
 for j in range(13):
  ref=load(slug,j,"ref")
  before=float(loss(load(slug,j,baseline),ref))
  after=float(loss(load(slug,j,stage),ref))
  scores.append([before,after])
  if stage=='trial' and after>before-.03:
   keys[slug][j]=[0]*16
 a,b=[sum(x[i] for x in scores)/len(scores) for i in [0,1]]
 report.append(dict(slug=slug,before=a,after=b,delta=b-a,poses=scores))
if stage=='trial':lights.write_text(json.dumps(keys,separators=(',',':'))+'\n')
print("Mean",*[round(sum(r[k] for r in report)/51,3) for k in ('before','after')],"improved",sum(r['delta']<0 for r in report))
print([(r['slug'],round(r['delta'],3)) for r in sorted(report,key=lambda x:-x['delta'])[:8]])
print([(r['slug'],round(r['delta'],3)) for r in report if r['slug'] in ['sprig','ora','somata','knitwear']])
(folder/(stage+'.json')).write_text(json.dumps(report))
(folder/(stage+'.html')).write_text("""<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>ScrollFlow | Matched poses</title>
<style>body{background:#0b111a;color:#eef3fa;max-width:1250px;margin:4vw auto;padding:16px;font:16px/1.55 system-ui}figure{margin:0}section{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}img{width:100%}select,button{font:inherit;padding:.6em;border-radius:10px;color:inherit;background:#18293e}input{width:100%;accent-color:aquamarine}p{color:#bcccdc}@media(max-width:650px){section{grid-template-columns:1fr}}</style>
<h1>ScrollFlow / 51 scenes</h1>
<p>Scrub through 13 matched positions. The first view is a recording sample or WebP frame. The two browser captures use the same viewport. Lower colour and edge error is better. Scores are measured on calibration views, not a percentage match.</p>
<select aria-label="Template"></select> <button>Play</button> <button id="peak">Largest difference</button> <button id="diff" aria-pressed="false">Show difference</button><p id=stats></p>
<section><figure>Reference<img></figure><figure>Previous render<img></figure><figure><span id="caption">Updated scene</span><div style="isolation:isolate;position:relative"><img><img id="overlay" hidden style="position:absolute;inset:0;mix-blend-mode:difference"></div></figure></section>
<input type=range value=0 min=0 max=12 aria-label="Timeline"><script>
const data="""+json.dumps(report)+""",stage='"""+stage+"""',select=document.querySelector('select'),range=document.querySelector('input'),button=document.querySelector('button');
const overlay=document.querySelector("#overlay"),diff=document.querySelector("#diff");
diff.onclick=()=>{
  overlay.hidden=!overlay.hidden;
  diff.setAttribute("aria-pressed",String(!overlay.hidden));
  document.querySelector("#caption").textContent=overlay.hidden?"Updated scene":"Absolute RGB difference";
  diff.textContent=overlay.hidden?"Show difference":"Show render";
};
document.querySelector("#peak").onclick=()=>{
  if(t)button.click();
  const scores=data[select.selectedIndex].poses.map(p=>p[1]);
  range.value=scores.indexOf(Math.max(...scores));
  show();
};
data.forEach(r=>select.add(new Option(r.slug,r.slug)));
function show(){const row=data[select.selectedIndex],j=+range.value;document.querySelectorAll('img').forEach((e,i)=>e.src=row.slug+'-'+j+'-'+['ref','"""+baseline+"""',stage,'ref'][i]+'.png');document.querySelector('#stats').textContent=Math.round(j/12*100)+'% scroll · Scene mean error '+row.before.toFixed(2)+' → '+row.after.toFixed(2)+' · Current pose '+row.poses[j].map(n=>n.toFixed(2)).join(' → ')}
select.onchange=range.oninput=show;let t;button.onclick=()=>{if(t){clearInterval(t);t=null;button.textContent='Play'}else{button.textContent='Pause';t=setInterval(()=>{range.value=(+range.value+1)%13;show()},650)}};show()</script>""",encoding='utf8')
