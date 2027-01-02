import type { Copy } from "./templateSite";

const escape = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function enhance(html: string, c: Copy, slug: string) {
  const brand = escape(c.brandTitle),
    intro = escape(c.subtitle),
    headline = escape(c.headline);
  const phone = /^[1-9]\d{7,14}$/.test(c.whatsapp) ? c.whatsapp : "";
  const whats = phone
    ? '<a class="sf-message" href="https://wa.me/' + phone + '">WhatsApp ↗</a>'
    : "";
  const schema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: c.brandTitle,
    description: c.subtitle,
    ...(c.contactEmail && c.contactEmail !== "hello@yourbrand.com"
      ? { email: c.contactEmail }
      : {}),
  })
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e");
  const photo =
    typeof c.photo === "string" &&
    /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(c.photo)
      ? '<img class="sf-photo" alt="' + brand + '" src="' + c.photo + '">'
      : "";
  const product = photo ? '<div class="sf-product">' + photo + "</div>" : "";
  const tag =
    '<meta property="og:type" content="website"><meta property="og:title" content="' +
    brand +
    " · " +
    headline +
    '"><meta property="og:description" content="' +
    intro +
    '"><meta name="twitter:card" content="summary">';
  const timing =
    slug !== "sprig" && ["long", "short"].includes(c.speed)
      ? "@media(prefers-reduced-motion:no-preference){body .journey:has(.ready)::after{height:" +
        (c.speed === "long" ? 300 : 105) +
        "svh}}"
      : "";
  const compact =
    slug === "sprig"
      ? ""
      : `@media(max-width:480px){
    body.directed header{display:flex;align-items:center;gap:10px;justify-content:space-between;padding:10px 5vw}
    body.directed header b{min-width:0;overflow-wrap:anywhere;font-size:clamp(13px,4vw,18px)}
    body.directed header nav{min-width:0;flex-shrink:0}
    body.directed header nav .cta{font-size:12px;line-height:1.2;padding:9px 12px;max-width:43vw}
    body.directed header .chapter-links{display:none}
  }
  @media(max-width:280px){
    body.directed header nav{display:none}
    body.directed header{padding:7px}
    body.directed .journey main{padding:8px;gap:4px}
    body.directed .journey main h1{font-size:21px}
    body.directed .journey main small{font-size:9px}
    body.directed .journey main p{font-size:11px}
    body.directed main .actions{display:flex;flex-wrap:wrap;gap:4px}
  }`;
  const style =
    compact +
    timing +
    ".sf-product{position:relative;width:fit-content;max-width:100%;margin:1.5rem auto}.sf-product.lit img{opacity:0}.sf-product canvas{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 14px 12px #0003)}.sf-message,.sf-form{display:inline-flex;align-items:center;margin:8px;padding:12px 20px;border-radius:99px;font:600 15px/1.4 system-ui;background:#122723;color:white;text-decoration:none}.sf-photo{display:block;max-width:100%;width:min(540px,100%);max-height:65vh;object-fit:contain;margin:1.5rem auto;border-radius:20px}.sf-stamp{width:56px;height:56px;display:block;margin-bottom:1.5rem}.sf-actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:center}.sf-actions a:focus-visible{outline:3px solid currentColor;outline-offset:3px}";
  const mark = c.brandTitle
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => Array.from(w)[0])
    .join("")
    .toUpperCase();
  const stamp =
    '<svg class="sf-stamp" viewBox="0 0 60 60" aria-hidden="true"><rect x="1" y="1" width="58" height="58" rx="18" fill="none" stroke="currentColor"/><text x="30" y="39" font-family="system-ui" font-weight="700" font-size="23" text-anchor="middle" fill="currentColor">' +
    escape(mark) +
    "</text></svg>";
  // Refit changed hero text after font loads, responsive changes and chapter switches.
  const fit = `<script>(()=>{
    const titles=[...document.querySelectorAll("main article h1,main article h2,main .hero h1")];
    let frame=0;
    function adjust(){
      frame=0;
      for(const node of titles){
        if(!node.offsetWidth)continue;
        if(node.dataset.sfFit){node.style.removeProperty("font-size");delete node.dataset.sfFit}
        const initial=parseFloat(getComputedStyle(node).fontSize);
        if(initial<=18||node.style.fontSize)continue;
        const width=node.clientWidth;
        if(!width)continue;
        const article=node.closest("article");
        const action=article?.querySelector(".cta");
        const clipped=()=>{
          const rect=node.getBoundingClientRect();
          return node.scrollWidth>width+2 || rect.right>innerWidth+2 || rect.left< -2 ||
            (action && action.offsetWidth && action.getBoundingClientRect().bottom>innerHeight+2 && rect.top>=0 && rect.top<innerHeight*.6);
        };
        const height=Math.max(innerHeight*.38,initial*1.6);
        let size=initial;
        if(node.scrollWidth>width+2)node.style.overflowWrap="anywhere";
        const original=node.scrollHeight;
        for(let i=0;i<12 && (clipped()||node.scrollHeight>height) && size>18;i++){
          size=Math.max(18,size*.91);
          node.style.setProperty("font-size",size+"px","important");
          node.dataset.sfFit="true";
        }
        if(node.dataset.sfFit && original===node.scrollHeight && clipped()){
          node.style.removeProperty("font-size");delete node.dataset.sfFit;
        }
      }
    }
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(adjust)};
    addEventListener("resize",schedule);document.fonts.ready.then(schedule);
    const main=document.querySelector("main");
    if(main)new MutationObserver(schedule).observe(main,{attributes:true,attributeFilter:["data-step","data-phase","data-pose"]});
    for(const title of titles)new MutationObserver(schedule).observe(title,{childList:true,subtree:true,characterData:true});
    schedule();
  })()</script>`;
  const actions = '<div class="sf-actions">' + whats + "<!--sf-inbox--></div>";
  html = html
    .replace("</head>", () => tag + "</head>")
    .replace("</style>", () => style + "</style>")
    .replace(
      "</body>",
      () => fit + '<script type="application/ld+json">' + schema + "</script></body>",
    );
  if (slug === "sprig")
    return html.replace("</dialog>", () => actions + "</dialog>");
  return html
    .replace(
      '<section id="highlights">',
      () => '<section id="highlights">' + stamp + product,
    )
    .replace("</section><footer>", () => actions + "</section><footer>");
}

