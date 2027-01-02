import detailMaps from "./detailMaps.json";
import lighting from "./sceneLighting.json";
import corrections from "./sceneCorrections.json";
import fruit from "./fruitInk.json";
import subjects from "./subjectMaterials.json";
import screens from "./galleryScreens.json";
import tracks from "./sceneTracks.json";
import type { Copy } from "./templateSite";

// Layout, framing (%), model scale, camera push, horizontal and vertical arc.
const shots: Record<
  string,
  [string, number, number, number, number, number, number]
> = {
  rotunda: ["gallery", 50, 46, 1.22, 0.75, 0, -1.48],
  "the-long-light": ["journal", 50, 50, 1.28, 0.28, 0, 0.1],
  mire: ["type", 50, 54, 1.23, 0.9, -0.8, 0],
  sprig: ["botanical", 50, 52, 0.87, 0.76, 0.1, 0],
  odaline: ["runway", 55, 51, 1.06, 0.55, -1, 0],
  house: ["vista", 69, 55, 1.05, 1.24, -0.5, 0.42],
  "rann-mahal": ["palace", 55, 48, 1.46, 2.35, 0, -0.1],
  vesper: ["type", 50, 51, 1.19, 0.45, 0.42, 0.06],
  ora: ["night", 71, 48, 1.32, 1, -0.57, 0.21],
  dipt: ["feast", 70, 54, 1.18, 0.76, -0.7, 0],
  hissy: ["reverse", 40, 51, .92, 0.5, 0.3, 0],
  aglow: ["journal", 50, 52, 1.08, 0.84, 0, 0.1],
  tourage: ["feast", 63, 57, 1.24, 1.16, 0.44, 0.38],
  grana: ["vista", 68, 49, 1.25, 1.3, -0.62, -0.7],
  "last-train": ["menu", 55, 53, 1.1, 0.92, 0.5, 0.46],
  holler: ["menu", 56, 50, 0.95, 1, -0.6, 0],
  windrose: ["type", 50, 55, 1.32, 0.68, 0.74, -0.2],
  somata: ["lab", 62, 49, 1.21, 0.78, -0.66, 0.16],
  splash: ["feast", 69, 55, .96, 0.84, -0.37, 0.22],
  "hi-fire": ["marquee", 50, 84, 1.75, 0.81, 0, 0.11],
  shizuku: ["type", 50, 50, 1.32, 1.12, 0.1, -0.45],
  coldfront: ["menu", 56, 52, 1.14, 0.83, 0.35, 0.24],
  coffee: ["night", 68, 49, 1.04, 1.36, -0.74, 0],
  synapse: ["night", 73, 54, 1.03, 1.47, -0.64, -0.1],
  ondine: ["lab", 55, 50, 1.39, 1.6, -0.55, 0],
  dyenn: ["marquee", 50, 58, 1.04, 1.1, -0.7, 0.46],
  glazier: ["type", 50, 51, 1.15, 1.15, -0.42, 0.65],
  oscilla: ["menu", 55, 51, 1.21, 1.33, 0.72, 0],
  concave: ["type", 50, 50, 1.19, 0.9, -0.7, 0.2],
  envoi: ["menu", 52, 56, 1.22, 1, -0.57, 0.3],
  etale: ["vista", 63, 55, 1.35, 1.48, -0.47, 0.34],
  heliotrope: ["type", 50, 54, 1.21, 0.73, 0.61, -0.31],
  saanjh: ["marquee", 50, 58, 0.86, 1.2, 0.5, 0.23],
  otis: ["marquee", 50, 58, 1, 1.14, -0.33, 0],
  selene: ["orbit", 50, 77, 1.66, 1.6, 0.47, -0.54],
  naiade: ["night", 61, 54, 1.06, 1.53, -0.32, 0.42],
  glacier: ["orbit", 50, 50, 1.1, 0.7, 0.2, -0.35],
  fluxora: ["night", 64, 47, 1.5, 0.77, 0.32, -0.53],
  visor: ["cover", 50, 52, 1.34, 0.65, -0.35, 0],
  monsoon: ["marquee", 50, 70, 1.33, 1.49, -0.6, -0.44],
  aurora: ["vista", 67, 54, 1.22, 1.79, 0.4, 0],
  "burger-stack": ["menu", 51, 49, 0.86, 0.56, 0.48, 0.38],
  "energy-fibres": ["night", 72, 51, 1.85, 1.12, 0.63, 0.2],
  "coffee-spiral-scroll": ["orbit", 50, 50, 0.84, 2.11, 0.51, -0.87],
  "stone-mill-matcha": ["type", 50, 50, 1.12, 1.28, 0.55, 0.52],
  knitwear: ["vista", 58, 65, 1.13, 0.66, 1, 0],
  "protein-bars": ["cover", 50, 43, 1.02, 1.09, 0.27, -0.22],
  "freight-services-hero": ["cover", 46, 53, 0.99, 0.72, 0.9, -0.23],
  "fox-couture": ["type", 51, 55, 1.29, 0.63, 0.65, 0.14],
  "moss-island": ["marquee", 50, 58, 1.13, 1.84, 0.6, 0.88],
  "renaissance-film": ["cover", 50, 51, 0.77, 0.55, 0.12, -0.16],
};
export function direction(slug: string, c: Copy) {
  const shot = shots[slug];
  if (!shot) return { attributes: "", css: "", layers: "" };
  const [layout, x, y, ...motion] = shot;
  const sprig = slug === "sprig";
  const botanical = sprig
    ? `<div class="surface" aria-hidden="true"></div><aside class="facts"><small>${c.services}</small>${[1, 2, 3].map((i) => `<div><strong>${c["service" + i]}</strong><span>${c["detail" + i]}</span></div>`).join("")}</aside><div class="dial" aria-hidden="true"><strong>01</strong><span>/ 04</span><div></div></div>`
    : "";
  const tastes = sprig
    ? `<div class="flavours" role="group" aria-label="Flavours">${[c.headline, c.service1, c.service2, c.service3].map((name) => `<button class="taste" type="button" aria-label="${name}"><i></i><span>${name}</span></button>`).join("")}</div>`
    : "";
  const lineup=slug==="hissy" ? `<div class="lineup" role="group" aria-label="Choose a flavour">${["Prickly|Pink Grapefruit","Sourpuss|Lime & Yuzu","Dramatic|Concord Grape & Hibiscus","Hothead|Mango & Chili","Moody|Blueberry & Lavender","Sassy|Black Cherry Cola"].map((item,i)=>{
    const [name,note]=item.split("|");
    return `<button type="button" aria-pressed="false" style="--tone:${["#af1641","#658410","#7020a9","#b0480a","#2643ba","#961425"][i]}"><span>№ 0${i+1}</span><strong>${name}</strong><span>${note}</span></button>`;
  }).join("")}</div>`:"";
  const navigation=sprig?"":`<div class="scene-nav" role="group" aria-label="Scene navigation"><button type="button" aria-label="Previous scene">‹</button><input type="range" aria-label="Scene" min="1" max="4" value="1"><button type="button" aria-label="Next scene">›</button></div>`;
  const bikes=slug==="windrose"?`<div class="bike-options" role="group" aria-label="Select bicycle">${[c.headline,c.service1,c.service2,c.service3].map((title,i)=>`<button type="button" aria-pressed="${i===0}" class="bike-choice"><span>${title}</span></button>`).join("")}</div>`:"";
  const controls=slug==="aglow"?`<div class="lighting"><label>Brightness<input type="range" min="0" max="100" value="73"></label><label>Spread<input type="range" min="0" max="100" value="62"></label></div>`:"";
  const bundle=slug==="holler"?`<div class="bundle">${[c.headline,c.service1,c.service2,c.service3].map(name=>`<div><span>${name}</span><button class="pack-choice" type="button" aria-label="Remove ${name}">−</button><output>1</output><button class="pack-choice" type="button" aria-label="Add ${name}">+</button></div>`).join("")}</div>`:"";
  const notes=slug==="dyenn"?`<div class="jar-notes">${[c.service1,c.service2,c.service3,c.eyebrow].map((name,i)=>`<button type="button" data-chapter="${(i+1)%4}">${name}</button>`).join("")}</div>`:"";
  const chapters=sprig?"":`<nav class="chapter-links" aria-label="Explore sections">${[c.service1,c.service2,c.service3].map((name,i)=>`<button type="button" data-chapter="${i+1}">${name}</button>`).join("")}</nav>`;
  const indexCards=["last-train","naiade","vesper","coffee"].includes(slug)?`<div class="scene-index">${[1,2,3].map(i=>`<button type="button" data-chapter="${i}"><b>${c["service"+i]}</b><span>${c["detail"+i]}</span></button>`).join("")}</div>`:"";
  const layers = `${indexCards}${chapters}${notes}${bundle}${controls}${bikes}${sprig?"":'<div class="scene-light" aria-hidden="true"></div>'}${navigation}${lineup}${tastes}<div class="word" aria-hidden="true">${c.headline}</div>${botanical}<div class="marks" aria-hidden="true"><span>01</span><i></i><span>04</span></div>`;
  const track=tracks[slug as keyof typeof tracks];
  const correction=corrections[slug as keyof typeof corrections];
  const reference=track&&correction?{...track,correction,bounce:lighting[slug as keyof typeof lighting]}:track;
  const gallery=slug==="rotunda" ? `data-screens='${JSON.stringify(screens)}'` : "";
  const material=subjects[slug as keyof typeof subjects];
  const maps=detailMaps[slug as keyof typeof detailMaps];
  const textureData=maps?`data-maps='${JSON.stringify(maps)}'`:"";
  const subject=material?`data-subject='${JSON.stringify(material)}'`:"";
  const fruitData=slug==="hissy"?`data-fruit='${JSON.stringify(fruit)}'`:"";
  const attributes = `${textureData} ${fruitData} ${subject} ${gallery} data-reference='${JSON.stringify(reference??null)}' class="directed ${layout}" data-shot="${motion.join(",")}"`;
  const center=material&&!["knitwear","burger-stack","renaissance-film","stone-mill-matcha"].includes(slug)?[(material.x+material.w/2)/3.2,(material.y+material.h/2)/1.8]:[x,y];
  const css = `
