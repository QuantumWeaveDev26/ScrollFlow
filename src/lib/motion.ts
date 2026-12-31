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
  function mat(c) {
    if (typeof c !== "string") return c;
    if (!materials.has(c))
      materials.set(
        c,
        new T.MeshStandardMaterial({
          color: c,
          roughness: 0.39,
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
    if (["sprig","hissy","coffee","dyenn"].includes(tag)) {
      tex.wrapS = T.RepeatWrapping;
      tex.offset.x = .5;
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
    const m = mesh(new T.IcosahedronGeometry(s, 1), c, x, y, z);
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
  let tilt = 0.12,
    yaw = 1.2,
    roll = 0.07,
    zoom = 0.16;
  switch (tag) {
    case "sprig":
      can("#b93c61");
      scatter(24, pink);
      roll = -0.24;
      yaw = tau;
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
    case "splash":
      pie();
      tilt = 0.87;
      scatter(16, red, 1.6);
      yaw = 4;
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
              (i - 2.4) * (0.34 + 0.46 * Math.sin(p * P)) +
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
      disc(2, 0.16, 0, white);
      ball(0, 0.27, 0, 1.54, 0.3, 0.95, "#632819");
      repeat(8, (i) => box((i - 3.5) * 0.3, 0.54, 0, 0.044, 0.05, 1.2, dark));
      tilt = 1;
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
    case "holler":
    case "concave":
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
    case "rotunda":
      repeat(14, (i, a) => {
        let m = box(
          4 * Math.sin(a),
          0,
          4 * Math.cos(a) - 3,
          1.67,
          2.1,
          0.1,
          label(i % 2 ? head : brand, ["#394553", "#a96952", "#667f62"][i % 3]),
        );
        m.rotation.y = a;
        anim.push((p) => {
          let b = a + p * 3;
          m.position.set(4 * Math.sin(b), 0, 4 * Math.cos(b) - 3);
          m.rotation.y = b;
        });
      });
      yaw = 0;
      break;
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
    case "selene":
      ball(0, 0.36, 0, 1.63, 1.63, 1.63, "#2964a1");
      repeat(55, (i, a) =>
        ball(
          1.52 * Math.cos(a),
          rnd() * 1.12 - 0.5,
          1.52 * Math.sin(a),
          0.24,
          0.21,
          0.23,
          i % 2 ? white : green,
        ),
      );
      scatter(37, white, 0.38);
      yaw = 3;
      break;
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
      if (["visor", "fluxora", "mire"].includes(tag)) {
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
      portrait("#d7742b", white);
      for (let j of [-1, 1]) {
        cyl(j * 0.76, 1.51, 0, 0.02, 1.26, "#dc7326", 0.49).rotation.z =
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
      box(-1.16, -1.34, 0, 2.41, 0.85, 1.3, "#0699a3");
      for (let j of [-1, 1])
        cyl(-1.16 + j * 0.79, -1.74, 0.6, 0.45, 0.3, dark).rotation.x = P / 2;
      line([-1.4, -1, 0], [1.03, 2, 0], 0.17, dark);
      let cargo = box(1.03, 0.93, 0, 1.52, 1.25, 1.24, label(brand, "#17487b"));
      anim.push((p) => (cargo.position.y = 1.25 - 2.34 * p));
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
        anim.push((p) => (m.position.z = 6 - 14 * p - i * 2));
      });
      yaw = 0.04;
      break;
    default:
      throw Error("Unknown motion scene " + tag);
  }
  const reduce = matchMedia("(prefers-reduced-motion:reduce)");
  let target = 0,
    progress = 0,
    dx = 0,
    dy = 0,
    visible = true,
    frame = 0;
  function resize() {
    let w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    camera.position.z = 9 / Math.min(1, w / h);
  }
  function scroll() {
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
    progress += ((reduce.matches ? 0 : target) - progress) * 0.14;
    const p = progress;
    const next = Math.min(3, Math.floor(p * 3.8));
    if (next !== step) {
      panels[step].classList.remove("current");
      panels[next].classList.add("current");
      step = next;
      main.dataset.step = String(step);
    }
    root.rotation.set(
      tilt + Math.sin(p * P) * 0.28 + dy,
      Math.sin(t) * 0.16 + dx + p * yaw,
      roll + Math.sin(p * tau) * 0.16,
    );
    root.scale.setScalar(1 + zoom * Math.sin(P * p));
    root.position.y = Math.sin(t * 1.6) * 0.08;
    for (const fn of anim) fn(p, t);
    renderer.render(scene, camera);
    host.dataset.progress = p.toFixed(3);
    if (!reduce.matches) frame = requestAnimationFrame(draw);
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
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
export const scripts = `<script crossorigin="anonymous" integrity="${threeHash}" src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script><script>${controller}</script>`;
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
