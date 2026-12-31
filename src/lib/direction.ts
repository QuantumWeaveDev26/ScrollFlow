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
  hissy: ["reverse", 38, 51, 1.08, 0.5, 0.3, 0],
  aglow: ["journal", 50, 52, 1.08, 0.84, 0, 0.1],
  tourage: ["feast", 63, 57, 1.24, 1.16, 0.44, 0.38],
  grana: ["vista", 68, 49, 1.25, 1.3, -0.62, -0.7],
  "last-train": ["menu", 55, 53, 1.1, 0.92, 0.5, 0.46],
  holler: ["menu", 56, 50, 0.95, 1, -0.6, 0],
  windrose: ["type", 50, 55, 1.32, 0.68, 0.74, -0.2],
  somata: ["lab", 62, 49, 1.21, 0.78, -0.66, 0.16],
  splash: ["feast", 69, 55, 1.15, 0.84, -0.37, 0.22],
  "hi-fire": ["marquee", 50, 84, 1.75, 0.81, 0, 0.11],
  shizuku: ["type", 50, 50, 1.32, 1.12, 0.1, -0.45],
  coldfront: ["menu", 56, 52, 1.14, 0.83, 0.35, 0.24],
  coffee: ["night", 68, 49, 1.26, 1.36, -0.74, 0],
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
  const layers = `${tastes}<div class="word" aria-hidden="true">${c.headline}</div>${botanical}<div class="marks" aria-hidden="true"><span>01</span><i></i><span>04</span></div>`;
  const attributes = `class="directed ${layout}" data-shot="${motion.join(",")}"`;
  const css = `
.flavours{display:none}
.directed .word,.directed .marks,.directed .facts,.directed .dial{display:none}
.directed main{--headline:6vw}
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
.directed .journey main figure{position:absolute;left:${x}%;top:${y}%;width:100%;height:100%;max-height:none;transform:translate(-50%,-50%);z-index:1;pointer-events:none}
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
[data-template=aurora] .journey main{background:linear-gradient(#0d3a49,#639796 54%,#bc8756 68%,#57301a)}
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
.botanical .journey figure canvas{filter:drop-shadow(2vw 2vh 2vw #53152b45)}
.botanical .surface{position:absolute;inset:60% 0 0;background:repeating-radial-gradient(ellipse 62% 17% at 50% 22%,transparent 0 13%,#fff4 14%,transparent 16%);mask:linear-gradient(black,transparent 75%)}
}
`;
  return { attributes, css, layers };
}
