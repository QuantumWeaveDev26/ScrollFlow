import { subjectMotion } from "./subjectMotion";
import { lightRig } from "./lightRig";
import lighting from "./sceneLighting.json";
import { ink } from "./sprigInk";
import { scripts, controller } from "./motion";

export function sprigSite(c: Record<string, string>) {
  const items = [
    [
      c.headline,
      "pink peppercorn",
      c.subtitle,
      "21",
      "Pink grapefruit · Pink peppercorn",
      "4",
      "112",
      "Lively",
      "3.4",
      c.headline,
    ],
    [
      c.service1,
      "lime leaf",
      c.detail1,
      "26",
      "Kaffir lime leaf · Lime",
      "5",
      "207",
      "Round",
      "3.0",
      "Passion",
    ],
    [
      c.service2,
      "lemon",
      c.detail2,
      "9",
      "Lemon · Lemon verbena",
      "1",
      "318",
      "Electric",
      "3.8",
      "Indigo",
    ],
    [
      c.service3,
      "elderflower",
      c.detail3,
      "7",
      "Elderflower · Sea salt",
      "0",
      "404",
      "Crisp",
      "3.2",
      c.service3,
    ],
  ];
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${c.brandTitle}</title><style>
*{box-sizing:border-box;margin:0}body{font:1.14vw Arial;scrollbar-width:none}::-webkit-scrollbar{width:0}button,a{background:none;font:inherit;color:inherit;border:0;cursor:pointer;text-decoration:none}button:hover,a:hover{opacity:.76}
.journey{height:265svh}main{--paper:${c.bgColor};--ink:${c.accentSecondary};--pop:${c.accentColor};height:100svh;display:grid;position:sticky;top:0;overflow:hidden;color:var(--ink);background:radial-gradient(ellipse at 46% 43%,#ffffff65,transparent 80%),var(--paper)}
main[data-step="1"]{--paper:#faf3dd;--ink:#402409;--pop:#d5912d}
main[data-step="2"]{--paper:#e9ebfd;--ink:#171649;--pop:#5056d9}
main[data-step="3"]{--paper:#eaf5ef;--ink:#19362b;--pop:#418460}
header,footer,.row,nav,.price,.pill,.line{display:flex;align-items:center;justify-content:space-between;gap:2vw}
header,footer,article,figure,.rail,.ghost,.meter,.facts,.words,.cal{position:absolute}
header,footer{left:3.27%;right:3.27%;z-index:3}header{top:3.7%}
b,h1,h2,.ghost,.logo,strong{font:bold 3vw Georgia,serif;letter-spacing:-.052em;-webkit-text-stroke:.035em}
.logo{font-size:2.7vw;text-transform:lowercase;line-height:1}.logo span{color:var(--pop)}
.pill{border:1px solid #32122038;border-radius:50px;padding:.7em 1em;gap:.6em;font-size:1.06vw}.pill:last-child{padding:.36em .45em .36em 1em}.pill span,.cta span{background:var(--ink);color:white;border-radius:50%;padding:.4em;min-width:1.8em}
article,figure,figure canvas{inset:0;width:100%;height:100%}figure{pointer-events:none;z-index:1}article{pointer-events:none}.ghost{white-space:nowrap;font-size:20vw;line-height:.87;top:30.5%;width:100%;text-align:center;color:var(--pop);opacity:.24;letter-spacing:-.08em}
.words,.facts{left:3.27%;width:32.45%}.words{top:13%}small,.taste,.meter{font:.82vw monospace;letter-spacing:.14em;text-transform:uppercase}small{opacity:.68}.words small:before{content:"";display:inline-block;width:.85em;height:.85em;background:var(--pop);border-radius:50%;margin-right:1em}
.title{font-size:5vw;line-height:1;margin:1.05vw 0 .16vw;white-space:nowrap;transform-origin:left}em{font:italic 2.4vw Georgia}
.facts{z-index:2;top:33.5%;border-radius:1.4vw;padding:.3vw 1.3vw;background:#ffffff52;backdrop-filter:blur(12px);border:1px solid #0001;box-shadow:0 2vw 4vw #33102219;font-size:1.04vw}.row{height:3.15vw}.row+.row{border-top:1px solid #0002}.row small{text-align:left;flex:1;font-size:.77vw}.row small:nth-child(3){flex:.8}
.cal,.meter{right:3.27%;text-align:right}.cal{top:17%}.cal strong{margin-right:.12em}.cal strong{font-size:5.9vw;line-height:1}.meter{top:33.6%;width:18%}.meter svg{width:100%;display:block}.meter p{margin-top:1.2vw;opacity:.6;text-transform:none;letter-spacing:.04em}
footer{bottom:4%;align-items:end;color:white}main[data-step="1"] .rail,main[data-step="1"] footer{color:var(--ink)}footer p{width:23.5vw;line-height:1.5;font-size:1.25vw;margin-bottom:2.45vw;text-shadow:0 1px 4px #0003}
.rail{left:50%;transform:translateX(-50%);width:26.6vw;bottom:5.6%;display:flex;justify-content:space-around;z-index:4;color:white}.rail:before{content:"";position:absolute;bottom:.7vw;background:linear-gradient(#fff8,transparent);height:1.15vw;width:100%;border-radius:1vw}
.taste{white-space:nowrap;width:25%;position:relative;font-size:.76vw}.taste canvas{display:block;width:3.4vw;margin:0 auto 1.15vw;transition:transform .4s}.taste[aria-pressed=true] canvas,.taste:hover canvas{transform:translateY(-1.15vw)}.price{text-align:right;gap:1.4vw}.price b{font-size:2.3vw}.cta{border-radius:5em;padding:.55em .6em .55em 1.7em;background:white;color:#251b1d}.cta span{display:inline-block;background:var(--pop);margin-left:.7em;font-size:1.45em;padding:.38em}
dialog{margin-left:auto;height:100%;max-height:none;width:min(490px,100%);border:none;background:#f5f9f6;color:#182921;padding:22px;font:14px Arial;animation:slide .32s ease-out}dialog::backdrop{background:#14392935;backdrop-filter:blur(5px)}@keyframes slide{from{transform:translateX(100%)}}dialog h2{font-size:42px}dialog h3{font:bold 25px Georgia}dialog button{padding:9px}dialog canvas{width:34px;max-width:100%}.line{gap:4px;margin-bottom:16px}.shelf,.tray{display:grid;grid-template-columns:repeat(12,1fr);padding:25px 14px 10px;background:linear-gradient(#222,#555 12%,white 13%,#383942 18%,#121318 80%,#777 85%,#111 90%);border-radius:20px;margin:16px 0}.tray{background:#e6d3b0;grid-template-columns:repeat(6,1fr);padding:7px;gap:6px}.tray button{padding:0;height:60px;background:#ccb58f;box-shadow:inset 0 4px 10px #4323;border-radius:6px}.choices button{width:25%;font:10px monospace;text-transform:uppercase}.dark{background:#192e23;color:white;padding:14px;border-radius:30px;display:block;text-align:center}button:disabled{opacity:.35}dialog section{border:1px solid #0002;border-radius:14px;padding:14px;margin:18px 0}
.grab{position:absolute;cursor:grab;touch-action:none;z-index:2}.grab:active{cursor:grabbing}.hint{position:absolute;bottom:0;left:0}@media(max-aspect-ratio:13/10){.hint{display:none}body{font-size:2.7vw}.logo{font-size:5vw}.pill{font-size:2.3vw}.words{top:12%;width:66%}.title{font-size:9vw}em{font-size:4.8vw}small{font-size:1.6vw}.facts{width:57%;top:24%;font-size:1.8vw}.row{height:5vw}.row small,.meter{font-size:1.35vw}.meter{top:22%;width:30%}.cal{top:12%}.ghost{top:43%}.rail{bottom:12%;width:70%}.taste{font-size:2vw}.taste canvas{width:8vw}.rail:before{bottom:2vw}footer{align-items:center;bottom:2%}footer p{font-size:2.7vw;width:44vw}.price b,.cta{font-size:2.65vw}.meter p{display:none}}
@media(min-width:761px) and (min-aspect-ratio:6/5){.journey{background:#fff}main{margin-inline:2.95vw}}
main::after{content:"";inset:0;position:absolute;pointer-events:none;background:var(--bounce,none)}</style><body><div class="journey"><main data-step="0">
<header><div class="logo">${c.brandTitle}<span>.</span></div><nav><button id="flavours">${c.secondaryCta}</button><a href="mailto:${c.contactEmail}">${c.services}</a><button class="pill" id="sound">·····　 Sound off</button><button class="pill" id="bag">Bag <span>0</span></button></nav></header>
${items
  .map(
    (
      [name, sub, desc, kcal, ingredients, sugar, batch, fizz, vol, short],
      i,
    ) => `<article ${i ? "hidden" : ""}><div class="ghost">${short}</div><div class="words"><small>N°0${i + 1} / 04 — ${c.eyebrow}</small><${i ? "h2" : "h1"} class="title">${name}</${i ? "h2" : "h1"}><em>&amp; ${sub}</em></div>
<div class="facts"><div class="row"><small>Botanicals</small>${name} · ${ingredients}</div><div class="row"><small>Sugar</small>${sugar} g<small>Per can</small>330 ml</div><div class="row"><small>Batch</small>No. ${batch}<small>Fizz</small>${fizz}</div></div>
<div class="cal"><small>Per can</small><br><strong>${kcal}</strong> <em>kcal</em></div>
<div class="meter"><svg viewBox="0 0 230 135" fill="none" stroke="currentColor"><path d="M20 110a95 95 0 0 1 190 0" stroke-width="6" opacity=".13"/><path d="M20 110a95 95 0 0 1 190 0" stroke-width="6" stroke="var(--pop)" stroke-linecap="round" stroke-dasharray="${[154, 90, 160, 110][i]} 320"/>${Array.from({ length: 31 }, (_, j) => `<path transform="rotate(${j * 6} 115 110)" d="M32 110h${j % 5 ? 6 : 14}" opacity=".55"/>`).join("")}<g class="needle"><path fill="currentColor" d="M113 110L115 37L117 110Z"/><circle cx="115" cy="110" r="6" stroke-width="4" fill="var(--pop)"/></g><text x="66" y="114" font-size="8" fill="currentColor" stroke="none">FLAT</text><text x="141" y="114" font-size="8" fill="currentColor" stroke="none">WILD</text></svg><div class="line">CO₂ · ${fizz} <span>${vol} vol</span></div><p>Shake the can in the air, then</p></div><p hidden>${desc}</p></article>`,
  )
  .join("")}
<figure><canvas></canvas></figure><div class="grab" aria-hidden="true"></div><div class="rail">${items.map((a) => `<button class="taste"><canvas width="110" height="180"></canvas>${a[9]}</button>`).join("")}</div>
<footer><small class="hint">♧ Grab the can · Stir the drink</small><p>${c.subtitle}</p><div class="price"><div><small>12 × 330 ml</small><br><b>€24</b></div><button class="cta">${c.primaryCta}<span>+</span></button></div></footer>
<dialog><div class="line"><h2>${c.closing}</h2><span id="count"></span><button id="close" aria-label="Close">✕</button></div><div id="packs"></div><section><div class="line"><h3>Mix a 12-pack</h3><span id="total"></span></div><div class="tray"></div><div class="choices line"></div><div class="line"><button id="fill">Fill the rest at random</button><button id="empty">Empty</button><button class="dark" id="mix">Add mixed pack</button></div></section><h3 class="line" id="sum"></h3><a class="dark" id="order" href="mailto:${c.contactEmail}">Request order by email</a></dialog></main></div>${scripts.replace(controller, () => scene)}</body></html>`;
}

const scene = String.raw`
(async () => {
  const prints = await Promise.all(
    ${JSON.stringify(ink)}.map((data) =>
      createImageBitmap(
        new Blob([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))], {
          type: "image/webp",
        }),
      ),
    ),
  );
  const $ = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s)),
    main = $("main"),
    figure = $("figure"),
    canvas = $("figure canvas"),
    ctx = canvas.getContext("2d"),
    tabs = all(".taste"),
    slides = all("article"),
    names = slides.map((a) => a.querySelector(".title").textContent);
  const palettes = [
    ["#b62d53", "#d4466c", "#f1b9c5"],
    ["#e59934", "#e7ae41", "#f8da89"],
    ["#283cb2", "#4956e5", "#b5bafa"],
    ["#338460", "#61b18b", "#a5d7bc"],
  ];
  let seed = 8139;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const tau = Math.PI * 2,
    T = THREE;
  function oval(g, x, y, w, h, color, ang = 0) {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, w, h, ang, 0, tau);
    g.fill();
  }
  function grad(g, x, y, w, h, ...colors) {
    let l = g.createLinearGradient(x, y, x + w, y + h);
    colors.forEach((c, i) => l.addColorStop(i / (colors.length - 1), c));
    return l;
  }
  function fruit(g, i) {
    oval(g, 0, 0, 96, 96, ["#b3231f", "#551f0e", "#e1b137", "#235424"][i]);
    oval(g, 0, 0, 89, 89, "#ffe6bc");
    oval(g, 0, 0, 81, 81, ["#e7735b", "#f3ad32", "#f9e79d", "#c9d984"][i]);
    for (let j = 0; j < 12; j++) {
      g.rotate(tau / 12);
      if (i === 0 || i === 2) g.fillRect(0, -81, 2, 81);
      for (let k = 0; k < 75; k++) {
        let r = rand() * 74,
          a = rand() * 0.46;
        oval(
          g,
          r * Math.sin(a),
          -r * Math.cos(a),
          2,
          5,
          rand() > 0.48 ? "#fff4" : "#57180421",
          a,
        );
      }
      if (i === 1)
        for (let n = 0; n < 5; n++)
          oval(g, rand() * 16, -18 - rand() * 53, 4, 6, "#462411", rand());
      if (i === 3) oval(g, 0, -30, 4, 14, "#fff7ad");
    }
  }
  function artwork(i) {
    const a = document.createElement("canvas");
    a.width = 1800;
    a.height = 1040;
    const g = a.getContext("2d", { willReadFrequently: true }),
      red = palettes[i][0];
    g.fillStyle = red;
    g.fillRect(0, 0, 1800, 1040);
    g.translate(900, 0);
    g.beginPath();
    g.roundRect(-320, 7, 640, 1020, [280, 280, 22, 22]);
    g.fillStyle = ["#f8dbcb", "#ffedc6", "#eef1ff", "#edeecf"][i];
    g.fill();
    g.strokeStyle = "#452315";
    g.lineWidth = 5;
    g.stroke();
    // Keep printed artwork above the editable wordmark.
    g.drawImage(prints[i], -375, 0, 750, i === 1 ? 618 : 653);
    g.textAlign = "center";
    g.fillStyle = "#301a17";
    g.font = "bold 187px Georgia";
    g.fillText($(".logo").textContent.toLowerCase(), 0, 762, 584);
    g.font = "24px monospace";
    g.fillText("S P A R K L I N G   B O T A N I C A L", 0, 852, 530);
    g.font = "italic 55px Georgia";
    g.fillText(names[i], 0, 929, 505);
    g.font = "26px monospace";
    g.fillText("N°0" + (i + 1) + "    330 ml", 0, 994);
    for (let j = 0; j < 30; j++) {
      g.fillStyle = "#fff9";
      g.fillRect(421, 140 + j * 24, 260 * rand() + 100, 7);
    }
    for (let j = 0; j < 26000; j++) {
      g.fillStyle = rand() < 0.5 ? "#fff3" : "#27080a30";
      g.fillRect(rand() * 1800 - 900, rand() * 1040, rand() * 4, rand() * 7);
    }
    for (let j = 0; j < 3000; j++) {
      let x = rand() * 1800 - 900,
        y = rand() * 1040,
        r = rand() ** 4 * 8 + 1;
      oval(
        g,
        x,
        y,
        r,
        r * 1.1,
        grad(g, x, y - r, 0, 2 * r, "#14090099", "#fff1", "#fffc"),
      );
      oval(g, x - r * 0.25, y - r * 0.55, r * 0.25, r * 0.22, "#fff9");
    }
    const map = new T.CanvasTexture(a);
    map.anisotropy = 4;
    map.colorSpace = T.SRGBColorSpace;
    return map;
  }
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(480, 760);
  const world = new T.Scene(),
    cam = new T.OrthographicCamera(-120, 120, 190, -190, 1, 1500);
  cam.position.z = 800;
  const can = new T.Group();
  world.add(can);
  function mesh(geo, mat) {
    let m = new T.Mesh(geo, mat);
    can.add(m);
    return m;
  }
  const steel = new T.ShaderMaterial({
    uniforms: { pigment: { value: new T.Color() } },
    vertexShader:
      "varying vec3 n; varying vec3 local; void main(){local=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: [
      "uniform vec3 pigment; varying vec3 n; varying vec3 local;",
      "void main(){vec3 a=normalize(n);float x=a.x+.06*sin(a.y*8.);",
      "float v=.615+.19*cos(x*3.9)+.065*sin(x*10.)+.055*cos(a.y*14.);",
      "v+=.28*exp(-pow(abs(x+.24)*5.,2.))+.28*exp(-pow(abs(x-.37)*16.,2.));",
      "float band=.87*exp(-pow(abs(local.y-166.)*.34,2.))+.28*exp(-pow(abs(local.y-131.)*.092,2.));",
      "float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;",
      "if(a.y>.9)v=.58+.28*sin(local.x*.083)+.14*cos(local.z*.135);",
      "v+=.19*exp(-pow(abs(local.y-176.)*.48,2.))+.024*sin(local.y*3.4);vec3 c=mix(vec3(v,v-.016,v+.006),pigment,band*.53);",
      "gl_FragColor=vec4(c+grain*.057,1.);}",
    ].join(" "),
  });
  mesh(
    new T.LatheGeometry(
      [
        [0, -179],
        [77, -179],
        [82, -171],
        [91, -154],
        [91, 131],
        [90.9, 134],
        [90.1, 137],
        [89, 139],
        [80, 157],
        [78.6, 160],
        [78, 161],
        [78, 170],
        [79, 172],
        [81, 176],
        [79, 180],
        [76, 180],
        [73, 177],
        [70, 176],
        [67, 177],
        [64, 178],
        [0, 178],
      ].map((v) => new T.Vector2(...v)),
      96,
    ),
    steel,
  );
  for (let y of [178, -177]) {
    let rim = mesh(new T.TorusGeometry(78, 3.5, 12, 96), steel);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = y;
  }
  const maps = palettes.map((_, i) => artwork(i)),
    label = mesh(
      new T.CylinderGeometry(91.4, 91.4, 282, 120, 1, true),
      new T.MeshBasicMaterial({ map: maps[0] }),
    );
  label.position.y = -15;
  label.rotation.y = Math.PI;
  // A clear varnish layer reflects the two strip lights as the cylinder turns.
  label.material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 coatNormal;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "coatNormal=normalMatrix*normal;\n#include <begin_vertex>",
      );
    shader.fragmentShader =
      "varying vec3 coatNormal;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        [
          "vec3 N=normalize(coatNormal);",
          "float strip=.037*exp(-pow(abs(N.x+.24)*6.,2.))+.034*exp(-pow(abs(N.x-.41)*14.,2.));",
          "float fresnel=pow(1.-abs(N.z),3.);",
          "outgoingLight=outgoingLight*(.98-.42*fresnel)+vec3(1.,.98,.94)*(strip+.04*fresnel);",
          "#include <opaque_fragment>",
        ].join("\n"),
      );
  };
  // Droplets share geometry and ride the surface as the can turns.
  const dew = new T.InstancedMesh(
    new T.SphereGeometry(1, 8, 6),
    new T.ShaderMaterial({
      vertexShader:
        "varying vec3 N;void main(){N=normalMatrix*mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec3 N;void main(){vec3 n=normalize(N);float sparkle=smoothstep(.80,.99,dot(n,normalize(vec3(-.37,.52,.72))));float rim=smoothstep(.3,.88,-n.y);float a=.10+.48*pow(1.-abs(n.z),2.)+.84*sparkle+.68*rim;gl_FragColor=vec4(vec3(.08+.94*sparkle+.92*rim),a);}",
      transparent: true,
      depthWrite: false,
    }),
    2600,
  );
  const bead = new T.Object3D();
  for (let k = 0; k < dew.count; k++) {
    const a = rand() * tau,
      y = k < 700 ? 117 + rand() * 14 : rand() * 276 - 146,
      r = 0.38 + rand() ** 4 * 2.45;
    bead.position.set(91.55 * Math.sin(a), y, 91.55 * Math.cos(a));
    bead.rotation.y = a;
    bead.scale.set(r, r * 1.17, r * 0.78);
    bead.updateMatrix();
    dew.setMatrixAt(k, bead.matrix);
  }
  can.add(dew);
  const pull = mesh(new T.TorusGeometry(15, 4, 8, 48), steel);
  pull.rotation.x = Math.PI / 2;
  pull.scale.set(0.78, 1.35, 1);
  pull.position.set(0, 180, 8);
  const opening = mesh(
    new T.CircleGeometry(18, 48),
    new T.MeshBasicMaterial({ color: "#312224" }),
  );
  opening.scale.set(1.25, 1, 1);
  opening.rotation.x = -Math.PI / 2;
  opening.position.set(0, 178.2, 36);
  ${subjectMotion}
  function render(i, angle, pitch = 0.062) {
    steel.uniforms.pigment.value.set(palettes[i][0]);
    label.material.map = maps[i];
    can.rotation.set(pitch, angle, 0);
    renderSubject(renderer,world,cam,can,Number(figure.dataset.progress));
  }
  function paint(g, x, y, w, h, angle, alpha) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(w / 240, h / 380);
    g.globalAlpha = alpha;
    g.drawImage(renderer.domElement, -120, -190, 240, 380);
    g.restore();
  }
  tabs.forEach((t, i) => {
    render(i, 0);
    paint(t.firstChild.getContext("2d"), 55, 90, 94, 178, 0, 1);
    t.onclick = () => jump(i);
  });
  let previousWidth = innerWidth,
    previousHeight = innerHeight,
    current = -1,
    sound = false,
    audio;
  let flight,
    flying = false;
  function stopFlight() {
    cancelAnimationFrame(flight);
    flying = false;
  }
  let manual = false;
  function beginGesture() {
    stopFlight();
    manual = true;
  }
  addEventListener("wheel", beginGesture, { passive: true });
  addEventListener("touchstart", beginGesture, { passive: true });
  function jump(i) {
    stopFlight();
    manual = false;
    clearTimeout(settle);
    const start = performance.now(),
      from = scrollY,
      to = (i * (document.documentElement.scrollHeight - innerHeight)) / 3;
    const duration = reduce.matches
      ? 0
      : Math.min(
          5200,
          (12000 * Math.abs(to - from)) /
            (document.documentElement.scrollHeight - innerHeight),
        );
    function move(now) {
      const u = duration ? Math.min(1, (now - start) / duration) : 1;
      scrollTo(0, from + (to - from) * u);
      if (u < 1) flight = requestAnimationFrame(move);
      else flying = false;
    }
    flying = true;
    move(start);
  }
  $("#flavours").onclick = () => jump((current + 1) % 4);
  $("#sound").onclick = () => {
    sound = !sound;
    $("#sound").textContent = "·····　 Sound " + (sound ? "on" : "off");
    if (sound) audio ??= new AudioContext();
  };
  function pop() {
    if (!sound) return;
    let o = audio.createOscillator(),
      g = audio.createGain(),
      t = audio.currentTime;
    o.frequency.exponentialRampToValueAtTime(1200, t + 0.09);
    g.gain.setValueAtTime(0.065, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(t + 0.1);
  }
  const reduce = matchMedia("(prefers-reduced-motion:reduce)");
  function resize() {
    let narrow = innerWidth / innerHeight <= 1.3;
    canvas.width = narrow ? 800 : 1280;
    canvas.height = Math.round((canvas.width * innerHeight) / innerWidth);
    for (let h of all(".title,.ghost")) {
      if (h.parentElement.hidden) continue;
      h.style.transform =
        "scaleX(" + Math.min(1, h.clientWidth / h.scrollWidth) + ")";
    }
  }
  onresize = () => {
    const old = scrollY / (previousHeight * 1.65);
    resize();
    if (previousWidth !== innerWidth) scrollTo(0, old * innerHeight * 1.65);
    previousWidth = innerWidth;
    previousHeight = innerHeight;
  };
  resize();
  const bubbles = Array.from({ length: 360 }, () => [
    rand(),
    rand(),
    1 + rand() ** 4 * 6,
    10 + rand() * 36,
  ]);
  // Recorded positions relative to the resting centre, in 1280x720 units.
  const mirror = document.createElement("canvas"),
    below = document.createElement("canvas");
  // Quarter-second samples relative to each flavour selection.
  // Each row specifies horizontal displacement, lift, roll and label rotation.
  const resting = [
    [0, 0, 0, 0],
    [25, -12, 0.16, 0.32],
    [-27, 5, -0.18, -0.05],
    [0, 0, 0, 0],
  ];
  const tracks = [
    [
      [-19, -383, 0.09, 0.03],
      [-51, 69, -0.12, 0.28],
      [-73, 37, -0.66, 0.66],
      [-57, -35, -0.7, 0.48],
      [-48, -6, -0.51, 0.135],
      [-24, 19, -0.22, 0.22],
      [4, 22, 0, 0.41],
      [15, -16, 0.18, 0.35],
    ],
    [
      [-48, -476, -0.33, 0.16],
      [-54, 45, -0.34, -0.52],
      [8, -62, 0.06, -0.4],
      [41, -30, 0.36, -0.22],
      [77, 48, 0.46, -0.06],
      [24, 18, 0.29, -0.12],
      [7, 8, 0.03, -0.13],
      [-7, -4, -0.14, -0.08],
    ],
    [
      [69, -369, 0.46, 1.32],
      [70, 32, 0.35, 1.8],
      [6, -60, 0.02, 1.48],
      [-38, -11, -0.25, 1.16],
      [-54, 47, -0.36, 0.58],
      [-39, 32, -0.23, 0.2],
      [-7, 0, -0.04, 0],
      [0, -3, 0.08, -0.34],
    ],
  ];
  const floodKeys = [
    [0, 0, 0.5, 0.85, 0.54, 0.37, 0.14, 0.025, 0],
    [0, 0, 0.14, 0.85, 0.86, 0.44, 0.2, 0.045, 0],
    [0, 0, 0.26, 0.86, 0.87, 0.41, 0.16, 0.04, 0],
  ];
  function interpolate(keys, u) {
    const k = Math.floor(u),
      v = u - k,
      get = (j) => keys[Math.max(0, Math.min(keys.length - 1, k + j))];
    const a = get(-1),
      b = get(0),
      c = get(1),
      d = get(2);
    return (
      b +
      0.5 *
        v *
        (c - a + v * (2 * a - 5 * b + 4 * c - d + v * (3 * (b - c) + d - a)))
    );
  }
  function pose(segment, u) {
    const first = resting[segment],
      last = resting[segment + 1];
    const keys = [
      first,
      first,
      [0, segment === 0 ? -110 : 0, 0, 0],
      [0, -300, 0, 1],
      [0, -800, 0, 1],
      [0, -840, 0, 1],
      [0, -820, 0, 1],
      [0, -790, 0, 1],
      ...tracks[segment],
      last,
    ];
    const result = first.map((_, j) =>
      interpolate(
        keys.map((row) => row[j]),
        u,
      ),
    );
    return [
      ...result,
      Math.max(0, interpolate(floodKeys[segment], u)),
      1 + 0.045 * Math.exp(-((u - 9) ** 2) / 1.5),
    ];
  }
  const spray = Array.from({ length: 1540 }, () => [
    rand() * tau,
    120 + rand() * 820,
    280 + rand() * 1220,
    rand() * 0.105,
    0.65 + rand() ** 3 * 5.2,
  ]);
  // Supply independent horizontal and vertical wave gradients at each texel.
  // Keep this small buffer on the CPU rather than reading the WebGL scene back.
  const surface = document.createElement("canvas");
  surface.width = 480;
  surface.height = 64;
  const plane = surface.getContext("2d", { willReadFrequently: true });
  const result = plane.createImageData(480, 64);
  const trig = Float32Array.from({ length: 4096 }, (_, k) =>
    Math.sin((k * tau) / 4096),
  );
  // Damped wave equation on a shallow grid. A fixed step keeps the
  // propagation speed independent of the browser's drawing rate.
  const stride = 242,
    cells = stride * 98;
  const heightMap = new Float32Array(cells),
    velocity = new Float32Array(cells);
  let tick = 0,
    priorX = 120,
    priorDepth = 0;
  function waterStep(time, center, depth, radius, impact) {
    const target = Math.floor(time * 75);
    if (target === tick) return;
    const dx = Math.max(-5, Math.min(5, center - priorX));
    const dz = Math.max(-1, Math.min(1, depth - priorDepth));
    const impulse = dz * 3 + impact * 0.6;
    priorX = center;
    priorDepth = depth;
    tick = Math.max(tick, target - 6);
    while (tick < target) {
      tick++;
      for (let z = 1; z <= 96; z++) {
        for (let x = 1, k = z * stride + 1; x <= 240; x++, k++) {
          const h = heightMap[k];
          const lap =
            heightMap[k - 1] +
            heightMap[k + 1] +
            heightMap[k - stride] +
            heightMap[k + stride] -
            4 * h;
          const edge = Math.min(x, z, 241 - x, 97 - z);
          let v =
            (velocity[k] + 0.36 * lap) *
            (edge < 9 ? 0.83 + edge * 0.017 : 0.987);
          const rx = x - center,
            rz = z - 59;
          if (Math.abs(rx) < radius + 4 && Math.abs(rz) < radius + 4) {
            const distance = Math.sqrt(rx * rx + rz * rz);
            const rim = Math.max(0, 1 - Math.abs(distance - radius) * 0.33);
            if (rim > 0) {
              const force =
                tick === target
                  ? 0.36 * impulse + (0.16 * depth * dx * rx) / radius
                  : 0;
              v +=
                rim *
                (force +
                  0.044 *
                    depth *
                    Math.sin(tick * 0.16 + rx * 0.17 + rz * 0.08));
            }
          }
          velocity[k] = v;
        }
      }
      for (let k = stride + 1; k < cells - stride - 1; k++)
        heightMap[k] += velocity[k];
    }
  }
  function surfaceSlope(x, z) {
    const k =
      (1 + Math.min(95, Math.max(0, z | 0))) * stride +
      1 +
      Math.min(239, Math.max(0, x | 0));
    return heightMap[k + stride] - heightMap[k - stride];
  }
  function refract(g, buffer, top, w, h, t, center, energy) {
    plane.clearRect(0, 0, 480, 64);
    plane.drawImage(buffer, 0, 0, 480, 64);
    const source = plane.getImageData(0, 0, 480, 64).data,
      pixels = result.data;
    const clock = t * 890;
    for (let row = 0; row < 64; row++) {
      const cross = trig[(row * 187 + clock) & 4095];
      for (let x = 0; x < 480; x++) {
        const a = trig[(x * 64 + row * 278 + clock + cross * 560) & 4095];
        const b = trig[(x * 139 - row * 453 - clock * 1.5 + a * 334) & 4095];
        const c = trig[(x * 43 + row * 94 + clock * 0.47 + b * 172) & 4095];
        const dx = x - center * 480,
          dy = (row - 40) * 4;
        const radial = Math.sqrt(dx * dx + dy * dy);
        const swell =
          trig[(radial * 211 - clock * 3) & 4095] / (1 + radial * 0.021);
        const k = (1 + Math.floor(row * 1.5)) * stride + 1 + (x >> 1);
        const normalX = heightMap[k + 1] - heightMap[k - 1];
        const normalZ = heightMap[k + stride] - heightMap[k - stride];
        const slope =
          0.55 * a +
          0.32 * b +
          0.38 * c +
          swell * (0.9 + energy) +
          2.6 * normalX;
        const sx = Math.min(479, Math.max(0, (x + 1.9 * slope) | 0));
        const sy = Math.min(
          63,
          Math.max(0, (row + 0.85 * b + 0.9 * c + swell + normalZ * 4) | 0),
        );
        const idx = 4 * (sy * 480 + sx),
          out = 4 * (row * 480 + x);
        const light =
          5 * (a + b + c) +
          12 * swell +
          Math.min(90, Math.max(-40, normalZ * 21 + normalX * 15)) +
          Math.max(0, slope - 1.25) * 38;
        for (let j = 0; j < 3; j++) pixels[out + j] = source[idx + j] + light;
        pixels[out + 3] = source[idx + 3];
      }
    }
    plane.putImageData(result, 0, 0);
    g.drawImage(surface, 0, top, w, h);
  }
  const grab = document.querySelector(".grab");
  let holding = null,
    rotation = 0,
    offset = 0,
    rise = 0,
    splashAt = -100,
    lastDraw = 0;
  grab.onpointerdown = (e) => {
    if (holding || e.button !== 0) return;
    grab.setPointerCapture(e.pointerId);
    holding = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  grab.onpointermove = (e) => {
    if (holding?.id !== e.pointerId) return;
    const dx = (e.clientX - holding.x) / innerWidth;
    rotation = dx * 10;
    offset = Math.max(-0.21, Math.min(0.21, dx));
    rise = Math.max(
      -0.38,
      Math.min(0.08, (e.clientY - holding.y) / innerHeight),
    );
  };
  grab.onlostpointercapture = () => {
    holding = null;
    if (rise < -0.07 && !reduce.matches)
      splashAt = performance.now() / 1000 + 0.12;
  };
  ${lightRig}
  const bounceKeys=${JSON.stringify(lighting.sprig)};
  function draw(t) {
    if (!holding) {
      const decay = reduce.matches
        ? 0
        : Math.exp(-Math.max(0, t - lastDraw) * 10);
      offset *= decay;
      rotation *= decay;
      rise *= decay;
    }
    lastDraw = t;
    let p = Math.max(
        0,
        Math.min(
          1,
          scrollY / (document.documentElement.scrollHeight - innerHeight),
        ),
      ),
      i = Math.min(3, Math.floor(p * 3 + 0.825)),
      d = p * 3 - i;
    figure.dataset.progress = p;
    lightScene(bounceKeys,p);
    if (i !== current) {
      current = i;
      main.dataset.step = i;
      slides.forEach((s, j) => {
        s.hidden = i !== j;
        tabs[j].setAttribute("aria-pressed", i === j);
      });
      $("footer p").textContent = slides[i].lastChild.textContent;
      resize();
      pop();
    }
    if (reduce.matches) {
      d = 0;
      t = 0;
    }
    const stage = Math.max(0, Math.min(3, p * 3)),
      segment = Math.min(2, Math.floor(stage));
    const u = reduce.matches
      ? i === segment
        ? 0
        : 16
      : 16 * (stage - segment);
    const [drift, lift, roll, turn, flood, zoom] = pose(segment, u);
    const impact = t - splashAt < 1.45 ? t - splashAt : (u - 8.27) * 0.25;
    const strength = impact < 0 ? 0 : Math.exp(-impact * 2.4);
    const entry = Math.max(0, Math.min(1, -lift / 380));
    const g = ctx,
      W = canvas.width,
      H = canvas.height,
      m = W === 800,
      sc = Math.min(W / 1280, H / 720) * (m ? Math.min(2, H / 860) : 1) * zoom,
      cx = W / 2 + drift * sc + W * offset,
      cy = H * (m ? 0.54 : 0.595),
      surge = flood,
      water = H * (m ? 0.69 : 0.715) - H * surge,
      back = water - H * 0.144,
      col = palettes[u > 1.05 ? segment + 1 : i],
      angle = roll + offset * 1.3 + 0.008 * Math.sin(t * 1.7);
    g.clearRect(0, 0, W, H);
    const submerged = Math.min(1, surge * 2);
    const y = cy + rise * H + lift * sc + Math.sin(t * 2) * 1.8;
    const contact = cx - (water - 40 * sc - y) * Math.tan(angle);
    const depth =
      Math.max(0, Math.min(1, (y + 245 * sc - water) / (146 * sc))) *
      (1 - submerged);
    waterStep(t, (contact / W) * 240, depth, ((91 * sc) / W) * 240, strength);

    const tone = u > 1.05 ? segment + 1 : i;
    const depthColor = ["#9a143e", "#edad3e", "#2921ac", "#438763"][tone];
    const deep = ["#923259", "#ab6030", "#1c2286", "#38674d"][tone];
    slides[i].style.opacity = String(u < 2.6 ? 1 : 1 - submerged);
    $("footer p").style.opacity = $(".hint").style.opacity = String(
      1 - submerged,
    );
    g.fillStyle = grad(
      g,
      0,
      water,
      0,
      H - water,
      col[1] + "a8",
      submerged > 0.5 ? deep : depthColor,
    );
    g.fillRect(0, water - 22 * strength, W, H - water + 22 * strength);

    g.save();
    g.globalAlpha = 1 - submerged;
    g.translate(cx, cy + lift * sc);
    g.scale(sc, sc);
    g.rotate(angle);
    g.filter = "blur(" + (22 + entry * 20) + "px)";
    g.fillStyle = "#2c192126";
    g.beginPath();
    g.roundRect(25, -222, 186, 460, 48);
    g.fill();
    g.restore();
    g.save();
    g.globalAlpha = 1 - submerged;
    g.fillStyle = grad(
      g,
      0,
      back,
      0,
      H * 0.15,
      ["#efc2cf87", "#f4dda378", "#cdd2ff78", "#bee9d878"][i],
      ["#e8b0bba8", "#f3daaba4", "#b6bcfba0", "#a8dac4a4"][i],
      ["#dba3b0d7", "#f1d49bcb", "#a9aef4cc", "#9bcebccc"][i],
    );
    g.fillRect(0, back, W, water - back);
    g.save();
    g.translate(cx, back + 4);
    g.scale(1, -0.65);
    g.font = "bold " + W * 0.2 + "px Georgia";
    g.textAlign = "center";
    g.fillStyle = col[0] + "1d";
    g.fillText(tabs[i].textContent, 0, 0, W * 0.86);
    g.restore();
    // Reflect the lettering and the moving product shadow on the back plane.
    g.save();
    g.filter = "blur(15px)";
    g.globalAlpha = Math.max(0, 1 + lift / 420);
    oval(g, cx + 88 * sc, water - 60 * sc, 160 * sc, 41 * sc, "#2e142445");
    g.restore();
    for (let j = 0; j < 4; j++) {
      let x = W * [0.15, 0.35, 0.79, 0.87][j] + 14 * Math.sin(t + j),
        y = water - H * [0.052, 0.13, 0.073, 0.1][j] + 5 * Math.cos(t + j);
      if (i === 1) {
        x = W * [0.14, 0.13, 0.81, 0.935][j];
        y = water - H * [0.115, 0.036, 0.04, 0.07][j] + 4 * Math.cos(t + j);
      }
      if (i === 2 && j % 3) continue;
      if (i === 1 && j % 3 === 0) y += entry * H * 0.216;
      if (i === 1 && impact >= 0)
        y -= Math.sin(impact * 9) * strength * (j % 3 === 0 ? 86 : 60) * sc;
      if (i === 1 && j % 3 !== 0) y -= entry * H * 0.038;

      g.save();
      // The reflected fruit shortens with its distance from the waterline.
      const reflectionHeight = Math.max(
        0,
        Math.min(38 * sc, water - y - 12 * sc),
      );
      if (reflectionHeight > 2 && !entry) {
        g.save();
        g.translate(x, y + 11 * sc);
        g.scale(sc, -reflectionHeight / 96);
        g.globalAlpha = 0.42;
        oval(
          g,
          0,
          -52,
          45,
          47,
          i === 0 ? ["#648043", "#992241", "#ce9963", "#d27159"][j] : col[0],
        );
        g.restore();
      }
      oval(g, x, y + 19 * sc, 51 * sc, 12 * sc, "#48251924");
      g.translate(x, y);
      g.rotate((i === 0 && j === 1 ? -0.32 : 0) + 0.11 * Math.cos(t + j));
      g.scale(sc * 0.53, sc * 0.14);
      if (i === 1 && !(j % 3)) {
        for (let step = 135; step >= 0; step -= 5)
          oval(
            g,
            0,
            step,
            105 - step * 0.17,
            101,
            grad(g, -105, 0, 210, 0, "#361823", "#63362a", "#230e15"),
          );
        oval(g, 0, 6, 105, 100, "#4d2017");
        fruit(g, 1);
      } else if (i === 1) {
        fruit(g, 3);
      } else if (i === 0 && j < 3) {
        if (!j) oval(g, 0, 0, 91, 50, "#89ac55", -0.6);
        else {
          g.fillStyle = grad(
            g,
            0,
            -78,
            0,
            160,
            "#ffe1b8",
            j === 1 ? "#b31d42" : "#d3ad78",
            "#903442",
          );
          g.fillRect(-80, -78, 160, 156);
          oval(g, -80, 0, 17, 78, "#ffdfbb");
        }
      } else fruit(g, i);
      g.restore();
    }
    if (water > 0 && surge < 0.35) {
      // Sample a separate reflection buffer to avoid feedback across refracted rows.
      const h = Math.ceil(water - back);
      if (mirror.width !== W || mirror.height !== h) {
        mirror.width = W;
        mirror.height = h;
      }
      const r = mirror.getContext("2d");
      r.clearRect(0, 0, W, h);
      r.drawImage(canvas, 0, -back);
      g.save();
      g.globalAlpha = 0.72;
      for (let n = 0; n < 160; n++) {
        const u = 0.5 + 0.48 * Math.sin(n * 9.53 + t * 0.09),
          v = 0.5 + 0.46 * Math.cos(n * 18.4 + t * 0.15);
        oval(
          g,
          u * W,
          back + v * h,
          5 + 19 * v,
          1 + 2 * v,
          n % 3 ? "#fff2" : "#8a637818",
        );
      }
      g.globalAlpha = 0.86;
      refract(g, mirror, back, W, h, t, cx / W, strength);
      g.restore();
    }
    g.restore();
    cam.zoom = 1;
    cam.updateProjectionMatrix();
    render(
      i,
      turn + rotation + 0.012 * Math.sin(t * 0.68),
      0.043 + 0.03 * Math.sin(roll * 4),
    );
    grab.style.left = (cx / W) * 100 + "%";
    grab.style.top = (y / H) * 100 + "%";
    grab.style.width = ((180 * sc) / W) * 100 + "%";
    grab.style.height = ((450 * sc) / H) * 100 + "%";
    grab.style.transform = "translate(-50%,-50%) rotate(" + angle + "rad)";
    paint(g, cx, y, sc * 231, sc * 489, angle, 1);
    // Displace the submerged label relative to the portion seen through air.
    if (water > 0 && water < H && y + 250 * sc > water) {
      const r = below.getContext("2d"),
        line = Math.floor(water);
      if (below.width !== W || below.height !== H) {
        below.width = W;
        below.height = H;
      }
      r.clearRect(0, 0, W, H);
      r.drawImage(canvas, 0, 0);
      const left = cx - 220 * sc;
      for (let v = line; v < H; v += 3) {
        const dep = (v - line) / sc;
        const bend =
          2 * Math.sin(t * 2 + dep * 0.14) +
          Math.sin(dep * 0.78 + t) +
          12 * Math.sin(angle) * Math.exp(-dep / 100);
        g.drawImage(
          below,
          left,
          line + (v - line) * 0.96 + 2 * Math.cos(dep * 0.48 + t),
          440 * sc,
          3,
          left + bend,
          v,
          440 * sc,
          3,
        );
      }
    }
    // Reflect the lower label across the moving meniscus.
    if (surge < 0.1 && y + 210 * sc > water) {
      const line = water - 43 * sc;
      const r = mirror.getContext("2d");
      r.clearRect(0, 0, W, mirror.height);
      r.drawImage(canvas, 0, -line + mirror.height);
      g.save();
      for (let n = 0; n < 43 * sc; n += 2) {
        const wave =
          surfaceSlope((contact / W) * 240, 59 + n * 0.82) * 6 +
          Math.sin(t * 4 + n * 0.54) * 1.8;
        g.globalAlpha = 0.73 * (1 - n / (55 * sc));
        g.drawImage(
          mirror,
          contact - 102 * sc,
          mirror.height - 2 - n * 0.9,
          204 * sc,
          2,
          contact - 102 * sc + wave,
          line + n,
          204 * sc,
          2,
        );
      }
      g.restore();
    }
    if (entry > 0.4 && surge < 0.1) {
      g.save();
      g.globalAlpha = entry;
      oval(g, cx, water - 47 * sc, 88 * sc, 19 * sc, "#6e392731");
      g.strokeStyle = "#ffffffa0";
      g.stroke();
      g.restore();
    }
    if (depth > 0.01) {
      // Fresnel edge at the immersed arc, with a broken highlight on crests.
      g.save();
      for (let ring = 0; ring < 4; ring++) {
        const radius = 91 + ring * 4;
        g.beginPath();
        for (let n = 0; n <= 120; n++) {
          const a = (n * Math.PI) / 120;
          const x = contact + Math.cos(a) * radius * sc;
          const z = Math.sin(a) * radius;
          const slope = surfaceSlope((x / W) * 240, 59 + (z * 240 * sc) / W);
          const v =
            water +
            sc * (-42 + z * 0.15 + 3 * slope + 0.8 * Math.sin(x * 0.13 + t));
          if (!n) g.moveTo(x, v);
          else g.lineTo(x, v);
        }
        g.globalAlpha = depth * (1 - ring * 0.24);
        g.strokeStyle =
          ring === 0 ? "#fffdf8e0" : ring === 1 ? "#4b182238" : "#fff9";
        g.lineWidth = ring === 0 ? 1.8 : 1;
        g.stroke();
      }
      g.restore();
    }
    // Ballistic droplets and an expanding, damped displacement at the point of impact.
    if (impact > 0 && impact < 0.68) {
      // Expand the ring with impact velocity and collapse it under gravity.
      const age = impact,
        base = water - 40 * sc,
        reach = 91 + age * 310;
      const lip = Math.max(0, age * (1970 - 3400 * age));
      g.save();
      for (let layer = 0; layer < 4; layer++) {
        const sheet = grad(
          g,
          0,
          base - lip * sc,
          0,
          Math.max(1, lip * sc),
          "#ffffff38",
          col[2] + "63",
          col[0] + "28",
        );
        let prev;
        for (let n = 0; n <= 136; n++) {
          const a = (n * Math.PI) / 136,
            z = Math.sin(a);
          const crest =
            (0.73 +
              0.2 * Math.cos(a * 11 + layer) +
              0.1 * Math.sin(a * 27 + age * 11) +
              0.055 * Math.cos(a * 73)) *
            lip;
          const h = crest * (1 - 0.67 * z) * (1 - layer * 0.16);
          const x = cx + Math.cos(a) * (reach + layer * 8) * sc;
          const v = base + (z * reach * 0.14 - h) * sc;
          const bx = cx + Math.cos(a) * reach * 0.68 * sc;
          if (prev) {
            g.beginPath();
            g.moveTo(prev.bx, base + 14 * sc);
            g.lineTo(prev.x, prev.v);
            g.lineTo(x, v);
            g.lineTo(bx, base + 14 * sc);
            g.fillStyle = sheet;
            g.fill();
            g.beginPath();
            g.moveTo(prev.x, prev.v);
            g.lineTo(x, v);
            g.strokeStyle = n % 5 ? "#ffffffb3" : col[0] + "77";
            g.lineWidth = 1.6;
            g.stroke();
            if (n % 3 === 0) {
              g.lineTo(bx, base);
              g.strokeStyle = "#ffffff54";
              g.stroke();
            }
          }
          prev = { bx, x, v };
        }
      }
      g.restore();
    }
    if (impact > 0 && impact < 1.48) {
      g.save();
      for (const [azimuth, speed, vertical, delay, r] of spray) {
        const age = impact - delay;
        if (age <= 0) continue;
        const radius = 84 + speed * age * 0.64;
        const z = Math.sin(azimuth),
          dx = Math.cos(azimuth) * radius;
        const height = vertical * age - 1320 * age * age;
        if (height < 0 || (z < 0 && Math.abs(dx) < 90)) continue;
        const px = cx + dx * sc,
          py = water - (41 + height - z * radius * 0.16) * sc;
        g.globalAlpha =
          Math.min(1, height / 18) *
          0.85 *
          Math.min(1, Math.max(0, (0.96 - impact) * 2.55));
        oval(g, px, py, r, r * 1.3, col[0] + "77", azimuth);
        oval(g, px - r * 0.31, py - r * 0.46, r * 0.49, r * 0.38, "#ffffffec");
      }
      g.restore();
    }
    // Refract a narrow band around the waterline with radial capillary waves.
    if (surge < 0.3 && water > 0) {
      const r = mirror.getContext("2d"),
        top = water - 62 * sc;
      r.clearRect(0, 0, W, mirror.height);
      r.drawImage(canvas, 0, -top);
      for (let n = 0; n < Math.min(mirror.height, 86 * sc); n += 2) {
        const q = n / sc,
          falloff = Math.exp(-(((q - 36) / 24) ** 2));
        const shift =
          falloff *
          (4 + strength * 11) *
          (Math.sin(q * 0.54 - t * 4) + 0.42 * Math.sin(q * 1.51 + t * 2));
        g.drawImage(
          mirror,
          0,
          Math.max(0, n + shift * 0.31),
          W,
          2,
          shift,
          top + n,
          W,
          2,
        );
      }
    }
    g.beginPath();
    g.moveTo(-8, H + 8);
    for (let x = -8; x <= W + 8; x += 3) {
      const distance = Math.abs(x - contact) / sc;
      const front = distance - 90 - Math.max(0, impact) * 350;
      const swell =
        16 *
        strength *
        Math.exp(-((front / 130) ** 2)) *
        Math.cos(front * 0.038);
      const ripple =
        (6 * Math.sin(distance * 0.081 - t * 4) +
          3 * Math.sin(distance * 0.146 + t * 2)) *
        Math.exp(-distance / 180);
      g.lineTo(
        x,
        water +
          sc *
            (swell +
              0.36 * ripple +
              2.2 * Math.sin(x * 0.01 + t) +
              2.8 * surfaceSlope((x / W) * 240, 82)),
      );
    }
    g.lineTo(W + 8, H + 8);
    g.closePath();
    g.save();
    g.clip();
    g.fillStyle = grad(
      g,
      0,
      water,
      0,
      H - water,
      col[1] + (submerged > 0.8 ? "fa" : "78"),
      submerged > 0.8 ? deep + "da" : col[1] + "85",
    );
    g.fillRect(0, 0, W, H);
    g.save();
    g.globalAlpha = 0.085 + strength * 0.13;
    g.globalCompositeOperation = "soft-light";
    if (mirror.height > 1 && surge < 0.35)
      g.drawImage(surface, 0, water, W, H - water);
    g.restore();
    g.strokeStyle = "#ffffffbf";
    g.lineWidth = 4;
    g.stroke();
    g.save();
    g.filter = "blur(31px)";
    g.globalAlpha = (1 - submerged) * Math.max(0, 1 + lift / 200);
    oval(g, cx + 112 * sc, water + 96 * sc, 144 * sc, 210 * sc, "#220e2d42");
    g.restore();

    for (let [x, b, r, v] of bubbles) {
      let sy = H - ((b * H + v * t) % H);
      oval(g, x * W, sy, r, r, "#fff1");
      oval(g, x * W, sy - r * 0.5, r * 0.42, r * 0.24, "#fff6");
    }
    if (submerged > 0 || entry > 0.02) {
      g.globalAlpha = Math.min(1, submerged + entry);
      for (let j = 0; j < 176; j++) {
        const f = (j * 0.613 + t * 0.37) % 1;
        const x = cx - 28 * sc + Math.sin(j * 7.71 + t) * sc * (7 + f * 28);
        const y = H - f * H * 0.46;
        const radius = 0.5 + (j % 9) * 0.31;
        oval(g, x, y, radius, radius, "#ffefd745");
        oval(g, x - 0.4, y - 0.6, radius * 0.5, radius * 0.34, "#ffffffe0");
      }
    }
    g.restore();
    slides[i]
      .querySelector(".needle")
      .setAttribute(
        "transform",
        "rotate(" +
          ([4, -38, 2, -24][i] +
            (1 - submerged) * Math.sin(u * 0.6) * 5 +
            Math.sin(t) * 2) +
          " 115 110)",
      );
    figure.classList.add("ready");
  }
  let settle;
  addEventListener("scroll", () => {
    clearTimeout(settle);
    if (flying || !manual) return;
    settle = setTimeout(() => {
      manual = false;
      const step =
        (3 * scrollY) / (document.documentElement.scrollHeight - innerHeight);
      if (Math.abs(step - Math.round(step)) > 0.005) jump(Math.round(step));
    }, 550);
  });
  let last = -100;
  function frame(ms) {
    if (ms - last > 25) {
      draw(ms / 1000);
      last = ms;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  const dialog = $("dialog"),
    packs = [],
    mix = [],
    order = $("#order"),
    email = order.getAttribute("href");
  function mini(i) {
    const c = tabs[i].firstChild.cloneNode();
    c.getContext("2d").drawImage(tabs[i].firstChild, 0, 0);
    return c;
  }
  function button(text, click) {
    let b = document.createElement("button");
    b.textContent = text;
    b.onclick = () => {
      click();
      update();
    };
    return b;
  }
  function block(parent, cls) {
    let b = document.createElement("div");
    b.className = cls;
    parent.append(b);
    return b;
  }
  function update() {
    const area = $("#packs");
    area.replaceChildren();
    let count = 0,
      sum = 0,
      lines = [];
    for (const pack of packs) {
      if (!pack.qty) continue;
      count += pack.qty;
      sum += pack.qty * pack.cost;
      const shelf = block(area, "shelf");
      pack.list.forEach((i) => shelf.append(mini(i)));
      const line = block(area, "line");
      line.append(
        mini(pack.list[0]),
        pack.name,
        button("−", () => pack.qty--),
        String(pack.qty),
        button("+", () => pack.qty++),
        "€" + (pack.qty * pack.cost).toFixed(2),
      );
      lines.push(
        pack.qty +
          " × " +
          pack.name +
          ": " +
          pack.list.map((i) => names[i]).join(", "),
      );
    }
    $("#bag span").textContent = count;
    $("#count").textContent = count * 12 + " CANS";
    $("#sum").textContent = "Total   €" + sum.toFixed(2);
    order.hidden = !count;
    order.style.display = count ? "block" : "none";
    order.href =
      email +
      "?subject=Order%20request&body=" +
      encodeURIComponent(lines.join("\n"));
    $(".tray").replaceChildren();
    for (let j = 0; j < 12; j++) {
      let b = button("", () => mix.splice(j, 1));
      b.disabled = j >= mix.length;
      if (!b.disabled) {
        b.append(mini(mix[j]));
        b.setAttribute("aria-label", "Remove " + names[mix[j]]);
      }
      $(".tray").append(b);
    }
    $("#mix").disabled = mix.length !== 12;
    $("#total").textContent = mix.length + " / 12 · €26";
  }
  tabs.forEach((t, i) => {
    let b = button("", () => {
      if (mix.length < 12) mix.push(i);
    });
    b.append(mini(i), document.createElement("br"), t.textContent);
    $(".choices").append(b);
  });
  $("#fill").onclick = () => {
    while (mix.length < 12) mix.push(Math.floor(Math.random() * 4));
    update();
  };
  $("#empty").onclick = () => {
    mix.length = 0;
    update();
  };
  $("#mix").onclick = () => {
    if (mix.length === 12)
      packs.push({
        qty: 1,
        cost: 26,
        list: mix.splice(0),
        name: "Mixed 12-pack",
      });
    update();
  };
  $("#bag").onclick = () => {
    update();
    dialog.showModal();
    dialog.scrollTop = 0;
  };
  $(".cta").onclick = () => {
    let p = packs.find((a) => a.flavour === current);
    if (p) p.qty++;
    else
      packs.push({
        qty: 1,
        cost: 24,
        list: Array(12).fill(current),
        name: names[current],
        flavour: current,
      });
    $("#bag").click();
  };
  $("#close").onclick = () => dialog.close();
})();
`;
