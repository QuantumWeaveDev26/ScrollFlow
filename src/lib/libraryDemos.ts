// Standalone documents shared by thumbnails, interactive previews and exports.
const base = `
*{box-sizing:border-box}body{margin:0;font:15px/1.45 Arial,sans-serif;color:#e8ecef;background:#101319;letter-spacing:-.02em}main{padding:5%;max-width:1150px;margin:auto}header,.row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}header{padding-bottom:18px;border-bottom:1px solid #8885;margin-bottom:24px}h1,h2,p{margin:0}h1{font-size:clamp(32px,5vw,64px);letter-spacing:-.06em;line-height:1.04;margin:12px 0 22px}h2{font-size:24px;letter-spacing:-.04em}small,code{font:12px monospace;text-transform:uppercase;letter-spacing:.08em}button,input,select,textarea{font:inherit;color:inherit;background:transparent;border:1px solid #8887;padding:10px 15px;border-radius:8px;max-width:100%}button{cursor:pointer}button:hover,button[aria-pressed=true]{background:var(--key,#beff9c);color:#14151a}a{color:inherit}article{border:1px solid #8885;border-radius:16px;padding:22px;min-width:0}svg{display:block;width:100%}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.split{display:grid;grid-template-columns:1fr 1.15fr;gap:24px}strong{display:block;font-size:32px;letter-spacing:-.05em}label{display:grid;gap:6px}form{display:grid;gap:14px}output{display:block}button:focus-visible,a:focus-visible{outline:3px solid #479bf4} @media(max-width:580px){.split,.grid{grid-template-columns:1fr}article{padding:14px}main{padding:20px}header{padding-top:18px}}
`;
const trend =
  '<svg viewBox="0 0 680 148" aria-label="Revenue trend"><defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#428965" stop-opacity=".45"/><stop offset="1" stop-color="#428965" stop-opacity="0"/></linearGradient></defs><path d="M0 125 Q70 112 97 81 T175 90 T280 61 T399 72 T510 45 T600 44 L680 8 V148 H0" fill="url(#wash)"/><path id="curve" d="M0 125 Q70 112 97 81 T175 90 T280 61 T399 72 T510 45 T600 44 L680 8" fill="none" stroke="#21805c" stroke-width="4"/></svg>';
