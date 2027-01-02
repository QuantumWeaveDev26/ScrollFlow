import {enhance} from "./siteTools";
import {sprigSite} from "./sprig";
import { chapters } from "./chapters";
import { direction } from "./direction";
import { motionStyles, scripts } from "./motion";
import type { CatalogItem } from "@/data/catalog";
export type Copy = Record<string, string>;
const esc = (v: string) =>
  v
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const intros: Record<string,string[]> = {
  "rotunda": [
    "Exhibitions",
    "Walk through an ever-changing collection of art, photography and moving images."
  ],
  "the-long-light": [
    "Field journal",
    "From the first light on the hills to the last amber line on the horizon."
  ],
  "mire": [
    "New season",
    "Sculpted silhouettes, gathered sleeves and soft layers for after dark."
  ],
  "odaline": [
    "Ready to wear",
    "Build a wardrobe around generous cuts, natural shades and clean lines."
  ],
  "house": [
    "Architecture",
    "Private homes shaped by the slope, the trees and the view beyond."
  ],
  "rann-mahal": [
    "The palace",
    "Follow the lanterns through the courtyard to your room above the fields."
  ],
  "vesper": [
    "The dining room",
    "Wood-fired cuts, cellar wines and a table set for the evening."
  ],
  "ora": [
    "Timepieces",
    "Explore the movement beneath the dial and the hand-finished details around it."
  ],
  "dipt": [
    "Ice cream",
    "Choose a scoop, dip it in warm chocolate and catch the first drip."
  ],
  "hissy": [
    "Soda",
    "Six flavours for a fridge that never stays full."
  ],
  "aglow": [
    "Lighting",
    "Bring a soft pool of light to a bedside table or reading corner."
  ],
  "tourage": [
    "Patisserie",
    "From the first fold of butter to the crackle of a warm croissant."
  ],
  "grana": [
    "The orchard",
    "Meet the growers behind the harvest and taste the fruit in season."
  ],
  "last-train": [
    "Ramen bar",
    "A hot bowl of noodles, served until the last train home."
  ],
  "holler": [
    "Kettle chips",
    "Thin slices, big crunch and a sharp hit of sea salt and vinegar."
  ],
  "windrose": [
    "Bicycles",
    "Find a frame for fast city streets and long rides beyond the last turn."
  ],
  "somata": [
    "Anatomy atlas",
    "Explore the branching airways that carry each breath."
  ],
  "splash": [
    "Street food",
    "A little heat, plenty of crunch and a whole lot of dipping."
  ],
  "hi-fire": [
    "Pizza",
    "Blistered edges and a soft centre, straight from the oven."
  ],
  "shizuku": [
    "Matcha bar",
    "Choose your tea, watch it bloom and stir the layers into cold milk."
  ],
  "coldfront": [
    "Frozen treats",
    "Six flavours, one freezer and a fresh waffle cone."
  ],
  "coffee": [
    "Roastery",
    "Follow the beans from the roast to the first sip of your morning cup."
  ],
  "synapse": [
    "AI workspace",
    "Bring questions, notes and answers together in a shared workspace."
  ],
  "ondine": [
    "Skin care",
    "Find a simple routine for the way your skin feels today."
  ],
  "dyenn": [
    "Cultured dairy",
    "From a copper kettle by the coast to a spoonful at breakfast."
  ],
  "glazier": [
    "Doughnuts",
    "Fresh rings finished with glaze, toasted nuts and a scatter of sprinkles."
  ],
  "oscilla": [
    "Watch collection",
    "Turn the case to see how light travels across brushed steel."
  ],
  "concave": [
    "Skateboards",
    "Pick the shape, the artwork and the hardware for your next deck."
  ],
  "envoi": [
    "Flowers",
    "Send a hand-tied bouquet of the best stems in season."
  ],
  "etale": [
    "Fragrance",
    "Sea salt on warm skin, captured in a little glass bottle."
  ],
  "heliotrope": [
    "Sculpture",
    "Study classical forms from every angle in the digital sculpture garden."
  ],
  "saanjh": [
    "Lakeside stays",
    "Spend an evening in the pavilion as the sun settles over the lake."
  ],
  "otis": [
    "Character studio",
    "Meet Otis and see how a small gesture changes his expression."
  ],
  "selene": [
    "Space archive",
    "Watch Earth rise above a quiet lunar horizon."
  ],
  "naiade": [
    "Fine jewellery",
    "Explore luminous stones set in delicate bands of gold."
  ],
  "glacier": [
    "Natural history",
    "Follow a flock across the valley as the last light fades."
  ],
  "fluxora": [
    "Wearable tech",
    "Explore an immersive headset built around the way you move."
  ],
  "visor": [
    "Mixed reality",
    "Try a new perspective on work, play and the space around you."
  ],
  "monsoon": [
    "Walking holidays",
    "Trace a winding path through the hills after the rains."
  ],
  "aurora": [
    "Electric travel",
    "Drive past the city lights and into the open desert."
  ],
  "burger-stack": [
    "The menu",
    "Lift the toasted bun and find out what goes into every layer."
  ],
  "energy-fibres": [
    "Optical systems",
    "Follow a pulse of light through a bundle of fine optical fibres."
  ],
  "coffee-spiral-scroll": [
    "Coffee beans",
    "From a spiral of roasted beans to a full-bodied cup."
  ],
  "stone-mill-matcha": [
    "Japanese tea",
    "See how slow turns of a stone mill transform tea leaves into matcha."
  ],
  "knitwear": [
    "Knit collection",
    "Follow a single red thread from the first stitch to the finished sweater."
  ],
  "protein-bars": [
    "Snack bars",
    "Choose a flavour to tuck into your bag for the road ahead."
  ],
  "freight-services-hero": [
    "Container logistics",
    "Follow your cargo from the first lift at the port to the final delivery."
  ],
  "fox-couture": [
    "Streetwear",
    "Bold frames, relaxed layers and a fox with a taste for colour."
  ],
  "moss-island": [
    "Living landscapes",
    "Explore the tiny ecosystems growing on an island of moss."
  ],
  "renaissance-film": [
    "Short film",
    "Step back from the canvas and discover another world beyond the frame."
  ]
};
const scenery: Record<string,string> = {
 rotunda:"1b1b20 f5e4c6 534a53", "the-long-light":"f0e7d9 582e22 fca666", mire:"f4f1ea 151312 d89b98", odaline:"eee6db 39251d c39778", house:"172420 fbead2 57705a", "rann-mahal":"271709 fde8b6 985623", vesper:"f3ebd8 51161c 993848",ora:"080c15 b7ddff 25477a",dipt:"14372d ffe4ba 6f1118",hissy:"c5a9fc 38173b eb7993",aglow:"bac8ad 24351f e7b77f",tourage:"ffe294 58291b eb7b79",grana:"104c76 ffeab7 346354","last-train":"f0e5cf 291a13 e6ae52",holler:"a9e1df 151414 e2734e",windrose:"353aaa faf0ec 965dde",somata:"efd3d3 431823 b26cb2",splash:"141b66 ffe3a5 793142","hi-fire":"281713 ffe7d1 c33421",shizuku:"e5e8c9 18361f 9e9ade",coldfront:"f399ae 401233 ad5ace",coffee:"20150f f1d7b9 6f4a34",synapse:"230648 e7cfff 8b37ef",ondine:"faf0e8 482b2b e8b7ac",dyenn:"95c6e6 1c3224 f1cb87",glazier:"f3a4bb 491c21 f4ca62",oscilla:"dae5ec 112639 9aacae",concave:"e8a4b7 2b1924 d678a1",envoi:"102728 ffdcc5 78202e",etale:"173961 f9ecc8 6d98bc",heliotrope:"133c2a fef4dc 416f55",saanjh:"ecc8ae 582720 ac7768",otis:"0a0b13 f8dd61 2536c4",selene:"070b15 e9f5ff 34467b",naiade:"081717 51d2c4 14403c",glacier:"38271d f4e3c2 895831",fluxora:"210e0a fff1de e75e25",visor:"dde0ed 101425 a6a7bf",monsoon:"ced2bd 19260e 829167",aurora:"16434a ffedcc b87734",
 "burger-stack":"17120b fdc869 683315","coffee-spiral-scroll":"241308 f3bd85 76401c","energy-fibres":"110e08 f4dcaa 68441c","fox-couture":"eee9de 5a2a13 e9824b","freight-services-hero":"f8f8f8 141e36 72b8c1",knitwear:"f6ece0 301c18 e4a392","moss-island":"deebe9 293d14 93b968","protein-bars":"b6a1d2 201024 f3bc65","renaissance-film":"ae140a fef3dc 501510","stone-mill-matcha":"f9f2e5 394320 a98c63"
};
const palettes = [
  ["#171512", "#f0dfb6", "#926239"],
  ["#251813", "#ffc582", "#c95721"],
  ["#17171c", "#d1bffd", "#6566c6"],
  ["#ffe9eb", "#922741", "#ed769d"],
  ["#101921", "#dbf2ff", "#6092a7"],
  ["#ede9df", "#393328", "#a99476"],
  ["#22152f", "#ffcd9d", "#ae4b3e"],
  ["#131519", "#cfdeed", "#555c72"],
  ["#eef6ea", "#214f36", "#72bca0"],
  ["#1a1719", "#ff794a", "#b81e45"],
];
const forms: Record<string, string> = {
  rotunda: "arch",
  "the-long-light": "sun",
  mire: "lens",
  sprig: "can",
  odaline: "wave",
  house: "arch",
  "rann-mahal": "arch",
  vesper: "device",
  ora: "bloom",
  dipt: "lens",
  coffee: "can",
  "coffee-spiral-scroll": "can",
  "hot-sauce": "can",
  "protein-bars": "device",
  "burger-stack": "stack",
  "glass-ornaments": "bloom",
  "vhs-archive": "device",
  "big-wave-rider": "wave",
  "alpine-tower-ride": "arch",
  "bakery-tour": "stack",
  "energy-fibres": "wave",
  "stone-mill-matcha": "can",
};
const motifs = [
  "arch",
  "sun",
  "lens",
  "can",
  "wave",
  "device",
  "stack",
  "bloom",
];
const sceneHeadlines:Record<string,string>={
  house:"An Island Villa, One Scroll Away", "rann-mahal":"Where the light rests",
  vesper:"Cabernet Sauvignon",ora:"Time. Redefined.", dipt:"Cold heart. Hot coat.",
  hissy:"Soda that can’t sit still.", tourage:"Le Classique", grana:"Grana makes you grand.",
  "last-train":"Tonkotsu",holler:"Sea salt & cider vinegar",windrose:"Mistral",
  splash:"Born to be dunked.",shizuku:"Matcha",coldfront:"Melt on purpose.",
  coffee:"Discover the Superior Taste in Every Sip!",synapse:"Systems that answer first",
  ondine:"Your skin, finally",glazier:"Strawberry Milk",oscilla:"Every part on show.",
  concave:"Moth Season",etale:"The hush between tides.",heliotrope:"Turn toward the light.",
  saanjh:"Udaipur",otis:"Hey, I’m Otis",selene:"Beyond the pale blue.",
  naiade:"Born in still water. Worn after dark.",glacier:"Frozen in time",
  fluxora:"Technology crafted for all, not machines",visor:"Future Vision",
  monsoon:"Weather any storm",aurora:"Design that lights the way",
  "burger-stack":"Flavour in every layer.", "coffee-spiral-scroll":"Pour in spirals.",
  knitwear:"It starts with one thread.", "protein-bars":"Berry Oat",
  "moss-island":"Measure the Living Planet"
};
export function defaults(item: CatalogItem): Copy {
  const [bgColor, accentColor, accentSecondary] =
    scenery[item.slug]?.split(" ").map(hex=>"#"+hex) ?? palettes[(item.featuredRank - 1) % 10];
  const chapter = chapters[item.slug];
  const sprig = item.slug === "sprig";
  return {
    brandTitle: item.title,
    headline: sprig ? "Rhubarb" : (sceneHeadlines[item.slug] ?? item.title),
    eyebrow: sprig ? "Sparkling botanical soda" : (intros[item.slug]?.[0] ?? item.category),
    subtitle: sprig
      ? "Forced rhubarb, pink grapefruit and a crack of pink peppercorn. Tart, bright, a little bit loud."
      : (intros[item.slug]?.[1] ?? item.description),
    primaryCta: sprig ? "Add a 12-pack" : "Get in touch",
    secondaryCta: sprig ? "Flavours" : "Explore",
    contactEmail: "hello@yourbrand.com",
    bgColor:sprig?"#faeeed":bgColor,
    accentColor:sprig?"#be4763":accentColor,
    accentSecondary:sprig?"#421322":accentSecondary,
    services: sprig ? "Stockists" : "Highlights",
    service1: chapter?.[0] ?? "Approach",
    detail1: chapter?.[1] ?? "Share the idea behind your work.",
    service2: chapter?.[2] ?? "Process",
    detail2: chapter?.[3] ?? "Describe how your team works.",
    service3: chapter?.[4] ?? "Results",
    detail3: chapter?.[5] ?? "Show what customers can expect.",
    closing: sprig ? "Your fridge" : "Let’s talk",
  };
}
function art(shape: string, seed: number, brand: string) {
  const range = (n: number, fn: (i: number) => string) =>
    Array.from({ length: n }, (_, i) => fn(i)).join("");
  const motif =
    shape === "can"
      ? `<g transform="rotate(-10 260 270)"><rect x="152" y="60" width="216" height="414" rx="42" fill="url(#foil)"/><path d="M152 158Q243 96 368 161V374Q254 429 152 370Z" fill="var(--pop)"/><circle cx="260" cy="266" r="96" fill="var(--paper)"/><text x="260" y="280" font-family="Georgia" font-size="43" font-weight="bold" fill="var(--ink)" text-anchor="middle" textLength="148" lengthAdjust="spacingAndGlyphs">${brand}</text><rect x="165" y="51" width="190" height="18" rx="8" fill="url(#foil)"/><rect x="165" y="460" width="190" height="14" rx="7" fill="url(#foil)"/>${range(18, (i) => '<circle cx="' + (170 + ((i * 59) % 170)) + '" cy="' + (83 + ((i * 137) % 350)) + '" r="' + ((i % 5) + 2) + '" fill="white" opacity=".53"/>')}</g>`
      : shape === "arch"
        ? range(
            12,
            (i) =>
              `<path d="M${34 + i * 15} 495V239a${226 - i * 15} ${205 - i * 12} 0 0 1 ${452 - i * 30} 0V495" fill="none" stroke="url(#metal)" stroke-width="14"/>`,
          )
        : shape === "wave"
          ? range(
              44,
              (i) =>
                `<path d="M0 ${190 + i * 5} C145 ${-200 + i * 15} 325 ${700 - i * 13} 520 ${120 + i * 6}" fill="none" stroke="url(#metal)" stroke-width="3"/>`,
            )
          : shape === "device" || shape === "stack"
            ? range(
                shape === "stack" ? 6 : 3,
                (i) =>
                  `<rect x="113" y="${150 + i * 42}" width="300" height="145" rx="36" transform="rotate(${-25 + i * 4} 260 260)" fill="url(#metal)" stroke="var(--key)"/>`,
              )
            : shape === "bloom"
              ? range(
                  15,
                  (i) =>
                    `<ellipse cx="260" cy="159" rx="66" ry="135" transform="rotate(${24 * i} 260 260)" fill="url(#metal)" fill-opacity=".52" stroke="var(--key)"/>`,
                )
              : shape === "sun"
                ? '<circle cx="260" cy="245" r="196" fill="url(#metal)"/>' +
                  range(
                    22,
                    (i) =>
                      `<rect y="${270 + i * 10}" width="520" height="${i / 2}" fill="var(--paper)"/>`,
                  )
                : range(
                    19,
                    (i) =>
                      `<ellipse cx="260" cy="260" rx="${210 - i * 6}" ry="206" transform="rotate(${i * 8 + seed} 260 260)" fill="url(#metal)" fill-opacity=".12" stroke="url(#metal)" stroke-width="5"/>`,
                  );
  return `<svg aria-hidden="true" viewBox="0 0 520 520"><defs><linearGradient id="metal" x2="1" y2=".65"><stop stop-color="var(--pop)"/><stop offset=".48" stop-color="var(--key)"/><stop offset="1" stop-color="var(--pop)"/></linearGradient><linearGradient id="foil"><stop stop-color="#79767a"/><stop offset=".24" stop-color="#fff"/><stop offset=".8" stop-color="#959298"/><stop offset="1" stop-color="#fdfcff"/></linearGradient></defs>${motif}</svg>`;
}
export function templateSite(item: CatalogItem, changes: Copy = {}) {
 const copy={...defaults(item),...changes}
 return enhance(renderTemplate(item,changes),copy,item.slug)
}
function renderTemplate(item: CatalogItem, changes:Copy) {
  const initial = defaults(item),
    c: Copy = {};
  for (const k of Object.keys(initial)) {
    const v = typeof changes[k] === "string" ? changes[k] : initial[k];
    c[k] = ["bgColor", "accentColor", "accentSecondary"].includes(k)
      ? /^#[0-9a-f]{6}$/i.test(v)
        ? v
        : initial[k]
      : esc(v);
  }
  if(item.slug==="sprig")return sprigSite(c);
  const shot = direction(item.slug,c);
  const seed = item.featuredRank - 1;
  const shape =
    forms[item.slug] ||
    motifs[(seed * 5 + Math.floor(seed / 10)) % motifs.length];
  const reverse = seed % 4 === 1 || seed % 4 === 2;
  const serif = seed % 3 === 0 || shape === "arch";
  const ink = (hex: string) =>
    [1, 3, 5].reduce(
      (a, n, i) =>
        a + parseInt(hex.slice(n, n + 2), 16) * [0.299, 0.587, 0.114][i],
      0,
    ) > 148
      ? "#19171a"
      : "#fffaf4";
  const style=[
 "header{border:0}main{background:linear-gradient(90deg,var(--paper) 50%,color-mix(in srgb,var(--pop) 30%,var(--paper)) 50%)}figure{padding:5%}",
 "main{display:flex;flex-direction:column;justify-content:center;position:relative;text-align:center}main article{z-index:1}main figure{position:absolute;inset:5%;opacity:.52}svg{height:100%}h1{font-weight:400;font-size:9vw}main p{margin-inline:auto}.actions{justify-content:center}",
 "header{margin-inline:5%;padding-inline:0}figure{background:var(--pop);border-radius:50% 50% 0 0;overflow:hidden}h1{text-transform:uppercase}.cards{grid-template-columns:2fr 1fr 1fr}",
 "h1{font-size:8.6vw;color:var(--key)}figure:before{content:'';position:absolute;inset:12% 0;border-radius:50%;border:1px solid var(--key);transform:rotate(-28deg)}main{background:linear-gradient(transparent 60%,color-mix(in srgb,var(--pop) 50%,var(--paper)))}",
 "main{grid-template-columns:38% 59%}header b{font-weight:400;letter-spacing:.16em;text-transform:uppercase}.cta{border:1px solid var(--key);background:transparent;color:var(--ink)}h1{font-size:6vw}",
 "figure{background:var(--ink);padding:6%;border-radius:4px}h1{font-weight:400}main{background:none}#highlights article{border-left:1px solid;padding:20px;border-top:0}",
 "main{position:relative;grid-template-columns:52% 45%}figure{border-radius:50% 50% 8px 8px;background:linear-gradient(var(--pop),var(--paper))}h1{font-weight:400;font-style:italic}",
 "main{background:linear-gradient(115deg,transparent 55%,var(--pop))}small{border:1px solid;border-radius:50px;padding:7px 13px}h1{font-size:8vw}.cards article{padding:28px;border-radius:24px;background:#80808022;border:none}",
 "main{grid-template-columns:54% 43%;border-radius:44px;margin:0 3%;background:color-mix(in srgb,var(--pop) 20%,var(--paper))}header{border:0}h1{font-weight:400}",
 "header{border-width:3px}figure{border:1px solid var(--pop);background:repeating-linear-gradient(135deg,transparent 0 26px,#ffffff09 26px 27px)}h1{letter-spacing:-.09em;text-transform:uppercase}#highlights{background:var(--ink);color:var(--paper)}"
 ][seed%10]
  const mail = encodeURIComponent(
    changes.contactEmail ?? initial.contactEmail,
  ).replaceAll("%40", "@");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${c.brandTitle} · ${c.headline}</title><meta name="description" content="${c.subtitle}"><style>
 *{box-sizing:border-box}html{scroll-behavior:smooth}body{--paper:${c.bgColor};--ink:${ink(c.bgColor)};--key:${c.accentColor};--pop:${c.accentSecondary};margin:0;background:var(--paper);color:var(--ink);font:16px/1.5 system-ui,sans-serif;overflow-wrap:anywhere}header,footer,.actions,nav{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap}header,footer{padding:1.6rem 5vw;border-bottom:1px solid color-mix(in srgb,currentColor 18%,transparent)}b,h1,h2{font-family:${serif ? "Georgia,serif" : "Arial,sans-serif"};letter-spacing:-.065em;line-height:.99;margin:0}b{font-size:1.65rem}a{color:inherit;text-decoration:none}a:hover{text-decoration:underline}section{padding:6vw 5vw}main{overflow:clip;background:radial-gradient(ellipse at ${reverse ? 24 : 76}% 48%,color-mix(in srgb,var(--pop) 42%,transparent),transparent 49%);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;min-height:calc(100svh - 90px);padding:3vw 5vw;gap:3vw}article{min-width:0}small{letter-spacing:.13em;text-transform:uppercase;font:600 12px monospace;color:var(--key)}h1{font-size:clamp(44px,7.4vw,130px);margin:.2em 0}p{opacity:.82;max-width:48ch;margin:1.4em 0 2em}.actions{justify-content:start}.cta{display:inline-block;padding:13px 22px;border-radius:${seed % 3 === 2 ? "5px" : "50px"};font-weight:650;background:var(--key);color:${ink(c.accentColor)}}figure{margin:0;order:${reverse ? -1 : 1};position:relative}svg{width:100%;max-height:74svh;display:block;filter:drop-shadow(0 26px 16px #0002);animation:float 6s ease-in-out infinite alternate;transform-origin:center}@keyframes float{to{transform:translateY(-2%) rotate(${seed % 2 ? 4 : -5}deg)}}h2{font-size:clamp(36px,5vw,86px);margin-bottom:.6em}.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3vw}.cards article{border-top:1px solid;padding-top:24px}h3{font-size:1.45rem;margin:12px 0}#contact{background:var(--key);color:${ink(c.accentColor)}}#contact a{font-size:1.4rem;text-decoration:underline}
 @media(min-width:661px){${style}} header>*{min-width:0;max-width:100%}nav a,.actions a{max-width:100%}svg{overflow:visible}main{overflow:clip}
 @media(max-width:660px){main,.cards{grid-template-columns:100%}nav a:first-child{display:none}figure{order:0}svg{height:36vh}main{padding:32px 6vw}section{padding:42px 6vw}header{gap:12px}header .cta{padding:9px 14px;font-size:14px}}@media(prefers-reduced-motion:reduce){svg{animation:none}html{scroll-behavior:auto}}
 ${motionStyles}${shot.css}</style></head><body ${shot.attributes} data-template="${item.slug}"><header><b>${c.brandTitle}</b><nav><a href="#highlights">${c.services}</a><a class="cta" href="#contact">${c.primaryCta}</a></nav></header><div class="journey"><main>${shot.layers}<article><div class="current"><small>${c.eyebrow}</small><h1>${c.headline}</h1><p>${c.subtitle}</p><div class="actions"><a class="cta" href="#contact">${c.primaryCta}</a><a href="#highlights">${c.secondaryCta} ↓</a></div></div>${[1,2,3].map(i=>`<div><small>0${i} / 03 · ${c.services}</small><h2>${c["service"+i]}</h2><p>${c["detail"+i]}</p><a class="cta" href="#contact">${c.primaryCta}</a></div>`).join("")}</article><figure>${art(shape, seed, c.brandTitle)}</figure></main></div><section id="highlights"><h2>${c.services}</h2><div class="cards">${[1, 2, 3].map((i) => "<article><small>0" + i + "</small><h3>" + c["service" + i] + "</h3><p>" + c["detail" + i] + "</p></article>").join("")}</div></section><section id="contact"><h2>${c.closing}</h2><a href="mailto:${mail}">${c.contactEmail}</a></section><footer>© ${c.brandTitle}<a href="#">↑</a></footer>${scripts}</body></html>`;
}
