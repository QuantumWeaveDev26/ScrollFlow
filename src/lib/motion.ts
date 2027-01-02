import materialBalance from "./materialBalance.json";
import { subjectMotion } from "./subjectMotion";
import { lightRig } from "./lightRig";
import { subjectGeometry } from "./subjectGeometry";
// Self-contained scene controller for exported HTML. Only reads textContent for texture labels.
export const threeHash =
  "sha384-qOkzR5Ke/XkQxuGVJ9hpFEpDlcoLtWwVYhnJf06cLIZa2vaIptSqaubivErzmD5O";
export const controller = String.raw`(() => {
  if (!window.THREE) return;
  const T = THREE,
    tag = document.body.dataset.template,
    host = document.querySelector("figure"),
    main = document.querySelector("main"),
    track = main.parentElement,
    brand = document.querySelector("header b").textContent,
    head = document.querySelector("h1").textContent,
    P = Math.PI,
    tau = 2 * P,
    dark = "#241b22",
    gold = "#db9944",
    white = "#fff5dc",
    silver = "#b0bfd2",
    green = "#719442",
    red = "#d62d31",
    pink = "#ec88a8";
  const ruler = document.createElement("canvas").getContext("2d");
  ruler.font = "bold 100px Arial";
  main.style.setProperty(
    "--title-size",
    Math.min(
      23,
      9100 / Math.max(1, ruler.measureText(head.toUpperCase()).width),
    ) + "vw",
  );
  main.style.setProperty(
    "--headline",
    Math.min(6, 48 / Math.max(6, ...head.split(/\s+/).map((t) => t.length))) +
      "vw",
  );
  let seed =
    Array.from(tag).reduce((n, c) => 31 * n + c.charCodeAt(0), 17) >>> 0;
  const rnd = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(38, 1, 0.05, 80);
  camera.position.z = 9;

  const reference=JSON.parse(document.body.dataset.reference||"null");
  const sky=new T.Color(0xfffaff).lerp(new T.Color(reference?.sky||"#ffffff"),.32);
  const floor=new T.Color(0xd8b59b).lerp(new T.Color(reference?.ground||"#ffffff"),.36);
  const fill=new T.HemisphereLight(sky,floor,1.8);
  scene.add(fill);
  function light(x, y, z, color, str) {
    let l = new T.DirectionalLight(color, str);
    l.position.set(x, y, z);
    scene.add(l);return l;
  }
  const keyLight=light(-4,6,5,new T.Color(0xfff8f4).lerp(new T.Color(reference?.light||"#fff"),.33),2.3);
  light(2, -2, 3, 0xb1d3ff, 0.64);
  light(3, 3, -4, 0xe1edff, 3.8);
  const group = (x = 0, y = 0, z = 0, parent = scene) => {
    let a = new T.Group();
    a.position.set(x, y, z);
    parent.add(a);
    return a;
  };
  const root = group(),
    model = group(0, 0, 0, root),
    anim = [];
  let parent = model;
  const materials = new Map();
  const organic = [
    "grana",
    "burger-stack",
    "splash",
    "tourage",
    "coffee-spiral-scroll",
    "monsoon",
    "knitwear",
    "moss-island",
    "hi-fire",
    "glazier",
    "coldfront",
    "dipt",
    "stone-mill-matcha",
    "house",
    "last-train",
    "envoi",
    "rann-mahal",
    "saanjh",
  ].includes(tag);
  function makeGrain() {
    const field = document.createElement("canvas");
    field.width = field.height = 512;
    const ctx = field.getContext("2d");
    ctx.fillStyle = "#ccc";
    ctx.fillRect(0, 0, 512, 512);
    let noise = 93;
    for (let side = 8; side <= 512; side *= 2) {
      const layer = document.createElement("canvas");
      layer.width = layer.height = side;
      const g = layer.getContext("2d"),
        image = g.createImageData(side, side);
      for (let j = 0; j < image.data.length; j += 4) {
        noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0;
        image.data[j] = image.data[j + 1] = image.data[j + 2] = noise >>> 24;
        image.data[j + 3] = 255;
      }
      g.putImageData(image, 0, 0);
      ctx.globalAlpha = 0.33;
      ctx.drawImage(layer, 0, 0, 512, 512);
    }
    const texture = new T.CanvasTexture(field);
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.repeat.set(2, 2);
    return texture;
  }
  const grain = makeGrain();
  const satin=["mire","odaline","fox-couture","otis","naiade","visor","ondine","glacier"].includes(tag);
  const enamel=["ora","oscilla","windrose","freight-services-hero","fluxora","aurora","hissy","vesper","etale","shizuku","coffee"].includes(tag);
  function mat(c) {
    if (typeof c !== "string") return c;
    if (!materials.has(c))
      materials.set(
        c,
        new T.MeshStandardMaterial({
          color: c,
          roughness: organic ? .69 : satin ? .81 : enamel ? .24 : .43,
          bumpMap: grain,
          bumpScale: organic ? .145 : satin ? .066 : .012,
          ...(organic ? { map: grain } : {}),
          metalness: c === silver || c === gold ? 0.55 : 0.08,
        }),
      );
    return materials.get(c);
  }
  function mesh(geo, c, x, y, z) {
    const m = new T.Mesh(geo, mat(c));
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  const ballGeo = new T.SphereGeometry(1, 26, 18),
    cube = new T.BoxGeometry(1, 1, 1);
  function ball(x, y, z, a, b, d, c) {
    let m = mesh(ballGeo, c, x, y, z);
    m.scale.set(a, b, d);
    return m;
  }
  function box(x, y, z, a, b, d, c) {
    let m = mesh(cube, c, x, y, z);
    m.scale.set(a, b, d);
    return m;
  }
  function cyl(x, y, z, r, h, c, b = r) {
    return mesh(new T.CylinderGeometry(r, b, h, 48), c, x, y, z);
  }
  function ring(x, y, z, r, t, c) {
    return mesh(new T.TorusGeometry(r, t, 12, 56), c, x, y, z);
  }
  function line(a, b, r, c) {
    const v = new T.Vector3(...a),
      w = new T.Vector3(...b),
      m = cyl(...v.clone().lerp(w, 0.5).toArray(), r, v.distanceTo(w), c);
    m.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      w.sub(v).normalize(),
    );
    return m;
  }
  function label(text, bg, ink = white) {
    const a = document.createElement("canvas");
    a.width = 1024;
    a.height = 512;
    const g = a.getContext("2d");
    g.fillStyle = bg;
    g.fillRect(0, 0, 1024, 512);
    g.fillStyle = ink;
    g.textAlign = "center";
    if (tag === "sprig" || tag === "hissy") {
      const wash = g.createLinearGradient(0, 0, 0, 512);
      wash.addColorStop(0, "#fff7ed");
      wash.addColorStop(0.42, bg);
      wash.addColorStop(1, "#310019");
      g.fillStyle = wash;
      g.fillRect(0, 0, 1024, 512);
      for (let k = 0; k < 100; k++) {
        g.fillStyle = k % 2 ? "#ffffff36" : "#ffffff15";
        g.beginPath();
        g.arc(rnd() * 1024, rnd() * 512, 1 + rnd() * 8, 0, tau);
        g.fill();
      }
      g.fillStyle = ink;
      g.font = "bold italic 62px Georgia";
      g.fillText(text, 512, 199, 291);
      g.font = "bold 14px Arial";
      g.fillText(brand.toUpperCase(), 512, 115, 220);
      g.strokeStyle = ink;
      g.lineWidth = 1;
      for (let j = 0; j < 3; j++) {
        g.beginPath();
        g.arc(512, 323, 65 + j * 6, 0, tau);
        g.stroke();
      }
      for (let j = 0; j < 12; j++) {
        g.beginPath();
        g.moveTo(512, 323);
        g.lineTo(
          512 + 65 * Math.cos((j * P) / 6),
          323 + 65 * Math.sin((j * P) / 6),
        );
        g.stroke();
      }
      g.fillStyle = bg;
      g.fillRect(0, 423, 1024, 38);
      g.fillStyle = ink;
      g.fillText(brand, 512, 447, 235);
    } else {
      g.font = "bold 115px Georgia";
      g.fillText(text, 512, 270, 870);
      g.font = "26px Arial";
      g.fillText(brand.toUpperCase(), 512, 355, 710);
    }
    let tex = new T.CanvasTexture(a);
    tex.colorSpace = T.SRGBColorSpace;
    if (["sprig", "hissy", "coffee", "dyenn"].includes(tag)) {
      tex.wrapS = T.RepeatWrapping;
      tex.offset.x = 0.5;
    }
    return new T.MeshStandardMaterial({ map: tex, roughness: 0.33 });
  }
  function repeat(n, fn) {
    for (let i = 0; i < n; i++) fn(i, (i * tau) / n);
  }
  function scatter(n, c, size = 1) {
    repeat(n, (i, a) => {
      const r = 2 + rnd() * 0.85,
        s = (0.04 + rnd() * 0.105) * size,
        m = ball(
          r * Math.cos(a),
          r * Math.sin(a),
          rnd() * 2 - 1,
          s,
          s * 0.62,
          s * 0.44,
          c,
        );
      m.rotation.z = a;
      anim.push((p, t) => {
        m.position.y =
          r * Math.sin(a) + Math.sin(i + t) * 0.14 + p * (i % 2 ? 1 : -1);
        m.rotation.y = t + a + p * 8;
      });
    });
  }
  function parts(x, y, z, fn) {
    const prev = parent;
    parent = group(x, y, z, prev);
    fn();
    const g = parent;
    parent = prev;
    return g;
  }
  function pastry(y, r, c) {
    const m = ring(0, y, 0, r, 0.43, c);
    m.rotation.x = P * 0.5;
    repeat(36, (i, a) => {
      const q = r + rnd() * 0.45 - 0.22;
      box(
        Math.cos(a) * q,
        y + 0.415,
        Math.sin(a) * q,
        0.13,
        0.04,
        0.045,
        [white, red, gold, pink][i % 4],
      ).rotation.y = a * 3;
    });
  }
  function cone() {
    cyl(0, -0.77, 0, 0.84, 2.75, "#c27836", 0.015);
    repeat(12, (i) => {
      ring(0, -2 + i * 0.22, 0, 0.05 + i * 0.068, 0.018, gold).rotation.x =
        P / 2;
    });
    repeat(3, (i, a) =>
      ball(
        0.37 * Math.cos(a),
        0.83,
        0.37 * Math.sin(a),
        0.76,
        0.75,
        0.76,
        [pink, white, "#58271b"][i],
      ),
    );
    ball(0, 1.5, 0, 0.7, 0.63, 0.68, pink);
    scatter(17, "#602113");
  }
  function disc(r, h, y, c) {
    return cyl(0, y, 0, r, h, c);
  }
  function pie() {
    disc(1.94, 0.23, 0, "#bc6628");
    disc(1.79, 0.12, 0.16, "#ffbf50");
    ring(0, 0.09, 0, 1.84, 0.14, gold).rotation.x = P / 2;
    repeat(27, (i, a) => {
      let r = 0.31 + (i % 4) * 0.37;
      cyl(
        Math.sin(a * 4) * r,
        0.25,
        Math.cos(a * 4) * r,
        i % 3 ? 0.19 : 0.11,
        0.05,
        i % 3 ? red : green,
      );
    });
  }
  function dial() {
    cyl(0, 0, 0, 1.26, 0.46, silver).rotation.x = P / 2;
    ring(0, 0, 0.27, 1.17, 0.09, tag==="ora"?"#7792b3":gold);
    cyl(0, 0, 0.24, 1.1, 0.05, "#12324b").rotation.x = P / 2;
    repeat(
      60,
      (i, a) =>
        (box(
          Math.sin(a) * 0.96,
          Math.cos(a) * 0.96,
          0.28,
          0.028,
          i % 5 ? 0.07 : 0.21,
          0.03,
          white,
        ).rotation.z = -a),
    );
    line([0, 0, 0.32], [0.52, 0.48, 0.32], 0.048, white);
    line([0, 0, 0.34], [-0.45, 0.19, 0.34], 0.052, white);
    let hand = parts(0, 0, 0.37, () => box(0, 0.39, 0, 0.022, 1, 0.02, red));
    anim.push((p, t) => (hand.rotation.z = -t * 0.3 - p * tau));
    repeat(12, (i) => {
      box(
        0,
        (1.32 + (i % 6) * 0.21) * (i < 6 ? 1 : -1),
        0,
        1.16,
        0.19,
        0.28,
        tag === "oscilla" ? silver : dark,
      );
    });
  }
  function cup(x, y, s, color) {
    const m = parts(x, y, 0, () => {
      cyl(0, 0, 0, 0.95, 2.55, label(brand, color), 0.69);
      disc(1, 0.18, 1.32, dark);
      disc(0.9, 0.16, 1.46, dark);
      const sleeve=label(brand,"#c49562","#291606");
      sleeve.map.offset.x=.5;sleeve.map.wrapS=T.RepeatWrapping;
      cyl(0,-.12,0,.89,.82,sleeve,.808);
    });
    m.scale.setScalar(s);
    return m;
  }
  const flavourButtons=Array.from(main.querySelectorAll(".lineup button"));
  const fruit=JSON.parse(document.body.dataset.fruit||"[]");
  const artwork=[];
  const maps=JSON.parse(document.body.dataset.maps||"[]").map(bytes=>{
    const texture=new T.Texture();
    texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    artwork.push((async()=>{
      const blob=new Blob([Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))],{type:"image/webp"});
      texture.image=await createImageBitmap(blob,{imageOrientation:"flipY"});
      texture.needsUpdate=true;
    })());
    return texture;
  });
  let picked=-1,hovered=-1;
  flavourButtons.forEach((button,i)=>{
    button.onpointerenter=button.onfocus=()=>{hovered=i;wake()};
    button.onpointerleave=button.onblur=()=>{hovered=-1;wake()};
    button.onclick=()=>{
      picked=picked===i?-1:i;
      flavourButtons.forEach((el,j)=>el.setAttribute("aria-pressed",String(j===picked)));
      wake();
    };
  });
  function can(color,index) {
    const stock=label(head,color);
    if(fruit[index]){
      const g=stock.map.image.getContext("2d"),photo=new Image();
      g.fillStyle=color;g.fillRect(0,0,1024,512);
      g.fillStyle="#fff";g.font="1000 76px Arial";g.fillText(brand,512,151,264);
      g.font="bold 17px Arial";g.fillText(flavourButtons[index].querySelector("strong").textContent.toUpperCase(),512,194,220);
      g.font="bold 10px Arial";g.fillText(main.querySelector("small").textContent,512,65,185);
      g.strokeStyle="#ffffff88";g.lineWidth=2;g.strokeRect(0,37,1024,450);
      photo.src="data:image/webp;base64,"+fruit[index];
      artwork.push(photo.decode().then(()=>{
        g.drawImage(photo,256,210,512,248);
        stock.map.needsUpdate=true;
      }));
    }
    disc(0.87, 3.22, 0, stock);
    for (let i of [-1, 1]) {
      cyl(
        0,
        i * 1.69,
        0,
        i === 1 ? 0.76 : 0.87,
        0.17,
        silver,
        i === 1 ? 0.87 : 0.76,
      );
      ring(0, i * 1.77, 0, 0.755, 0.04, silver).rotation.x = P / 2;
    }
    ring(0, 1.79, 0, 0.235, 0.06, dark).rotation.x = P / 2;
    repeat(60, (i, a) => {
      const s = 0.014 + rnd() * 0.038;
      ball(
        0.88 * Math.cos(a),
        rnd() * 3 - 1.5,
        0.88 * Math.sin(a),
        s,
        s * 1.18,
        s,
        silver,
      );
    });
  }
  function blossom(x, y, z, c) {
    parts(x, y, z, () => {
      repeat(7, (i, a) => {
        ball(
          0.23 * Math.sin(a),
          0.23 * Math.cos(a),
          0,
          0.16,
          0.29,
          0.11,
          c,
        ).rotation.z = -a;
      });
      ball(0, 0, 0.1, 0.15, 0.15, 0.14, gold);
    });
  }
  function mountain(x, y, z, s, c) {
    const terrain = new T.IcosahedronGeometry(s, 16);
    const points = terrain.attributes.position;
    for (let i = 0; i < points.count; i++) {
      const u = points.getX(i),
        v = points.getY(i),
        w = points.getZ(i);
      const f =
        1 +
        0.1 * Math.sin(4 * u) * Math.sin(5 * w) +
        0.035 * Math.sin(13 * u + 7 * v) * Math.cos(w * 14);
      points.setXYZ(i, u * f, v * f, w * f);
    }
    terrain.computeVertexNormals();
    const m = mesh(terrain, c, x, y, z);
    m.scale.y = 1.4;
    m.rotation.z = x;
    return m;
  }
  function arch(x) {
    for (let s of [-1, 1]) {
      cyl(x + s * 1.03, -0.9, 0, 0.13, 3.3, "#aa713c", 0.22);
      box(x + s * 1.03, 0.75, 0, 0.54, 0.21, 0.53, gold);
    }
    mesh(new T.TorusGeometry(1.03, 0.19, 10, 32, P), "#c28a52", x, 0.8, 0);
  }
  function portrait(skin, hair) {
    ball(0, 0.18, 0, 1.16, 1.47, 1.06, skin);
    repeat(14, (i, a) =>
      ball(
        Math.cos(a) * 0.87,
        1.26 + Math.sin(a * 3) * 0.18,
        Math.sin(a) * 0.62,
        0.48,
        0.46,
        0.52,
        hair,
      ),
    );
    for (let s of [-1, 1]) {
      ball(0.44 * s, 0.36, 0.944, 0.23, 0.15, 0.12, white);
      ball(0.44 * s, 0.36, 1.05, 0.095, 0.112, 0.05, dark);
      ball(0.45 * s, 0.67, 0.95, 0.29, 0.058, 0.05, hair).rotation.z = s * 0.18;
    }
    ball(0, 0.02, 1.05, 0.16, 0.23, 0.17, skin);
    ball(0, -0.43, 0.975, 0.37, 0.084, 0.08, "#a64544");
    ball(0, -1.94, 0, 1.67, 0.89, 0.92, hair);
  }
  // Softbox reflections in view space, without remote environment maps.
  function polished(color, amount) {
    const material = new T.MeshStandardMaterial({
      color,
      metalness: 0.68,
      roughness: 0.24,
    });
    material.onBeforeCompile = (shader) => {
      shader.uniforms.strength = { value: amount };
      shader.fragmentShader =
        "uniform float strength;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          [
            "vec3 r=reflect(-normalize(vViewPosition),normal);",
            "float softbox=pow(max(0.,1.-abs(r.x+.55)),9.)+.62*pow(max(0.,1.-abs(r.x-.73)),19.);",
            "outgoingLight+=strength*(vec3(.95,.87,.85)*softbox+vec3(.34,.38,.45)*max(0.,r.y));",
            "#include <opaque_fragment>",
          ].join("\n"),
        );
    };
    return material;
  }
  function turned(profile, material) {
    return mesh(
      new T.LatheGeometry(
        profile.map((pair) => new T.Vector2(...pair)),
        96,
      ),
      material,
      0,
      0,
      0,
    );
  }
  function botanicalCan() {
    const metal = polished("#bfb9b5", 1.1);
    turned(
      [
        [0, -1.7],
        [0.64, -1.7],
        [0.695, -1.71],
        [0.75, -1.64],
        [0.81, -1.49],
        [0.814, -1.42],
        [0.814, 1.22],
        [0.81, 1.32],
        [0.77, 1.42],
        [0.69, 1.54],
        [0.67, 1.61],
        [0.7, 1.655],
        [0.67, 1.68],
        [0, 1.68],
      ],
      metal,
    );
    for (const y of [1.66, -1.69])
      ring(0, y, 0, 0.68, 0.036, metal).rotation.x = P / 2;
    ring(0, 1.694, 0.11, 0.18, 0.043, metal).rotation.x = P / 2;
    const a = document.createElement("canvas");
    a.width = 1536;
    a.height = 864;
    const g = a.getContext("2d");
    g.fillStyle = "#a8284b";
    g.fillRect(0, 0, a.width, a.height);
    g.fillStyle = "#f7e3c1";
    g.beginPath();
    g.ellipse(768, 443, 283, 413, 0, 0, tau);
    g.fill();
    g.lineWidth = 9;
    g.strokeStyle = "#7e3341";
    g.stroke();
    for (let i = 0; i < 28; i++) {
      g.save();
      g.translate(751, 617);
      g.rotate((rnd() - 0.49) * 1.2);
      g.fillStyle = ["#bf3754", "#6a8637", "#4e5528", "#a93839"][i % 4];
      const h = 180 + rnd() * 260;
      g.fillRect(-11, -h, 22, h);
      g.fillStyle = i % 2 ? "#839742" : "#435125";
      g.beginPath();
      g.ellipse(0, -h, 28, 60, 0.21, 0, tau);
      g.fill();
      g.restore();
    }
    g.fillStyle = "#f7d4b6";
    g.beginPath();
    g.arc(846, 586, 149, 0, tau);
    g.fill();
    for (let i = 0; i < 11; i++) {
      g.fillStyle = i % 2 ? "#bd294c" : "#d85457";
      g.beginPath();
      g.moveTo(846, 586);
      g.arc(
        846,
        586,
        134,
        (i * tau) / 11 + 0.018,
        ((i + 1) * tau) / 11 - 0.018,
      );
      g.fill();
    }
    for (let i = 0; i < 15500; i++) {
      g.fillStyle = i % 2 ? "#fff5" : "#3412";
      g.fillRect(rnd() * 1536, rnd() * 864, 1 + rnd() * 4, 2 + rnd() * 3);
    }
    g.textAlign = "center";
    g.fillStyle = "#401025";
    g.font = "bold 62px Georgia";
    g.fillText(brand, 768, 154, 323);
    g.fillStyle = "#fff2db";
    g.font = "bold italic 53px Georgia";
    g.fillText(head, 768, 816, 380);
    const map = new T.CanvasTexture(a);
    map.colorSpace = T.SRGBColorSpace;
    map.wrapS = T.RepeatWrapping;
    map.offset.x = 0.5;
    const paper = polished("#ffffff", 0.29);
    paper.map = map;
    paper.metalness = 0.08;
    mesh(
      new T.CylinderGeometry(0.817, 0.817, 2.66, 96, 1, true),
      paper,
      0,
      -0.086,
      0,
    );
    const dew = polished("#aaa3a4", 0.96);
    dew.transparent = true;
    dew.opacity = 0.56;
    const beads = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), dew, 360);
    const at = new T.Object3D();
    repeat(360, (i, a) => {
      const r = 0.006 + 0.027 * Math.pow(rnd(), 4);
      at.position.set(
        0.82 * Math.cos(a),
        rnd() * 2.7 - 1.4,
        0.82 * Math.sin(a),
      );
      at.scale.set(r, r * 1.23, r);
      at.updateMatrix();
      beads.setMatrixAt(i, at.matrix);
    });
    parent.add(beads);
    const mirror = model.clone();
    mirror.scale.y = -1;
    mirror.position.y = -2.74;
    mirror.traverse((o) => {
      if (o.material) {
        o.material = o.material.clone();
        o.material.transparent = true;
        o.material.opacity = 0.16;
        o.material.depthWrite = false;
      }
    });
    scene.add(mirror);
    const surface = group(0, -1.1, 0);
    parent = surface;
    repeat(9, (i, a) => {
      const water = new T.MeshPhysicalMaterial({
        color: "#ffe0ee",
        roughness: 0.09,
        metalness: 0.13,
        transparent: true,
        opacity: 0.44 - i * 0.04,
      });
      const ripple = ring(0, 0, 0, 0.85 + i * 0.17, 0.016, water);
      let pos = ripple.geometry.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        const u = pos.getX(j),
          v = pos.getY(j);
        pos.setZ(
          j,
          pos.getZ(j) + 0.035 * Math.sin(u * 7 + i) * Math.sin(v * 10),
        );
      }
      ripple.geometry.computeVertexNormals();
      ripple.rotation.x = P / 2;
      anim.push((p, t) => {
        ripple.position.y = 0.04 * Math.sin(t * 4 + i * 0.76 + p * 38);
        ripple.scale.setScalar(0.92 + 0.04 * Math.sin(t + a));
      });
    });
    parent = model;
    anim.push((p, t) => {
      mirror.rotation.y = root.rotation.y;
      mirror.rotation.z = -root.rotation.z;
      surface.rotation.x = 0.083;
      surface.scale.setScalar(1 + 0.23 * Math.sin(p * P));
      mirror.position.y = -2.74 - root.position.y;
    });
  }
  function deck() {
    const wood = polished("#6b3827", 0.21);
    const plate = box(0, 0, 0, 1.16, 3.15, 0.13, label(head, "#882659"));
    plate.rotation.z = 0;
    for (const d of [-1, 1]) {
      cyl(0, d * 1.56, 0, 0.58, 0.14, wood).rotation.x = P / 2;
      box(0, d * 1.18, 0.15, 0.7, 0.24, 0.18, silver);
      for (const k of [-1, 1])
        cyl(0.47 * k, d * 1.18, 0.27, 0.195, 0.16, white).rotation.z = P / 2;
    }
    scatter(18, silver);
    roll = -1.12;
    tilt = 0.23;
    yaw = tau;
  }
  function bottle() {
    turned(
      [
        [0, -2],
        [0.55, -2],
        [0.62, -1.95],
        [0.64, -1.82],
        [0.64, 0.34],
        [0.61, 0.55],
        [0.5, 0.73],
        [0.3, 0.93],
        [0.21, 1.04],
        [0.18, 2.06],
        [0, 2.06],
      ],
      polished("#080907", 0.21),
    );
    if(tag==="vesper"){
      ring(0,2.015,0,.211,.028,"#390714").rotation.x=P/2;
      ring(0,-1.926,0,.573,.036,"#191512").rotation.x=P/2;
      repeat(36,(_,a)=>ball(.593*Math.sin(a),-1.89,.593*Math.cos(a),.017,.055,.017,"#23201d"));
    }
    const wrap = label(brand, "#f8e6c6", "#41131b");
    wrap.map.wrapS = T.RepeatWrapping;
    wrap.map.offset.x = 0.5;
    cyl(0, -0.78, 0, 0.647, 1.39, wrap);
    cyl(0,1.74,0,.205,.83,"#5a1020");
    for(let i=0;i<5;i++)ring(0,1.37+i*.022,0,.205,.005,"#370619").rotation.x=P/2;
    ring(0,2.11,0,.209,.016,"#30080d").rotation.x=P/2;
    ring(0, 2, 0, 0.22, 0.034, gold).rotation.x = P / 2;
    roll = -0.36;
    yaw = tau;
    tilt = 0.05;
  }
  let tilt = 0.12,
    yaw = 1.2,
    roll = 0.07,
    zoom = 0.16;
  switch (tag) {
    case "sprig":
      botanicalCan();
      tilt = 0.085;
      roll = 0;
      yaw = tau;
      zoom = 0.02;
      break;
    case "hissy":
      repeat(6, (i) => {
        const m=parts(0,0,0,()=>can(["#cf284b","#aaca29","#8127bf","#e2912b","#3470cc","#ac1720"][i],i));
        anim.push(()=>{
          const line=fade(progress,.3,.45),pack=fade(progress,.57,.73);
          const lane=i-2.5;
          const focus=(hovered>=0?hovered:picked)===i?line*(1-pack):0;
          m.scale.setScalar(.64-.02*line+.24*pack+focus*.025);
          m.position.set(
            lane*(1.16+.44*line)*(1-pack)+((i%3)-1)*1.36*pack,
            Math.sin(i*3)*1.4*(1-line)-line*.15+focus*.32+pack*(.2+Math.floor(i/3)*.6),
            Math.cos(i)*(1-line)+(.55-Math.floor(i/3)*1.4)*pack
          );
          m.rotation.z=lane*.29*(1-line)-.08*pack+.05*(i%2?-1:1)*line;
          m.rotation.y=progress*tau*(1-line);
        });
      });
      anim.push(()=>{
        const stage=progress<.385?"flight":progress<.61?"line":progress<.88?"pack":"end";
        if(main.dataset.arrangement!==stage)main.dataset.arrangement=stage;
        root.rotation.set(.22*fade(progress,.57,.73),0,0);
        root.visible=stage!=="end";
        if(stage==="line"){
          camera.position.set(0,0,9);camera.lookAt(0,0,0);
          root.position.set(0,0,0);
          root.scale.setScalar(Math.min(.955,camera.aspect*.537));
        }
      });
      yaw = 0;
      break;
    case "coffee": {
      const cups=[cup(.62,.12,1.14,"#ead6b8"),cup(-.96,-.46,.86,"#391814"),cup(0,0,1,"#72523a")];
      scatter(28,"#421c13",1.4);
      anim.push(()=>{
        const q=progress,menu=q>.102&&q<.27,detail=q>=.27&&q<.59,roast=q>=.59&&q<.76;
        const hero=!menu&&!detail&&!roast;
        main.toggleAttribute("data-brew",!hero);
        main.toggleAttribute("data-menu",menu);
        root.rotation.set(.05,dx*.34,0);root.position.set(0,0,0);root.scale.setScalar(Math.min(1,camera.aspect));
        camera.position.set(0,0,9);camera.lookAt(0,0,0);
        cups.forEach((item,i)=>{
          item.visible=menu||(hero?i<2:detail&&i===0);
          item.position.set(menu?(i-1)*3.28:hero?(i?-.86:1.4):0,menu?-.52:hero?(i?-.59:.09):.3,0);
          item.rotation.set(.12,detail?(q-.27)*tau:dx,hero?(i?.1:-.16):0);
          item.scale.setScalar(menu?.74:hero?(i?1.25:1.75):1.28);
        });
        for(const child of model.children)if(!cups.includes(child))child.visible=hero||roast;
      });
    }
      break;
    case "shizuku":
      cyl(0, 0, 0, 0.88, 3.1, "#a0b958", 0.69);
      repeat(18, (i, a) =>
        ball(
          0.52 * Math.sin(a),
          1.42 + rnd() * 0.32,
          0.45 * Math.cos(a),
          0.29,
          0.24,
          0.27,
          white,
        ),
      );
      line([0, 1, 0], [0.6, 2.47, 0], 0.047, dark);
      scatter(21, green);
      break;
    case "dipt":
    case "splash": {
      const toast=tag==="dipt";
      const outline=new T.Shape();
      outline.moveTo(-1.65,-1.34);
      outline.quadraticCurveTo(-.22,-1.56,1.46,-1.26);
      outline.lineTo(.07,1.63);
      outline.quadraticCurveTo(-.04,1.84,-.15,1.62);
      outline.closePath();
      const wedge=new T.ExtrudeGeometry(outline,{depth:.39,bevelThickness:.11,bevelSize:.08,bevelSegments:5});
      mesh(wedge,toast?"#b26220":"#cf682a",0,0,-.24);
      for(const [tone,count] of [[toast?"#ffcc68":"#ecae55",750],[toast?"#702b0d":"#90230c",320],["#ffdb99",240]]){
        flecks(count,tone,(o,i,a)=>{
          const v=Math.sqrt(rnd()),size=(.012+.065*rnd())*(toast?1:1.35);
          o.position.set((rnd()-.52)*3.01*v,1.58-2.93*v,.27+rnd()*.042);
          o.scale.set(size*1.25,size,.038);o.rotation.set(a,.22,a*3);
        });
      }
      if(!toast)repeat(7,(i,a)=>{
        const y=1-i*.32;
        ball((i%2?1:-1)*(.23+.055*i),y,.32,.225,.24,.045,"#ac2817");
      });
      roll=toast?-.17:.28;
      yaw=tau;
      break;
    }
    case "coldfront":
      cone();
      roll = tag === "dipt" ? 2.94 : -0.18;
      yaw = 3.1;
      break;
    case "glazier":
      pastry(0, 1.12, pink);
      tilt = 0.84;
      scatter(18, gold);
      yaw = tau;
      break;
    case "hi-fire": {
      const garnish=group();
      const tomato=new T.MeshStandardMaterial({color:"#ae2015",roughness:.28});
      const basil=new T.MeshStandardMaterial({color:"#365729",roughness:.65});
      const crumbs=new T.MeshStandardMaterial({color:"#eddbc1",roughness:.89});
      repeat(19,(i,a)=>{
        const leaf=i%3===1,fruit=i%6===0;
        const item=new T.Mesh(ballGeo,fruit?tomato:leaf?basil:crumbs);
        const r=fruit?.072:leaf?.044:.022;
        item.scale.set(r,r*(leaf?2:1),leaf?.024:r);
        garnish.add(item);
        anim.push(()=>{
          const q=progress;
          item.position.set(Math.cos(a)*3.45+.15*Math.sin(18*q+i),
            .27+Math.sin(a)*1.79+q*7,.55+Math.cos(i*9+q*12)*.66);
          item.rotation.set(i+q*7,a+q*9,i*.87+q*6);
          item.visible=q<.14;
        });
      });
      const crust=new T.CylinderGeometry(1.96,1.89,.22,112,1);
      const rim=mesh(crust,"#a95323",0,0,0);
      rim.rotation.x=P/2;

      // Radial sectors let a single slice lift off the rest of the pie.
      const slices=[];
      const sauces=maps.map(tex=>new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.07,
        color:0xaaaaaa,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.42,roughness:.52,side:T.DoubleSide}));
      function crustSector(start,length,full){
        const points=[],uv=[],indices=[];
        for(let y=0;y<=48;y++)for(let x=0;x<=96;x++){
          const r=y/48,a=start+length*x/96,u=Math.cos(a)*r,v=Math.sin(a)*r;
          const bubble=.09*Math.exp(-Math.pow((r-.91)/.074,2));
          points.push(u*2,v*2,.115+bubble+.022*Math.sin(u*34)*Math.sin(v*31));
          uv.push(.5+.49*u,full?.5+v*.49:Math.max(.002,.965*v));
          const i=y*97+x;
          if(x&&y)indices.push(i-98,i-1,i,i-98,i,i-97);
        }
        const g=new T.BufferGeometry();
        g.setAttribute("position",new T.Float32BufferAttribute(points,3));
        g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
        g.setIndex(indices);g.computeVertexNormals();return g;
      }
      const hero=mesh(crustSector(0,P,false),sauces[0],0,0,0);
      for(let j=0;j<8;j++)slices.push(mesh(crustSector(j*P/4,P/4,true),sauces[3],0,0,0));
      const tray=mesh(new T.CylinderGeometry(2.22,2.17,.08,96),"#262428",0,0,-.2);
      tray.rotation.x=P/2;
      const toppings=parts(0,0,0,()=>{
        repeat(16,(j,a)=>{
          const obj=ball(Math.cos(a)*2.29,Math.sin(a)*1.72,Math.sin(a*3)*.24,.093,.135,.05,[green,red,"#e7d8bd","#912224"][j%4]);
          obj.rotation.z=a*3;
        });
      });
      anim.push((p,t)=>{
        const q=progress,plated=q>.596,oven=q>.77;
        const index=oven?4:plated?3:q>.405?2:q>.12?1:0;
        if(main.dataset.pie!==String(index))main.dataset.pie=String(index);
        hero.visible=toppings.visible=!plated;
        rim.visible=tray.visible=plated;
        hero.material=sauces[index];
        slices.forEach((slice,i)=>{
          slice.visible=plated;slice.material=sauces[index];
          const rise=i===2&&!oven?Math.sin(P*fade(q,.596,.77)):0;
          slice.position.set(-.13*rise,.29*rise,.53*rise);
        });
        toppings.rotation.z=q*3+t*.04;
        const desktop=camera.aspect>1.19;
        root.position.set(plated&&desktop?2.1:0,plated?-.56:desktop?-3.06:-1.62,0);
        root.rotation.set(plated?-.53:0,dx*.14,plated?.09*Math.sin(tau*q):0);
        root.scale.setScalar(Math.min(camera.aspect*1.24,plated?1.02:1.51));
        camera.position.set(0,0,9);camera.lookAt(0,0,0);
      });
      break;
    }
    case "tourage":
      repeat(11, (i) => {
        let k = i - 5;
        ball(
          k * 0.362,
          -k * k * 0.041,
          0,
          0.43,
          0.79 - 0.089 * Math.abs(k),
          0.85 - 0.094 * Math.abs(k),
          i % 2 ? gold : "#bd6325",
        ).rotation.z = -k * 0.15;
      });
      scatter(22, gold);
      break;
    case "last-train":
      disc(1.83, 1.16, -0.32, white).scale.set(1, 1, 1);
      disc(1.72, 0.08, 0.29, "#d18033");
      repeat(16, (i, a) => {
        ring(
          0.54 * Math.sin(a),
          0.38 + i * 0.006,
          0.36 * Math.cos(a),
          0.52,
          0.044,
          white,
        ).rotation.x = P / 2;
      });
      ball(0.8, 0.48, 0.2, 0.44, 0.2, 0.47, white);
      ball(0.8, 0.62, 0.2, 0.24, 0.12, 0.26, gold);
      tilt = 1.07;
      break;

    case "burger-stack":
      [
        "#c97631",
        "#653119",
        "#ffbe13",
        "#8fbc4a",
        "#981b25",
        "#e29440",
      ].forEach((c, i) => {
        const m =
          i === 5
            ? ball(0, 0, 0, 1.46, 0.55, 1.46, c)
            : disc(1.45, i === 1 ? 0.44 : 0.23, 0, c);
        if (i === 5) {
          repeat(52, (_, a) => {
            const r = Math.sqrt(rnd()) * 0.92;
            const b = new T.Mesh(ballGeo, mat(white));
            b.scale.set(0.037, 0.022, 0.015);
            b.position.set(
              r * Math.cos(a),
              Math.sqrt(1 - r * r),
              r * Math.sin(a),
            );
            b.rotation.y = a * 3;
            m.add(b);
          });
        }
        if (i === 3) {
          const pos = m.geometry.attributes.position;
          for (let n = 0; n < pos.count; n++) {
            let a = Math.atan2(pos.getZ(n), pos.getX(n));
            pos.setY(n, pos.getY(n) + Math.sin(a * 9) * 0.11);
            pos.setX(n, pos.getX(n) * (1.1 + 0.08 * Math.cos(5 * a)));
          }
          m.geometry.computeVertexNormals();
        }
        anim.push(
          (p) =>
            (m.position.y =
              (i - 2.4) *
                (0.34 +
                  0.46 *
                    (tag === "splash" ? Math.sin(p * P) : Math.pow(1 - p, 2))) +
              (i === 5 ? 0.21 : 0)),
        );
      });
      tilt = 0.26;
      break;
    case "grana":
      ball(0, 0, 0, 1.6, 1.44, 1.58, "#af1d0f");
      line([0, 1.2, 0], [0.24, 1.98, 0], 0.1, "#593919");
      ball(0.59, 1.73, 0, 0.64, 0.24, 0.25, green).rotation.z = 0.36;
      scatter(25, green, 1.6);
      break;
    case "vesper":
      bottle();
      break;
    case "dyenn": {
      const porcelain=new T.MeshStandardMaterial({color:"#f3eacf",roughness:.33});
      const jar=parts(0,-.51,0,()=>{
        const body=label(brand,"#f4edce","#142a1b");body.map.offset.x=.5;body.map.wrapS=T.RepeatWrapping;
        const print=body.map.image.getContext("2d");
        print.fillStyle="#f4edce";print.fillRect(0,0,1024,512);print.fillStyle="#173524";
        print.font="900 94px Georgia";print.fillText(brand.toUpperCase(),512,249,298);
        print.font="32px Arial";print.fillText(main.querySelector("small").textContent,512,316,274);
        const profile=[[1.04,-.61],[1.14,-.51],[1.19,-.35],[1.2,-.18],[1.18,0],[1.14,.18],[1.08,.35],[1.02,.51],[1.02,.63]];
        mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),96),body,0,0,0);
        cyl(0,-.63,0,1.11,.23,"#153921",.97);
        ring(0,.63,0,1.03,.052,porcelain).rotation.x=P/2;
        disc(1.01,.045,.64,new T.MeshStandardMaterial({map:maps[6],roughness:.57}));
      });
      const dollop=parts(0,.18,0,()=>{
        const surface=new T.SphereGeometry(1,96,56,0,tau,0,P*.5),v=surface.attributes.position;
        for(let j=0;j<v.count;j++){
          const a=Math.atan2(v.getZ(j),v.getX(j)),y=v.getY(j),fold=.056*Math.cos(a*14+y*8);
          v.setY(j,y*.62+fold);
        }
        surface.computeVertexNormals();
        mesh(surface,new T.MeshStandardMaterial({map:maps[6],bumpMap:maps[6],bumpScale:.022,side:T.DoubleSide}),0,0,0);
        disc(1.01,.2,0,"#fae5bc");
      });
      const lid=parts(0,0,0,()=>{
        disc(1.15,.18,0,"#b88a57");disc(1.14,.02,.10,"#eacf9e");
        ring(0,.11,0,1.09,.018,"#936934").rotation.x=P/2;
        const ribs=new T.InstancedMesh(new T.CylinderGeometry(.011,.011,.15,6),mat("#9f7348"),80);
        parent.add(ribs);
        for(let k=0;k<80;k++){
          const a=tau*k/80;
          ribs.setMatrixAt(k,new T.Matrix4().makeTranslation(1.15*Math.sin(a),0,1.15*Math.cos(a)));
        }
      });
      const pan=parts(0,-.1,0,()=>{
        cyl(0,-.46,0,2.59,1.24,new T.MeshStandardMaterial({map:maps[3],metalness:.19,roughness:.45}),2.12);
        disc(2.54,.07,.21,new T.MeshBasicMaterial({map:maps[2]}));
        ring(0,.21,0,2.54,.09,gold).rotation.x=P/2;
      });
      // Limit the coastal sample to open water above the recording's callout.
      maps[4].repeat.set(1,.29);
      maps[4].offset.y=.46;
      const rockMap=maps[0].clone();
      rockMap.repeat.set(.31,.53);rockMap.offset.set(.68,0);
      artwork.push(artwork[0].then(()=>{rockMap.image=maps[0].image;rockMap.needsUpdate=true;}));
      const spread=parts(0,0,0,()=>{
        const china=new T.MeshStandardMaterial({color:"#f2ebd6",roughness:.19});
        const board=box(0,0,-.54,15,9,.16,"#ae8864");
        maps[12].wrapS=maps[12].wrapT=T.MirroredRepeatWrapping;
        maps[12].repeat.set(4,14);
        board.material=new T.MeshBasicMaterial({map:maps[12],color:0xd1bca5});
        for(const [x,y,r,m] of [[0,-.48,2.23,-1],[-3.58,.46,1.04,9],[-2.19,2.07,.95,10],[2.52,-2.04,.78,11]]){
          cyl(x,y,-.27,r,.35,china,r*.86).rotation.x=P/2;
          ring(x,y,-.08,r,.057,china);
          if(m>=0)mesh(new T.CircleGeometry(r*.93,64),new T.MeshBasicMaterial({map:maps[m]}),x,y,-.05);
        }
        for(const k of [-1,1]){
          const bread=cyl(.96*k,-.51,.19,.89,.49,"#b57032",.81);
          bread.rotation.x=P/2;
          const crumb=mesh(new T.CircleGeometry(.87,72),new T.MeshStandardMaterial({map:maps[k===1?8:7],bumpMap:maps[k===1?8:7],bumpScale:.053}),.96*k,-.51,.45);
          crumb.rotation.z=k*.35;
        }
      });
      const ledge=mesh(new T.IcosahedronGeometry(1,10),new T.MeshStandardMaterial({map:rockMap,roughness:1}),0,-2.44,0);
      ledge.scale.set(3.3,1.15,2.35);
      const hills=parts(0,-1.66,-2,()=>{
        for(const k of [-1,1]){
          const land=new T.PlaneGeometry(11,5.4,96,36),v=land.attributes.position;
          const colors=new T.BufferAttribute(new Float32Array(v.count*4),4);
          for(let j=0;j<v.count;j++){
            const x=v.getX(j),y=v.getY(j);
            const edge=fade(k*x,-5.5,-3);
            colors.setXYZW(j,1,1,1,k===1?edge:1);
            v.setY(j,k===1?y-.97+.42*Math.sin(x*.57+k)+k*.13*x-(1-edge):y-1.33);
            v.setZ(j,.24*Math.sin(x*1.3+y)+.06*rnd());
          }
          land.computeVertexNormals();
          land.setAttribute("color",colors);
          const turf=mesh(land,new T.MeshBasicMaterial({map:maps[k===1?1:0],vertexColors:true,transparent:k===1}),k===1?3.14:-2.31,0,k*.52);
          turf.rotation.x=-.23;
          anim.push(()=>turf.material.map=maps[(progress>.39?4:0)+(k===1?1:0)]);
        }
      });
      anim.push(()=>{
        const q=progress,heat=q>.202&&q<.36,open=fade(q,.35,.47)-fade(q,.55,.65);
        const tea=q>.785&&q<.899;
        spread.visible=tea;spread.rotation.z=(q-.835)*1.8;
        main.toggleAttribute("data-tea",tea);
        main.toggleAttribute("data-heat",heat);
        pan.visible=heat;jar.visible=dollop.visible=lid.visible=hills.visible=!heat;
        pan.rotation.x=.37;
        jar.position.set(tea?3.51:0,tea?1.85:-.51-open*.49,tea?.42:0);
        jar.rotation.x=tea?1.22:open*.18;
        jar.scale.setScalar(1-.09*open);
        lid.rotation.x=.37*open;
        lid.rotation.y=-.22*open;
        dollop.scale.set(1-.1*open,1+.31*open,1-.1*open);
        if(tea)lid.visible=dollop.visible=hills.visible=false;
        ledge.visible=!heat&&!tea;
        ledge.position.y=jar.position.y-1.83;
        dollop.position.y=.18+open*.79;
        lid.position.set(-1.32*(1-open),.02+open*2.23,.14);lid.rotation.z=(1-open)*1.29+.06*open;
        root.rotation.set(.24,dx*.24,0);
        root.position.set(0,0,0);root.scale.setScalar(Math.min(1,camera.aspect));
        camera.position.set(0,0,9);camera.lookAt(0,0,0);
      });
      break;
    }
    case "ora":
    case "oscilla":
      dial();
      yaw = tag === "ora" ? tau : 2.9;
      roll = -0.24;
      break;
    case "windrose":
      for (let k of [-1, 1]) {
        ring(k * 1.38, -0.54, 0, 1, 0.087, dark);
        repeat(20, (i, a) =>
          line(
            [k * 1.38, -0.54, 0],
            [k * 1.38 + Math.cos(a), -0.54 + Math.sin(a), 0],
            0.009,
            silver,
          ),
        );
      }
      {
        const a = [-1.38, -0.54, 0],
          b = [-0.28, -0.54, 0],
          c = [-0.72, 0.83, 0],
          d = [0.91, 0.71, 0];
        for (let [v, w] of [
          [a, b],
          [b, c],
          [c, a],
          [b, d],
          [c, d],
          [d, [1.38, -0.54, 0]],
        ])
          line(v, w, 0.077, "#c1de32");
        box(-0.72, 0.92, 0, 0.64, 0.11, 0.22, dark);
        box(0.91, 0.81, 0, 0.19, 0.14, 0.95, dark);
      }
      yaw = tau;
      break;
    case "concave":
      deck();
      break;
    case "holler": {
      const colors=["#299498","#dd4327","#382327","#eca239"];
      const bags=colors.map((ink,i)=>parts(0,0,0,()=>{
        const photo=label(brand,ink);
        const ctx=photo.map.image.getContext("2d");
        ctx.fillStyle=ink;ctx.fillRect(0,0,1024,512);
        ctx.fillStyle="#fff6dd";ctx.fillRect(75,52,874,106);
        ctx.fillStyle="#1d1512";ctx.font="900 98px Arial";ctx.fillText(brand.toUpperCase(),512,134,788);
        ctx.font="26px Arial";ctx.fillStyle="#fff";
        ctx.fillText(i?main.querySelectorAll("article h2")[i-1].textContent:head,512,195,865);
        artwork.push(artwork[0].then(()=>{
          ctx.save();ctx.translate(0,479);ctx.scale(1,-1);
          ctx.drawImage(maps[0].image,103,0,818,264);ctx.restore();
          photo.map.needsUpdate=true;
        }));
        const film=new T.PlaneGeometry(2.33,3.56,64,64),v=film.attributes.position;
        for(let k=0;k<v.count;k++){
          const x=v.getX(k),y=v.getY(k);
          const bulge=Math.max(0,1-y*y/3.19);
          const z=.47*bulge*(1-x*x/1.38)+.038*Math.sin(x*23+y*4)*(1-.8*bulge);
          v.setXYZ(k,x*(1-.106*bulge),y,z);
        }
        film.computeVertexNormals();photo.side=T.DoubleSide;
        mesh(film,photo,0,0,0);
        for(const side of [-1,1])box(0,side*1.78,0,2.33,.09,.07,ink);
      }));
      const chips=parts(0,0,0,()=>{
        repeat(14,(i,a)=>{
          const chip=new T.CircleGeometry(.34,24),v=chip.attributes.position;
          for(let j=0;j<v.count;j++)v.setZ(j,(v.getX(j)**2-v.getY(j)**2)*1.6);
          chip.computeVertexNormals();
          const foil=new T.MeshStandardMaterial({color:"#eab253",side:T.DoubleSide,bumpMap:grain,bumpScale:.063});
          const m=mesh(chip,foil,Math.sin(a)*2.23,Math.cos(a)*1.94,Math.sin(2*a));
          m.rotation.set(a*4,a,2*a);
        });
      });
      const kettle=mesh(new T.PlaneGeometry(15,8),new T.MeshBasicMaterial({map:maps[1]}),0,0,-2);
      const crisp=mesh(new T.SphereGeometry(1,84,50),new T.MeshStandardMaterial({
        map:maps[2],bumpMap:maps[2],bumpScale:.12,roughness:.49
      }),0,0,0);
      crisp.scale.set(8,5.7,1.85);
      const tray=parts(0,-1,0,()=>{
        box(0,1,-.76,5.12,2,.24,"#99613c");
        box(0,-.28,.81,5.12,.51,.18,"#c59668");
        for(const k of [-1,1])box(k*2.52,.68,0,.12,2.15,1.58,"#ad7d52");
      });
      const choices=[...main.querySelectorAll(".pack-choice")];
      const quantities=[1,1,1,1];
      choices.forEach((button,i)=>button.onclick=()=>{
        const j=Math.floor(i/2);
        quantities[j]=Math.max(0,Math.min(3,quantities[j]+(i%2?1:-1)));
        button.parentElement.querySelector("output").textContent=String(quantities[j]);
        wake();
      });
      anim.push((p,t)=>{
        const q=progress,end=q>.955&&!reduce.matches,shop=q>.646&&!end,fry=q>.303&&q<.561,close=q>.127&&q<=.303;
        main.toggleAttribute("data-end",end);
        main.toggleAttribute("data-crisp",close);
        crisp.visible=close;crisp.rotation.set(-.06+dy,q*3.8-1.08,.1);
        main.toggleAttribute("data-box",shop);
        main.toggleAttribute("data-fry",fry);
        tray.visible=shop;kettle.visible=fry;chips.visible=end||q<.127;
        chips.position.y=end?-1.42:0;chips.scale.setScalar(end?1.62:1);
        chips.rotation.z=t*.19+p*4;
        bags.forEach((bag,i)=>{
          bag.visible=shop?quantities[i]>0:q<.127&&i===0;
          bag.scale.setScalar(shop?.47:1);
          bag.position.set(shop?(i-1.5)*1.21:0,shop?.18*(quantities[i]-1):0,0);
          bag.rotation.y=dx*.37;bag.rotation.z=shop?.05*(i-2):-.024;
        });
        root.position.set(fry?0:shop?1.99:1,0,0);
        if(camera.aspect<1.2)root.position.x=0;
        root.rotation.set(0,0,0);root.scale.setScalar(Math.min(1,camera.aspect*1.04));
        camera.position.set(0,0,9);camera.lookAt(0,0,0);
      });
      break;
    }
    case "protein-bars": {
      const palette=["#edd492","#d5d8eb","#f3c86a","#9eddb8","#ec9a76","#f4d680","#c7ccdf"];
      const wrappers=palette.map((tone,i)=>parts(0,0,0,()=>{
        const art=label(brand,tone);
        const ctx=art.map.image.getContext("2d");
        ctx.fillStyle=tone;ctx.fillRect(0,0,1024,512);
        ctx.save();ctx.scale(4,1);
        ctx.textAlign="center";ctx.fillStyle="#2e1821";ctx.font="900 55px Arial";
        ctx.fillText(brand.toUpperCase(),128,124,226);
        ctx.font="900 68px Arial";
        ctx.fillText(head.toUpperCase(),128,196,230);
        ctx.font="bold 17px Arial";
        ctx.fillText(main.querySelector("small").textContent,128,443,202);
        ctx.translate(128,308);ctx.rotate(-.38);
        ctx.fillStyle="#27432a";
        for(let k=0;k<6;k++){
          ctx.rotate(P/3);ctx.beginPath();ctx.ellipse(0,65,9,22,.4,0,tau);ctx.fill();
        }
        ctx.fillStyle="#522516";ctx.fillRect(-89,-51,178,102);
        repeat(170,()=>{ctx.fillStyle=["#eeb970","#a56238","#72311c","#411e16"][Math.floor(rnd()*4)];
          ctx.beginPath();ctx.ellipse(rnd()*164-82,rnd()*90-45,3+rnd()*6,4,rnd()*P,0,tau);ctx.fill();});
        ctx.restore();
        const geom=new T.PlaneGeometry(.84,2.24,56,64),v=geom.attributes.position;
        for(let j=0;j<v.count;j++){
          const x=v.getX(j),y=v.getY(j),seal=fade(Math.abs(y),.84,1);
          v.setZ(j,(1-seal)*(.21-.63*x*x)+seal*.013*Math.sin(104*x)+.007*Math.cos(x*31+y*5));
          v.setY(j,y+.014*seal*Math.sin(x*123));
        }
        geom.computeVertexNormals();art.side=T.DoubleSide;art.roughness=.38;
        mesh(geom,art,0,0,0);
        box(0,0,-.07,.8,1.85,.16,tone);
        const facts=label(brand,"#fff8e9","#301e16"),back=facts.map.image.getContext("2d");
        back.fillStyle="#fff9eb";back.fillRect(0,0,1024,512);
        back.scale(4,1);back.fillStyle="#231405";back.textAlign="left";
        back.font="bold 35px Arial";back.fillText(brand,18,59,217);
        back.font="bold 18px Arial";
        main.querySelectorAll("article>div").forEach((part,j)=>{
          back.fillRect(18,81+60*j,218,3);
          back.fillText(part.querySelector("h1,h2").textContent,18,111+60*j,215);
          back.font="14px Arial";back.fillText(part.querySelector("p")?.textContent||"",18,131+60*j,214);
          back.font="bold 18px Arial";
        });
        for(let j=0;j<58;j++)back.fillRect(27+j*3.4,370,1+rnd()*2,84);
        mesh(new T.PlaneGeometry(.73,1.69),facts,0,0,-.16).rotation.y=P;
      }));
      anim.push(()=>{
        const q=progress,focus=fade(q,.385,.47)*(1-fade(q,.609,.69));
        const index=3-fade(q,.072,.23);
        const build=q>.735;
        main.toggleAttribute("data-pack",focus>.45);
        main.toggleAttribute("data-build",build);
        wrappers.forEach((item,i)=>{
          const x=i-3,dist=i-index,f=focus*Math.max(0,1-Math.abs(dist));
          item.visible=build?i>=2&&i<=4:true;
          item.position.set(build?2.5+x*.94:dist*1.24+focus*(1.33+dist*8),build?0:.6-dist*dist*.062-.6*f,build?0:f*1.25);
          item.rotation.set(.03,dx*.48+(build?0:dist*.1)+f*P,-dist*.087*(1-focus)+.26*f);
          item.scale.setScalar(build?.99:1+f*.86);
        });
        root.rotation.set(0,0,0);root.position.set(0,0,0);root.scale.setScalar(Math.min(1,camera.aspect*.79));
        camera.position.set(0,0,9);camera.lookAt(0,0,0);
      });
      break;
    }
    case "rotunda": {
      // Curved interior display walls. Travel down the axis before levelling out.
      const slides = [
        "#1f445e",
        "#874636",
        "#617751",
        "#584a71",
        "#998261",
        "#394d4d",
      ].map((color, i) => {
        const art = label(i % 2 ? brand : head, color);
        const ctx = art.map.image.getContext("2d");
        ctx.globalCompositeOperation = "screen";
        repeat(29, (j, a) => {
          ctx.fillStyle = j % 2 ? "#ffd59820" : "#ace4ff12";
          ctx.beginPath();
          ctx.arc(
            512 + 460 * Math.cos(a),
            180 + 220 * Math.sin(a * 3 + i),
            45 + 55 * rnd(),
            0,
            tau,
          );
          ctx.fill();
        });
        const material = new T.MeshBasicMaterial({
          map: art.map,
          side: T.DoubleSide,
        });
        return material;
      });
      repeat(7, (row) =>
        repeat(14, (i, a) => {
          const panel = mesh(
            new T.PlaneGeometry(1.72, 1.56),
            slides[(i + row * 3) % 6],
            4 * Math.sin(a),
            row * 1.64 - 4.92,
            4 * Math.cos(a),
          );
          panel.rotation.y = a + P;
          if(row<3&&(i===9||i===5)){
            panel.material=new T.MeshBasicMaterial({map:maps[(i===9?0:3)+2-row],side:T.DoubleSide});
          }else if(row<3){
            panel.material=panel.material.clone();panel.material.color.setScalar(.34);

            panel.userData.slide=(i+row*3)%6;
          }
        }),
      );
      // Each band occupies the angle and apparent radius measured at the entrance.
      const entrance=group(),inside=model.children.slice(0,98);
      const radii=[29,33,37,42,48,56,66,80,101,136,194];
      const screen=new T.MeshBasicMaterial({map:maps[6],side:T.DoubleSide});
      for(let j=0;j<10;j++)for(let i=0;i<16;i++){
        const geo=new T.PlaneGeometry(1,1,10,1),v=geo.attributes.position,uv=geo.attributes.uv;
        for(let k=0;k<v.count;k++){
          const u=uv.getX(k),h=uv.getY(k),a=.055+(i+.016+.968*u)*P/8;
          const r=radii[j]+(.027+.946*h)*(radii[j+1]-radii[j]);
          v.setXYZ(k,4*Math.cos(a),7.16-373/r,4*Math.sin(a));
          uv.setXY(k,(i+.01+.98*u)/16,(j+.02+.96*h)/10);
        }
        entrance.add(new T.Mesh(geo,screen));
      }
      anim.push(()=>{
        entrance.visible=progress<.121;
        entrance.rotation.y=fade(progress,0,.117)*P*.79;
        for(const wall of inside)wall.visible=!entrance.visible;
      });
      const ground=disc(4.12,.04,-5.73,"#d7b68c");
      ground.material=new T.ShaderMaterial({
        vertexShader:"varying vec3 where;void main(){where=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        uniforms:{level:{value:0}},fragmentShader:"uniform float level;varying vec3 where;void main(){float d=length(where.xz-vec2(.6*level,-2.3*level)); gl_FragColor=vec4(mix(vec3(.97,.87,.69),vec3(.12,.086,.055),smoothstep(.4,4.8,d)),1.);}"
      });
      anim.push(()=>{
        const level=fade(progress,.13,.24);
        ground.material.uniforms.level.value=level;
        for(const material of slides)material.color.setRGB(1.42-.42*level,1.57-.57*level,1.72-.72*level);
      });
      const shade=ball(0,-5.68,-.96,.3,.014,.15,"#4a392a");
      scene.attach(shade);
      // Each in-world gallery screen is a separate mesh and texture.
      const screens=JSON.parse(document.body.dataset.screens||"[]");
      const exhibits=screens.map(()=>new T.MeshBasicMaterial({side:T.DoubleSide}));
      scene.userData.exhibits=exhibits;
      screens.forEach((src,index)=>artwork.push((async()=>{
        const bitmap=await createImageBitmap(new Blob([Uint8Array.from(atob(src),c=>c.charCodeAt(0))],{type:"image/jpeg"}));
        const texture=new T.Texture(bitmap);
        texture.colorSpace=T.SRGBColorSpace;
        texture.repeat.y=-1;texture.offset.y=1;texture.needsUpdate=true;
        const panel=index<6?slides[index]:exhibits[index];
        panel.map=texture;panel.needsUpdate=true;
        if(index<6){
          exhibits[index]=panel;
          for(const wall of model.children)if(wall.userData.slide===index){
            wall.material.map=texture;wall.material.needsUpdate=true;
          }
        }
      })()));
      yaw = 0;
      roll = 0;
      tilt = 0;
      zoom = 0;
      break;
    }
    case "the-long-light": {
      box(0, 0, 0, 3.95, 2.85, 0.15, dark);
      repeat(8, (i) => {
        const m = parts(0, 0, 0.13 + i * 0.022, () =>
          box(
            0.96,
            0,
            0,
            1.92,
            2.68,
            0.022,
            label(i % 2 ? brand : head, i % 2 ? "#b86632" : "#a36468"),
          ),
        );
        anim.push(
          (p) => {
            m.visible=progress<=.335||progress>=.89;
            m.rotation.y=-P*Math.min(1,Math.max(0,(p-.29)*13+i-7));
          },
        );
      });
      yaw = 0.25;
      break;
    }
    case "saanjh":
    case "rann-mahal":
      repeat(3, (i) => arch((i - 1) * 2.07));
      ball(0, 0.53, -3, 1.36, 1.36, 1.36, "#ffd581");
      if (tag === "saanjh") {
        repeat(4, (i) => ball(i * 1.35 - 2, 1.94, 0, 0.63, 0.49, 0.64, white));
        box(0, -1.81, 0, 6, 0.22, 3, "#4c9d9d");
      }
      zoom = 0.76;
      yaw = 0.28;
      break;
    case "house":
    case "monsoon":
      repeat(9, (i) =>
        mountain(
          i * 0.94 - 4,
          -1.33,
          -rnd() * 3,
          1 + rnd() * 1.21,
          i % 2 ? "#364c43" : "#81937c",
        ),
      );
      if (tag === "house") {
        box(0, -0.32, 1.23, 3.2, 1.05, 1.4, dark);
        box(0, -0.17, 1.97, 2.89, 0.6, 0.04, gold);
        box(0, 0.28, 1.34, 3.73, 0.16, 1.79, dark);
      } else
        repeat(24, (i) =>
          ball(
            Math.sin(i * 0.31) * 0.82,
            -0.66 - i * 0.039,
            i * 0.18,
            0.31,
            0.14,
            0.24,
            gold,
          ),
        );
      yaw = 0.46;
      break;
    case "aurora":
      box(0, 0.45, -0.22, 2.04, 3.75, 0.25, "#ffbb48");
      box(0.4, -1.24, 1, 2.23, 0.64, 0.95, silver);
      box(0.36, -0.83, 1, 1.4, 0.51, 0.83, dark);
      for (let s of [-1, 1])
        cyl(0.39 + s * 0.72, -1.55, 1.47, 0.31, 0.18, dark).rotation.x = P / 2;
      scatter(26, gold);
      break;
    case "moss-island":
      mountain(0, -0.42, 0, 1.41, "#716650");
      repeat(36, (i, a) =>
        ball(
          1.15 * Math.cos(a),
          0.38 + rnd() * 0.49,
          1.14 * Math.sin(a),
          0.68,
          0.53,
          0.64,
          i % 2 ? green : "#3d6928",
        ),
      );
      scatter(14, green, 2.1);
      tilt = 0.32;
      zoom = 0.49;
      break;
    case "selene": {
      const surface = document.createElement("canvas");
      surface.width = 1024;
      surface.height = 512;
      const g = surface.getContext("2d");
      g.fillStyle = "#10305b";
      g.fillRect(0, 0, 1024, 512);
      repeat(19, () => {
        let x = rnd() * 1024,
          y = rnd() * 450;
        repeat(180, () => {
          x += rnd() * 23 - 11;
          y += rnd() * 18 - 9;
          g.fillStyle = rnd() > 0.5 ? "#648071" : "#98946a";
          g.beginPath();
          g.arc(x, y, 2 + rnd() * 11, 0, tau);
          g.fill();
        });
      });
      repeat(125, (i) => {
        let x = rnd() * 1024,
          y = rnd() * 512;
        g.strokeStyle = "#f5fbff44";
        g.lineWidth = 1 + rnd() * 5;
        g.beginPath();
        g.moveTo(x, y);
        g.bezierCurveTo(x - 35, y + 21, x + 91, y - 52, x + 120, y);
        g.stroke();
      });
      const tex = new T.CanvasTexture(surface);
      tex.colorSpace = T.SRGBColorSpace;
      const planet = ball(
        0,
        0,
        0,
        1.62,
        1.62,
        1.62,
        new T.MeshStandardMaterial({ map: tex }),
      );
      anim.push((p) => (planet.position.y = -2.45 + 3.5 * Math.sin(p * 2.1)));
      repeat(165, () => {
        const r = 0.006 + rnd() * 0.015;
        ball(rnd() * 14 - 7, rnd() * 8 - 2, -3, r, r, r, white);
      });
      yaw = 1.4;
      break;
    }
    case "glacier":
      // Generate a cloud density map from six octaves of seeded value noise.
      {
        const clouds=document.createElement("canvas");
        clouds.width=768;clouds.height=432;
        const ctx=clouds.getContext("2d"),pixels=ctx.createImageData(768,432);
        const field=Float32Array.from({length:65536},()=>rnd());
        const h=(x,y)=>field[(x&255)+256*(y&255)];
        const blend=(a,b,t)=>a+(b-a)*t*t*(3-2*t);
        const noise=(x,y)=>{
          const i=Math.floor(x),j=Math.floor(y);
          return blend(blend(h(i,j),h(i+1,j),x-i),blend(h(i,j+1),h(i+1,j+1),x-i),y-j);
        };
        for(let y=0;y<432;y++)for(let x=0;x<768;x++){
          const k=(y*768+x)*4;
          let n=0;
          for(let i=0,f=1,w=.51;i<6;i++,f*=2.13,w*=.54)n+=w*noise(x*f/150,y*f/150);
          // Two blue openings in the cloud bank and a warm backlit ridge.
          const u=x/768,v=y/432;
          const lobe=(cx,cy,rx,ry)=>Math.exp(-(((u-cx)/rx)**2+((v-cy)/ry)**2));
          const blue=Math.min(1,1.8*lobe(.23,.5,.17,.39)+1.32*lobe(.64,.64,.14,.1));
          const bank=Math.max(0,.75*lobe(.13,0,.24,.17)+lobe(.82,.36,.24,.18)+
            lobe(.98,.84,.19,.41)+lobe(.15,1,.32,.14)+.48*lobe(.47,1,.42,.26));
          const density=Math.max(0,bank+.76*(n-.55)-.265);
          const rim=Math.exp(-22*density);
          const light=Math.min(1,.49+.44*lobe(.48,.32,.33,.49)+.45*(n-.45));
          const skyRGB=[226-174*blue,166-96*blue,77+12*blue];
          pixels.data.set(skyRGB.map((c,j)=>Math.max(0,Math.min(255,
            c*light*rim+[32,19,14][j]*(1-rim)+44*rim*(1-rim)))).concat(255),k);
        }
        ctx.putImageData(pixels,0,0);
        const weather=new T.CanvasTexture(clouds);weather.colorSpace=T.SRGBColorSpace;
        const skyLayer=new T.Mesh(new T.PlaneGeometry(21.8,12.24),new T.MeshBasicMaterial({
          map:weather,transparent:true,depthWrite:false
        }));
        scene.add(skyLayer);
        anim.push((p,t)=>skyLayer.position.set(.27*Math.sin(t*.2),.2*p,-8));
      }
      // Layer primaries and secondaries around a separate shoulder joint per wing.
      const flock=[[67,40,.84,.39],[116,150,.88,.72],[54,237,.59,.38],[496,35,1.04,-.27],[577,200,.84,-.56],[382,289,.56,-.39]];
      repeat(flock.length,(i,a)=>{
        const bird=parts(0,0,0,()=>{
          ball(0,0,0,.098,.24,.092,"#ece3d5");
          ball(0,.215,.03,.079,.085,.076,white);
          const beak=mesh(new T.ConeGeometry(.029,.106,10),"#bc8c57",0,.329,.046);
          beak.rotation.x=.18;
          for(const k of [-1,1]){
            ball(.06*k,.244,.07,.011,.012,.013,dark);
            const wing=parts(k*.063,.064,0,()=>{
              ball(k*.158,0,0,.212,.105,.04,"#f5e8cd");
              repeat(11,j=>{
                const v=j/10,angle=.22+v*1.22;
                const quill=ball(k*(.075+.32*v),-.113+.115*v*v,.009*j,
                  .059,.144+.15*v,.019,j%2?"#eee2cc":"#fff5dc");
                quill.rotation.z=k*angle;
              });
            });
            anim.push((p,t)=>{
              const phase=3.2*t+i*2.4+p*tau*2;
              wing.rotation.y=k*(.38+.78*Math.sin(phase));
              wing.rotation.z=k*(.16+.28*Math.cos(phase));
            });
          }
          repeat(5,j=>{
            const fan=j-2;
            ball(fan*.037,-.225,0,.046,.146,.018,white).rotation.z=fan*.17;
          });
        });
        const [x,y,size,angle]=flock[i];
        bird.scale.setScalar(size);
        anim.push((p,t)=>{
          const travel=p*tau+t*.36;
          bird.position.set((x-320)*.017+.18*Math.sin(travel+i),(180-y)*.017+.12*Math.cos(travel+i),.16*Math.cos(a*3));
          bird.rotation.set(.2*Math.sin(t+i),.2*Math.cos(a),angle);
          root.position.set(0,0,0);root.rotation.set(0,0,0);root.scale.setScalar(Math.min(1,camera.aspect/1.68));
          camera.position.set(0,0,9);camera.lookAt(0,0,0);
        });
      });
      break;
    case "synapse": {
      const decks=[];
      repeat(5,(i,a)=>{
        const card=parts(0,0,0,()=>{
          const face=label(i===0?brand:main.querySelectorAll("article>div")[i%4].querySelector("h1,h2").textContent,"#100e19");
          const g=face.map.image.getContext("2d");
          const glow=g.createRadialGradient(512,205,0,512,210,485);
          glow.addColorStop(0,["#bc72ff","#764b28","#238e86","#675298","#8c4478"][i]);
          glow.addColorStop(1,"#080810");
          g.fillStyle=glow;g.fillRect(0,0,1024,512);
          g.fillStyle="white";g.textAlign="left";g.font="54px Arial";
          g.fillText(i===0?brand:main.querySelectorAll("article>div")[i%4].querySelector("h1,h2").textContent,54,452,850);
          g.font="24px monospace";g.fillText("0"+(i+1)+" / 05",54,60);
          g.fillStyle="#090419b0";g.fillRect(0,0,1024,512);
          g.fillStyle="#ede3ff";g.font="bold 29px Arial";g.fillText(brand,48,67,500);
          g.font="20px monospace";g.fillText("0"+(i+1)+" / 05",862,67);
          for(let j=0;j<84;j++){
            g.strokeStyle="rgba(197,153,255,"+(.14+.56*Math.pow(Math.cos(j*.052),4))+")";
            g.beginPath();g.moveTo(0,228+j*.74);
            g.bezierCurveTo(280,110+j*4,623,365-j*2,1024,150+j*2.7);g.stroke();
          }
          g.font="36px Arial";g.fillText(main.querySelectorAll("article>div")[i%4].querySelector("h1,h2").textContent,48,441,905);
          box(0,0,0,3.25,2.1,.055,new T.MeshBasicMaterial({map:face.map}));
        });
        decks.push(card);
      });
      // Four tapered arms share a continuous curved, reflective surface.
      const prism=new T.SphereGeometry(1,128,64),vertices=prism.attributes.position;
      for(let j=0;j<vertices.count;j++){
        const x=vertices.getX(j),y=vertices.getY(j),z=vertices.getZ(j);
        const a=Math.atan2(y,x),r=Math.hypot(x,y),tip=Math.pow(Math.abs(Math.cos(2*a)),9);
        const length=1+1.74*tip*Math.pow(r,3);
        vertices.setXYZ(j,x*length,y*length,z*(1-.7*r*r)+.54*(x*x-y*y));
      }
      prism.computeVertexNormals();
      const chrome=polished("#382568",1.7);
      chrome.roughness=.13;chrome.metalness=.87;
      const star=mesh(prism,chrome,0,0,0);
      anim.push(()=>{
        const q=progress,u=Math.min(q,1-q);
        const hero=u<.061,carousel=u>=.061&&u<.222;
        const bright=q>.295&&q<.384,sculpt=q>.565&&q<.732;
        const spark=!sculpt&&!hero&&!carousel&&!bright&&(q<.295||q>.775);
        main.toggleAttribute("data-flash",bright);
        main.toggleAttribute("data-deck",!(hero||bright||sculpt));
        main.toggleAttribute("data-console",hero||sculpt);
        main.toggleAttribute("data-carousel",carousel);
        main.toggleAttribute("data-prism",sculpt);
        main.toggleAttribute("data-rise",q>.468&&q<.565);
        root.rotation.set(0,0,0);root.scale.setScalar(Math.min(1,camera.aspect));
        root.position.set(0,0,0);camera.position.set(0,0,9);camera.lookAt(0,0,0);
        star.visible=spark||sculpt||bright;
        star.position.x=sculpt?2.23:0;
        star.rotation.set(sculpt?.38+dy:0,sculpt?-.47+dx:0,sculpt?-.24+(q-.66)*4:0);
        star.scale.setScalar(bright?2.42:spark?.23:1.08);
        chrome.emissive.setHex(sculpt?0x090318:0xf4edff);
        decks.forEach((card,i)=>{
          card.visible=hero?i===0:!star.visible;
          if(!card.visible)return;
          const angle=(i-2)*tau/5+(q<.5?u-.12:.12-u)*6;
          const pan=fade(q,.405,.53);
          const metal=i===2&&q>.434&&q<.523;
          if(!card.userData.print){
            card.userData.print=card.children[0].material;
            card.userData.nickel=polished("#b2afbd",.85);
          }
          card.children[0].material=metal?card.userData.nickel:card.userData.print;
          card.position.set(hero?2.97:carousel?3.65*Math.sin(angle):(i-2)*3.44+Math.sin(i*2)*pan,
            hero?-.5:carousel?-.28:1.5*Math.cos(i*2.4)-pan*1.6,
            carousel?3.65*(Math.cos(angle)-1):hero?0:-pan*1.3);
          card.scale.set(hero?.86:carousel?.93:1,hero?1.77:carousel?2.05:1,1);
          card.rotation.y=carousel?angle:dx*.43;
          if(metal){
            card.position.set(-.28,1.53,-.18);
            card.scale.set(1.12,1.32,1);
            card.rotation.y=dx*.54+.18;
          }
        });
      });
      break;
    }
    case "aglow": {
      const tint=new T.MeshStandardMaterial({color:"#ffedc2",emissive:"#ffb449",emissiveIntensity:.9,roughness:.16});
      const bulb=ball(0,.26,0,.73,.74,.73,tint);
      const cage=parts(0,.26,0,()=>{
        repeat(24,(_,a)=>{
          const path=new T.CatmullRomCurve3(Array.from({length:17},(_,j)=>{
            const v=j/16,r=.18+.71*Math.pow(Math.sin(P*v),.68);
            return new T.Vector3(r*Math.sin(a),.82-1.64*v,r*Math.cos(a));
          }));
          mesh(new T.TubeGeometry(path,32,.009,6,false),"#b99b62",0,0,0);
        });
        for(const y of [-.82,.82])ring(0,y,0,.18,.018,gold).rotation.x=P/2;
      });
      const cord=cyl(0,2.15,0,.03,3.4,"#a97f41");
      cyl(0,1.08,0,.18,.35,gold);
      const ribs=parts(0,0,0,()=>{
        const cloth=new T.MeshStandardMaterial({color:0xfff8e4,side:T.DoubleSide,transparent:true,opacity:.8});
        const shade=new T.CylinderGeometry(1.04,2.47,.26,144,1,true);
        mesh(shade,cloth,0,0,0);
        repeat(100,(_,a)=>line([1.04*Math.sin(a),.13,1.04*Math.cos(a)],[2.47*Math.sin(a),-.13,2.47*Math.cos(a)],.007,"#9a814e"));
      });
      const light=new T.PointLight(0xffcf82,12,6);
      light.position.set(0,.3,.8);model.add(light);
      const controls=main.querySelector(".lighting");
      const glow=controls.querySelector("input"),ringSlider=controls.querySelectorAll("input")[1];
      controls.oninput=wake;
      anim.push((p,t)=>{
        const dim=Number(glow.value)/100,spread=Number(ringSlider.value)/100;
        tint.emissiveIntensity=dim*1.8;
        light.intensity=dim*18;
        main.style.setProperty("--glow",String(dim));
        const open=fade(progress,.25,.41);
        cage.rotation.y=progress*2+dx*.4;
        cage.scale.setScalar(.84-.75*open);
        ribs.scale.setScalar(.015+open*(.61+spread*.61));
        ribs.rotation.x=.22+dy*.51;
        root.rotation.set(.11,dx*.28,0);
        root.scale.setScalar(Math.min(1,camera.aspect));
        root.position.set(0,1.54*(1-open),0);
        camera.position.set(0,0,9);camera.lookAt(0,0,0);
      });
      break;
    }
    case "envoi": {
      // Curved petal surfaces shared across the flower heads and loose petals.
      const petal=new T.PlaneGeometry(1,1,10,12),pos=petal.attributes.position;
      for(let i=0;i<pos.count;i++){
        const u=pos.getX(i)*2,v=pos.getY(i)+.5;
        const width=.116*Math.sqrt(Math.max(.003,1-(1.88*v-1)**2))*(.5+.75*v);
        pos.setXYZ(i,u*width,v*.265,.14*v*v+.037*u*u+.009*Math.sin(8*u)*v);
      }
      petal.computeVertexNormals();
      const palettes=[
        ["#861723","#b92419","#d63a2b","#91322a"],
        ["#dd9c9b","#ffdcd6","#ffe5c5","#dc9999"],
        ["#ff932c","#ffdc52","#fff0bb","#ecc24e"],
        ["#5359bb","#878bdc","#adaffc","#a4b3f5"],
        ["#f6f3ef","#fffaed","#fdf8e7","#ede3cc"],
        ["#dc6086","#f3a8bf","#fff1d5","#ca467a"]
      ];
      function silk(c){return new T.MeshStandardMaterial({color:c,roughness:.72,side:T.DoubleSide})}
      const tones=palettes[0].map(silk),ribbon=silk("#9a352a");
      const bunch=parts(0,0,0,()=>{
        const petals=tones.map(c=>{
          const batch=new T.InstancedMesh(petal,c,650);
          batch.count=0;parent.add(batch);return batch;
        });
        const pose=new T.Object3D();
        repeat(31,i=>{
          const t=i*2.4,r=Math.sqrt(i/31),x=r*1.28*Math.sin(t),y=.88+r*1.02*Math.cos(t),z=.35+.65*(1-r);
          line([x*.17,-2.13+rnd()*.16,0],[0,-1.05,0],.026,"#879043");
          line([0,-1.05,0],[x,y,z],.032,"#697534");
          const batch=petals[i%3];
          for(let j=0;j<36;j++){
            const angle=j*2.4,f=(j+1)/36,radius=.156*f;
            pose.position.set(x+Math.sin(angle)*radius,y+Math.cos(angle)*radius,z+.15*(1-f));
            pose.rotation.set(.55*(1-f)+y*.06,-x*.32,-angle,"ZXY");
            pose.scale.set(.6+.58*f,.25+.54*f,.72);
            pose.updateMatrix();batch.setMatrixAt(batch.count++,pose.matrix);
          }
          ball(x,y,z+.177,.044,.043,.03,i%3?gold:"#5d422b");
          if(i>19){
            const leaf=ball(x*1.08,y+.08,z-.13,.098,.37,.047,"#667b43");
            leaf.rotation.z=-t;
          }
        });
        // Fluted paper gathered around the stems.
        const wrap=new T.CylinderGeometry(1.45,.28,1.52,72,10,true),p=wrap.attributes.position;
        for(let i=0;i<p.count;i++){
          const a=Math.atan2(p.getZ(i),p.getX(i)),f=(p.getY(i)+.76)/1.52;
          const k=1+.057*Math.cos(13*a);
          p.setXYZ(i,p.getX(i)*k,p.getY(i)-.28+f*(.12*Math.sin(7*a)-.38*Math.sin(a)),p.getZ(i)*k*.71);
        }
        wrap.computeVertexNormals();mesh(wrap,silk("#f0ddc1"),0,0,0);
        for(const side of [-1,1]){
          const loop=ring(side*.32,-1.04,.38,.29,.084,ribbon);
          loop.scale.set(1.1,.48,.53);loop.rotation.z=side*.37;
          const tail=new T.PlaneGeometry(.22,1.5,4,28),v=tail.attributes.position;
          for(let i=0;i<v.count;i++){
            const f=.75-v.getY(i);
            v.setXYZ(i,v.getX(i)+side*(.17+.23*f+.11*Math.sin(f*6)), -1-f,.36+.1*Math.sin(4*f));
          }
          tail.computeVertexNormals();mesh(tail,ribbon,0,0,0);
        }
        ball(0,-1.02,.45,.16,.14,.11,ribbon);
      });
      const drift=parts(0,0,0,()=>repeat(125,(i,a)=>{
        const r=1.95+rnd()*1.13;
        const flake=mesh(petal,tones[i%3],Math.sin(a)*r,Math.cos(a)*r*.84,rnd()*1.35);
        flake.rotation.set(i*.72,i*.39,a*7);flake.scale.setScalar(.25+rnd()*.61);
      }));
      let current=-1;
      anim.push((p,t)=>{
        const q=progress,index=Math.max(0,[.38,.46,.55,.63,.72,.81].findIndex(n=>q<n));
        if(current!==index){
          current=index;
          tones.forEach((material,j)=>material.color.set(palettes[index][j]));
          ribbon.color.set(palettes[index][3]);
        }
        const reveal=fade(q,.17,.23),end=fade(q,.79,.93);
        const mode=q<.14?"intro":q>.82?"final":index===0||index===3?"dark":"light";
        if(main.dataset.letter!==mode)main.dataset.letter=mode;
        root.rotation.set(0,0,0);root.scale.setScalar(Math.min(1,camera.aspect*1.24));
        root.position.set(0,0,0);
        camera.position.set(0,0,9);camera.lookAt(0,0,0);
        bunch.visible=q>.165;bunch.scale.setScalar(.04+reveal*(1.03-.33*end));
        bunch.rotation.set(.13+.04*Math.sin(t),dx*.4+.105*Math.sin(q*tau*5),.025*Math.sin(t));
        bunch.position.y=-1.59*end;
        drift.rotation.z=q*7+t*.07;
        drift.children.forEach((petal,i)=>{
          petal.rotation.x=i*.72+.28*dx;
          petal.rotation.y=i*.39+.23*dy;
        });
        drift.scale.setScalar(1-.94*Math.exp(-(((q-.087)/.034)**2))+.85*reveal+.95*end);
      });
      break;
    }
    case "etale": {
      const halves=[-1,1].map(sign=>{
        const surface=new T.PlaneGeometry(1,1,120,52);
        const v=surface.attributes.position,uv=surface.attributes.uv;
        for(let j=0;j<v.count;j++){
          const angle=(uv.getX(j)-.5)*2.46,r=uv.getY(j);
          const ridge=Math.cos(angle*42)*.04*Math.sqrt(r);
          const x=Math.sin(angle)*Math.sqrt(r)*1.69,y=r*(1.42+Math.cos(angle)*1.36+ridge)+.34*Math.pow(Math.abs(angle),2)*(1-r);
          const z=sign*(.56*Math.sin(r*P)+ridge)*(1-.3*Math.abs(angle));
          v.setXYZ(j,x,y,z);
          uv.setXY(j,.5+x*.28,1-y*.33);
        }
        surface.computeVertexNormals();
        const cover=mesh(surface,new T.MeshStandardMaterial({map:maps[0],side:T.DoubleSide,roughness:.32,metalness:.06}),0,.36,0);
        return cover;
      });
      anim.push(()=>{
        const q=progress,open=fade(q,.18,.47)*(1-fade(q,.78,.99));
        halves.forEach((half,i)=>{
          half.rotation.x=(i?1.69:-.28)*open;
          half.position.y=.36-open*.84;
        });
        root.rotation.set(P*(1-open)*.96,dx*.27,0);root.position.set(0,1.88*(1-open),0);
        root.scale.setScalar(Math.min(1,camera.aspect*1.27));
        camera.position.set(0,1.1*open,9);camera.lookAt(0,0,0);
      });
      break;
    }
    case "naiade": {
      const jewel=new T.MeshPhysicalMaterial({color:"#099eb4",clearcoat:1,roughness:.09,metalness:.38,flatShading:true});
      const metal=new T.MeshStandardMaterial({color:"#d7dde2",roughness:.2,metalness:.6});
      function drop(){
        const stone=new T.OctahedronGeometry(.72,2),v=stone.attributes.position;
        for(let i=0;i<v.count;i++){
          const y=v.getY(i),r=.79-y*.55;
          v.setXYZ(i,v.getX(i)*r,y*1.25,v.getZ(i)*r*.74);
        }
        stone.computeVertexNormals();
        mesh(stone,jewel,0,0,0);
        ring(0,1,0,.118,.026,metal);
        repeat(26,(j,a)=>{
          const x=Math.cos(a),y=Math.sin(a);
          ball(.6*x*(1-y*.43),y*.91,0,.052,.062,.045,metal);
        });
      }
      const necklace=parts(0,0,0,()=>{
        drop();
        for(let k of [-1,1])repeat(49,j=>{
          const link=ring(k*j*.052,1.1+j*.091,0,.063,.012,metal);
          link.scale.set(.64,1,1);link.rotation.z=-k*.53;link.rotation.y=j%2?.84:0;
        });
      });
      const gems=parts(-3.45,.38,0,()=>{
        for(let k of [-1,1]){
          const e=parts(k*.59,0,0,drop);e.scale.setScalar(.82);
          ring(k*.59,1.07,0,.16,.038,metal);
        }
      });
      const band=parts(3.45,.08,0,()=>{
        ring(0,0,0,1,.079,metal).rotation.x=1.17;
        const stone=parts(0,.41,.72,drop);stone.scale.setScalar(.56);
      });
      const closeups=maps.slice(2).map((map,i)=>{
        const curvature=new T.PlaneGeometry(i===2?8.5:6.62,6.54,68,46);
        const v=curvature.attributes.position;
        for(let j=0;j<v.count;j++){
          const x=v.getX(j),y=v.getY(j);
          v.setZ(j,.27*Math.cos(.79*x)+.09*Math.sin(1.21*y+x));
        }
        return mesh(curvature,new T.MeshBasicMaterial({map}),0,0,0);
      });
      const suit=parts(0,0,0,()=>{
        const cloth=new T.MeshBasicMaterial({map:maps[5],color:0x86868e});
        for(const k of [-1,1]){
          ball(k*1.49,.96,-.42,.81,1.65,.67,cloth).rotation.z=k*.42;
          ball(k*2.27,-1.48,-.13,.86,2.09,.76,cloth).rotation.z=k*.53;
          ball(k*1.34,-.96,-.65,1.24,.56,.56,cloth);
        }
        box(0,-2.32,-.85,4.6,1.4,.64,new T.MeshBasicMaterial({map:maps[6]}));
      });
      const portrait=mesh(new T.CylinderGeometry(1.96,2.02,5.3,52,1,true,-1.03,2.06),new T.MeshBasicMaterial({map:maps[0],side:T.DoubleSide}),0,.66,-2.03);
      const pool=mesh(new T.PlaneGeometry(13,3.75),new T.MeshBasicMaterial({map:maps[1]}),0,-1.66,-2);
      maps[1].wrapS=T.MirroredRepeatWrapping;maps[1].repeat.x=5;
      anim.push((p,t)=>{
        const round=Math.min(progress,1-progress);
        const intro=round<.115;
        const view=intro?-1:round<.208?0:round<.298?1:round<.392?2:-1;
        main.dataset.detail=String(view);
        closeups.forEach((panel,i)=>{
          panel.visible=view===i;
          panel.position.x=(i===0?2.22:i===1?-2.22:0)+.12*Math.cos(progress*22);
          panel.rotation.y=dx*.21;
        });
        suit.visible=portrait.visible=pool.visible=intro;
        portrait.rotation.y=dx*.16;
        main.toggleAttribute("data-portrait",intro);
        const shop=progress>.397&&progress<.603;
        main.toggleAttribute("data-jewels",shop);
        band.visible=shop||view===2;gems.visible=shop||view===0;
        necklace.visible=shop||view===1||intro;
        gems.position.set(shop?-3.45:-3.22,shop?.38:-.75,.35);
        gems.scale.setScalar(shop?1:.65);
        band.position.set(shop?3.45:3.75,.08,.45);
        band.rotation.y=dx+.25*Math.sin(t);
        gems.rotation.y=dx-.11*Math.cos(t);
        necklace.position.set(0,shop?.37:-1.03,0);
        necklace.rotation.y=dx+.15*Math.sin(t);
        necklace.scale.setScalar(shop?.58:intro?.19:.86);if(intro)necklace.position.set(0,1.22,.26);
        if(view===1){necklace.scale.setScalar(.49);necklace.position.set(3.2,-1.16,.33);}
        root.rotation.set(0,0,0);root.position.set(0,0,0);
        root.scale.setScalar(shop?Math.min(camera.aspect*.53,1):1);
        camera.position.set(0,0,9);camera.lookAt(0,0,0);
      });
      break;
    }
    case "somata":
      for (let j of [-1, 1]) {
        ball(0.77 * j, 0, 0, 0.77, 1.48, 0.76, "#72a48c");
        line([0, 1.94, 0.33], [j * 0.64, 0.22, 0.72], 0.14, "#9ad4a7");
        repeat(12, (i) =>
          line(
            [j * 0.7, 0.32, 0.78],
            [j * (0.51 + rnd() * 0.73), rnd() * 2 - 1, 0.65],
            0.04,
            "#92cfaa",
          ),
        );
      }
      break;
    case "otis":
    case "heliotrope":
    case "ondine":
    case "visor":
    case "fluxora":
    case "mire":
    case "odaline": {
      let stone = tag === "heliotrope";
      portrait(
        stone ? white : "#ca875f",
        stone ? white : tag === "otis" ? "#b45123" : dark,
      );
      if (tag === "mire") {
        for (const x of [-0.46, 0.46])
          ball(x, 0.39, 1.12, 0.4, 0.26, 0.11, polished("#37101c", 0.25));
        line([-0.13, 0.39, 1.11], [0.13, 0.39, 1.11], 0.04, gold);
        model.rotation.y = -0.32;
      }
      if (["visor", "fluxora"].includes(tag)) {
        model.rotation.y = tag === "visor" ? 0.55 : -0.62;
        box(0, 0.38, 1.08, 2.21, 0.79, 0.55, tag === "visor" ? silver : dark);
        box(
          0,
          0.39,
          1.37,
          1.93,
          0.44,
          0.05,
          tag === "fluxora" ? "#f95a16" : "#422e30",
        );
      }
      if (tag === "otis")
        anim.push((p, t) => (model.scale.x = 1 + Math.sin(p * 13) * 0.27));
      if (tag === "odaline")
        for (let j of [-1, 1])
          box(j * 1.98, 0, -1, 0.92, 3, 0.22, label(brand, "#bb956b"));
      yaw = tag === "heliotrope" ? tau : 0.81;
      break;
    }
    case "fox-couture":
      portrait("#d7742b", "#bd5f2b");
      ball(0, -0.16, 1.12, 0.58, 0.39, 0.49, white);
      ball(0, -0.09, 1.59, 0.155, 0.115, 0.09, dark);
      ball(0, -1.86, 0, 1.59, 0.93, 0.91, white);
      for (let j of [-1, 1]) {
        cyl(j * 0.76, 1.51, 0, 0.02, 1.5, "#dc7326", 0.49).rotation.z =
          -j * 0.48;
        box(j * 0.46, 0.43, 1.13, 0.87, 0.45, 0.11, "#e85c12");
      }
      break;
    case "knitwear":
      ball(0, 0, 0, 1.36, 1.36, 1.36, red);
      repeat(32, (i, a) =>
        ring(0, 0, 0, 1.37, 0.082, i % 2 ? "#ac1823" : red).rotation.set(
          a,
          a * 2,
          0.7,
        ),
      );
      yaw = tau;
      break;
    case "stone-mill-matcha":
      disc(1.25, 1.21, 0, "#9e9786");
      disc(1.41, 0.72, -1.1, white);
      line([0, 0.1, 0], [1.91, 0.1, 0], 0.11, "#6e4022");
      cyl(1.85, 0.59, 0, 0.13, 1.2, "#84491e");
      repeat(45, (i, a) => {
        let m = ball(
          Math.sin(a) * 0.62,
          rnd() * 2 + 0.62,
          Math.cos(a) * 0.4,
          0.09,
          0.17,
          0.046,
          green,
        );
        anim.push(
          (p, t) =>
            (m.position.y =
              0.63 + ((((i * 0.13 + 4 - t * 0.36 - p * 2) % 2) + 2) % 2)),
        );
      });
      yaw = tau;
      break;
    case "coffee-spiral-scroll":
      repeat(52, (i, a) => {
        let m = ball(
          1.4 * Math.sin(a * 4),
          i * 0.087 - 2.3,
          1.4 * Math.cos(a * 4),
          0.28,
          0.18,
          0.21,
          "#783f21",
        );
        m.rotation.z = a * 2;
        const groove=new T.CatmullRomCurve3([-.9,-.45,0,.45,.9].map(x=>new T.Vector3(x,.08*Math.sin(x*4),Math.sqrt(1-x*x))));
        m.add(new T.Mesh(new T.TubeGeometry(groove,16,.055,6,false),new T.MeshStandardMaterial({color:"#301407"})));
      });
      yaw = tau;
      break;
    case "energy-fibres":
      repeat(62, (i, a) => {
        const path = new T.CatmullRomCurve3([
          new T.Vector3(-2.5, Math.sin(a) * 2, Math.cos(a)),
          new T.Vector3(-0.6, Math.cos(a) * 0.46, Math.sin(a)),
          new T.Vector3(1.46, 0, 0),
          new T.Vector3(2.65, Math.cos(a) * .26, 0),
        ]);
        mesh(
          new T.TubeGeometry(path, 28, 0.012, 4, false),
          i % 3 ? gold : white,
          0,
          0,
          0,
        );
      });
      const strands=model.children.slice(-62);
      anim.push((p,t)=>{
        const q=progress,beam=fade(q,.32,.5),iris=fade(q,.64,.82);
        main.toggleAttribute("data-ray",q>.39&&q<.73);
        root.rotation.set(0,0,-.47*beam);root.position.set(0,0,0);
        root.scale.setScalar(Math.min(1,camera.aspect));
        camera.position.set(0,0,9);camera.lookAt(0,0,0);
        model.rotation.x=t*.18;
        strands.forEach((m,i)=>{
          const a=i*tau/62;
          m.scale.set(1.45-.97*iris,(1-beam*.985)*(1-.06*beam*dx*Math.sin(a*2)),1-beam*.985);
          m.rotation.z=iris*a;
          m.position.set(iris*2.1*Math.cos(a),iris*2.1*Math.sin(a),0);
          m.visible=q>.04+i*.0015;
        });
      });
      yaw = 0.19;
      break;
    case "freight-services-hero":
      for (const [x, y, c] of [
        [1.32, -1.62, "#6a7179"],
        [2.92, -1.62, "#c04919"],
        [1.32, -0.44, "#8e806a"],
      ]) {
        box(x, y, 0, 1.54, 1.13, 1.16, c);
        repeat(9, (i) =>
          box(x - 0.69 + i * 0.17, y, 0.59, 0.044, 1.09, 0.044, dark),
        );
      }
      box(-1.16, -1.34, 0, 2.41, 0.85, 1.3, "#0699a3");
      for (let j of [-1, 1])
        cyl(-1.16 + j * 0.79, -1.74, 0.6, 0.45, 0.3, dark).rotation.x = P / 2;
      line([-1.4, -1, 0], [1.03, 2, 0], 0.17, dark);
      // Glazed operator cab, telescopic piston and independent lifting frame.
      box(-1.1,-.72,0,.65,.57,.99,"#1d444b");
      box(-1.1,-.72,.51,.54,.46,.03,"#86afb0");
      box(-1.1,-.42,0,.77,.07,1.09,dark);
      line([-1.32,-.98,.55],[-1.36,-.43,.55],.029,dark);
      line([-.5,-1.05,.28],[-.34,.27,.28],.062,silver);
      for(const side of [-1,1]){
        const x=-1.16+side*.79;
        cyl(x,-1.74,.78,.23,.05,silver).rotation.x=P/2;
        repeat(8,(_,a)=>ball(x+.16*Math.cos(a),-1.74+.16*Math.sin(a),.82,.023,.023,.018,dark));
      }
      let cargo = box(1.03, 0.93, 0, 1.52, 1.25, 1.24, label(brand, "#17487b"));
      const frame=parts(0,0,0,()=>{
        box(0,.69,0,1.64,.08,.65,"#31373a");
        repeat(15,i=>box(-.69+.099*i,0,.63,.014,1.2,.029,"#143a68"));
        for(const side of [-1,1]){
          box(.73*side,0,.65,.046,1.25,.044,silver);
          box(0,.596*side,.64,1.5,.038,.04,"#102546");
        }
      });
      anim.push((p)=>{
        const lift=fade(progress,.03,.24),sway=Math.sin(lift*P);
        cargo.position.set(1.03+.012*dx,1.25-.38*p+.02*sway*dy,0);
        cargo.rotation.z=-.018*sway*dx;
        frame.position.copy(cargo.position);
        frame.rotation.copy(cargo.rotation);
      });
      yaw = 0.41;
      break;
    case "renaissance-film":
      repeat(8, (i) => {
        let m = box(
          0,
          0,
          -i * 2,
          4.25,
          3.28,
          0.26,
          label(i % 2 ? brand : head, i % 2 ? "#802308" : "#431e11", gold),
        );
        const frameMat = polished("#b17928", 0.55);
        for (const k of [-1, 1]) {
          const rail = new T.Mesh(cube, frameMat);
          rail.position.set(k * 0.49, 0, 0.55);
          rail.scale.set(0.028, 1, 0.2);
          m.add(rail);
          const edge = new T.Mesh(cube, frameMat);
          edge.position.set(0, k * 0.49, 0.55);
          edge.scale.set(1, 0.035, 0.2);
          m.add(edge);
        }
        anim.push((p) => (m.position.z = 4 - 14 * p - i * 2));
      });
      yaw = 0.04;
      break;
    default:
      throw Error("Unknown motion scene " + tag);
  }
  // Keep new detail meshes in the same local space as the original model.
  function curve(points, width, color) {
    return mesh(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v))),
        40,
        width,
        6,
        false,
      ),
      color,
      0,
      0,
      0,
    );
  }
  function fade(p, start, end) {
    const k = Math.max(0, Math.min(1, (p - start) / (end - start)));
    return k * k * (3 - 2 * k);
  }
  function flecks(count, color, place) {
    const set = new T.InstancedMesh(
      new T.IcosahedronGeometry(1, 0),
      mat(color),
      count,
    );
    const o = new T.Object3D();
    repeat(count, (i, a) => {
      place(o, i, a);
      o.updateMatrix();
      set.setMatrixAt(i, o.matrix);
    });
    parent.add(set);
    return set;
  }
  const steel = polished("#959fa7", 0.86);
  const brass = polished("#996531", 0.57);
  const glass = polished("#203641", 0.47);
  const front = parent;
  switch (tag) {
    case "windrose": {
      // Ventilated hub rotors on the front and rear wheels.
      for(const sign of [-1,1]){
        ring(sign*1.38,-.54,.095,.16,.009,steel);
        repeat(5,(_,a)=>line([sign*1.38,-.54,.095],[sign*1.38+.16*Math.sin(a),-.54+.16*Math.cos(a),.095],.006,steel));
      }
      const gear = parts(-0.28, -0.54, 0.14, () => {
        ring(0, 0, 0, 0.29, 0.024, steel);
        repeat(
          24,
          (i, a) =>
            (box(
              0.29 * Math.sin(a),
              0.29 * Math.cos(a),
              0,
              0.026,
              0.057,
              0.05,
              dark,
            ).rotation.z = -a),
        );
        repeat(5, (i, a) =>
          line(
            [0, 0, 0],
            [0.265 * Math.cos(a), 0.265 * Math.sin(a), 0],
            0.026,
            steel,
          ),
        );
        for (const k of [-1, 1]) {
          line([0, 0, 0.09 * k], [0, 0.37 * k, 0.09 * k], 0.038, dark);
          box(0, 0.37 * k, 0.17 * k, 0.18, 0.049, 0.17, dark);
        }
      });
      anim.push((p) => (gear.rotation.z = -p * P * 5));
      for (const d of [-1, 1]) {
        ring(d * 1.38, -0.54, 0, 0.94, 0.038, steel);
        cyl(d * 1.38, -0.54, 0, 0.093, 0.25, dark).rotation.x = P / 2;
        line(
          [-1.38, -0.54 + d * 0.105, 0.14],
          [-0.28, -0.54 + d * 0.29, 0.14],
          0.015,
          dark,
        );
        curve(
          [
            [0.89, 0.82, d * 0.4],
            [1.16, 0.77, d * 0.48],
            [1.21, 0.55, d * 0.49],
            [0.95, 0.46, d * 0.47],
          ],
          0.042,
          dark,
        );
      }
      ring(-1.38, -0.54, 0.14, 0.109, 0.03, steel);
      const framePaint=mat("#c1de32").clone();
      model.children.forEach(o=>{if(o.material===mat("#c1de32"))o.material=framePaint});
      const options=Array.from(main.querySelectorAll(".bike-choice"));
      const finishes=["#d6fa2c","#168677","#d2cec8","#4b27bb"];
      const groupBikes=group();
      const display=finishes.map((color,i)=>{
        const bike=model.clone(),paint=framePaint.clone();
        paint.color.set(color);
        bike.traverse(o=>{if(o.material===framePaint)o.material=paint});
        groupBikes.add(bike);
        return bike;
      });
      let selected=0;
      options.forEach((button,i)=>button.onclick=()=>{
        selected=i;
        options.forEach((el,k)=>el.setAttribute("aria-pressed",String(k===i)));
        wake();
      });
      anim.push((p,t)=>{
        const q=progress,catalog=q>.567;
        main.toggleAttribute("data-bikes",catalog);
        main.toggleAttribute("data-rose",q>.28);
        main.toggleAttribute("data-earth",q>.101&&q<=.28);
        main.toggleAttribute("data-cross",q>.51&&q<=.607);
        framePaint.color.set(finishes[q<.101?0:q<=.28?1:2]);
        groupBikes.visible=catalog;root.visible=!catalog;
        root.rotation.set(.055,fade(q,.37,.505)*P*.5+dx*.23,.004);
        root.position.set(.13,-.14+fade(q,.51,.607)*3.4,0);root.scale.setScalar(Math.min(1.27,camera.aspect));
        display.forEach((bike,i)=>{
          const width=Math.min(1.75,camera.aspect);
          bike.position.set((i-1.5)*width*1.4,-.05-1.84*(1-fade(q,.567,.644)),i===selected?.27:0);
          bike.scale.setScalar(width*(i===selected?.249:.211));
          bike.rotation.y=i===selected?.22*Math.sin(t)+dx:.02;
        });
        camera.position.set(0,0,9);camera.lookAt(0,0,0);
      });
      break;
    }
    case "ora":
    case "oscilla": {
      cyl(1.32, 0, 0, 0.18, 0.25, steel).rotation.z = P / 2;
      ring(0, 0, 0.29, 1.12, 0.028, steel);
      for (const k of [-1, 1]) {
        ring(k * 0.48, -0.2, 0.32, 0.27, 0.018, brass);
        repeat(12, (i, a) =>
          box(
            k * 0.48 + 0.21 * Math.cos(a),
            -0.2 + 0.21 * Math.sin(a),
            0.325,
            0.028,
            0.036,
            0.02,
            white,
          ),
        );
        const needle = parts(k * 0.48, -0.2, 0.34, () =>
          line([0, 0, 0], [0, 0.18, 0], 0.017, white),
        );
        anim.push((p) => (needle.rotation.z = -p * tau * k));
        repeat(6, (i) =>
          box(0, k * (1.32 + i * 0.21), 0.157, 0.49, 0.17, 0.074, steel),
        );
      }
      for (const k of [-1, 1]) ring(0, 0, -0.24, 1.03 + k * 0.08, 0.023, steel);
      repeat(8, (i, a) => {
        const x = 0.77 * Math.sin(a),
          y = 0.77 * Math.cos(a);
        ring(x, y, -0.27, 0.09, 0.017, brass);
      });
      if(tag==="ora"||tag==="oscilla"){
        // A geared caseback is revealed as the watch turns about its crown.
        for(const [x,y,r,speed] of [[0,0,.39,1],[-.61,.09,.22,-2],[.58,.32,.26,-1.5],[.26,-.63,.29,-1.32],[-.5,-.5,.28,1.5]]){
          const gear=parts(x,y,-.32,()=>{
            ring(0,0,0,r,.027,brass);
            ring(0,0,0,.063,.031,steel);
            repeat(6,(_,a)=>line([0,0,0],[Math.sin(a)*r,Math.cos(a)*r,0],.018,brass));
            repeat(24,(_,a)=>{box(Math.sin(a)*r,Math.cos(a)*r,0,.035,.089,.036,brass).rotation.z=-a});
          });
          anim.push(p=>gear.rotation.z=p*tau*speed);
        }
        if(tag==="oscilla"){
          const assembly=model.children.slice();
          const face=assembly.filter(o=>o.position.z>.22);
          const band=assembly.filter(o=>Math.abs(o.position.y)>1.25);
          const rests=new Map(assembly.map(o=>[o,o.position.clone()]));
          const cover=cyl(0,0,.46,1.18,.042,new T.MeshPhysicalMaterial({
            color:"#d2e7ee",transparent:true,opacity:.19,roughness:.04,depthWrite:false
          }));
          cover.rotation.x=P/2;
          const dial=assembly.find(o=>Math.abs(o.position.z-.24)<.001);
          if(dial)dial.material=mat("#476587").clone();
          anim.push(()=>{
            const lift=fade(progress,.21,.46)-fade(progress,.58,.78);
            for(const o of face){
              o.position.copy(rests.get(o));o.position.z+=lift*.76;
            }
            cover.position.z=.46+lift*1.75;
            for(const o of band)o.position.y=rests.get(o).y*(1+lift*2.5);
            if(dial)dial.material.color.set("#476587").lerp(new T.Color("#123a27"),lift);
            root.rotation.set(-.68*lift,0,0);
            root.position.set(0,-.34*lift,0);
            root.scale.setScalar(Math.min(.99,camera.aspect*.86));
            camera.position.set(0,0,9);camera.lookAt(0,0,0);
          });
        }else{
          const variants=[];
          for(const n of [-2,-1,1,2]){
            const watch=group(n*4.55,0,0,root);
            for(const mesh of model.children){
              if(mesh.position.z<-.12 || mesh.isGroup)continue;
              const part=mesh.clone();
              if(n%2 && part.material && part.material.color){
                part.material=part.material.clone();
                part.material.color.multiply(new T.Color(.94,.68,.42));
              }
              watch.add(part);
            }
            watch.visible=false;
            variants.push(watch);
          }

          const movement=cyl(0,0,-.25,1.04,.035,"#29190e");
          movement.rotation.x=P/2;
          repeat(32,(i,a)=>{
            const r=i%2?.92:.83;
            cyl(Math.cos(a)*r,Math.sin(a)*r,-.29,.036,.049,i%3?brass:steel).rotation.x=P/2;
          });
          anim.push(p=>{
            const q=progress;
            const returnShot=fade(q,.518,.58)*(1-fade(q,.59,.64));
            main.style.setProperty("--collection-exit",(-21*fade(q,.62,.68))+"%");
            const split=(q>.378&&q<.462)||(q>.632&&q<.706);
            main.toggleAttribute("data-collection",split&&innerWidth>=761);
            const reveal=fade(q,.434,.5)-fade(q,.59,.662);
            root.rotation.y=-.44+reveal*(P+.44);
            root.rotation.x=-.36-.39*reveal-.19*returnShot;
            root.scale.setScalar(1.7+.47*reveal+.1*returnShot);
            if(innerWidth>=761){
              const catalog=(q>.212&&q<.375)||(q>.709&&q<.798);
              main.toggleAttribute("data-catalog",catalog);
              variants.forEach(w=>w.visible=catalog);
              if(catalog){
                root.scale.setScalar(.68);
                root.rotation.set(.06+dy,.12+dx,0);
              }
            }else {variants.forEach(w=>w.visible=false);main.removeAttribute("data-catalog");}
            root.position.x=-1.68*reveal;
            camera.position.set(0,0,9);camera.lookAt(0,0,0);
          });
        }
      }
      yaw = 0.95;
      break;
    }
    case "sprig": {
      const flavors = ["#c03665", "#6443a0", "#f7ac43", "#4b9d66"];
      const swatches = main.querySelectorAll(".taste");
      const drop = parts(0, -1.24, 0, () =>
        repeat(22, (i, a) => {
          const x = 1.3 + rnd() * 1.25;
          const m = ball(
            x * Math.cos(a),
            0,
            x * Math.sin(a),
            0.06,
            0.02,
            0.135,
            i % 3 ? "#659249" : "#bc4466",
          );
          anim.push((p, t) => {
            m.position.y =
              0.12 * Math.sin(t * 2 + a) + Math.sin(p * P * 3 + i) * 0.08;
            m.rotation.y = t * 0.31 + a + p * 5;
          });
        }),
      );
      const print = model.children.find((o) => o.material?.map);
      const tint = flavors.map((c) => new T.Color(c));
      const wrap = print.material.map;
      const orig = wrap.image;
      const maps = tint.map((color, i) => {
        if (!i) return wrap;
        const a = document.createElement("canvas");
        a.width = orig.width;
        a.height = orig.height;
        const g = a.getContext("2d");
        g.filter = "hue-rotate(" + [0, -84, 64, 155][i] + "deg)";
        g.drawImage(orig, 0, 0);
        g.filter = "none";
        g.fillStyle = flavors[i];
        g.fillRect(0, 753, 1536, 111);
        g.fillStyle = white;
        g.font = "bold italic 55px Georgia";
        g.textAlign = "center";
        g.fillText(
          main.querySelectorAll("article h2")[i - 1].textContent,
          768,
          820,
          420,
        );
        const tex = new T.CanvasTexture(a);
        tex.wrapS = T.RepeatWrapping;
        tex.offset.x = 0.5;
        tex.colorSpace = T.SRGBColorSpace;
        return tex;
      });
      const reflected = scene.children
        .find((o) => o.scale.y < 0)
        ?.children.find((o) => o.material?.map);
      let active = -1;
      anim.push((p, t) => {
        const i = Math.min(3, Math.floor(p * 3.8));
        if (active !== i) {
          active = i;
          print.material.map = maps[i];
          if (reflected) reflected.material.map = maps[i];
          main.style.setProperty("--flavour", flavors[i]);
          swatches.forEach((b, j) =>
            b.setAttribute("aria-pressed", String(i === j)),
          );
        }
        const spin = [1,2,3].reduce((v,n)=>v+fade(p*3.8,n-.19,n+.19),0);
        root.rotation.y = spin * tau + dx + Math.sin(t) * 0.085;
        root.rotation.z = Math.sin(p * 6 * P) * 0.14;
        drop.rotation.y = -root.rotation.y * 0.85;
        const reflection=scene.children.find(o=>o.scale.y<0);
        if(reflection){reflection.rotation.y=root.rotation.y;reflection.rotation.z=-root.rotation.z}
      });
      break;
    }
    case "house": {
      for (let j = -4; j <= 4; j++)
        box(j * 0.35, -0.17, 2.02, 0.03, 0.72, 0.05, dark);
      for (let j = 0; j < 10; j++)
        box(0, -0.9, 2.05 + j * 0.072, 3.89, 0.11, 0.067, "#916e4e");
      box(0, -0.97, 2.83, 3.9, 0.14, 0.28, glass);
      for (const k of [-1, 1]) box(1.51 * k, -0.26, 2, 0.11, 1.12, 0.22, dark);
      yaw = 0.22;
      break;
    }
    case "rann-mahal":
    case "saanjh": {
      for (const x of [-2.06, 0, 2.06]) {
        line([x, 2.48, 0], [x, 1.58, 0], 0.012, brass);
        ball(
          x,
          1.39,
          0,
          0.135,
          0.22,
          0.135,
          new T.MeshStandardMaterial({
            color: gold,
            emissive: "#ffb53d",
            emissiveIntensity: 1.1,
          }),
        );
        ring(x, 1.24, 0, 0.115, 0.018, brass).rotation.x = P / 2;
        for (const j of [-1, 1])
          for (let y = 0; y < 3; y++)
            cyl(
              x + j * 1.03,
              -1.75 + y * 0.1,
              0,
              0.265 - y * 0.03,
              0.12,
              "#bc8556",
            );
      }
      for (let i = 0; i < 3; i++)
        box(0, 2.19 + i * 0.11, 0, 6.7 + i * 0.16, 0.1, 0.69, "#ad7756");
      zoom = 0.18;
      break;
    }
    case "moss-island":
    case "monsoon":
    case "dyenn": {
      flecks(1500, "#618034", (o, i, a) => {
        let r = Math.sqrt(rnd()) * 1.72;
        if (tag === "moss-island")
          o.position.set(
            Math.cos(a) * r,
            1.03 - r * 0.16 + rnd() * 0.4,
            Math.sin(a) * r,
          );
        else
          o.position.set(
            (i % 2 ? 1 : -1) * (1.5 + r * 2),
            -1.36 + rnd() * 0.5,
            Math.cos(a) * 2,
          );
        o.rotation.set(a, a * 3, a * 5);
        o.scale.set(0.065, 0.135, 0.075);
      });
      if (tag === "dyenn")
        repeat(14, (i, a) =>
          blossom(
            (i % 2 ? 1 : -1) * (1.75 + rnd() * 1.6),
            -1.22 + rnd() * 0.62,
            Math.cos(a),
            i % 3 ? pink : white,
          ),
        );
      break;
    }
    case "aurora": {
      for (const x of [-0.33, 1.09])
        for (const z of [0.64, 1.36]) {
          cyl(x, -1.56, z, 0.32, 0.23, dark).rotation.x = P / 2;
          cyl(x, -1.56, z + 0.13, 0.18, 0.04, steel).rotation.x = P / 2;
        }
      box(0.4, -1.76, 0, 9, 0.11, 6, "#a66d3e");
      box(0.41, -0.56, 1, 1.47, 0.11, 0.94, silver);
      box(0.41, -0.81, 1.45, 0.09, 0.45, 0.04, silver);
      box(0.42, -1.19, 1.48, 2, 0.034, 0.022, steel);
      for (let i = 0; i < 2; i++)
        ball(1.47, -1.16, 0.72 + i * 0.56, 0.09, 0.06, 0.09, white);
      yaw = 0.16;
      break;
    }
    case "etale": {
      const vial = parts(0, 0, 0.58, () => {
        ball(0, 0, 0, 0.59, 0.6, 0.42, polished("#deb668", 0.63));
        cyl(0, 0.63, 0, 0.18, 0.21, brass);
        ball(0, 0.87, 0, 0.27, 0.2, 0.21, steel);
      });
      anim.push((p) => {
        vial.scale.setScalar(0.001 + fade(progress,.26,.45)*(1-fade(progress,.79,.94)));
        vial.position.y = -0.15 + fade(p, 0.35, 0.9) * 0.53;
      });
      yaw = 0.25;
      break;
    }
    case "somata": {
      const lungs = [...model.children];
      const heart = parts(0, 0, 0, () => {
        ball(0, -0.25, 0, 0.92, 1.29, 0.82, "#b3384a").rotation.z = 0.47;
        ball(-0.42, 0.47, 0, 0.75, 0.71, 0.72, "#db6073");
        for (let k of [-1, 1])
          curve(
            [
              [0, 0.29, 0.26],
              [0.18 * k, 1.18, 0.02],
              [0.64 * k, 1.56, 0.23],
              [0.9 * k, 1.02, 0],
            ],
            0.22,
            k < 0 ? "#692d73" : "#bd3642",
          );
        repeat(20, (i, a) =>
          curve(
            [
              [0, 0.61, 0.74],
              [0.47 * Math.sin(a), 0.17, 0.82],
              [0.59 * Math.sin(a), -0.44, 0.74],
              [0.46 * Math.sin(a), -0.88, 0.57],
            ],
            0.012,
            i % 3 ? pink : gold,
          ),
        );
      });
      const brain = parts(0, 0, 0, () => {
        for (let k of [-1, 1]) {
          ball(0.52 * k, 0.27, 0, 0.73, 1.08, 0.98, "#a88bd3");
          repeat(24, (i, a) =>
            curve(
              [
                [k * 0.14, Math.sin(a), Math.cos(a)],
                [k * 0.56, 1.1 * Math.sin(a + 0.21), Math.cos(a + 0.21)],
                [k * 1.09, 0.75 * Math.sin(a), 0.75 * Math.cos(a)],
                [k * 1.23, 0.33 * Math.sin(a), 0.33 * Math.cos(a)],
              ],
              0.122,
              "#ad8adf",
            ),
          );
        }
      });
      anim.push((p, t) => {
        let h = 1 - fade(progress, .305, .41) + fade(progress,.91,.97),
          b = fade(progress,.62,.73)*(1-fade(progress,.88,.94));
        heart.scale.setScalar(
          0.001 + h * (1 + 0.062 * Math.pow(Math.abs(Math.sin(6 * t)), 8)),
        );
        brain.scale.setScalar(0.001 + b);
        lungs.forEach((o) => (o.visible = h < 0.5 && b < 0.5));
      });
      break;
    }
    case "otis":
    case "ondine":
    case "heliotrope":
    case "mire":
    case "odaline":
    case "visor":
    case "fluxora":
    case "fox-couture": {
      const stone = tag === "heliotrope",
        fox = tag === "fox-couture";
      const hair = stone
        ? white
        : fox
          ? "#c36532"
          : tag === "otis"
            ? "#a34522"
            : "#2c1916";
      for (let k of [-1, 1]) {
        ball(1.08 * k, 0.04, 0, 0.2, 0.36, 0.17, stone ? white : "#d39072");
        if (tag === "visor" || tag === "fluxora") {
          curve(
            [
              [k * 0.81, 0.48, 1.4],
              [1.15 * k, 0.38, 0.96],
              [1.22 * k, 0.37, 0],
              [0.85 * k, 0.32, -0.72],
            ],
            0.105,
            tag === "visor" ? silver : dark,
          );
          box(0.97 * k, 0.39, 1.41, 0.043, 0.36, 0.05, steel);
        }
        if (fox) {
          cyl(k * 0.97, 1.67, 0.47, 0.001, 1.39, "#f6cba8", 0.33).rotation.z =
            -k * 0.43;
          repeat(5, (i) =>
            line(
              [k * 0.25, -0.12, 1.51],
              [k * 1.16, -0.26 + i * 0.082, 1.47],
              0.007,
              white,
            ),
          );
        }
      }
      if (!fox)
        repeat(52, (i, a) => {
          const x = Math.sin(a) * 0.95,
            z = Math.cos(a) * 0.69;
          curve(
            [
              [x, 1.14, z],
              [x * 0.94 + 0.19, 1.63, z + 0.18],
              [x * 0.75 + 0.23, 1.81, z * 0.79],
              [x * 0.4 + 0.44, 1.36, z * 0.4],
            ],
            0.032 + rnd() * 0.047,
            hair,
          );
        });
      if (tag === "otis") {
        repeat(
          9,
          (i) =>
            (ring(
              0,
              -1.49 + i * 0.055,
              0,
              0.72 + i * 0.013,
              0.045,
              gold,
            ).rotation.x = P / 2),
        );
        const mouth = model.children.find((o) => o.position.y === -0.43);
        anim.push((p, t) => {
          if (mouth) {
            mouth.scale.y = 0.07 + 0.16 * Math.sin(p * P) ** 4;
            mouth.rotation.z = Math.sin(p * 11) * 0.27;
          }
          model.rotation.x = Math.sin(t) * 0.045;
        });
      }
      if (tag === "ondine" || tag === "odaline" || tag === "mire")
        for (let k of [-1, 1])
          repeat(21, (i) => {
            const z = (i / 20 - 0.5) * 1.1;
            curve(
              [
                [k * 0.57, 1.5, z],
                [k * 1.08, 0.84, z],
                [k * 1.14, -0.25, z],
                [k * (1.08 + i * 0.012), -1.56, z + 0.2],
              ],
              0.055,
              hair,
            );
          });
      yaw = tag === "heliotrope" ? 1.42 : 0.5;
      break;
    }
    case "rotunda": {
      const person = parts(0, -2, -2.23, () => {
        ball(0, 0.99, 0, 0.14, 0.18, 0.15, dark);
        cyl(0, 0.48, 0, 0.19, 0.76, dark, 0.32);
        for (const k of [-1, 1])
          line([k * 0.095, 0.15, 0], [k * 0.12, -0.42, 0], 0.055, dark);
        ball(0,.81,0,.235,.106,.173,dark);
        for(const k of [-1,1]){
          ball(k*.12,-.415,.027,.07,.046,.12,dark);
          ball(k*.27,.13,0,.042,.081,.047,dark);
        }
      });
      scene.attach(person);
      person.scale.setScalar(.61);person.position.set(0,-5.44,-.96);
      const featured=new T.Mesh(new T.PlaneGeometry(4.12,2.34),model.children[0].material);
      featured.position.set(0,-3.6,-3.08);
      scene.add(featured);
      const halo=new T.Mesh(new T.PlaneGeometry(5.54,3.56),new T.ShaderMaterial({
        transparent:true,depthWrite:false,
        vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:"varying vec2 v;void main(){vec2 d=max(abs(v-.5)-vec2(.35,.31),vec2(0.));gl_FragColor=vec4(1.,.62,.73,.7*exp(-22.*length(d)));}"
      }));
      halo.position.set(0,-3.6,-3.125);scene.add(halo);
      anim.push(()=>halo.visible=progress>.222);
      for(const k of [-1,1]){
        const arm=new T.Mesh(new T.CylinderGeometry(.055,.04,.65,12),mat("#130f13"));
        arm.position.set(k*.24,.48,0);arm.rotation.z=k*.09;person.add(arm);
      }
      person.traverse(o=>{if(o.isMesh)o.material=new T.MeshBasicMaterial({color:"#0b090c"})});
      anim.push(p=>{
        const q=progress;
        person.visible=q>.15;
        featured.visible=q>.22;
        featured.material=scene.userData.exhibits[6+Math.max(0,Math.round(q*12)-4)];
        featured.scale.setScalar(.97+.03*Math.cos(q*tau*12));
      });
      break;
    }
    case "the-long-light": {
      const page = parts(0, 0, 0.42, () => {
        box(0, 0, 0, 3.72, 2.56, 0.015, "#89c8cf");
        box(0, -0.85, 0.02, 3.72, 0.88, 0.018, "#286881");
        ball(1.07, 0.52, 0.06, 0.33, 0.33, 0.04, "#ffdd94");
        repeat(12, (i) =>
          ball(
            i * 0.275 - 1.51,
            -0.37,
            0.042,
            0.34,
            0.17 + rnd() * 0.32,
            0.027,
            i % 2 ? "#cf625e" : "#dd816c",
          ),
        );
        box(0, 0, 0.09, 0.03, 2.59, 0.02, dark);
      });
      anim.push((p) => {
        const q=progress;
        page.visible=q>.335&&q<.89;
        const dusk=fade(q,.54,.74);
        const turn=Math.sin(P*((q*9)%1));
        page.rotation.y=.04*turn;
        page.children[0].material.color.set("#ffd49b").lerp(new T.Color("#472951"),dusk);
        page.children[1].material.color.set("#be5e44").lerp(new T.Color("#321737"),dusk);
        page.children[2].position.y=.15+turn*.66;
        page.children[2].position.x=.96-1.95*dusk;
        root.rotation.set(-.08,-.05,-.02);
        root.scale.setScalar(1.42);
        camera.position.set(0,0,9);camera.lookAt(0,0,0);
      });
      break;
    }

    case "dipt":
    case "coldfront":
    case "glazier":
    case "tourage":
    case "last-train":
    case "splash":
    case "burger-stack": {
      const pieScene = tag === "hi-fire",
        donut = tag === "glazier",
        soup = tag === "last-train";
      if (tag === "splash") {
        const stack = [...model.children];
        const pan = parts(0, 0, 0, pie);
        pan.rotation.x = 1.12;
        anim.push((p) => {
          const k = fade(p, 0.43, 0.58);
          pan.scale.setScalar(0.001 + k);
          stack.forEach((m) => (m.visible = k < 0.52));
          if(k>.52){root.rotation.set(0.07,0.08,0);pan.rotation.y=p*tau;root.scale.setScalar(.98)}
        });
      }
      if (soup || pieScene || donut) {
        flecks(
          380,
          pieScene ? "#9b441f" : soup ? "#435a20" : "#b22e53",
          (o, i, a) => {
            const r = donut
              ? 1.16 + (rnd() - 0.5) * 0.44
              : Math.sqrt(rnd()) * 1.72;
            o.position.set(
              Math.sin(a) * r,
              donut ? 0.43 : soup ? 0.37 : 0.219,
              Math.cos(a) * r,
            );
            o.scale.set(0.045, 0.026, 0.03);
            o.rotation.set(a, 3 * a, 2 * a);
          },
        );
        if (pieScene)
          repeat(
            9,
            (i, a) =>
              (ball(
                Math.sin(a) * 1.18,
                0.31,
                Math.cos(a) * 0.96,
                0.15,
                0.04,
                0.29,
                "#467635",
              ).rotation.y = a),
          );
        if (soup)
          repeat(
            5,
            (i) =>
              (ball(
                -0.8 + i * 0.19,
                0.48,
                -0.87,
                0.25,
                0.095,
                0.53,
                "#a45726",
              ).rotation.y = 0.7),
          );
      } else if (tag === "coldfront") {
        for (let k of [-1, 1])
          repeat(15, (i, a) => {
            const pts = [];
            for (let j = 0; j < 14; j++) {
              const v = j / 13,
                r = 0.015 + v * 0.84;
              pts.push([
                r * Math.sin(a + v * k * P),
                -2.14 + v * 2.74,
                r * Math.cos(a + v * k * P),
              ]);
            }
            curve(pts, 0.013, "#f2b566");
          });
      } else if (tag === "burger-stack") {
        const bun=model.children.find(o=>o.children.length>=50);
        const bottle=parts(0,4,0,()=>{
          cyl(0,.88,0,.65,1.5,"#b90e13");
          cyl(0,.12,0,.69,.17,"#971018");
          cyl(0,-.16,0,.31,.48,"#db1814",.07);
        });
        const topping=parts(0,.86,0,()=>{
          repeat(4,(k)=>ring(0,k*.09,0,.85-k*.17,.128,"#ffab4c").rotation.x=P/2);
          cyl(0,.86,0,.047,1.16,"#f19140");
        });
        const garnish=[];
        for(const side of [-1,1])repeat(5,(i,a)=>{
          const x=side*(2.2+.58*Math.cos(a));
          const m=i%2?ring(x,1.34*Math.sin(a),0,.31,.059,"#b44258"):cyl(x,1.34*Math.sin(a),0,.32,.105,"#b5bf47");
          m.rotation.x=i%2?.25:1.25;garnish.push(m);
        });
        anim.push(p=>{
          const open=fade(p,.25,.39)*(1-fade(p,.59,.71));
          if(bun)bun.position.y+=open*6;
          bottle.position.y=6-3.7*open;
          topping.scale.setScalar(.001+open);
          garnish.forEach((m,i)=>{m.scale.setScalar(.001+open);m.rotation.z=i+p*tau});
          root.rotation.set(.14,p*tau,0);
          root.scale.multiplyScalar(1-.31*open);
        });
        const patty = model.children.find(
          (o) => o.geometry?.parameters?.height === 0.44,
        );
        if (patty) {
          parent = patty;
          flecks(680, "#492317", (o, i, a) => {
            o.position.set(
              1.44 * Math.sin(a),
              rnd() * 0.39 - 0.19,
              1.44 * Math.cos(a),
            );
            o.scale.set(0.083, 0.056, 0.067);
            o.rotation.set(a, a * 4, a * 3);
          });
          parent = front;
        }
      } else if (tag === "tourage") {
        repeat(11, (i) => {
          const k = i - 5;
          const r = 0.73 - 0.086 * Math.abs(k);
          const ridge = ring(k * 0.362, -k * k * 0.041, 0, r, 0.047, "#9b4918");
          ridge.rotation.y = P / 2;
        });
      }
      break;
    }
    case "grana": {
      box(0, -2, 0, 2.4, 0.92, 2.38, "#af7a54");
      box(0, -1.55, 0, 2.57, 0.19, 2.55, "#efbf87");
      repeat(6, (i, a) =>
        cyl(
          0.28 * Math.sin(a),
          1.51,
          0.28 * Math.cos(a),
          0.026,
          0.42,
          brass,
          0.14,
        ),
      );
      break;
    }
    case "hissy":
    case "concave": {
      const packs = model.children.filter((o) => o.material?.map);
      packs.forEach((pack, i) => {
        const g = pack.material.map.image.getContext("2d");
        repeat(50, (j, a) => {
          g.fillStyle = j % 2 ? "#ffffff36" : "#18073830";
          g.beginPath();
          g.arc(rnd() * 1024, rnd() * 512, 3 + rnd() * 24, 0, tau);
          g.fill();
        });
        pack.material.map.needsUpdate = true;
      });
      if (tag === "hissy")
        repeat(11, (i, a) => {
          const m = ball(
            Math.cos(a) * 2.79,
            Math.sin(a) * 2,
            Math.sin(a * 3),
            0.29,
            0.065,
            0.29,
            i % 2 ? gold : "#bd335a",
          );
          anim.push((p) => {m.rotation.x=a+p*P;if(tag==="hissy")m.visible=progress<.38});
        });

      break;
    }
    case "shizuku":
    case "coffee": {
      const fluid = tag === "shizuku" ? "#547929" : "#ad6e3c";
      for (let i = 0; i < 3; i++)
        curve(
          Array.from({ length: 45 }, (_, j) => [
            Math.sin(j * 0.23 + i * 2) * (0.73 + j * 0.004),
            -1.38 + j * 0.066,
            Math.cos(j * 0.23 + i * 2) * (0.73 + j * 0.004),
          ]),
          0.05,
          i === 1 ? white : fluid,
        );
      repeat(48, (i, a) => {
        let m = ball(0, 0, 0, 0.044, 0.078, 0.045, fluid);
        anim.push((p, t) => {
          let u = (i / 48 + p * 2 + t * 0.22) % 1;
          m.position.set(
            Math.cos(a) * u * 1.76,
            1.43 + u * (1 - u) * 4.6,
            Math.sin(a) * u * 1.76,
          );
        });
      });
      yaw = 0.59;
      break;
    }
    case "selene":
    case "glacier": {
      flecks(850, white, (o, i, a) => {
        o.position.set(rnd() * 19 - 9.5, rnd() * 10 - 5, -4 - rnd() * 3);
        o.scale.setScalar(rnd() * 0.018 + 0.004);
      });
      break;
    }
    case "knitwear":
    case "energy-fibres":
    case "coffee-spiral-scroll": {
      if (tag === "knitwear") {
        const strand = curve(
          [
            [1, 0, 0],
            [1.81, 0.65, 0],
            [2.4, 0.51, 0],
            [2.58, 1.31, 0],
            [3.3, 1.55, 0],
          ],
          0.033,
          red,
        );
        anim.push((p) => (strand.rotation.y = -p * tau));
      } else if (tag === "energy-fibres") {
        const pulse = new T.MeshBasicMaterial({ color: "#ffe0a0" });
        repeat(42, (i, a) => {
          const m = ball(0, 0, 0, 0.11, 0.019, 0.019, pulse);
          anim.push((p, t) => {
            m.visible=progress>.12&&progress<.42;
            const v = (p + i / 42 + t * 0.23) % 1;
            m.position.set(
              -2.5 + v * 4,
              Math.sin(a) * 2 * (1 - v),
              Math.cos(a) * (1 - v),
            );
          });
        });
      } else {
        const beans=model.children.slice();
        const espresso=parts(0,0,0,()=>{
          const crystal=new T.MeshPhysicalMaterial({roughness:.1,transparent:true,opacity:.28,color:"#eedfce",side:T.DoubleSide,depthWrite:false});
          cyl(0,0,0,1.05,1.25,crystal,.74);
          ring(0,.63,0,1.05,.035,"#faf1dc").rotation.x=P/2;
          ring(1.04,.06,0,.39,.083,crystal);
          cyl(0,-.05,0,.97,1.06,"#602608",.73);
          cyl(0,2.18,0,.048,3.4,"#602504",.075);
          box(0,-.81,0,4,.29,3,"#d7b796");
        });
        const liquid=new T.PlaneGeometry(12,11,100,90);
        liquid.rotateX(-P/2);
        const attr=liquid.attributes.position;
        for(let j=0;j<attr.count;j++){
          const x=attr.getX(j),z=attr.getZ(j),r=Math.hypot(x,z);
          attr.setY(j,.075*Math.sin(r*12+Math.atan2(z,x)*3)+.19*Math.exp(-r*r*.75));
        }
        liquid.computeVertexNormals();
        const cream=new T.ShaderMaterial({
          uniforms:{phase:{value:0}},side:T.DoubleSide,
          vertexShader:"varying vec2 v;varying vec3 n;void main(){v=position.xz;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
          fragmentShader:[
            "varying vec2 v; varying vec3 n; uniform float phase;",
            "void main(){float r=length(v);float a=atan(v.y,v.x)+phase+3.5*log(1.+r);",
            "vec2 p=r*vec2(cos(a),sin(a));float w=sin(p.y*7.+2.*sin(p.x*4.)+sin(p.y*23.+p.x));",
            "float f=.5+.33*w+.13*sin(63.*r+9.*a+2.*w)+.04*cos(181.*r+15.*a);",
            "vec3 c=mix(vec3(.205,.055,.009),vec3(1.,.65,.29),smoothstep(.14,.79,f));",
            "c+=vec3(.34,.4,.45)*smoothstep(.81,.99,f);c+=.32*pow(max(dot(normalize(n),normalize(vec3(.2,.7,.68))),0.),24.);gl_FragColor=vec4(c,1.);}"
          ].join(" ")
        });
        const vortex=mesh(liquid,cream,0,0,0);
        const bags=parts(0,0,0,()=>{
          repeat(3,i=>{
            const pack=box((i-1)*2.45,0,i===1?.5:0,1.69,2.65,.62,label(brand,["#c8ab88","#d7ba98","#9e6940"][i],"#2b170d"));
            pack.rotation.y=(1-i)*.2;
            for(const y of [-1.32,1.32])box((i-1)*2.45,y,i===1?.5:0,1.73,.075,.64,"#947659");
          });
        });
        anim.push((p,t)=>{
          const q=progress,shop=q>.66,pour=q<.365;
          main.toggleAttribute("data-roast",q>.09);
          espresso.visible=pour&&q>.085;vortex.visible=q>.09&&!shop;bags.visible=shop;
          cream.uniforms.phase.value=q*15+t*.18;
          vortex.position.set(pour?-.62:0,pour?-.06:-1,0);
          if(pour){vortex.scale.setScalar(.16);vortex.position.y=.485}
          else vortex.scale.setScalar(1.14);
          espresso.position.set(-.62,0,0);
          beans.forEach((bean,i)=>{
            bean.visible=q<.095||(!shop&&!pour&&i<11);
            bean.scale.setScalar(q<.095?.19:.073);
            bean.position.set(Math.sin(i*53+t*.1)*4,Math.cos(i*71+p*7)*1.6,Math.cos(i)*2);
          });
          root.rotation.set(shop?0:pour?.36:.48,0,0);
          root.scale.setScalar(Math.min(camera.aspect,shop?1.08:pour?1.62:1));
          root.position.set(0,pour?-.56:0,0);
          camera.position.set(0,0,9);camera.lookAt(0,0,0);
        });
      }
      break;
    }
    case "stone-mill-matcha": {
      if (tag === "stone-mill-matcha") {
        disc(1.22, 0.08, -0.71, "#64851d");
        repeat(40, (i, a) =>
          box(
            Math.cos(a) * 1.25,
            0.05,
            Math.sin(a) * 1.25,
            0.021,
            0.98,
            0.021,
            "#645c51",
          ),
        );
      } else {
        box(-1.35, -0.72, 0, 1.16, 0.69, 1.03, glass);
        for (let k of [-1, 1])
          line([1.03, 2, 0], [1.03 + k * 0.65, 1.58, 0], 0.028, dark);
      }
      break;
    }
    case "freight-services-hero": {
      const craneParts=model.children.slice();
      const truck=parts(0,0,0,()=>{
        box(-.44,-.31,0,6.9,.14,.95,"#26292d");
        box(-.98,.49,0,5.45,1.41,1.21,"#cdd1d3");
        for(const side of [-1,1]){
          repeat(48,i=>box(-3.65+i*.114,.49,.613*side,.032,1.38,.04,"#a9afb2"));
          box(-1,-.17,.64*side,5.44,.05,.03,silver);
          for(const x of [-3.22,-2.59,-1.96,1.22,1.84,2.94]){
            const wheel=parts(x,-.55,.52*side,()=>{
              cyl(0,0,0,.29,.23,"#161619").rotation.x=P/2;
              cyl(0,0,side*.12,.18,.04,steel).rotation.x=P/2;
              ring(0,0,.15*side,.117,.024,dark);
              repeat(7,(_,a)=>ball(.079*Math.sin(a),.079*Math.cos(a),side*.15,.017,.017,.02,white));
            });
            anim.push(()=>wheel.rotation.z=-progress*42);
          }
        }
        box(2.56,.24,0,1.21,1.24,1.1,"#212429");
        box(2.65,.44,0,.98,.58,1.13,glass);
        box(2.5,.82,0,1.15,.18,1.14,"#2c3236");
        box(3.23,-.04,0,.37,.68,1.12,"#292d31");
        repeat(6,i=>box(3.42,.19-i*.088,0,.02,.024,1.04,steel));
        box(3.39,-.34,0,.18,.12,1.16,silver);
        for(const side of [-1,1])ball(3.395,-.17,.46*side,.05,.08,.083,"#ffedba");
      });
      anim.push(()=>{
        const q=progress,transfer=fade(q,.24,.43),road=q>.36;
        if(main.hasAttribute("data-road")!==road)main.toggleAttribute("data-road",road);
        craneParts.forEach(o=>o.visible=!road);
        truck.visible=road;
        truck.position.set(-4.5*(1-transfer)+.4*Math.sin(q*9),.02,0);
        root.position.set(0,road?.03:-.65,0);
        root.rotation.set(.018,road?.015:-.08,0);
        root.scale.setScalar(Math.min(camera.aspect*1.27,road?.88:1.29));
        camera.position.set(0,0,9);camera.lookAt(0,0,0);
      });
      break;
    }
    case "renaissance-film": {
      model.children.forEach((picture, i) => {
        const art = picture.material.map.image,
          g = art.getContext("2d");
        const glow = g.createRadialGradient(300, 110, 0, 320, 190, 650);
        glow.addColorStop(0, "#fbc98055");
        glow.addColorStop(1, "#140600dd");
        g.fillStyle = glow;
        g.fillRect(0, 0, 1024, 512);
        g.strokeStyle = "#e4bd7b";
        g.lineWidth = 7;
        g.strokeRect(24, 24, 976, 464);
        picture.material.map.needsUpdate = true;
        picture.scale.x *= 1 - i * 0.045;
      });
      break;
    }
    case "vesper": {
      model.scale.set(.76,1,.76);
      const range=Array.from({length:4},()=>model.clone());
      range.forEach(m=>root.add(m));
      const meal=new T.Mesh(new T.BoxGeometry(5.12,2.87,.045),new T.MeshBasicMaterial({map:maps[0]}));
      const field=new T.Mesh(new T.PlaneGeometry(13,6.45),new T.MeshBasicMaterial({map:maps[1]}));
      scene.add(meal,field);
      anim.push(()=>{
        const q=progress,u=Math.min(q,1-q),list=q>.457&&q<.542;
        const table=u>.375&&!list&&q<.55,night=q>.541&&q<.628;
        const tasting=q>.628&&q<.71,menu=u>.298&&u<.376&&!tasting;
        const hero=u<.056;
        main.toggleAttribute("data-list",list);
        main.toggleAttribute("data-night",night);
        main.toggleAttribute("data-line",menu);
        main.toggleAttribute("data-meal",table||tasting);
        main.toggleAttribute("data-cork",hero);
        root.visible=!(list||night||table||tasting);
        meal.visible=table||tasting;field.visible=night;
        meal.position.set(-2.22,table?1.45:-2.21,0);
        field.position.set(.26*Math.sin(q*tau),-.12,0);
        field.rotation.y=dx*.2;
        root.position.set(0,menu?-1.31:0,0);
        root.scale.setScalar(Math.min(1,camera.aspect)*(menu?.38:1.22));
        root.rotation.set(0,dx*.2,hero?-.35*(1-fade(u,.012,.056)):0);
        model.rotation.y=.18*Math.sin(q*tau*4);
        range.forEach((item,i)=>{
          item.visible=menu;
          item.position.x=[-10,-5,5,10][i];
          item.scale.copy(model.scale).multiplyScalar([.54,1,.67,.5][i]);
        });
        camera.position.set(0,0,9);camera.lookAt(0,0,0);
      });
      break;
    }
  }
  // Reference-space coordinates are converted to camera rays, then intersected
  // with the relief of each surface. UVs stay attached when the camera moves.
  function locationSet(){
    const stage=group();
    const unit=2*9*Math.tan(19*P/180)/360;
    function patch(index,x,y,w,h,depth,bend=()=>0,flip=false){
      const geo=new T.PlaneGeometry(1,1,60,36),v=geo.attributes.position,uv=geo.attributes.uv;
      for(let j=0;j<v.count;j++){
        const u=uv.getX(j),a=1-uv.getY(j),z=depth+bend(u,a);
        const scale=unit*(9-z)/9;
        v.setXYZ(j,(x+u*w-320)*scale,(180-y-a*h)*scale,z);
        if(flip)uv.setX(j,1-u);
      }
      geo.computeVertexNormals();
      const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:maps[index],side:T.DoubleSide}));
      stage.add(m);return m;
    }
    function setView(q){
      camera.position.set(dx*.86+Math.sin(q*tau)*.24,dy*.46,9-.32*Math.sin(q*P));
      camera.lookAt(0,0,0);
    }
    if(tag==="monsoon"){
      const hill=(u,v)=>Math.pow(v,1.6)*3.4+.36*Math.sin(u*7)*v+.12*Math.cos(v*19+u*13)
        +v*(.083*Math.sin(u*41+v*13)*Math.cos(v*24)+.037*Math.sin(119*u+51*v));
      for(let i=0;i<2;i++){
        const side=patch(i,i?295:-25,60,370,163,-4,hill);
        const pos=side.geometry.attributes.position;
        for(let j=0;j<pos.count;j++){
          const a=side.geometry.attributes.uv.getX(j),v=side.geometry.attributes.uv.getY(j);
          const drop=(i?1-a:a)**3*1.38;
          pos.setY(j,pos.getY(j)-drop*v);
          if(i)pos.setZ(j,pos.getZ(j)+.31);
        }
        if(i){
          const shade=new T.BufferAttribute(new Float32Array(pos.count*4),4);
          for(let k=0;k<pos.count;k++)shade.setXYZW(k,1,1,1,fade(side.geometry.attributes.uv.getX(k),0,.13));
          side.geometry.setAttribute("color",shade);
          side.material.vertexColors=side.material.transparent=true;
        }
      }
      patch(2,-15,185,670,195,.05,(u,v)=>v*3+.23*Math.cos(u*12)*v);
      anim.push(()=>{root.visible=false;setView(progress);stage.rotation.y=dx*.046+.012*Math.sin(progress*tau);});
    }
    if(tag==="rann-mahal"){
      const distant=patch(6,-18,-20,676,215,-6);
      const field=patch(5,-12,158,664,220,-3,(u,v)=>v*3+.3*Math.sin(u*14)*v);
      const panorama=group();
      panorama.add(distant,field);
      patch(4,-14,13,668,62,-5);
      patch(0,193,49,255,128,-3,(u,v)=>.09*Math.cos(14*u*P));
      const pool=patch(1,157,164,322,97,-2,(u,v)=>v*2);
      const waterUV=pool.geometry.attributes.uv,baseUV=waterUV.array.slice();
      anim.push((p,t)=>{
        if(!stage.visible)return;
        for(let i=0;i<waterUV.count;i++){
          const u=baseUV[2*i],v=baseUV[2*i+1];
          const edge=Math.sin(P*u)*Math.sin(P*v);
          waterUV.setX(i,u+.003*edge*Math.sin(v*81+t*1.8+progress*14+u*4));
        }
        waterUV.needsUpdate=true;
      });
      for(let i=0;i<2;i++){
        patch(3,i?442:-33,87,231,181,-2,(u,v)=>v*2.4+.22*Math.cos(u*P*10),!i);
        patch(0,i?386:-12,247,267,150,.08,(u,v)=>.1*Math.sin(u*50));
      }
      patch(2,247,234,151,135,.5,(u,v)=>Math.sin(u*P)*.44);
      anim.push(()=>{
        const q=progress,inside=fade(q,.11,.31)*(1-fade(q,.69,.93));
        panorama.visible=q>.398&&q<.62;
        main.toggleAttribute("data-fields",panorama.visible);
        stage.visible=inside<.96;root.visible=inside>.82&&!panorama.visible;
        if(panorama.visible){setView(q);panorama.rotation.y=dx*.1;}
        if(stage.visible){setView(q);camera.position.z-=inside*5.4;}
        if(inside>.82){root.position.set(0,-.42,0);root.rotation.set(0,.13*Math.sin(q*tau)+dx,0);root.scale.setScalar(1.24);}
      });
    }
    if(tag==="selene"){
      const sphere=new T.SphereGeometry(2.47,96,64,0,tau,0,P*.5);
      const uv=sphere.attributes.uv,v=sphere.attributes.position;
      for(let j=0;j<v.count;j++)uv.setXY(j,Math.min(.998,Math.max(.002,(v.getX(j)/2.47+.66)/1.66)),Math.max(.01,v.getY(j)/2.47));
      const globe=new T.Mesh(sphere,new T.MeshBasicMaterial({map:maps[0]}));
      globe.position.set(2.18,.61,-2);stage.add(globe);
      for(let i=0;i<2;i++){
        patch(1,-20+i*339,151,342,60,.04,(u,v)=>3.9*v+.08*Math.sin(u*33+v*47),!!i);
        patch(2,-22+i*341,-20,345,192,-6,()=>0,!!i);
      }
      const suit=new T.Group();stage.add(suit);
      const shell=new T.MeshStandardMaterial({color:"#263a50",metalness:.27,roughness:.62,emissive:"#0c1720"});
      for(const [x,y,sx,sy] of [[0,1.49,.16,.18],[0,1.11,.27,.35],[-.31,1.04,.07,.38],[.31,1.04,.07,.38],[-.14,.54,.11,.42],[.14,.54,.11,.42]]){
        const m=new T.Mesh(ballGeo,shell);m.scale.set(sx,sy,.16);m.position.set(x,y,0);suit.add(m);
      }
      const visor=new T.Mesh(ballGeo,new T.MeshStandardMaterial({color:"#b78a46",metalness:.74,roughness:.17}));
      visor.scale.set(.139,.104,.086);visor.position.set(0,1.5,.116);suit.add(visor);
      const pack=new T.Mesh(new T.BoxGeometry(.52,.64,.26),shell);
      pack.position.set(0,1.1,-.19);suit.add(pack);
      for(const side of [-1,1]){
        const boot=new T.Mesh(new T.BoxGeometry(.21,.16,.39),shell);
        boot.position.set(.14*side,.18,.043);suit.add(boot);
      }
      suit.position.set(0,-.39,1.45);
      anim.push(()=>{suit.rotation.y=.22*Math.sin((progress-.4)*14)+dx*.31;});
      const peak=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0x08090e}));
      peak.scale.set(1.17,.52,.46);peak.position.set(0,-.66,1.4);stage.add(peak);
      const gallery=group();
      const cards=maps.slice(3).map((map,i)=>{
        const frame=new T.Mesh(new T.BoxGeometry(2.63,3.44,.06),new T.MeshBasicMaterial({map}));
        gallery.add(frame);return frame;
      });
      anim.push(()=>{
        const q=progress;
        stage.visible=q>.139&&q<.568;root.visible=q<=.139;
        gallery.visible=q>.604;
        main.toggleAttribute("data-gallery",q>=.568);
        if(gallery.visible){
          setView(0);
          cards.forEach((card,i)=>{
            card.position.set((i-1)*2.87+(.806-q)*10,.43,.08*Math.cos(q*12+i));
            card.rotation.y=dx*.34+.08*(i-1);
          });
        }
        peak.visible=suit.visible=q>.295;
        main.toggleAttribute("data-moon",stage.visible);
        if(stage.visible){
          setView(q);globe.rotation.y=(q-.5)*.45+dx*.22;
          camera.position.z+=Math.abs(q-.5)*2;
        }
      });
    }
  }
  if(["monsoon","rann-mahal","selene"].includes(tag))locationSet();
  // Add local reflections to coated surfaces. The lighting remains in view
  // space so reflection bands move over rotating models and printed labels.
  const seen=new Set();
  model.traverse(o=>{
    const m=o.material;
    if(!m?.isMeshStandardMaterial || seen.has(m) || Object.hasOwn(m,"onBeforeCompile"))return;
    seen.add(m);
    const shine=m.metalness>.45?.46:enamel?.18:satin?.045:organic?.035:.085;
    m.onBeforeCompile=shader=>{
      shader.uniforms.coat={value:shine};
      shader.uniforms.hue={value:keyLight.color};
      shader.fragmentShader="uniform float coat; uniform vec3 hue;\n"+shader.fragmentShader.replace(
        "#include <opaque_fragment>",[
          "vec3 viewDirCoat=normalize(vViewPosition);",
          "vec3 rayCoat=reflect(-viewDirCoat,normal);",
          "float rimCoat=pow(1.-clamp(dot(normal,viewDirCoat),0.,1.),3.);",
          "float bandCoat=exp(-pow(abs(rayCoat.x+.54)*6.,2.))+.63*exp(-pow(abs(rayCoat.x-.62)*12.,2.));",
          "outgoingLight+=coat*hue*(.45*rimCoat+bandCoat*(.38+.42*rayCoat.y));",
          "#include <opaque_fragment>"
        ].join("\n"));
    };
  });
  ${subjectGeometry}
  ${subjectMotion}
  const reduce = matchMedia("(prefers-reduced-motion:reduce)");
  let target = 0,
    progress = 0,
    aimX=0,aimY=0,lastTime=0,
    dx = 0,
    dy = 0,
    visible = true,
    frame = 0;
  const [scale, push, arc, lift] = (document.body.dataset.shot || "1,0,0,0")
    .split(",")
    .map(Number);
  let distance = 9;
  const navigation=main.querySelector(".scene-nav");
  const header=document.querySelector("header");
  const chapterCuts=reference?.cuts||[.26,.53,.79];
  let needsFit=true;
  function fitCopy(){
    const panel=panels[step],title=panel.querySelector("h1,h2");
    const article=panel.parentElement;
    if(!title||!article.clientWidth)return;
    title.style.removeProperty("font-size");
    const base=parseFloat(getComputedStyle(title).fontSize);
    const limit=Math.max(88,Math.min(innerHeight*.34,base*3.3));
    const fits=()=>title.scrollWidth<=title.clientWidth+1&&title.offsetHeight<=limit;
    if(!fits()&&base>20){
      let lo=20,hi=base;
      for(let i=0;i<7;i++){
        const mid=(lo+hi)/2;
        title.style.fontSize=mid+"px";
        if(fits())lo=mid;else hi=mid;
      }
      title.style.fontSize=lo+"px";
    }
    article.scrollTop=0;
    needsFit=false;
  }
  function jumpTo(index){
    const n=Math.max(0,Math.min(3,index));
    const stops=[0,...chapterCuts,1];
    if(reduce.matches){target=n/3;wake();return}
    const q=n===0?0:(stops[n]+stops[n+1])/2;
    const top=track.getBoundingClientRect().top+scrollY;
    scrollTo({top:top+q*(track.offsetHeight-main.offsetHeight),behavior:"smooth"});
  }
  const links=Array.from(main.querySelectorAll("[data-chapter]"));
  const chapters=main.querySelector(".chapter-links");
  if(chapters)header.insertBefore(chapters,header.lastElementChild);
  links.forEach(link=>link.onclick=()=>jumpTo(Number(link.dataset.chapter)));
  if(tag==="dipt"||tag==="splash"){
    const words=links.slice(0,3).map(link=>link.textContent).join("   ✦   ");
    main.dataset.ribbon=(words+"   ✦   ").repeat(5);
  }
  let hideControls;
  main.addEventListener("pointermove",()=>{
    main.toggleAttribute("data-controls",true);
    clearTimeout(hideControls);
    hideControls=setTimeout(()=>main.removeAttribute("data-controls"),1600);
  });
  if(navigation){
    const [previous,next]=navigation.querySelectorAll("button");
    previous.onclick=()=>jumpTo(step-1);
    next.onclick=()=>jumpTo(step+1);
    navigation.querySelector("input").onchange=e=>jumpTo(Number(e.target.value)-1);
  }
  function resize() {
    needsFit=true;
    let w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    // Sharper lettering on dense phone displays with a bounded drawing buffer.
    const density = Math.min(devicePixelRatio, 2.5, Math.sqrt(4200000 / (w*h)));
    if (Math.abs(renderer.getPixelRatio()-density) > .01) renderer.setPixelRatio(density);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    distance = 9 / Math.min(1, w / h);
  }
  function scroll() {
    if(navigation)header.toggleAttribute("data-away",track.getBoundingClientRect().bottom<innerHeight*.85);
    if(reduce.matches)return;
    target = Math.min(
      1,
      Math.max(
        0,
        -track.getBoundingClientRect().top /
          Math.max(1, track.offsetHeight - main.offsetHeight),
      ),
    );
  }
  // Each exported page only carries its own 13 samples. Scroll position stays
  // linear for navigation, while changes in the reference control scene pacing.
  function sample(position){
    if(!reference||reduce.matches)return [position,0,0,0,0,0];
    const path=reference.path,at=position*(path.length-1);
    const index=Math.min(path.length-2,Math.floor(at));
    return path[index].map((v,j)=>v+(path[index+1][j]-v)*(at-index));
  }
  const tint=new T.Color();
  let lastGrade=-1;
  function grade(position){
    if(!reference?.lighting)return;
    const tick=Math.round(position*240);
    if(tick===lastGrade)return;
    lastGrade=tick;
    const at=tick/20,i=Math.min(11,Math.floor(at)),f=at-i;
    const a=reference.lighting[i],b=reference.lighting[i+1];
    const rgb=a.map((v,k)=>Math.round(v+(b[k]-v)*f));
    for(const j of [0,3]){
      tint.setRGB(rgb[j]/255,rgb[j+1]/255,rgb[j+2]/255,T.SRGBColorSpace);
      if(j)fill.groundColor.copy(floor).lerp(tint,.38);
      else fill.color.copy(sky).lerp(tint,.34);
      main.style.setProperty(j?"--ground":"--sky","rgb("+rgb.slice(j,j+3).join(",")+")");
    }
  }
  // Project the measured change in visual centre onto the camera film plane.
  // Keep large cuts bounded so a change of typography cannot throw the model offscreen.
  // One bounded camera offset and two light colours per calibrated pose.
  // Uncalibrated pages and narrow viewports keep their original composition.
  let lastPose=-1;
  ${lightRig}
  function applyCorrection(q){
    const keys=reference?.correction;
    const desktop=innerWidth>=761&&innerWidth/innerHeight>=1.2;
    if(!keys||!desktop){
      host.style.removeProperty("filter");
      if(lastPose!==-1)main.style.removeProperty("--scene-tint");
      lastPose=-1;
      return;
    }
    const tick=Math.round(q*480),at=tick*(keys.length-1)/480;
    const i=Math.min(keys.length-2,Math.floor(at)),f=fade(at-i,0,1);
    const v=k=>keys[i][k]*(1-f)+keys[i+1][k]*f;
    const m=camera.projectionMatrix.elements;
    m[8]-=2*v(0);m[9]+=2*v(1);
    m[0]*=1+v(2);m[5]*=1+v(2);
    if(lastPose===tick)return;
    lastPose=tick;
    const exposure=(keys[i][11]||0)*(1-f)+(keys[i+1][11]||0)*f;
    if(Math.abs(exposure)>.001)host.style.filter="brightness("+(1+exposure)+")";
    else host.style.removeProperty("filter");
    // Interpolate premultiplied colours so neutral keys fade without black flashes.
    const rgba=k=>{
      const alpha=v(k+3);
      if(alpha<.0001)return "transparent";
      const rgb=[k,k+1,k+2].map(c=>(
        keys[i][c]*keys[i][k+3]*(1-f)+keys[i+1][c]*keys[i+1][k+3]*f
      )/alpha);
      return "rgba("+rgb.join(",")+","+alpha+")";
    };
    main.style.setProperty("--scene-tint","linear-gradient("+rgba(3)+","+rgba(7)+")");
  }
  function frameShot(q){
    const path=reference?.framing;
    if(!path)return;
    const at=q*(path.length-1),j=Math.min(path.length-2,Math.floor(at));
    const a=path[j],b=path[j+1],w=at-j;
    const f=b[3]>.19?fade(w,.58,1):w*w*(3-2*w);
    const value=k=>a[k]+(b[k]-a[k])*f;
    const weight=tag==="hissy"&&main.dataset.arrangement==="line"?0:
      tag==="rotunda"||tag==="mire"?.24:camera.aspect<1?.4:1;
    camera.zoom=1+weight*value(2);
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8]-=value(0)*weight;
    camera.projectionMatrix.elements[9]+=value(1)*weight;
    applyCorrection(q);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  const panels = main.querySelectorAll("article>div");
  let step = 0;
  function draw(time) {
    frame = 0;
    if (!visible) return;
    const t = reduce.matches ? 0 : time * 0.00065;
    progress = reduce.matches ? Math.round(target*3)/3 : target;
    const follow=1-Math.exp(-Math.min(64,time-lastTime)/95);
    lastTime=time;
    dx=reduce.matches?0:dx+(aimX-dx)*follow;
    dy=reduce.matches?0:dy+(aimY-dy)*follow;
    const [p,shiftX,shiftY,dolly,exposure,balance]=sample(progress);
    grade(progress);
    lightScene(reference?.bounce,progress);
    if(tag==="monsoon")main.style.setProperty("--fog",(fade(progress,.04,.35)*(1-fade(progress,.76,1))).toFixed(3));
    if(tag==="rotunda"||tag==="the-long-light")main.toggleAttribute("data-entry",progress<(tag==="rotunda"?.156:.065));
    if(tag==="dyenn")main.toggleAttribute("data-open",progress>.43&&progress<.59);
    keyLight.intensity=2.3+exposure*2;
    keyLight.position.x=-4-balance*9+dx*3;
    keyLight.position.y=6-dy*4;
    fill.intensity=1.8+exposure;
    root.position.x=shiftX*4;

    const next = reduce.matches?Math.round(progress*3):(reference?.cuts||[.26,.53,.79]).filter(at=>progress>=at).length;
    if (next !== step) {
      panels[step].classList.remove("current");
      panels[next].classList.add("current");
      step = next;
      needsFit=true;
      if (step) main.dataset.step = String(step);
      else delete main.dataset.step;
    }
    root.rotation.set(
      tilt + Math.sin(p * P) * 0.28 + dy,
      Math.sin(t) * 0.16 + dx + p * yaw,
      roll + Math.sin(p * tau) * 0.16,
    );
    const wave = Math.sin(P * p);
    const angle = arc * Math.sin(tau * p) * 0.39;
    const radius = (distance - push * wave)*(1-dolly*.65);
    camera.position.set(
      radius * Math.sin(angle),
      lift * wave * 2,
      radius * Math.cos(angle),
    );
    camera.lookAt(0, 0, 0);
    root.scale.setScalar(
      (camera.aspect > 1.19 ? scale : Math.min(1, scale)) * (1 + zoom * wave),
    );
    const meter = main.querySelector(".marks");
    if (meter) main.style.setProperty("--done", (100 * p).toFixed(1) + "%");
    const dial = main.querySelector(".dial strong");
    if (dial) dial.textContent = "0" + (step + 1);
    root.position.y = Math.sin(t * 1.6) * 0.045-shiftY*3.6;
    if (tag === "rotunda") {
      const entry=fade(progress,.105,.179);
      const angle = (entry * P) / 2;
      camera.position.set(0, 7.16-8.62*fade(progress,0,.114)-2.88*entry, 1.98 * entry);
      camera.lookAt(
        0,
        camera.position.y - Math.cos(angle),
        camera.position.z - Math.sin(angle) - 0.0001,
      );
      camera.fov=88-entry*30;
      camera.updateProjectionMatrix();
      root.scale.setScalar(1);
      root.position.set(0,0,0);root.rotation.set(0,(1-entry)*P*.5+dx*.14,0);
    }
    for (const fn of anim) fn(p, t);
    if(sculpted)positionSubject(p,t,shiftX,shiftY,dolly);
    if(tag==="somata"){
      const lung=fade(progress,.32,.43)*(1-fade(progress,.61,.71));
      root.rotation.y=.17+dx+.21*Math.sin(progress*tau);
      root.scale.multiplyScalar(1.16-lung*.14);
      root.position.x-=lung*.85;
      // The organs leave the frame between the three chapters.
      const liftOut=(start,peak,end)=>fade(progress,start,peak)*(1-fade(progress,peak,end));
      root.position.y+=4.9*(liftOut(.27,.334,.414)+liftOut(.595,.667,.75));
      root.position.y+=2.4*(1-fade(progress,0,.13))+2.85*fade(progress,.925,1);
    }
    if(needsFit&&navigation){
      fitCopy();
      links.forEach(link=>{
        if(Number(link.dataset.chapter)===step)link.setAttribute("aria-current","step");
        else link.removeAttribute("aria-current");
      });
      const range=navigation.querySelector("input");
      range.value=String(step+1);
      range.setAttribute("aria-valuetext",(step+1)+" of 4, "+panels[step].querySelector("h1,h2").textContent);
      navigation.firstElementChild.disabled=step===0;
      navigation.lastElementChild.disabled=step===3;
    }
    frameShot(progress);
    drawMaterials();
    host.dataset.progress = progress.toFixed(3);
    if (!reduce.matches) frame = requestAnimationFrame(draw);
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  const buttons = main.querySelectorAll(".taste");
  buttons.forEach((button, i) =>
    button.addEventListener("click", () => {
      const offset = track.getBoundingClientRect().top + scrollY;
      const range = track.offsetHeight - main.offsetHeight;
      if (reduce.matches) {
        target = i / 3;
        wake();
      } else scrollTo({ top: offset + (range * i) / 3, behavior: "smooth" });
    }),
  );
  host.append(renderer.domElement);
  resize();
  scroll();
    // An uploaded product gets its own lit, pointer-controlled display.
    const photo=document.querySelector(".sf-photo");
    if(photo){
      const setupPhoto=()=>{
        if(!photo.naturalWidth)return;
        const holder=photo.parentElement;
        const mesh=new T.Mesh(new T.BoxGeometry(1.95*photo.naturalWidth/photo.naturalHeight,1.95,.036),new T.MeshPhysicalMaterial({roughness:.3,clearcoat:.35}));
        const texture=new T.Texture(photo);
        texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;
        mesh.material.map=texture;
        const studio=new T.Scene(),lens=new T.PerspectiveCamera(38,1,.01,20);
        lens.position.z=3.25;
        studio.add(mesh,new T.HemisphereLight(0xffffff,0xebe6dc,2.45));
        const key=new T.DirectionalLight(0xfff7ee,1.1);
        key.position.set(1,2,3);studio.add(key);
        const view=new T.WebGLRenderer({alpha:true,antialias:true});
        const canvas=view.domElement;
        canvas.setAttribute("aria-hidden","true");
        const ratio=photo.naturalWidth/photo.naturalHeight;
        lens.aspect=ratio;lens.updateProjectionMatrix();
        view.setSize(Math.round(900*Math.min(1,ratio)),Math.round(900/Math.max(1,ratio)),false);
        const show=(x,y)=>{
          mesh.rotation.set(-y*.13,x*.2,0);
          key.position.x=1+x*2;
          view.render(studio,lens);
        };
        show(0,0);holder.append(canvas);holder.classList.add("lit");
        holder.addEventListener("pointermove",e=>{
          if(reduce.matches)return;
          const r=canvas.getBoundingClientRect();
          show((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1);
        });
        holder.addEventListener("pointerleave",()=>show(0,0));
        canvas.addEventListener("webglcontextlost",()=>holder.classList.remove("lit"));
      };
      const startPhoto=()=>{try{setupPhoto()}catch{/* Keep the static photo on low-memory devices. */}};
      if(photo.complete)startPhoto();else photo.addEventListener("load",startPhoto,{once:true});
    }
  const balance=(${JSON.stringify(materialBalance)})[tag];
  const paints=[],gain=new T.Color();
  function drawMaterials(){
    const render=()=>renderSubject(renderer,scene,camera,sculpted?.assembly.visible ? sculpted.assembly : model,progress);
    if(!balance || !paints.length)return render();
    const q=Math.min(12,Math.max(progress*12,0)),i=Math.min(11,Math.floor(q));
    const t=fade(q,i,i+1);
    gain.fromArray(balance[i].map((v,k)=>v+(balance[i+1][k]-v)*t));
    try{
      for(const [m,color,emission] of paints){
        color.copy(m.color);
        m.color.multiply(gain);
        if(emission){emission.copy(m.emissive);m.emissive.multiply(gain)}
      }
      render();
    }finally{
      for(const [m,color,emission] of paints){
        m.color.copy(color);
        if(emission)m.emissive.copy(emission);
      }
    }
  }
  function firstPaint(){
    if(balance){
      const painted=new Set();
      scene.traverse(node=>{
        const m=node.material;
        if(!m?.color || painted.has(m))return;
        painted.add(m);
        paints.push([m,m.color.clone(),m.emissive?.clone()]);
      });
    }
    draw(0);
    host.classList.add("ready");
  }
  if(surfaceData)Promise.all([buildSubject(surfaceData),...artwork]).then(()=>{
    host.dataset.material="ready";
    firstPaint();
  }).catch(e=>{console.warn("Material unavailable",e);firstPaint()});
  else if(artwork.length)Promise.allSettled(artwork).then(firstPaint);
  else firstPaint();
  addEventListener("scroll", () => {scroll();wake()}, { passive: true });
  addEventListener("resize", () => {
    resize();
    scroll();
    wake();
  });
  // A horizontal swipe changes chapters without taking over vertical page scroll.
  let swipe=null;
  main.addEventListener("pointerdown",e=>{
    if(e.isPrimary&&e.button===0&&!e.target.closest("button,input,a,article,select,textarea")){
      swipe={x:e.clientX,y:e.clientY,id:e.pointerId};
      main.setPointerCapture(e.pointerId);
    }
  });
  main.addEventListener("pointercancel",()=>{swipe=null});
  main.addEventListener("pointerup",e=>{
    if(!swipe||swipe.id!==e.pointerId)return;
    const distance=e.clientX-swipe.x,vertical=e.clientY-swipe.y;
    swipe=null;
    if(Math.abs(distance)>Math.max(45,innerWidth*.075)&&Math.abs(distance)>Math.abs(vertical)*1.6){
      jumpTo(step+(distance<0?1:-1));
    }
  });
  addEventListener("pointermove", (e) => {
    if (!reduce.matches) {
      aimX = (e.clientX / innerWidth - 0.5) * 0.54;
      aimY = (e.clientY / innerHeight - 0.5) * 0.32;
    }
  });
  function centerView(){aimX=aimY=0;}
  main.addEventListener("pointerleave",centerView);
  main.addEventListener("pointercancel",centerView);
  addEventListener("blur",centerView);
  reduce.addEventListener("change", wake);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) wake();
    else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }).observe(host);
})();
`;
// Hosted sites and editor previews share a pinned, cacheable runtime.
// Standalone downloads use the identical integrity-checked build from jsDelivr.
export const scripts = `<script crossorigin="anonymous" integrity="${threeHash}" src="/vendor/three-160.min.js"></script><script>
function startScene(){${controller}}
if(window.THREE) startScene();
else {
 const loader=document.createElement("script");
 loader.crossOrigin="anonymous";
 loader.integrity="${threeHash}";
 loader.src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js";
 loader.onload=startScene;
 document.head.append(loader);
}
</script>`;
export const motionStyles = `
.journey{position:relative}
.journey:has(.ready)::after{content:"";display:block;height:165svh}
.journey main {transition:background-color .6s}
.journey main article {display:grid;grid-template-columns:minmax(0,1fr)}
.journey main article>div{grid-area:1/1;align-self:center;transition:opacity .2s,translate .32s}
.journey main article>div:not(.current){visibility:hidden;opacity:.48;translate:0 18px}
.journey main article h2{font-size:clamp(36px,5.25vw,95px)}
.journey canvas{filter:drop-shadow(0 24px 18px #0002)}
.journey main[data-step="1"]{background-color:color-mix(in srgb,var(--pop) 20%,var(--paper))}
.journey main[data-step="2"]{background-color:color-mix(in srgb,var(--key) 16%,var(--paper))}
.journey main[data-step="3"]{background-color:color-mix(in srgb,var(--pop) 32%,var(--paper))}

.journey main{display:grid;position:sticky;top:0;grid-template-columns:minmax(0,43fr) minmax(0,57fr);overflow:clip;min-height:100svh;align-content:center}
.journey main figure{position:relative;inset:auto;order:1;transform:none;opacity:1;margin:0;padding:0;background:none;aspect-ratio:1;max-height:83svh;border:0;border-radius:0;overflow:visible;width:100%;height:auto}
.journey figure:before{display:none}
.journey figure canvas,.journey figure svg{width:100%;height:100%;position:absolute;inset:0}
.journey figure.ready svg{visibility:hidden}
.journey main article{position:relative;z-index:1}
.journey main h1{font-size:clamp(40px,6.8vw,115px);text-wrap:balance;text-transform:none}
.journey .actions{justify-content:inherit}
@media(max-width:660px){
.journey main{grid-template-columns:minmax(0,1fr);padding-block:24px;gap:10px}
.journey main figure{height:38svh;aspect-ratio:auto}
.journey main p{margin-block:12px}
.journey main h1{font-size:clamp(38px,10vw,62px)}
}
@media(prefers-reduced-motion:reduce){.journey:has(.ready)::after{display:none}.journey main{position:relative}}
@supports(animation-timeline:scroll()){
@media(prefers-reduced-motion:no-preference){
.journey{view-timeline:--motion block}
.journey main article{animation:read 1s both linear;animation-timeline:--motion;animation-range:contain 0% contain 100%}
@keyframes read{0%,100%{translate:0 0}50%{translate:0 -3vh}}
}}
`;