const demos: Record<string, [string, string, string]> = {
  tell: [
    `body{background:#f4f3ed;color:#202f26;--key:#c4edac}article{background:white;border:0}header b{font: bold 32px Georgia}h1{font-family:Georgia;font-weight:400}.grid{margin-bottom:12px}.grid article:first-child{background:#1b4739;color:white}`,
    `<header><b>Tell.</b><small>Studio / Analytics</small><span>● &nbsp; North Studio</span></header><div class="row"><h1>Overview</h1><select aria-label="Period"><option>Last 7 days</option><option>Last 30 days</option></select></div><div class="grid"><article>Revenue<strong>$24,860</strong></article><article>Visitors<strong>8,412</strong></article><article>Orders<strong>386</strong></article></div><article><div class="row"><h2>Revenue trend</h2><small>USD</small></div>${trend}</article>`,
    `document.querySelector("select").onchange=function(){const long=this.selectedIndex;document.querySelectorAll('strong').forEach((el,i)=>el.textContent=(long?['$96,170','31,503','1,463']:['$24,860','8,412','386'])[i]);document.querySelector('#curve').setAttribute('transform',long?'translate(0,18) scale(1,.73)':'');document.querySelector('#wash').closest('svg').querySelector('path').style.opacity=long?0:1}`,
  ],
  kopje: [
    `body{background:#191816;color:#eee8df;--key:#ff983e;font-family:monospace}b,i{color:#ff983e}button{border-radius:40px;padding:6px 14px}.node{display:grid;grid-template-columns:2fr 1.5fr 2fr 1fr;gap:10px;align-items:center;border-bottom:1px solid #52504c;padding:17px 0}.node[hidden]{display:none}meter{width:100%;accent-color:#f90}section{margin-top:18px}h1{font-family:Arial} @media(max-width:500px){.node{font-size:12px;grid-template-columns:1.4fr 1fr 1fr}.node meter{display:none}}`,
    `<header><b>▤ KOPJE / OPS</b><small>Cluster 04 · Mumbai</small></header><h1>Fleet telemetry</h1><div class="row"><div><button aria-pressed="true">All</button> <button>Online</button> <button>Alert</button></div><output>5 nodes</output></div><section>${["atlas", "moss", "cedar", "sage", "iris"].map((n, i) => '<div class="node"><span>' + n + "–0" + (i + 1) + "</span><i>" + (i === 1 || i === 4 ? "Alert" : "Online") + '</i><meter min="0" max="100" value="' + [24, 93, 31, 48, 89][i] + '"></meter><span>' + [18, 146, 25, 36, 128][i] + " ms</span></div>").join("")}</section>`,
    `document.querySelectorAll('button').forEach(b=>b.onclick=()=>{document.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));let n=0;document.querySelectorAll('.node').forEach(r=>{r.hidden=b.innerText!=='All'&&r.querySelector('i').innerText!==b.innerText;if(!r.hidden)n++});document.querySelector('output').textContent=n+' nodes'})`,
  ],
  couloir: [
    `body{background:#141522;--key:#bdc6ff}header{color:#b8bbff}article{background:linear-gradient(135deg,#383c65,#20213a)}button{display:block;width:100%;text-align:left;padding:18px;margin:0 0 8px}li{padding:12px 0;border-bottom:1px solid #ffffff30}h2{margin-top:20px;font-size:32px}ol{padding-left:18px}`,
    `<header><b>◩ &nbsp; Couloir</b><small>Command / Activity</small></header><h1>Review queue</h1><div class="split"><div><button aria-pressed="true">01 &nbsp; Release notes</button><button>02 &nbsp; Search relevance</button><button>03 &nbsp; New navigation</button><small>↑ ↓ &nbsp; Choose task</small></div><article><small>Activity log</small><h2>Release notes</h2><ol><li>Mira opened draft</li><li>Sam added screenshots</li></ol></article></div>`,
    `const buttons=[...document.querySelectorAll('button')];let pos=0;buttons.forEach((b,i)=>b.onclick=()=>{pos=i;buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.querySelector('h2').textContent=b.innerText.slice(2).trim();document.querySelectorAll('li').forEach((l,j)=>l.textContent=[['Mira opened draft','Sam added screenshots'],['Ira tested 21 queries','Jo tuned ranking'],['Anu shared wireframes','Leo approved mobile']][i][j])});document.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();const b=buttons[(pos+(e.key==='ArrowUp'?2:1))%3];b.click();b.focus()}})`,
  ],
  "bento-capabilities": [
    `body{background:radial-gradient(ellipse at 85% 5%,#443717,#10100f 65%);--key:#ffdc65}.grid article:first-child{grid-column:span 2}.grid article{background:#ffffff08;transition:border-color .2s}.grid article:hover{border-color:#fcd86a}small,summary{color:#ffdc65}.bars{height:112px;display:flex;align-items:end;gap:5px;margin:14px 0}.bars i{flex:1;background:linear-gradient(#ffdb70,#a5701122);border-radius:3px;transition:height .3s}summary{cursor:pointer}h2{margin-bottom:8px}@media(max-width:580px){.grid article:first-child{grid-column:auto}}`,
    `<small>01 / Platform capabilities</small><h1>See what moves.</h1><div class="grid"><article><div class="row"><h2>Signal monitor</h2><button>Refresh</button></div><div class="bars">${Array.from({ length: 26 }, (_, i) => '<i style="height:' + Math.round(51 + 32 * Math.sin(i * 0.66) + i / 2) + '%"></i>').join("")}</div><small>24 hours · Sample activity</small></article><article><small>Latency</small><strong>42 ms</strong><svg viewBox="0 0 160 94"><circle cx="80" cy="48" r="38" fill="none" stroke="#fff2" stroke-width="9"/><circle cx="80" cy="48" r="38" fill="none" stroke="#ffd153" stroke-width="9" stroke-dasharray="172 240"/></svg><details><summary>Details</summary>Median response across all regions.</details></article></div>`,
    `document.querySelector('button').onclick=()=>document.querySelectorAll('i').forEach(el=>el.style.height=10+Math.random()*90+'%')`,
  ],
  "studio-brief-split": [
    `body{background:#e1e9ff;color:#142346;--key:#c0daff}form{padding:24px;background:white;border-radius:20px}button{background:#204cd9;color:white}h1{font-family:Georgia;font-weight:400}p{margin-bottom:24px}a{overflow-wrap:anywhere}`,
    `<header><b>✳ Studio North</b><small>Project enquiries</small></header><div class="split"><div><small>Open for briefs</small><h1>What are we<br> making?</h1><p>Outline the project and prepare a brief for our studio.</p><a href="mailto:team.brandmint@gmail.com">team.brandmint@gmail.com ↗</a></div><form><label>Your name<input required maxlength="80"></label><label>Scope<select><option>Website</option><option>Brand identity</option><option>Product design</option></select></label><label>Project goal<textarea required rows="3"></textarea></label><button>Prepare brief →</button><output></output></form></div>`,
    `document.querySelector('form').onsubmit=e=>{e.preventDefault();const f=e.target;const brief=f[0].value+' · '+f[1].value+' — '+f[2].value;f.querySelector('output').textContent=brief;document.querySelector('a').href='mailto:team.brandmint@gmail.com?body='+encodeURIComponent(brief)}`,
  ],
};
for (const [key, title, palette] of [
  ["rimestone", "Rimestone", "#e2e0d5;color:#2c302e"],
  [
    "wickwalker",
    "Wickwalker",
    "radial-gradient(ellipse at 70% 76%,#f39037,#733749 28%,#201c35 70%)",
  ],
  [
    "long-rein",
    "Long Rein",
    "repeating-linear-gradient(90deg,#122623,#122623 79px,#354744 80px)",
  ],
]) {
  demos[key] = [
    "body{background:" +
      palette +
      ";min-height:100vh}h1{font:normal 17vw Georgia;letter-spacing:-.09em}a{display:block;margin-top:10px}main{padding-top:9%}",
    '<header><small>Design studio</small><a href="mailto:team.brandmint@gmail.com">Get in touch ↗</a></header><h1>' +
      title +
      '</h1><div class="row"><small>12°58′ N · 77°35′ E</small><a href="https://brandmintai.io/">BrandMint ↗</a><a href="https://www.instagram.com/brandmintai/">Instagram ↗</a></div>',
    "",
  ];
}
export function demoHtml(slug: string) {
  const parts = demos[slug];
  if (!parts) return "";
  return (
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    slug +
    "</title><style>" +
    base +
    parts[0] +
    "</style></head><body><main>" +
    parts[1] +
    "</main><script>" +
    parts[2] +
    "</script></body></html>"
  );
}
