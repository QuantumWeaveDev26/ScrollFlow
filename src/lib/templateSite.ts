import type { CatalogItem } from "@/data/catalog";
export type Copy = Record<string, string>;
const esc = (v: string) =>
  v
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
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
export function defaults(item: CatalogItem): Copy {
  const [bgColor, accentColor, accentSecondary] =
    palettes[(item.featuredRank - 1) % 10];
  const sprig = item.slug === "sprig";
  return {
    showFilm: item.videoUrl ? "yes" : "no",
    brandTitle: item.title,
    headline: sprig ? "Rhubarb" : item.title,
    eyebrow: sprig ? "Botanical soda · 01" : item.category,
    subtitle: sprig
      ? "Bright rhubarb, pink peppercorn and a crisp sparkling finish."
      : item.description,
    primaryCta: sprig ? "Order a case" : "Get in touch",
    secondaryCta: sprig ? "Discover the blend" : "Explore",
    contactEmail: "hello@yourbrand.com",
    bgColor,
    accentColor,
    accentSecondary,
    services: sprig ? "Inside the can" : "Highlights",
    service1: sprig ? "Rhubarb" : "Approach",
    detail1: sprig
      ? "Tart, bright and freshly pressed."
      : "Share the idea behind your work.",
    service2: sprig ? "Pink peppercorn" : "Process",
    detail2: sprig
      ? "A gentle kick of spice."
      : "Describe how your team works.",
    service3: sprig ? "Sparkling water" : "Results",
    detail3: sprig
      ? "Fine bubbles and a clean finish."
      : "Show what customers can expect.",
    closing: sprig ? "Stock your fridge" : "Let’s talk",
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
  const film = item.videoUrl && c.showFilm === "yes"
    ? `<div id="film"><video aria-label="${esc(item.title)} template film" loading="lazy" muted playsinline loop autoplay controls preload="metadata" src="${esc(item.videoUrl)}"></video></div>`
    : "";
  const mail = encodeURIComponent(
    changes.contactEmail ?? initial.contactEmail,
  ).replaceAll("%40", "@");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${c.brandTitle} · ${c.headline}</title><meta name="description" content="${c.subtitle}"><style>
 *{box-sizing:border-box}html{scroll-behavior:smooth}body{--paper:${c.bgColor};--ink:${ink(c.bgColor)};--key:${c.accentColor};--pop:${c.accentSecondary};margin:0;background:var(--paper);color:var(--ink);font:16px/1.5 system-ui,sans-serif;overflow-wrap:anywhere}header,footer,.actions,nav{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap}header,footer{padding:1.6rem 5vw;border-bottom:1px solid color-mix(in srgb,currentColor 18%,transparent)}b,h1,h2{font-family:${serif ? "Georgia,serif" : "Arial,sans-serif"};letter-spacing:-.065em;line-height:.99;margin:0}b{font-size:1.65rem}a{color:inherit;text-decoration:none}a:hover{text-decoration:underline}section{padding:6vw 5vw}main{overflow:clip;background:radial-gradient(ellipse at ${reverse ? 24 : 76}% 48%,color-mix(in srgb,var(--pop) 42%,transparent),transparent 49%);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;min-height:calc(100svh - 90px);padding:3vw 5vw;gap:3vw}article{min-width:0}small{letter-spacing:.13em;text-transform:uppercase;font:600 12px monospace;color:var(--key)}h1{font-size:clamp(44px,7.4vw,130px);margin:.2em 0}p{opacity:.82;max-width:48ch;margin:1.4em 0 2em}.actions{justify-content:start}.cta{display:inline-block;padding:13px 22px;border-radius:${seed % 3 === 2 ? "5px" : "50px"};font-weight:650;background:var(--key);color:${ink(c.accentColor)}}figure{margin:0;order:${reverse ? -1 : 1};position:relative}svg{width:100%;max-height:74svh;display:block;filter:drop-shadow(0 26px 16px #0002);animation:float 6s ease-in-out infinite alternate;transform-origin:center}@keyframes float{to{transform:translateY(-2%) rotate(${seed % 2 ? 4 : -5}deg)}}h2{font-size:clamp(36px,5vw,86px);margin-bottom:.6em}.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3vw}.cards article{border-top:1px solid;padding-top:24px}h3{font-size:1.45rem;margin:12px 0}#contact{background:var(--key);color:${ink(c.accentColor)}}#contact a{font-size:1.4rem;text-decoration:underline}
 @media(min-width:661px){${style}} header>*{min-width:0;max-width:100%}nav a,.actions a{max-width:100%}svg{overflow:visible}main{overflow:clip}
 @media(max-width:660px){main,.cards{grid-template-columns:100%}nav a:first-child{display:none}figure{order:0}svg{height:36vh}main{padding:32px 6vw}section{padding:42px 6vw}header{gap:12px}header .cta{padding:9px 14px;font-size:14px}}@media(prefers-reduced-motion:reduce){svg{animation:none}html{scroll-behavior:auto}}
 #film{padding:3vw 5vw;perspective:1400px;scroll-margin-top:5vh}
 #film video{display:block;width:100%;max-height:88svh;aspect-ratio:16/9;object-fit:contain;background:#090909;border-radius:clamp(10px,2vw,32px);box-shadow:0 24px 64px #0003}
 @supports(animation-timeline:view()){
 @media(prefers-reduced-motion:no-preference){
 @keyframes revealFilm{from{transform:rotateX(18deg) scale(.86)}to{transform:rotateX(0) scale(1)}}
 #film video{animation:revealFilm linear both;animation-timeline:view();animation-range:entry 0% entry 85%}
 }}
 </style></head><body data-template="${item.slug}"><header><b>${c.brandTitle}</b><nav><a href="#highlights">${c.services}</a><a class="cta" href="#contact">${c.primaryCta}</a></nav></header><main><article><small>${c.eyebrow}</small><h1>${c.headline}</h1><p>${c.subtitle}</p><div class="actions"><a class="cta" href="#contact">${c.primaryCta}</a><a href="#highlights">${c.secondaryCta} ↓</a>${film ? '<a href="#film">Watch film &#9655;</a>' : ""}</div></article><figure>${art(shape, seed, c.brandTitle)}</figure></main>${film}<section id="highlights"><h2>${c.services}</h2><div class="cards">${[1, 2, 3].map((i) => "<article><small>0" + i + "</small><h3>" + c["service" + i] + "</h3><p>" + c["detail" + i] + "</p></article>").join("")}</div></section><section id="contact"><h2>${c.closing}</h2><a href="mailto:${mail}">${c.contactEmail}</a></section><footer>© ${c.brandTitle}<a href="#">↑</a></footer></body></html>`;
}