.flavours,.lineup,.scene-nav,.bike-options,.jar-notes,.chapter-links,.scene-index{display:none}
@media(hover:hover) and (min-width:761px){
body.directed .journey:has(figure.ready) .scene-nav{opacity:0;transition:opacity .18s}
body.directed .journey:has(figure.ready) .scene-nav:is(:hover,:focus-within),body.directed .journey:has(figure.ready) main[data-controls] .scene-nav{opacity:1}
}
[data-template=windrose] main[data-bikes] .bike-options{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));position:absolute;inset:22% 3% 14%;gap:1.4%;z-index:3}
.bike-choice{background:transparent;border-radius:1.4vw;border:1px solid #ad696951;display:flex;align-items:end;justify-content:center;padding:1vw;cursor:pointer;color:#38101a;font:700 clamp(11px,1.4vw,30px) Arial;overflow-wrap:anywhere}
.bike-choice[aria-pressed=true]{border:2px solid #8e202c;box-shadow:0 9px 28px #a8434326}
.bike-choice:hover{border-color:#8e202c}
[data-template=windrose] .journey main[data-bikes] .word{display:none}
@media(max-width:760px){[data-template=windrose] main[data-bikes] .bike-options{inset:47% 2% 10%}}
.directed .journey main:has(.scene-nav){touch-action:pan-y pinch-zoom}
.directed .journey main:has(.scene-nav) .scene-nav input{touch-action:none}
.bundle{display:none}
main[data-box] .bundle{display:grid;position:absolute;left:4%;width:34%;top:25%;z-index:4;color:#211612;font:700 14px Arial}
.bundle>div{display:grid;grid-template-columns:1fr 36px 28px 36px;align-items:center;border-bottom:1px solid #30292345;padding:10px 0}
.bundle span{overflow-wrap:anywhere}
.bundle button{color:inherit;background:none;border:1px solid;border-radius:50%;cursor:pointer;height:36px}
.bundle output{text-align:center}
@media(max-width:760px){main[data-box] .bundle{position:relative;left:0;width:100%;order:2}.bundle>div{padding:1px 0}}
.lighting{position:absolute;bottom:12%;right:5%;display:grid;gap:10px;z-index:4;color:white;font:600 12px Arial;background:#18180899;padding:16px;border-radius:14px}
.lighting label{display:grid;gap:4px}
.lighting input{accent-color:#ffd395;width:clamp(130px,17vw,280px)}
@media(max-width:760px){.lighting{position:relative;right:auto;bottom:auto;grid-template-columns:1fr 1fr;padding:10px;order:2}.lighting input{width:100%;min-width:0}}
body.directed[data-template=ora] .journey main[data-catalog] article{position:absolute;top:10%;bottom:auto;left:5%;width:82%;height:auto;transform:none;margin:0;padding:0}
body.directed[data-template=ora] .journey main[data-catalog] article :is(p,small,.actions,.cta,a){display:none}
[data-template=ora] .journey main[data-catalog] figure{left:50%;top:56%;width:100%;height:100%}
.scene-light::after{content:"";position:absolute;inset:0;background:var(--bounce,none)}
@media(min-width:761px) and (min-aspect-ratio:6/5){
body.directed[data-template=ora] .journey main[data-collection][data-step] article{position:absolute;inset:7% 0 0 auto;margin:0;max-width:none;box-sizing:border-box;background:#f6f3ee;color:#1a1d22;text-shadow:none;width:63%;height:93%;max-height:none;padding:12vh 6vw;transform:translateY(var(--collection-exit,0%));border-radius:16% 0 0 16%}
body[data-template=ora] .journey main[data-collection][data-step] figure{left:22%;top:51%;filter:contrast(1.18) saturate(.8)}
body[data-template=ora] .journey main[data-collection][data-step] article h2{font:400 3.4vw/1.1 Georgia;text-transform:uppercase}
[data-template=somata] .journey main article{left:3%;top:72%;background:#ffffffdb;color:#161b21;border-radius:1.6vw;padding:1.2vw;width:30%}
[data-template=somata] .journey main article :is(h1,h2){font-size:3vw}
body[data-template=knitwear] .journey main[data-macro] figure{left:50%;top:48%}
}
body:is([data-template=otis],[data-template=fox-couture],[data-template=the-long-light]) .scene-light::after{z-index:1;opacity:.8}
body:is([data-template=glacier],[data-template=monsoon]) .scene-light::after{display:none}
body:is([data-template=glacier],[data-template=monsoon]) .journey main::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:2;background:var(--bounce,none)}
@media(min-width:761px) and (min-aspect-ratio:6/5){
body[data-template=monsoon] .journey main figure::after{position:absolute;inset:0;content:"";pointer-events:none;background:linear-gradient(#6e747d55,transparent 58%),radial-gradient(ellipse 48% 14% at 43% 46%,#dadbd777,transparent);opacity:var(--fog,0)}
}
.scene-light{position:absolute;inset:0;pointer-events:none;background:var(--scene-tint,transparent)}
body.directed:has(.scene-nav) .marks{display:none}
body.directed:has(.scene-nav) :is(header b,.journey article,#highlights,#contact){overflow-wrap:anywhere}
body.directed:has(.scene-nav) .journey article{min-width:0}
body.directed:has(.scene-nav) .journey article .current{min-width:0;max-width:100%}
body.directed:has(.scene-nav) .actions{flex-wrap:wrap}
body.directed:has(.scene-nav) header b{min-width:0;max-width:45vw}
body.directed:has(.scene-nav) header nav{flex-shrink:0}
body.directed .journey:has(figure.ready) .scene-nav{display:flex;align-items:center;gap:4px;position:absolute;right:3vw;bottom:2vh;z-index:4;background:#1119;border-radius:30px;padding:2px;color:white;backdrop-filter:blur(10px)}
.scene-nav button{display:grid;place-items:center;border:none;color:inherit;background:none;font:22px/1 Arial;width:32px;height:32px;border-radius:50%;cursor:pointer}
.scene-nav button:hover{background:#fff3}
.scene-nav button:disabled{opacity:.35;cursor:default}
.scene-nav input{cursor:pointer;width:68px;height:18px;accent-color:white}
.scene-nav :focus-visible{outline:2px solid currentColor;outline-offset:1px}
@media(min-width:761px) and (min-aspect-ratio:6/5){
body.directed:has(.scene-nav) header{position:fixed;transition:opacity .15s}
body.directed:has(.scene-nav) header[data-away]{visibility:hidden;opacity:0}
body.directed:has(.scene-nav) .journey main article{overflow-x:hidden}
body.directed:has(.scene-nav) .journey main article :is(h1,h2){text-wrap:balance}
}
@media(max-width:760px),(max-aspect-ratio:6/5){
body.directed header nav.chapter-links{display:none}
body.directed:has(.scene-nav) .journey main{display:flex;flex-direction:column;justify-content:center;gap:12px;padding:20px 5vw 62px}
body.directed:has(.scene-nav) .journey main article{width:100%;max-height:40svh;overflow:auto;position:relative}
body.directed:has(.scene-nav) .journey main figure{width:100%;height:37svh;max-height:37svh;flex:none}
body.directed:has(.scene-nav) .journey main article>div:not(.current){position:absolute;inset:0}
body.directed:has(.scene-nav) header nav a:first-child{display:none}
body.directed:has(.scene-nav) header nav .cta{white-space:normal;max-width:38vw;overflow-wrap:anywhere}
body.directed .journey:has(figure.ready) .scene-nav{bottom:8px}
.scene-nav button{width:40px;height:40px}
}

[data-template=hissy] main[data-arrangement=line] .lineup{position:absolute;inset:38% 7% 8%;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));z-index:3}
.lineup button{cursor:pointer;font:500 clamp(9px,1.08vw,18px)/1.25 Arial;background:none;border:none;display:flex;flex-direction:column;justify-content:end;align-items:center;gap:.4em;color:#231919;padding:0;min-width:0}
.lineup strong{text-transform:uppercase;color:var(--tone);font:1000 1.4vw/.95 Arial}
.lineup button:is(:hover,:focus-visible,[aria-pressed=true]) strong{text-decoration:underline;text-underline-offset:.2em}
.lineup button[aria-pressed=true]::before{content:"✓";color:white;background:var(--tone);padding:.35em;border-radius:50%;width:1.2em}
@media(max-width:760px),(max-aspect-ratio:6/5){[data-template=hissy] main[data-arrangement=line] .lineup{position:relative;inset:auto;grid-column:1;grid-template-columns:repeat(3,minmax(0,1fr));gap:1em;order:2}.lineup strong{font-size:12px}}
.directed .word,.directed .marks,.directed .facts,.directed .dial{display:none}
.directed main{--headline:6vw}
.directed .journey main::before{content:"";pointer-events:none;position:absolute;inset:0;background:linear-gradient(155deg,var(--sky,${reference?.sky??"transparent"}),transparent 52%,var(--ground,${reference?.ground??"transparent"}));opacity:.32}
.directed .journey main .word{line-height:.88;text-wrap:balance}
.directed .journey main .cta{transition:transform .2s ease}
.directed .journey main .cta:hover{transform:translateY(-2px)}
.directed .journey main article h1{font-size:clamp(32px,var(--headline),100px)}
.directed .journey main article>div{transition:opacity .32s,translate .35s}
.directed .journey main article>div:not(.current){opacity:0;visibility:hidden}
.directed .journey main article>div.current{visibility:visible}
.directed .journey main article .actions{justify-content:flex-start}
@media(min-width:761px) and (min-aspect-ratio: 6/5){
.directed header{position:absolute;inset:0 0 auto;z-index:4;border:0;padding:2.3vh 3.6vw;margin:0;font-size:clamp(11px,1vw,16px)}
.directed header b{font-size:clamp(18px,2.1vw,42px);letter-spacing:-.05em;text-transform:none}
.directed header nav{gap:2.7vw}
.directed .cta{font-size:clamp(11px,1vw,16px);padding:.82em 1.6em;border-radius:3em}
.directed .journey main{display:grid;grid-template-columns:100%;height:100svh;padding:0 4vw;align-content:center;isolation:isolate;background:radial-gradient(ellipse at ${x}% ${y}%,color-mix(in srgb,var(--pop) 32%,transparent),transparent 62%)}
.directed .journey main figure{position:absolute;left:${center[0]}%;top:${center[1]}%;width:100%;height:100%;max-height:none;transform:translate(-50%,-50%);z-index:1;pointer-events:none}
.directed .journey main article{width:34vw;max-height:78svh;overflow:auto;scrollbar-width:thin;text-align:left;z-index:2;align-self:center}
.directed .journey main article>div:not(.current){position:absolute;inset:0;pointer-events:none}
.directed .journey main p{font-size:clamp(12px,1.13vw,19px);max-width:30em;margin:1em 0 1.6em;line-height:1.4}
.directed .journey main small{font-size:clamp(9px,.8vw,15px);line-height:1.4;padding:0;border:0}
.directed .journey main article h2{font-size:clamp(34px,4.4vw,90px)}
.directed .journey main article h1{font-size:clamp(30px,var(--headline),110px);color:inherit}
.directed .journey main article .actions{font-size:clamp(11px,1vw,16px)}
.directed .marks{display:flex;align-items:center;gap:12px;position:absolute;bottom:3.6vh;right:4vw;z-index:3;font:12px monospace}
.directed .marks i{width:9vw;height:2px;background:linear-gradient(90deg,currentColor var(--done,0%),#8886 0)}
.directed .word{position:absolute;top:42%;left:50%;transform:translate(-50%,-50%);width:98%;line-height:.9;font:bold var(--title-size,12vw)/.98 Arial,sans-serif;letter-spacing:-.08em;text-align:center;opacity:.23;pointer-events:none;overflow-wrap:anywhere;max-height:65vh;overflow:hidden}
:is(.type,.menu,.botanical,.marquee) .word{display:block}
.directed main[data-step] .word{opacity:.08}
.directed .journey main:not([data-step]) .word{transition:opacity .5s}
:is(.type,.cover,.gallery,.journal,.menu) .journey main article{position:absolute;bottom:5%;left:4%;width:26vw}
:is(.type,.cover,.gallery,.journal,.menu) .journey main article h1{font-size:clamp(25px,3vw,70px);letter-spacing:-.06em}
:is(.type,.cover,.gallery,.journal,.menu) .journey main article p{font-size:clamp(11px,1vw,18px)}
.gallery .journey main article,.journal .journey main article{background:color-mix(in srgb,var(--paper) 86%,transparent);padding:1.3vw;border-radius:10px}
.menu .journey main .word{opacity:.105;top:46%;text-transform:uppercase}
.reverse .journey main article{justify-self:end;text-align:right}
.reverse .journey main article .actions{justify-content:flex-end}
:is(.reverse,.feast) .journey main article h1{font:1000 var(--headline)/.9 Arial,sans-serif;text-transform:uppercase;letter-spacing:-.065em}
.feast .journey main:after{content:"";position:absolute;inset:auto 0 0;height:3vh;background:var(--key)}
:is(.vista,.palace) .journey main article{margin-top:17vh}
.palace .journey main{background:linear-gradient(#271307,#ad7848 50%,#2b1b12)}
.palace .journey main article{padding:2vw;background:linear-gradient(90deg,#1d0c04b3,transparent)}
:is(.marquee,.orbit) .journey main article{position:absolute;top:13%;left:50%;transform:translateX(-50%);width:70vw;text-align:center}
:is(.marquee,.orbit) .journey main article p{margin-inline:auto;max-width:38vw}
:is(.marquee,.orbit) .journey main article .actions{justify-content:center}
.marquee .journey main article h1{font:900 min(7.5vw,var(--title-size,12vw))/.9 Arial,sans-serif;text-transform:uppercase;letter-spacing:-.07em}
.marquee .word{display:none}
.marquee .journey main article p,.marquee .journey main article .actions,.marquee .journey main article small{display:none}
.marquee .journey main article>div:not(:first-child){background:color-mix(in srgb,var(--paper) 85%,transparent);padding:1.5em;border-radius:1em}
.marquee .journey main article>div:not(:first-child) p{display:block}
.orbit .journey main article{top:50%;transform:translate(-50%,-50%);text-shadow:0 2px 14px #000}
.orbit .journey main article h1{letter-spacing:.05em;font-family:Georgia,serif;font-weight:400}
.orbit .journey main{background:radial-gradient(ellipse at center,var(--pop),transparent 70%)}
.night .journey main{background:radial-gradient(ellipse at 72% 44%,var(--pop),transparent 59%)}
.lab .journey main article{width:30vw}
.runway .journey main article{padding:2vw;background:#ffffff40;width:26vw}
[data-template=windrose] .word,[data-template=mire] .word,[data-template=vesper] .word{opacity:.68;text-transform:uppercase;white-space:nowrap;font-weight:1000;transform:translate(-50%,-50%) scaleY(1.45)}
[data-template=vesper]{box-shadow:inset 0 0 0 1vw #651624}
[data-template=vesper] .word{color:#651624}
[data-template=visor] .journey main article,[data-template=protein-bars] .journey main article,[data-template=renaissance-film] .journey main article{width:92%;text-align:center;bottom:5%}
:is([data-template=visor],[data-template=protein-bars],[data-template=renaissance-film]) .journey main article .current:is(:first-child) :is(.actions,p,small){display:none}
:is([data-template=visor],[data-template=protein-bars],[data-template=renaissance-film]) .journey main article h1{font-size:6vw;text-transform:uppercase}
[data-template=monsoon] .journey main article h1,[data-template=moss-island] .journey main article h1{font-size:4vw;text-transform:none}
[data-template=otis] .journey main{background:radial-gradient(circle at center,#3943df 19vw,transparent 19.1vw)}
[data-template=knitwear] .journey main article{margin-top:-28vh}
[data-template=burger-stack] .word{display:none}
[data-template=burger-stack] .journey main article{bottom:32%}
.botanical .journey main{background:linear-gradient(#f9f1ef,#ffeaea 60%,#de91aa 60%,#af1a4c 100%);color:#3e0d22}
.botanical .journey main article{position:absolute;inset:14% auto auto 3.6%;width:32vw;overflow:visible}
.botanical .journey main article h1{font:900 min(var(--headline),5vw)/1 Georgia,serif;letter-spacing:-.08em;margin:.15em 0}
.botanical .journey main article h2{font-size:3.6vw}
.botanical .journey main article p{font-size:1.24vw;max-width:27vw;font-style:italic;font-family:Georgia,serif}
.botanical .journey main article .actions{position:absolute;top:73vh;left:0;width:34vw;color:white}
.botanical .word{top:52%;font-family:Georgia,serif;letter-spacing:-.085em;opacity:.15}
.botanical .facts{display:block;position:absolute;left:3.6%;top:43%;width:31vw;background:#ffffff65;padding:1vw;border-radius:1.3vw;box-shadow:0 10px 35px #51002212;font:clamp(10px,.92vw,18px)/1.4 system-ui;z-index:2}
.botanical .facts div{display:grid;grid-template-columns:36% 64%;border-top:1px solid #43122b19;padding:.44em 0}
.botanical .facts small{display:block;padding-bottom:.7em}
.botanical .dial{display:block;position:absolute;right:4%;top:19%;font:italic 2.3vw Georgia;text-align:right}
.botanical .dial strong{font-size:5.6vw}
.botanical .dial div{margin-top:4vh;width:17vw;height:8.5vw;border-radius:10vw 10vw 0 0;background:repeating-conic-gradient(from -90deg at bottom,#701637 0 .6deg,transparent .7deg 6deg);mask:radial-gradient(circle at bottom,transparent 58%,black 59%);border-top:.35vw solid #a8335e}
.botanical .marks{color:white}
.botanical .journey main:has(.ready){background:linear-gradient(#fffaf8,color-mix(in srgb,var(--flavour,#c03665) 12%,white) 60%,color-mix(in srgb,var(--flavour,#c03665) 58%,white) 60%,var(--flavour,#c03665) 100%)}
.botanical main:has(.ready) .flavours{position:absolute;z-index:5;bottom:2.5%;left:50%;transform:translateX(-50%);display:flex;align-items:flex-end}
.taste{background:none;border:0;color:white;font:600 clamp(9px,.77vw,14px) system-ui;cursor:pointer;max-width:8vw;min-width:5vw;display:grid;justify-items:center;gap:6px;padding:4px}
.taste span{max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.taste i{display:block;width:clamp(12px,1.6vw,28px);aspect-ratio:.48;border-radius:17% / 10%;border-block:3px solid #bcb9b9;background:linear-gradient(90deg,#0006,#fff7 30%,transparent 64%,#0005),radial-gradient(ellipse,#ffeca8 34%,transparent 36%),#ba2455;transition:transform .35s}
.taste:nth-child(2) i{background-color:#5529ab;filter:hue-rotate(-80deg)}
.taste:nth-child(3) i{filter:hue-rotate(88deg)}
.taste:nth-child(4) i{filter:hue-rotate(165deg)}
.taste[aria-pressed=true] i,.taste:hover i{transform:translateY(-6px) scale(1.22)}
.taste[aria-pressed=true]{border-bottom:2px solid currentColor}
.botanical .facts{top:42%}
.botanical .facts div{font-size:.87em}
.botanical .journey main article .actions{width:29vw}
.botanical .dial div{transform:rotate(0deg)}
.botanical .journey main article>div.current .cta{background:#fff;color:#301124}
[data-template=house] header,[data-template=dyenn] header{color:#1a2525}
[data-template=windrose] .journey main article{background:#16155b77;padding:1vw;border-radius:12px}
[data-template=monsoon] .journey main article{color:#172018}
.botanical .dial div{position:relative}
.botanical .dial div:after{content:"";position:absolute;inset:0;background:conic-gradient(from -90deg at bottom,transparent calc(var(--done,0%)*.5),#b5305a 0 calc(var(--done,0%)*.5 + 2deg),transparent 0)}
.botanical .journey main article:has(h1:only-child){max-width:36vw}
.botanical .journey main article .current p{max-height:7vh;overflow:auto}
.botanical .facts{max-height:26vh;overflow:auto}
[data-template=visor] .journey main article{color:white;text-shadow:0 2px 12px #192638}
[data-template=renaissance-film] .journey main{background:#b31c10}
[data-template=house] .journey main,[data-template=monsoon] .journey main{background:linear-gradient(#ced8d8,#8b9789 41%,#465444 62%,#192a13)}
[data-template=house] .journey main article{color:white;text-shadow:1px 2px 9px #020e0d}
[data-template=glacier] .journey main{background:radial-gradient(ellipse at 44% 38%,#516475,#a97839 47%,#2f1b10 72%,#140f0c)}
[data-template=selene] .journey main{background:radial-gradient(ellipse at 50% 46%,#39415c,#050811 67%)}
[data-template=visor] .word{display:none}
[data-template=windrose] .journey main .word{top:37%}
[data-template=windrose] .journey main article{width:22%}
[data-template=shizuku] .journey main .word{color:#33502e;opacity:.72}
[data-template=hi-fire] .journey main article h1{font-size:min(13vw,var(--title-size,12vw));letter-spacing:-.085em}
[data-template=hi-fire] .journey main article{top:18%}
[data-template=etale] .journey main{background:repeating-radial-gradient(ellipse at 76% 48%,#39628920 0 5%,#95cdff55 7%,#203f7750 8%,#18325330 11%),linear-gradient(146deg,#112549,#4983b9)}
[data-template=fluxora] .journey main{background:linear-gradient(166deg,#1e0e0a 15%,#95421c 51%,#f89437 54%,#40160e 55%,#100906 80%)}
[data-template=aurora] .journey main figure{width:185%}
[data-template=aurora] .journey main{background:radial-gradient(ellipse 39% 53% at 59% 68%,#efb856a8,transparent),linear-gradient(#173a47,#467276 53%,#272827 75%,#623a20 76%,#351d11)}
[data-template=aurora] .journey main article{width:36%;left:6%;bottom:auto;top:25%}
body.directed[data-template=aurora] .journey main article :is(h1,h2){font:400 5vw/.98 Arial;letter-spacing:-.055em}
body.directed[data-template=aurora] .journey main article a{background:#111b;color:white}
[data-template=dyenn] .journey main{background:linear-gradient(#78b5e4,#e2eff6 52%,#789650 53%,#53672c)}
[data-template=dyenn] .journey main article h1{color:white}
[data-template=stone-mill-matcha] .journey main{background:linear-gradient(120deg,#f3dfbe,transparent 30%),linear-gradient(#efe4d1 78%,#ceb188 79%,#f4dab4)}
[data-template=freight-services-hero] .journey main{background:#fff}
[data-template=freight-services-hero] .journey main article{bottom:3%;text-align:right}
[data-template=freight-services-hero] .journey main article h1{font-size:3.4vw}
[data-template=rotunda] .journey main{background:#120f0e}
[data-template=rotunda] .journey main article{width:20vw}
[data-template=rotunda] .journey main article p{display:none}
[data-template=rotunda] .journey main article h1{font-size:2.2vw}
[data-template=the-long-light] .journey main article{left:auto;right:4vw}
[data-template=protein-bars] .journey main article h1{font-size:5vw}
[data-template=mire] .journey main .word{top:68%;opacity:1;color:#110c0e;font-weight:1000;letter-spacing:-.085em;font-size:min(37vw,var(--title-size))}
[data-template=mire] .journey main article{width:22%;top:9%;bottom:auto}
[data-template=mire] .journey main[data-pose]:not([data-pose=portrait]) .word{opacity:0}
[data-template=mire] .journey main[data-pose=look] article{left:54%;width:38%;top:19%}
[data-template=mire] .journey main[data-pose=type]{background:#e9c7bf}
[data-template=mire] .journey main[data-pose=type] article{left:7%;width:86%;top:28%;text-align:center;text-transform:uppercase}
[data-template=mire] .journey main[data-pose=type] article :is(h2,h3){font:1000 8vw/.9 Arial,sans-serif;letter-spacing:-.07em}
[data-template=mire] .journey main article h1{font-size:2.3vw}
[data-template=otis] .journey main{background:radial-gradient(circle at 41% 62%,#484bd4 0 24%,transparent 24.1%),#0f1016}
[data-template=otis] .journey main article{top:7%;z-index:0}
[data-template=otis] .journey main article h1{color:white}
[data-template=odaline] .journey main article{background:#fff9;width:23.5vw;padding:2vw}
[data-template=odaline] .journey main article h1{font-size:3.6vw}
[data-template=ondine] .journey main{background:radial-gradient(ellipse at 46% 42%,#fff,#f9efec)}
[data-template=ondine] .journey main article{width:31vw;font-family:Georgia,serif}
[data-template=ondine] .journey main article h1{font-weight:400}
[data-template=heliotrope] .journey main .word{opacity:.88;font-family:Georgia,serif;font-weight:400}
[data-template=visor] .journey main{background:linear-gradient(105deg,#fff,#ced0da)}
[data-template=visor] .journey main article{width:94vw;bottom:13%;text-align:center;font-family:Arial,sans-serif}
[data-template=visor] .journey main article h1{font-weight:1000;letter-spacing:-.07em;font-size:8vw;text-transform:uppercase}
[data-template=fluxora] .journey main article{width:34vw}
[data-template=fluxora] .journey main h1{letter-spacing:-.065em}
[data-template=house] .journey main{background:linear-gradient(#8e99a0,#bcc8c4 33%,#496065 34%,#183338 72%,#0d2117)}
[data-template=saanjh] .journey main{background:linear-gradient(#d5d3cf,#ffc79d 44%,#9b7970 56%,#97b7ac 60%,#60897f)}
[data-template=saanjh] .journey main article h1{font:400 8vw Georgia;letter-spacing:.14em}
[data-template=shizuku] .journey main .word{font-weight:1000;letter-spacing:-.055em}
[data-template=glazier] .journey main .word,[data-template=coldfront] .journey main .word{font-weight:1000;font-size:16vw}
[data-template=hissy] .journey main{background:linear-gradient(115deg,#ffdcef,#e891a8)}
[data-template=hissy] .journey main article{width:30vw;color:#430d25}
[data-template=holler] .journey main{background:linear-gradient(130deg,#9fdbdc,#4ba7b0)}
[data-template=tourage] .journey main article h1{font:italic 5vw Georgia;text-transform:none}
[data-template=last-train] .journey main article{top:16%;bottom:auto;width:25vw}
[data-template=last-train] .journey main article h1{font-size:4vw}
[data-template=burger-stack] .journey main article{top:9%;bottom:auto;left:50%;transform:translateX(-50%);width:72%;text-align:center;pointer-events:none}
[data-template=burger-stack] .journey main article h1{font:400 4vw Georgia;letter-spacing:-.02em}
[data-template=burger-stack] .journey main article .actions{justify-content:center;pointer-events:auto}
[data-template=burger-stack] .journey main figure{top:63%}
[data-template=burger-stack] .journey main .word{display:none}
[data-template=hissy] .journey main[data-arrangement]:not([data-arrangement=flight]) article{position:absolute;text-align:left}
[data-template=hissy] .journey main[data-arrangement=line] article{top:13%;left:4%}
[data-template=hissy] .journey main[data-arrangement=line] article h2{font:1000 4.7vw/.92 Arial;letter-spacing:-.06em;text-transform:uppercase;color:#281312}
[data-template=hissy] .journey main[data-arrangement=line] article .current p{display:block;margin:.7em 0;font-size:1.3vw;color:#281312}
[data-template=hissy] .journey main[data-arrangement=line] article .current .cta{display:none}
[data-template=house] .journey main[data-outro]{background:#080909}
[data-template=house] .journey main[data-outro] article{margin:0 auto;width:68%;text-align:center}
[data-template=house] .journey main[data-outro] article :is(.actions,p){justify-content:center;margin-inline:auto}
[data-template=house] .journey main[data-outro] figure{top:-32%;overflow:hidden}
[data-template=hissy] .journey main[data-arrangement=line] .marks{display:none}
[data-template=hissy] .journey main[data-arrangement=line] article .current small{display:block;letter-spacing:.15em;margin:0 0 .6em;color:#2b1710}
[data-template=hissy] .journey main[data-arrangement=line] article .current h2{width:11ch;line-height:.93}
[data-template=hissy] .journey main[data-arrangement=line] article .current h2::first-line{color:#211616}
[data-template=hissy] .journey main[data-arrangement=line] article .current h2{color:#d64469}
[data-template=hissy] main[data-arrangement] figure{transition:left .35s}
[data-template=hissy] .journey main[data-arrangement=line]{background:#fff8ec}
[data-template=hissy] .journey main[data-arrangement=line] figure{left:50%;top:54%}
[data-template=hissy] .journey main[data-arrangement=line] article{left:7%;top:10%;width:60%;text-align:left;bottom:auto}
[data-template=hissy] main[data-arrangement=line] article :is(p,small,.actions){display:none}
[data-template=hissy] .journey main[data-arrangement=pack]{background:#b5e3da}
[data-template=hissy] .journey main[data-arrangement=pack] figure{left:67%}
[data-template=hissy] .journey main[data-arrangement=pack] article{left:5%;width:30vw}
[data-template=hissy] .journey main[data-arrangement=end],[data-template=vesper] .journey main[data-list]{background:#561329;color:#fff5e5}
[data-template=hissy] .journey main[data-arrangement=end] article,[data-template=vesper] .journey main[data-list] article{left:7%;top:22%;width:86%;color:#ffeedd}
[data-template=hissy] .journey main[data-arrangement=end] h2{font:900 11vw/.9 Arial;letter-spacing:-.075em}
[data-template=vesper] .journey main[data-list] .word{color:#ffe2d7;opacity:.1}
[data-template=the-long-light] .journey main[data-step] article{top:auto;bottom:4%;left:5%;width:32%;font-size:1vw}
[data-template=the-long-light] .journey main[data-step] article :is(p,.actions){display:none}
[data-template=the-long-light] .journey main[data-step] article h2{font:italic 2vw Georgia}
[data-template=tourage] .journey main[data-phase=dough]{background:repeating-linear-gradient(8deg,#826956,#957962 2%,#876c58 4%);color:white}
[data-template=tourage] .journey main[data-phase=dough] article{top:14%;bottom:auto;left:4%;width:30%;color:white}
[data-template=tourage] .journey main[data-phase=dough] article h2{font:900 3vw/.92 Arial;text-transform:uppercase}
[data-template=splash] .journey main[data-phase=taco]{background:radial-gradient(ellipse at 70% 60%,#501a0a,#130603)}
[data-template=shizuku] .journey main[data-phase=latte]{background:#e6d9ce;color:#412019}
[data-template=shizuku] main[data-phase=latte] .word{opacity:.67;color:#45231f}
[data-template=last-train] .journey main[data-phase=menu]{background:linear-gradient(90deg,#eee5d0 34%,#bb7d43 34% 66%,#daa348 66%);color:#281507}
[data-template=last-train] .journey main[data-phase=menu] .word{display:none}
[data-template=last-train] .journey main[data-phase=menu] article{top:11%;left:6%;width:85%}
[data-template=last-train] .journey main[data-phase=menu] article :is(p,.actions){display:none}
[data-template=oscilla] .journey main figure,[data-template=glacier] .journey main figure{left:50%;top:50%}
[data-template=oscilla] .journey main{background:linear-gradient(110deg,var(--sky),var(--ground))}
[data-template=oscilla] .journey main article{width:25%;top:42%;bottom:auto;left:4%;font-family:Georgia,serif}
[data-template=oscilla] .journey main[data-step] article{color:white;text-shadow:0 1px 8px #0009}
[data-template=oscilla] .journey main article h2{font:400 3vw/1 Georgia,serif}
[data-template=ora] .journey main[data-step] article{width:24vw;left:3%;text-shadow:0 1px 5px #000}
[data-template=ora] .journey main article h2{font:400 3vw/1 Georgia,serif}
[data-template=ora] .journey main[data-step]{background:radial-gradient(ellipse at 54% 54%,#684431,#120d09 75%)}
[data-template=glacier] .journey main article{width:43%;font-family:Georgia,serif;text-align:center}
[data-template=glacier] .journey main article :is(h1,h2){font-size:7vw;letter-spacing:-.055em;text-transform:uppercase;font-weight:400}
[data-template=envoi] .journey main{background:radial-gradient(ellipse at center,var(--sky),var(--ground));color:#342623}
[data-template=envoi] .journey main figure{left:53%;top:50%}
[data-template=envoi] .journey main[data-letter=dark]{color:white}
[data-template=envoi] .journey main article{width:28vw;bottom:auto;left:6%;top:29%;font-family:Georgia,serif}
[data-template=envoi] .journey main article :is(h1,h2){font:400 5.4vw/.96 Georgia;letter-spacing:-.055em;text-transform:uppercase}
[data-template=envoi] .journey main .word{display:none}
[data-template=envoi] .journey main:is([data-letter=intro],[data-letter=final]) article{width:70%;left:15%;text-align:center;top:7%}
[data-template=envoi] .journey main[data-letter=intro] article{top:78%}
[data-template=envoi] .journey main[data-letter=intro] article h1{font:italic 3.6vw Georgia;text-transform:none}
[data-template=envoi] .journey main:is([data-letter=intro],[data-letter=final]) article :is(.actions,small,p,.cta){display:none}
[data-template=windrose] .journey main[data-rose]{background:#efb4bf;color:#581621}
[data-template=windrose] .journey main[data-rose] .word{color:#aa170b}
[data-template=windrose] .journey main[data-bikes]{background:#f7e3e5}
[data-template=windrose] .journey main[data-bikes] article{background:none;top:7%;bottom:auto;width:82%;padding:0}
[data-template=windrose] .journey main[data-bikes] article :is(small,p,a){display:none}
[data-template=windrose] .journey main[data-bikes] article h2{font-size:3vw}
[data-template=windrose] .journey main figure{top:50%;left:50%}
[data-template=freight-services-hero] .journey main figure{top:50%;left:50%}
[data-template=freight-services-hero] .journey main[data-road]{background:linear-gradient(white 62%,#0d0d0e 62%);color:white}
[data-template=freight-services-hero] .journey main[data-road] article{top:66%;left:6%;width:80%;text-align:left;bottom:auto}
[data-template=freight-services-hero] .journey main[data-road] article h2{font:900 3.4vw/.95 Arial;text-transform:uppercase}
[data-template=freight-services-hero] .journey main[data-road] article p{margin:.4em 0}
[data-template=rotunda] .journey main article{background:none;font-family:Georgia,serif;text-shadow:0 1px 8px black}
[data-template=rotunda] .journey main figure{top:50%;left:50%}
[data-template=rotunda] .journey main article :is(h1,h2){font:400 3.1vw/.96 Georgia,serif}
[data-template=synapse] .journey main figure{top:50%;left:50%}
[data-template=synapse] .journey main[data-console]{background:linear-gradient(140deg,#4c16bd,#11052b 72%);color:white}
[data-template=synapse] .journey main article{width:50%;font-family:Arial,sans-serif}
[data-template=synapse] .journey main article :is(h1,h2){font:500 7.7vw/.97 Arial;letter-spacing:-.065em}
[data-template=synapse] .journey main[data-deck]{background:#060509}
[data-template=synapse] .journey main[data-flash]{background:radial-gradient(ellipse,white 62%,#281448 80%,black)}
[data-template=synapse] .journey main:is([data-deck],[data-flash]) article{visibility:hidden;opacity:0;pointer-events:none}
[data-template=coffee-spiral-scroll] .journey main[data-roast]{background:#f4ede2;color:#30190d}
[data-template=coffee-spiral-scroll] .journey main[data-roast] article{width:29%;left:68%;text-align:left;transform:none;top:15%;bottom:auto}
[data-template=coffee-spiral-scroll] .journey main[data-roast] article :is(h1,h2){font:700 5vw/.94 Georgia;letter-spacing:-.065em;text-transform:uppercase}
[data-template=coffee-spiral-scroll] .journey main[data-step="3"] article{top:76%;left:30%;width:40%;text-align:center}
[data-template=coffee-spiral-scroll] .journey main[data-step="3"] article :is(p,small){display:none}
[data-template=windrose]:has([data-rose]) header,[data-template=coffee-spiral-scroll]:has([data-roast]) header{color:#231212}
[data-template=windrose] .journey main[data-bikes] article{top:13%}
[data-template=coffee-spiral-scroll] .journey main[data-roast] article{left:65%;width:32%;text-shadow:none}
[data-template=coffee-spiral-scroll] .journey main[data-roast] figure{width:124%}
[data-template=fox-couture] .journey main{background:radial-gradient(#f9f7f4,#d1c3b6)}
[data-template=fox-couture] .journey main .word{top:21%;font:700 11vw/.9 Arial;color:#111;opacity:.9}
[data-template=fox-couture] .journey main[data-phase=runway] figure{top:50%}
[data-template=moss-island] .journey main[data-step] article{width:34vw;left:20%;text-align:left}
[data-template=moss-island] .journey main article>div.current{background:transparent;color:#142817;padding:0;text-shadow:0 1px 6px #fff}
[data-template=fox-couture] .journey main[data-phase=runway] .word{display:none}
[data-template=fox-couture] .journey main article{bottom:24%;width:29%}
[data-template=fox-couture] .journey main article h2{font:1000 4vw/.89 Arial;text-transform:uppercase}
[data-template=fox-couture] .journey main:not([data-step]) article{opacity:0;pointer-events:none}
[data-template=moss-island] .journey main{background:radial-gradient(ellipse,#fff 14%,#dfebed 51%,#aab9cc);color:#19311e}
[data-template=moss-island] .journey main article{top:15%;width:68%}
[data-template=moss-island] .journey main article h1{font:500 4.45vw/1 Arial;letter-spacing:-.06em}
[data-template=knitwear] .journey main[data-sweater] figure{left:73%;top:48%}
[data-template=knitwear] .journey main{background:#efe4de;color:#171114}
[data-template=renaissance-film] .journey main:not([data-step]) figure{top:60%}
[data-template=renaissance-film] .journey main:not([data-step]){background:#fa160c}
[data-template=hi-fire] .journey main article{top:14%;color:white}
[data-template=hi-fire] .journey main article h1{font-weight:1000}
[data-template=concave] .journey main .word{font-size:17vw;letter-spacing:-.08em}
[data-template=ora] .journey main article h1{font:400 6.2vw/.91 Georgia;text-transform:uppercase}
[data-template=ora] .journey main article{width:39%}
:is([data-template=holler],[data-template=coldfront]) .journey main article{bottom:auto;top:19%;width:29%}
:is([data-template=holler],[data-template=coldfront]) .journey main article h1{font:1000 4.6vw/.89 Arial;text-transform:uppercase}
[data-template=dipt] .journey main article h1{font:italic 1000 6.7vw/.92 Georgia}
:is([data-template=dipt],[data-template=splash]) .journey main article{width:39%}
[data-template=vesper] .journey main .word{white-space:normal;width:68%;font-size:11vw;line-height:.84;letter-spacing:-.075em;top:47%}
body.directed[data-template=heliotrope] .journey main .word{white-space:normal;font:400 6.8vw/.94 Georgia;width:77%;columns:2;column-gap:35vw;letter-spacing:-.07em;text-align:center;top:42%;opacity:.75;overflow-wrap:anywhere}

body.directed[data-template=heliotrope] .journey main article h1{font:400 2.4vw/1 Georgia}
[data-template=fluxora] .journey main article h1{font:600 4.5vw/.95 Arial}
[data-template=windrose] .journey main .word{font-size:clamp(5vw,var(--title-size),20vw);letter-spacing:-.06em}
[data-template=grana] .journey main article h1{font:400 5vw/.99 Georgia}
[data-template=etale] .journey main article h1{font:italic 5vw/.99 Georgia}
[data-template=ondine] .journey main article h1{font:400 6vw/.92 Georgia}
[data-template=fox-couture] .journey main:not([data-step]) article{visibility:hidden}
[data-template=synapse] .journey main[data-deck] article .current,[data-template=synapse] .journey main[data-flash] article .current{visibility:hidden}
[data-template=aglow] .journey main{background:radial-gradient(ellipse at 50% 46%,rgba(255,217,123,var(--glow,.7)),transparent 35%),linear-gradient(120deg,#454834,#777552 55%,#3e4429);color:white}
[data-template=aglow] .journey main article{background:none;text-shadow:0 1px 5px #241805}
[data-template=aglow] .journey main article :is(h1,h2){font:italic 4.4vw Georgia}
[data-template=hi-fire] .journey main figure,[data-template=naiade] .journey main figure{top:50%;left:50%}
[data-template=hi-fire] .journey main{background:radial-gradient(ellipse,#885137,#1b120e);color:#fff5df}
[data-template=hi-fire] .journey main[data-pie="2"]{background:radial-gradient(ellipse,#b65b81,#451526)}
[data-template=hi-fire] .journey main[data-pie] article>div.current{background:none;padding:0}
[data-template=hi-fire] .journey main[data-pie] article h2{font:1000 10vw/.9 Arial;text-transform:uppercase;letter-spacing:-.06em}
[data-template=hi-fire] .journey main[data-pie] article p{display:none}
[data-template=hi-fire] .journey main:is([data-pie="3"],[data-pie="4"]) article{width:35%;left:23%;top:24%;text-align:left}
[data-template=hi-fire] .journey main:is([data-pie="3"],[data-pie="4"]) article h2{font-size:5vw}
[data-template=dyenn] .journey main figure{top:50%}
[data-template=dyenn] .journey main[data-step] article{width:28%;top:21%;left:17%;text-align:left}
[data-template=dyenn] .journey main[data-step] article .current{background:none;padding:0;color:#fff;text-shadow:0 1px 4px #333}
[data-template=dyenn] .journey main[data-heat]{background:linear-gradient(130deg,#e9dcca,#815942 60%,#21110a)}
[data-template=naiade] .journey main[data-jewels]{background:#f2eee8;color:#151518}
[data-template=naiade] .journey main[data-jewels] article{position:absolute;top:73%;left:7%;width:85%}
[data-template=naiade] .journey main[data-jewels] article :is(p,small){display:none}
[data-template=naiade] .journey main[data-jewels] article h2{font:400 3vw Georgia}
[data-template=holler] .journey main figure{left:50%;top:50%}
[data-template=holler] .journey main[data-box]{background:#f4ede0;color:#1d1010}
[data-template=holler] .journey main[data-box] article{top:11%;width:39%}
[data-template=holler] .journey main[data-box] article :is(small,p,a),[data-template=holler] .journey main .word{display:none}
[data-template=holler] .journey main[data-box] article h2{font-size:3vw}
[data-template=holler] .journey main[data-fry] article{color:white;text-shadow:0 2px 7px #140e06}
[data-template=aglow] header,[data-template=aglow] main small{color:white}
[data-template=hi-fire] .journey main[data-pie] article .current p{display:none}
.directed header .chapter-links{display:flex;min-width:0;max-width:39%;gap:1.35vw;justify-content:center;flex-shrink:1}
body.directed:has(.scene-nav) header .chapter-links{flex-shrink:1}
body.directed:has(.scene-nav) header b{max-width:28vw}
.chapter-links button,.jar-notes button{font:600 clamp(10px,.89vw,16px) Arial;color:inherit;padding:.5em;border:0;background:transparent;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chapter-links button:is(:hover,[aria-current]){text-decoration:underline;text-underline-offset:.4em}
:is([data-template=rotunda],[data-template=the-long-light],[data-template=aglow],[data-template=knitwear],[data-template=fox-couture],[data-template=protein-bars],[data-template=hi-fire],[data-template=synapse],[data-template=coffee-spiral-scroll],[data-template=energy-fibres],[data-template=renaissance-film],[data-template=freight-services-hero]) header .chapter-links{display:none}
[data-template=dyenn] main[data-open] .jar-notes{display:block}
.jar-notes button{position:absolute;z-index:3;background:#e0bf8b;color:#291900;border-radius:.45em;width:13vw;padding:1.2em .6em;text-align:center;box-shadow:0 .34em .6em #2e1c0b40;transform:rotate(3deg)}
.jar-notes button:nth-child(1){left:28%;top:28%}
.jar-notes button:nth-child(2){right:22%;top:18%}
.jar-notes button:nth-child(3){left:26%;bottom:18%}
.jar-notes button:nth-child(4){right:25%;bottom:23%}
.jar-notes button:hover{transform:rotate(0);background:#ffe6bf}
[data-template=dyenn] .journey main[data-open] article{width:23%;left:14%;top:38%}
[data-template=dyenn] .journey main[data-open] article h2{font:1000 4vw/.93 Arial;text-transform:uppercase}
[data-template=dyenn] .journey main[data-open] article :is(small,p,.actions){display:none}
[data-template=dyenn] .journey main:not([data-step]) .word{top:15%;font-size:14vw;opacity:1;color:white;letter-spacing:-.045em}
[data-template=protein-bars] .journey main figure{top:45%}
[data-template=rotunda] .journey main[data-entry] article, [data-template=rotunda] .journey main[data-entry] article>div.current{visibility:hidden;pointer-events:none}
[data-template=synapse] .journey main[data-console] article{align-self:start;position:absolute;left:4%;top:13%;width:55%}
[data-template=synapse] .journey main[data-console] article h1{font-size:8.2vw}
[data-template=the-long-light] .journey main[data-entry] figure{opacity:0}
[data-template=the-long-light] .journey main[data-entry] article{position:absolute;inset:42% 15% auto;width:70%;text-align:center}
[data-template=the-long-light] .journey main[data-entry] article h1{font:italic 6vw Georgia}
[data-template=the-long-light] .journey main[data-entry] article :is(small,p,.actions){display:none}
:is([data-template=dipt],[data-template=splash]) .journey main:not([data-step])::after{content:attr(data-ribbon);position:absolute;bottom:0;left:0;width:100%;background:#fff7de;color:#251711;font:bold italic 1.5vw Georgia;white-space:nowrap;padding:.7em 1.6em;z-index:2}
[data-template=coffee] .journey main[data-brew] figure,[data-template=energy-fibres] .journey main[data-ray] figure{left:50%;top:50%}
[data-template=energy-fibres] .journey main[data-ray] figure canvas{filter:drop-shadow(0 0 8px #fdaf39)}
[data-template=coffee] .journey main[data-menu] article{position:absolute;top:11%;left:10%;width:80%;text-align:center}
[data-template=coffee] .journey main[data-menu] article :is(small,p,a){display:none}
[data-template=protein-bars] .journey main[data-pack]{background:#dab674;color:#fff7e1}
[data-template=protein-bars] .journey main[data-build]{background:#141418;color:white}
[data-template=protein-bars] .journey main:is([data-pack],[data-build]) article{position:absolute;left:5%;width:38%;top:29%;text-align:left}
[data-template=protein-bars] .journey main:is([data-pack],[data-build]) article h2{font:1000 5vw/.94 Arial;text-transform:uppercase}
[data-template=protein-bars] .journey main:is([data-pack],[data-build]) article :is(small,p){display:none}
[data-template=coldfront] .journey main[data-blast] :is(article,.word),[data-template=energy-fibres] .journey main[data-ray] article{visibility:hidden}
:is([data-template=last-train] main[data-phase=menu],[data-template=vesper] main[data-list],[data-template=naiade] main[data-jewels],[data-template=coffee] main[data-menu]) .scene-index{display:grid;position:absolute;left:3%;width:94%;bottom:9%;grid-template-columns:repeat(3,minmax(0,1fr));gap:2%;z-index:3}
.scene-index button{padding:1.1vw 1vw;border:0;border-top:1px solid currentColor;color:inherit;text-align:left;cursor:pointer;background:none;font:500 1vw Arial}
.scene-index button:hover{background:#8882}
.scene-index :is(span,b){display:block;text-overflow:ellipsis;white-space:nowrap;overflow:hidden}
.scene-index b{font-size:1.35vw;margin-bottom:.5em}
[data-template=vesper] main[data-list] .scene-index{bottom:15%;grid-template-columns:1fr;left:44%;width:49%}
[data-template=vesper] .journey main[data-list] article{width:33%;top:42%}
[data-template=naiade] .journey main[data-jewels] article{top:12%;text-align:center}
[data-template=naiade] .journey main[data-jewels] article a{display:none}
[data-template=last-train] .journey main[data-phase=menu] article a{display:none}
body:is([data-template=monsoon],[data-template=rann-mahal],[data-template=selene]) .journey main figure{left:50%;top:50%;width:100%;height:100%}
[data-template=monsoon] .journey main{background:linear-gradient(#acaeab,#e1e2dc 32%,#666755 51%,#17190e 68%)}
[data-template=monsoon] .journey main article{top:20%;width:58%;color:#12130d}
[data-template=monsoon] .journey main article .current{background:none;padding:0}
[data-template=monsoon] .journey main article :is(h1,h2){font:600 4.5vw/.98 Arial}
[data-template=monsoon] header{background:#ffffffb8;inset:1vh 16% auto;border-radius:40px;padding:.7vw 2vw;color:#111}
[data-template=monsoon] header nav a:first-child{display:none}
[data-template=rann-mahal] .journey main article{color:#fff0d6;width:34%;position:absolute;top:32%;left:4%;margin:0}
[data-template=rann-mahal] .journey main article :is(h1,h2){font:400 4.75vw/.95 Georgia}
[data-template=rann-mahal] main:after{content:"";background:linear-gradient(90deg,#170b04c9,transparent 54%),linear-gradient(0deg,#13080099,transparent 30%);position:absolute;inset:0;z-index:1;pointer-events:none}
[data-template=selene] .journey main[data-moon] article{top:89%;width:75%}
[data-template=selene] .journey main[data-moon] article :is(small,a,p){display:none}
[data-template=selene] .journey main[data-moon] article h2{font-size:2.1vw}
[data-template=selene] .journey main:not([data-step]) article h1{font-size:3vw;letter-spacing:.12em}
[data-template=etale] .journey main figure{top:51%;left:58%}
[data-template=etale] .journey main{background:radial-gradient(ellipse at 15% -3%,#ffffef 0%,transparent 22%),repeating-radial-gradient(ellipse at 65% 47%,#395e9120 0 10%,#90c9ff44 13%,#203f7750 15%,transparent 21%),linear-gradient(142deg,#14284a,#497ab3)}
[data-template=etale] .journey main article{margin-top:0;width:28%}
[data-template=otis] .journey main article :is(h1,h2){font:900 7.5vw/.95 Arial;text-transform:uppercase;letter-spacing:-.07em}
[data-template=otis] .journey main article{width:92%;top:11%}
[data-template=otis] .journey main article .current{background:none;padding:0}
[data-template=otis] .journey main article :is(small,p,a){display:none}
[data-template=fluxora] .journey main article{width:39%;align-self:start;position:absolute;top:17%;left:4%}
[data-template=fluxora] .journey main article :is(h1,h2){font:600 5.75vw/.95 Arial;letter-spacing:-.063em}
[data-template=fluxora] .journey main article .current{background:none;padding:0}
[data-template=naiade] .journey main[data-portrait]{background:#090b0e;color:#76e9ec}
[data-template=naiade] .journey main[data-portrait] article{position:absolute;left:4%;top:19%;width:36%}
[data-template=naiade] .journey main[data-portrait] article :is(h1,h2){font:italic 4.65vw/.92 Georgia;text-transform:uppercase}
[data-template=naiade] .journey main[data-jewels]{background:linear-gradient(90deg,#f5f3ef 32.9%,white 33% 33.4%,#eae8e5 33.5% 66%,white 66.1% 66.5%,#f5f3ef 66.6%)}
[data-template=dipt] .journey main:not([data-step]){background:repeating-linear-gradient(45deg,transparent 0 3vw,#fff1 3.1vw,transparent 3.2vw),radial-gradient(ellipse 79% 148% at 0 31%,#15362e 95%,#b4dbca 95.3%)}
[data-template=dipt] .journey main:not([data-step]) article{left:8%;width:42%;color:#fff8df}
[data-template=dipt] .journey main:not([data-step]) article h1{font:italic 1000 6.45vw/.98 Georgia;text-transform:uppercase}
[data-template=dipt] .journey main:not([data-step])::after{font-size:2.45vw;padding:.52em .8em}
[data-template=selene] .journey main:is([data-moon],[data-gallery]){background:#06070b}
[data-template=selene] .journey main[data-gallery] article{top:84%;width:85%}
[data-template=selene] .journey main[data-gallery] article h2{font-size:2vw}
[data-template=selene] .journey main[data-gallery] article :is(a,p,small){display:none}
[data-template=naiade] .journey main[data-detail="0"]{background:linear-gradient(90deg,#f4eee8 43%,#171618 43%);color:#201f20}
[data-template=naiade] .journey main[data-detail="1"]{background:linear-gradient(90deg,#151412 57%,#f2eee8 57%);color:#201f20}
[data-template=naiade] .journey main[data-detail="2"]{background:#090b0f}
[data-template=naiade] .journey main:is([data-detail="0"],[data-detail="1"]) article{position:absolute;top:13%;left:4%;width:33%}
[data-template=naiade] .journey main[data-detail="1"] article{left:62%}
[data-template=naiade] .journey main:is([data-detail="0"],[data-detail="1"]) article :is(h1,h2){font:400 4vw Georgia}
[data-template=fluxora] .journey main article{width:38%;top:16%}
[data-template=fluxora] .journey main article :is(h1,h2){font:600 5.1vw/.96 Arial}
[data-template=monsoon] .journey main[data-step] article>div.current{background:none;color:#111;padding:0}
[data-template=monsoon] .journey main[data-step] article>div.current p{display:none}
[data-template=rann-mahal] .journey main[data-fields] article{top:46%}
[data-template=rann-mahal] .journey main[data-fields] article .current{background:none;color:#fff;padding:0}
[data-template=rann-mahal] .journey main[data-fields] article h2{font-size:4vw}
[data-template=rann-mahal] .journey main[data-fields]::after{background:linear-gradient(0deg,#130800f5,transparent 60%),linear-gradient(90deg,#14090077,transparent)}
[data-template=synapse] .journey main[data-rise]::after{content:"";position:absolute;inset:81% 2% -4%;border-radius:2vw 2vw 0 0;background:radial-gradient(ellipse at 80% 0%,#843dc0,#350993);z-index:2;pointer-events:none}
[data-template=synapse] .journey main[data-carousel]{background:#f8f8fb;color:#12101a}
[data-template=synapse] .journey main[data-carousel] .word{display:block;font:600 10vw/.92 Arial;opacity:1;color:#111;letter-spacing:-.08em}
[data-template=synapse] .journey main[data-prism]{background:radial-gradient(ellipse at 20% 105%,#ceb4ef,transparent 42%),linear-gradient(160deg,#5923b8,#210637 85%)}
[data-template=synapse] .journey main[data-prism] article{width:37%;top:18%}
[data-template=synapse] .journey main[data-prism] article h2{font-size:7vw;line-height:.94}
[data-template=vesper] .journey main{background:#f1e9da;color:#201715}
[data-template=vesper] .journey main figure{left:50%;top:50%}
[data-template=vesper] .journey main[data-cork] .word{display:block;white-space:normal;opacity:1;max-height:72vh;width:85%;top:50%;font:1000 11vw/.86 Arial;letter-spacing:-.05em;transform:translate(-50%,-50%) scale(.84,1.43)}
[data-template=vesper] .journey main[data-cork] article, [data-template=vesper] .journey main[data-cork] article>div.current{visibility:hidden;pointer-events:none}
[data-template=vesper] .journey main:not([data-cork]) .word{display:none}
[data-template=vesper] .journey main[data-night]{background:#23100e;color:white}
[data-template=vesper] .journey main[data-night] article{bottom:24%;text-shadow:0 2px 8px black;width:38%}
[data-template=vesper] .journey main[data-meal] article{top:15%;left:56%;width:34%}
[data-template=vesper] .journey main[data-line] article{top:36%;left:12%;width:76%;text-align:center}
[data-template=vesper] .journey main article :is(h1,h2){font:1000 4.3vw/.95 Arial;letter-spacing:-.06em;text-transform:uppercase}
[data-template=vesper] .journey main[data-line] article :is(small,p,a){display:none}
[data-template=last-train] .journey main:is([data-machine],[data-station]){background:#100e0b;color:white}
[data-template=last-train] .journey main[data-machine] figure{top:50%;left:50%}
[data-template=last-train] .journey main[data-machine] article{width:24%;left:4%}
[data-template=last-train] .journey main[data-machine] .word{display:none}
[data-template=last-train] .journey main[data-station] .word{display:block;opacity:1;color:#bc4934;top:71%;font-size:min(14vw,var(--title-size));transform:translate(-50%,-50%) scaleY(1.38)}
[data-template=last-train] .journey main[data-station] article{width:56%;left:5%;top:18%}
[data-template=holler] .journey main[data-end]{background:#120e0c;color:#eee4ca}
[data-template=holler] .journey main[data-crisp]{background:#a12f16;color:white}
[data-template=dyenn] .journey main[data-tea] article{left:17%;top:12%;width:27%;text-shadow:0 1px 5px #211}
[data-template=dyenn] .journey main[data-tea] article :is(p,a,small){display:none}
[data-template=windrose] .journey main[data-earth]{background:linear-gradient(140deg,#763421,#c68052);color:#ffedbb}
[data-template=windrose] .journey main[data-earth] .word{color:#ffe5b5}
[data-template=windrose] .journey main[data-cross]{background:linear-gradient(#530515 0 30%,#f7e3e5 30%)}
[data-template=windrose] .journey main[data-cross] article{top:37%;color:#581621}
[data-template=windrose] .journey main[data-cross] .bike-options{top:58%}
[data-template=shizuku] .journey main[data-story]{background:#f4f1e6;color:#383e21}
[data-template=shizuku] .journey main[data-story] article{left:63%;bottom:28%;width:32%}
[data-template=shizuku] .journey main[data-story] .word{left:29%;width:52%;text-align:left;font-size:9vw;white-space:normal}
[data-template=splash] .journey main[data-phase=taco]{color:#fff1d1}
[data-template=splash] .journey main article :is(h1,h2){font:1000 6vw/.92 Arial;letter-spacing:-.05em;text-transform:uppercase}
[data-template=shizuku] .journey main[data-sesame]{background:#302820;color:#eee9d7}
[data-template=shizuku] .journey main[data-sesame] figure canvas{filter:grayscale(1) brightness(.78)}
[data-template=shizuku] .journey main[data-flight]{background:linear-gradient(90deg,#e5e5c7 25%,#f7e9ce 25% 50%,#e5dfef 50% 75%,#e6e0d6 75%);color:#171814}
[data-template=shizuku] .journey main[data-flight] .word{display:none}
[data-template=shizuku] .journey main[data-close]{background:#242c11;color:#fcf5df}
[data-template=shizuku] .journey main[data-close] .word{opacity:1;color:#fcf5df;top:72%}
[data-template=shizuku] .journey main[data-close] article{top:13%;bottom:auto}
.botanical .journey figure canvas{filter:drop-shadow(2vw 2vh 2vw #53152b45)}
.botanical .surface{position:absolute;inset:60% 0 0;background:repeating-radial-gradient(ellipse 62% 17% at 50% 22%,transparent 0 13%,#fff4 14%,transparent 16%);mask:linear-gradient(black,transparent 75%)}
}
`;
  return { attributes, css, layers };
}
