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
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  scene.add(new T.HemisphereLight(0xfffaff, 0xd8b59b, 1.85));
  function light(x, y, z, color, str) {
    let l = new T.DirectionalLight(color, str);
    l.position.set(x, y, z);
    scene.add(l);
  }
  light(-4, 6, 5, 0xffedd4, 2.2);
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
  const grain = organic ? makeGrain() : null;
  function mat(c) {
    if (typeof c !== "string") return c;
    if (!materials.has(c))
      materials.set(
        c,
        new T.MeshStandardMaterial({
          color: c,
          roughness: organic ? 0.76 : 0.39,
          bumpMap: grain,
          bumpScale: 0.16,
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
    ring(0, 0, 0.27, 1.17, 0.09, gold);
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
      disc(0.88, 0.82, -0.12, "#c49562");
    });
    m.scale.setScalar(s);
    return m;
  }
  function can(color) {
    disc(0.87, 3.22, 0, label(head, color));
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
      polished("#111910", 0.49),
    );
    const wrap = label(brand, "#f8e6c6", "#41131b");
    wrap.map.wrapS = T.RepeatWrapping;
    wrap.map.offset.x = 0.5;
    cyl(0, -0.78, 0, 0.647, 1.39, wrap);
    cyl(0, 1.72, 0, 0.222, 0.89, "#691425");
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
      repeat(5, (i) => {
        let m = parts(0, 0, 0, () =>
          can(["#ab2240", "#333bce", "#c78725", "#45aa43", "#9226bc"][i]),
        );
        m.scale.setScalar(0.58);
        anim.push((p) => {
          m.position.set(
            (i - 2) * (1.22 + p * 0.16),
            Math.sin(i * 3) * 1.4 * (1 - p),
            Math.cos(i),
          );
          m.rotation.z = (i - 2) * (0.36 - p * 0.32);
          m.rotation.y = p * tau + i * 0.4;
        });
      });
      yaw = 0;
      break;
    case "coffee":
      cup(0.62, 0.12, 1.14, "#713824").rotation.z = -0.16;
      cup(-0.96, -0.46, 0.86, "#391814").rotation.z = 0.22;
      scatter(28, "#421c13", 1.4);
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
    case "hi-fire":
      pie();
      tilt = 1.29;
      roll = -0.18;
      yaw = tau;
      zoom = 0.46;
      break;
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
    case "splash":
      scatter(36, "#bb5326", 1.5);
      roll = 0.19;
      yaw = 4;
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
    case "dyenn":
      disc(1.37, 1.93, 0, label(brand, "#87603c"));
      disc(1.4, 0.33, 1.1, gold);
      repeat(7, (i) => {
        let m = disc(1.25, 0.1, 0, i % 2 ? white : gold);
        anim.push((p) => (m.position.y = (i - 3) * p * 0.62));
      });
      scatter(16, pink);
      break;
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
    case "holler":
    case "protein-bars": {
      let n = tag === "protein-bars" ? 7 : 1;
      repeat(n, (i) => {
        const x = i - (n - 1) / 2;
        const m = box(
          x * 0.83,
          -x * x * 0.09,
          0,
          n > 1 ? 0.75 : 2.36,
          n > 1 ? 2.38 : 3.4,
          0.52,
          label(brand, ["#239287", "#fbab3b", "#be4852", "#533d95"][i % 4]),
        );
        m.rotation.z = -x * 0.14;
        if (n === 1)
          for (let s of [-1, 1]) box(0, s * 1.8, 0, 2.39, 0.23, 0.4, silver);
      });
      yaw = 3.8;
      roll = tag === "concave" ? -1.03 : 0.05;
      scatter(16, gold);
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
        }),
      );
      disc(4, -0.01, -5.74, gold);
      yaw = 0;
      roll = 0;
      tilt = 0;
      zoom = 0;
      break;
    }
    case "the-long-light": {
      box(0, 0, 0, 3.95, 2.85, 0.15, dark);
      repeat(8, (i) => {
        const m = parts(-1.9, 0, 0.13 + i * 0.022, () =>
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
          (p) => (m.rotation.y = -P * Math.min(1, Math.max(0, p * 9 + i - 7))),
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
      repeat(16, (i, a) => {
        let m = parts(Math.cos(a) * 2, Math.sin(a) * 1.85, rnd(), () => {
          for (let j of [-1, 1])
            ball(j * 0.27, 0, 0, 0.42, 0.13, 0.2, white).rotation.z = j * 0.58;
        });
        anim.push((p, t) => (m.rotation.x = Math.sin(t * 2 + i) + p * tau));
      });
      yaw = 1.7;
      break;
    case "synapse":
      repeat(5, (i, a) => {
        let m = box(
          Math.sin(a) * 1.6,
          Math.cos(a) * 1.42,
          Math.cos(a) * 0.67,
          2.2,
          1.35,
          0.11,
          label(i % 2 ? brand : head, i % 2 ? "#7325dd" : "#140e2b"),
        );
        anim.push((p) => (m.rotation.y = (p - 0.5) * (i + 1)));
      });
      scatter(20, "#bcb5ef");
      break;
    case "aglow":
      disc(0.85, 0.23, -1.67, gold);
      disc(0.08, 2, -0.64, gold);
      ball(
        0,
        0.76,
        0,
        1.23,
        1.23,
        1.23,
        new T.MeshStandardMaterial({
          color: white,
          emissive: "#ffb449",
          emissiveIntensity: 0.53,
        }),
      );
      scatter(16, white, 0.48);
      break;
    case "envoi":
      repeat(17, (i, a) => {
        const x = Math.cos(a) * (i % 3) * 0.68,
          y = 0.7 + Math.sin(a) * 1.17;
        line([0, -1.94, 0], [x, y, 0.12], 0.032, green);
        blossom(x, y, 0.2 + rnd() * 0.34, i % 2 ? red : pink);
      });
      scatter(20, red);
      break;
    case "etale":
      for (let j of [-1, 1]) {
        const m = parts(0, -0.77, -0.3, () =>
          repeat(17, (i) => {
            const a = (i - 8) * 0.122;
            ball(
              Math.sin(a) * 1.4,
              Math.cos(a) * 1.36,
              0,
              0.24,
              1.31,
              0.24,
              white,
            ).rotation.z = -a;
          }),
        );
        anim.push((p) => (m.rotation.x = j * (0.04 + 1.15 * p)));
      }
      ball(0, 0.05, 0.52, 0.62, 0.62, 0.62, gold);
      break;
    case "naiade":
      ring(0, 0, 0, 1.44, 0.13, gold);
      mesh(new T.OctahedronGeometry(0.87), "#10bbac", 0, 1.41, 0);
      tilt = 0.43;
      yaw = tau;
      break;
    case "somata":
      for (let j of [-1, 1]) {
        ball(0.77 * j, 0, 0, 0.77, 1.48, 0.76, "#ce6577");
        line([0, 1.94, 0.33], [j * 0.64, 0.22, 0.72], 0.14, pink);
        repeat(12, (i) =>
          line(
            [j * 0.7, 0.32, 0.78],
            [j * (0.51 + rnd() * 0.73), rnd() * 2 - 1, 0.65],
            0.04,
            pink,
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
      });
      yaw = tau;
      break;
    case "energy-fibres":
      repeat(62, (i, a) => {
        const path = new T.CatmullRomCurve3([
          new T.Vector3(-2.5, Math.sin(a) * 2, Math.cos(a)),
          new T.Vector3(-0.6, Math.cos(a) * 0.46, Math.sin(a)),
          new T.Vector3(1.46, 0, 0),
          new T.Vector3(2.65, Math.cos(a) * 0.26, 0),
        ]);
        mesh(
          new T.TubeGeometry(path, 28, 0.012, 4, false),
          i % 3 ? gold : white,
          0,
          0,
          0,
        );
      });
      anim.push((p) => (model.rotation.x = p * tau));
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
      let cargo = box(1.03, 0.93, 0, 1.52, 1.25, 1.24, label(brand, "#17487b"));
      anim.push((p) => (cargo.position.y = 1.25 - 0.38 * p));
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
    case "aglow": {
      box(0, -1.9, 0, 4.5, 0.24, 2.1, "#83533c");
      const bulb = new T.PointLight(0xffbd76, 6, 6);
      bulb.position.set(0, 0.62, 1.3);
      model.add(bulb);
      const shade = model.children.find(
        (m) => m.material?.emissiveIntensity === 0.53,
      );
      anim.push((p) => {
        bulb.intensity = 2 + 14 * p;
        if (shade) shade.material.emissiveIntensity = 0.15 + p * 1.4;
      });
      yaw = 0.25;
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
    case "envoi": {
      cyl(0, -1.29, 0, 0.91, 1.61, "#ebc5a0", 0.23);
      for (const k of [-1, 1])
        ring(0.29 * k, -1.31, 0.53, 0.29, 0.043, red).scale.y = 0.55;
      ring(0, -1.34, 0, 0.58, 0.07, red).rotation.x = P / 2;
      repeat(13, (i, a) => {
        let x = 1.1 * Math.sin(a),
          y = 0.87 + 0.8 * Math.cos(a);
        ball(x, y, 0.52, 0.28, 0.31, 0.2, "#991729");
        repeat(
          5,
          (j, t) =>
            (ball(
              x + 0.17 * Math.sin(t),
              y + 0.16 * Math.cos(t),
              0.69,
              0.15,
              0.23,
              0.09,
              j % 2 ? "#ca2332" : "#8d1826",
            ).rotation.z = -t),
        );
      });
      yaw = 0.72;
      break;
    }
    case "etale": {
      const vial = parts(0, 0, 0.58, () => {
        ball(0, 0, 0, 0.59, 0.6, 0.42, polished("#deb668", 0.63));
        cyl(0, 0.63, 0, 0.18, 0.21, brass);
        ball(0, 0.87, 0, 0.27, 0.2, 0.21, steel);
      });
      anim.push((p) => {
        vial.scale.setScalar(0.001 + fade(p, 0.32, 0.8));
        vial.position.y = -0.15 + fade(p, 0.35, 0.9) * 0.53;
      });
      yaw = 0.25;
      break;
    }
    case "naiade": {
      for (const k of [-1, 1])
        for (let i = 0; i < 10; i++) {
          const a = k * (0.32 + i * 0.094);
          mesh(
            new T.OctahedronGeometry(0.1),
            steel,
            Math.sin(a) * 1.46,
            Math.cos(a) * 1.46,
            0.06,
          );
        }
      ring(0, 1.39, 0, 0.61, 0.049, brass);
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
        let h = 1 - fade(p, 0.23, 0.33),
          b = fade(p, 0.67, 0.79);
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
      });
      anim.push((p) => (person.visible = p > 0.43));
      break;
    }
    case "the-long-light": {
      const page = parts(0, 0, 0.42, () => {
        box(0, 0, 0, 3.72, 2.56, 0.015, "#89c8cf");
        box(0, -0.85, 0.02, 3.72, 0.88, 0.018, "#286881");
        ball(1.07, 0.52, 0.06, 0.33, 0.33, 0.04, "#ffdd94");
        repeat(12, (i) =>
          ball(
            i * 0.32 - 1.76,
            -0.37,
            0.042,
            0.34,
            0.17 + rnd() * 0.32,
            0.027,
            i % 2 ? "#58796a" : "#496b60",
          ),
        );
        box(0, 0, 0.09, 0.03, 2.59, 0.02, dark);
      });
      anim.push((p) => {
        page.rotation.y = -fade(p, 0.13, 0.29) * P;
        page.visible = p < 0.24;
      });
      break;
    }

    case "dipt":
    case "coldfront":
    case "glazier":
    case "tourage":
    case "last-train":
    case "hi-fire":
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
      } else if (tag === "coldfront" || tag === "dipt") {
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
    case "holler":
    case "protein-bars":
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
        if (tag === "protein-bars")
          anim.push((p) => {
            const t = Math.max(0, 1 - Math.abs(i - 6 * p));
            pack.position.z = t * 1.12;
            pack.rotation.y = 0.23 * (i - 6 * p);
          });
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
          anim.push((p) => (m.rotation.x = a + p * P));
        });
      if (tag === "holler")
        repeat(15, (i, a) => {
          const m = ball(
            Math.sin(a) * 2.29,
            Math.cos(a) * 2.13,
            Math.sin(a * 2),
            0.32,
            0.042,
            0.21,
            "#efba51",
          );
          anim.push((p) => (m.rotation.x = a + p * tau));
        });
      if (tag === "protein-bars") yaw = 0.32;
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
    case "synapse": {
      for (let i = 0; i < 5; i++) {
        const card = model.children[i];
        if (!card) continue;
        for (let k = 0; k < 3; k++) {
          const bar = new T.Mesh(cube, mat("#d6befb"));
          bar.position.set(-0.21 + k * 0.055, -0.27 + k * 0.053, 0.52);
          bar.scale.set(0.36 - k * 0.09, 0.011, 0.04);
          card.add(bar);
        }
      }
      break;
    }
    case "selene":
    case "glacier": {
      flecks(850, white, (o, i, a) => {
        o.position.set(rnd() * 19 - 9.5, rnd() * 10 - 5, -4 - rnd() * 3);
        o.scale.setScalar(rnd() * 0.018 + 0.004);
      });
      if (tag === "glacier")
        model.children
          .filter((o) => o.isGroup)
          .forEach((bird, i) => {
            parent = bird;
            ball(0, 0, 0, 0.085, 0.27, 0.09, white);
            for (const k of [-1, 1])
              repeat(
                6,
                (j) =>
                  (ball(
                    k * (0.23 + j * 0.067),
                    0.05 + j * 0.038,
                    0,
                    0.061,
                    0.25 - j * 0.02,
                    0.027,
                    white,
                  ).rotation.z = -k * 0.55),
              );
            parent = front;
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
            const v = (p + i / 42 + t * 0.23) % 1;
            m.position.set(
              -2.5 + v * 4,
              Math.sin(a) * 2 * (1 - v),
              Math.cos(a) * (1 - v),
            );
          });
        });
      } else {
        const cup = parts(0, 0, 0, () => {
          disc(1.11, 0.5, 0, white);
          disc(1, 0.02, 0.27, "#5d3620");
          ring(1.13, 0, 0, 0.36, 0.09, white).rotation.x = P / 2;
        });
        cup.rotation.x = P / 2;
        anim.push((p) => cup.scale.setScalar(0.002 + 1 - fade(p, 0.06, 0.39)));
      }
      break;
    }
    case "stone-mill-matcha":
    case "freight-services-hero": {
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
      const plate = parts(0, 0, 0, () => {
        disc(2, 0.17, 0, white);
        ball(0, 0.24, 0, 1.38, 0.28, 0.94, "#70341f");
        repeat(7, (i) => box((i - 3) * 0.3, 0.49, 0, 0.037, 0.05, 1.06, dark));
      });
      plate.rotation.x = 1.12;
      const wine = model.children.filter((o) => o !== plate);
      anim.push((p) => {
        const f = fade(p, 0.3, 0.41) - fade(p, 0.76, 0.91);
        plate.scale.setScalar(0.001 + f);
        if(f>.5)root.rotation.set(.08,.06,-.18);
        wine.forEach((o) => (o.visible = f < 0.56));
      });
      break;
    }
  }
  const reduce = matchMedia("(prefers-reduced-motion:reduce)");
  let target = 0,
    progress = 0,
    dx = 0,
    dy = 0,
    visible = true,
    frame = 0;
  const [scale, push, arc, lift] = (document.body.dataset.shot || "1,0,0,0")
    .split(",")
    .map(Number);
  let distance = 9;
  function resize() {
    let w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    distance = 9 / Math.min(1, w / h);
  }
  function scroll() {
    if (reduce.matches) return;
    target = Math.min(
      1,
      Math.max(
        0,
        -track.getBoundingClientRect().top /
          Math.max(1, track.offsetHeight - main.offsetHeight),
      ),
    );
  }
  const panels = main.querySelectorAll("article>div");
  let step = 0;
  function draw(time) {
    frame = 0;
    if (!visible) return;
    const t = reduce.matches ? 0 : time * 0.00065;
    progress = reduce.matches ? target : progress + (target - progress) * 0.14;
    const p = progress;
    const next = Math.min(3, Math.floor(p * 3.8));
    if (next !== step) {
      panels[step].classList.remove("current");
      panels[next].classList.add("current");
      step = next;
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
    const radius = distance - push * wave;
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
    root.position.y = Math.sin(t * 1.6) * 0.08;
    if (tag === "rotunda") {
      const entry = Math.min(1, p * 2.1);
      const angle = (entry * P) / 2;
      camera.position.set(0, 3.7 - 4.1 * entry, 1.3 * entry);
      camera.lookAt(
        0,
        camera.position.y - Math.cos(angle),
        camera.position.z - Math.sin(angle) - 0.0001,
      );
      camera.fov = 86 - entry * 21;
      camera.updateProjectionMatrix();
      root.scale.setScalar(1);
      root.rotation.set(0, p * P * 0.93 + dx, 0);
    }
    for (const fn of anim) fn(p, t);
    renderer.render(scene, camera);
    host.dataset.progress = p.toFixed(3);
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
  draw(0);
  host.classList.add("ready");
  addEventListener("scroll", scroll, { passive: true });
  addEventListener("resize", () => {
    resize();
    scroll();
    wake();
  });
  addEventListener("pointermove", (e) => {
    if (!reduce.matches) {
      dx = (e.clientX / innerWidth - 0.5) * 0.54;
      dy = (e.clientY / innerHeight - 0.5) * 0.32;
    }
  });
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