// Added only inside the sandboxed editor, never carried into a published page.
export function editable(html: string) {
  return html.replace(
    "</body>",
    () => `<script>
(()=>{
const points=[];const link=(el,key)=>{
 if(!el)return;
 points.push([el,key]);el.tabIndex=0;
 el.style.cursor='text';
 el.style.outline='1px dashed currentColor';
 el.style.outlineOffset='3px';
 el.title='Edit this text';
 const edit=e=>{e.preventDefault();e.stopImmediatePropagation();parent.postMessage({kind:'sf-select',key},'*')};
 el.addEventListener('click',edit,true);
 el.addEventListener('keydown',e=>{if(e.key==='Enter')edit(e)});
};
const pick=(s,k)=>link(document.querySelector(s),k);
pick('header b, header .logo','brandTitle');
pick('main h1','headline');pick('main article .current small','eyebrow');
pick('main article .current p','subtitle');
pick('#contact h2','closing');pick('#highlights h2','services');
pick('#contact a','contactEmail');
document.querySelectorAll('a.cta').forEach(el=>link(el,'primaryCta'));
document.querySelectorAll('.cards article').forEach((el,i)=>{
 link(el.querySelector('h3'),'service'+(i+1));link(el.querySelector('p'),'detail'+(i+1));
});
let previous='';
function report(){
 const fields=points.flatMap(([el,key])=>{
 const r=el.getBoundingClientRect();
 if(!r.width||!r.height||r.bottom<0||r.top>innerHeight||r.left>innerWidth||r.right<0||!el.checkVisibility?.({opacityProperty:true,visibilityProperty:true}))return [];
 return [{key,x:r.left/innerWidth,y:r.top/innerHeight,w:r.width/innerWidth,h:r.height/innerHeight}];
 });
 const next=JSON.stringify(fields);
 if(next!==previous){parent.postMessage({kind:"sf-fields",fields},'*');previous=next;}
}
addEventListener("scroll",report,{passive:true});addEventListener("resize",report);
addEventListener('load',report);setInterval(report,400);report();
})();</script></body>`,
  );
}
export function command(input: string, copy: Copy): Copy | undefined {
  const text = input.trim();
  const direct = text.match(
    /^(?:change|set|update|replace) (?:only )?(?:the )?(?:hero )?(headline|title|business name|brand name|button text|subtitle|contact email) (?:to|with) (?:exactly )?(.{1,260})$/i,
  );
  if (direct) {
    const key: Copy = {
      headline: "headline",
      title: "headline",
      "business name": "brandTitle",
      "brand name": "brandTitle",
      "button text": "primaryCta",
      subtitle: "subtitle",
      "contact email": "contactEmail",
    };
    return {
      ...copy,
      [key[direct[1].toLowerCase()]]: direct[2].replace(/^["“]|["”]$/g, ""),
    };
  }
  if (
    /^(?:make (?:the )?(?:background|site|it) (?:dark|darker)|dark mode)[.!]?$/i.test(
      text,
    )
  )
    return {
      ...copy,
      bgColor: "#10131a",
      accentSecondary: "#d2e8ff",
      accentColor: "#83decd",
    };
  const wa = text.match(
    /^(?:add|set) whatsapp(?: booking)?(?: to)?\s+(\+?[0-9 ()-]+)$/i,
  );
  if (wa) {
    const n = wa[1].replace(/\D/g, "");
    if (!/^[1-9]\d{7,14}$/.test(n))
      throw Error("Include the WhatsApp country code.");
    return { ...copy, whatsapp: n };
  }
}
