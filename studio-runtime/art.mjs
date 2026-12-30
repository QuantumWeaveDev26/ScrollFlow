// A twisted torus mesh shared by the OBJ export and the browser renderer.
export function mesh(seed, bakery = false, art = "orbit") {
  const vertices = [],
    faces = [],
    n = 88,
    m = bakery ? 28 : 16;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const a = (i * Math.PI * 2) / n,
        b = (j * Math.PI * 2) / m,
        r = 1 + 0.26 * Math.sin((3 + (seed % 4)) * a) + 0.29 * Math.cos(b);
      if (bakery) {
        const latitude = (Math.PI * j) / (m - 1);
        const x = 1.45 * Math.cos(a) * Math.sin(latitude);
        const y = 1.06 * Math.sin(a) * Math.sin(latitude);
        const cut =
          Math.pow(Math.max(0, Math.cos(8 * (x + 0.4 * y))), 4) *
          Math.max(0, Math.cos(latitude));
        const z = Math.cos(latitude);
        vertices.push([x, y, (z > 0 ? 0.94 : 0.22) * z - 0.15 * cut]);
      } else if (art === "flower" || art === "wave") {
        const petals = art === "flower" ? 5 + (seed % 4) : 2;
        const radius = 0.85 + 0.36 * Math.cos(petals * a) + 0.26 * Math.cos(b);
        vertices.push([
          radius * Math.cos(a),
          radius * Math.sin(a),
          0.36 * Math.sin(b) + 0.25 * Math.sin(petals * a),
        ]);
      } else
        vertices.push([
          r * Math.cos(a),
          r * Math.sin(a),
          0.46 * Math.cos(3 * a) + 0.29 * Math.sin(b),
        ]);
      const k = i * m + j,
        l = ((i + 1) % n) * m + j;
      if (!bakery || j < m - 1)
        faces.push([k, l, l - j + ((j + 1) % m), k - j + ((j + 1) % m)]);
    }
  return { vertices, faces, bakery };
}
export async function render({ vertices, faces, hue, bakery, scene }) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 720;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const schemes = {
    lagoon: ["#064b65", "#71e0d8", "#fff4cd", "#f98a46", "#072b48", "#a7f4df"],
    sunrise: ["#ef846b", "#ffd799", "#fff5d0", "#dc433b", "#50274e", "#efae73"],
    twilight: [
      "#403a84",
      "#f19b95",
      "#fff8e4",
      "#ffb638",
      "#261d47",
      "#937cce",
    ],
    midnight: [
      "#080e29",
      "#2b438b",
      "#dbfffd",
      "#60ebcc",
      "#070b1c",
      "#786df0",
    ],
    orchid: ["#5d1e71", "#f6b7d8", "#fff5dc", "#ff653c", "#3b144b", "#ba75cd"],
    forest: ["#133b31", "#a8c889", "#fcf0cd", "#ec9946", "#112925", "#54855d"],
    sand: ["#f0c698", "#fff1d5", "#fffcf2", "#cb502d", "#43251c", "#ce975f"],
  };
  function poster(t) {
    const palette = Object.hasOwn(schemes, scene.sky)
      ? schemes[scene.sky]
      : schemes.twilight;
    const grad = ctx.createLinearGradient(0, 0, 140, 720);
    grad.addColorStop(0, palette[0]);
    grad.addColorStop(1, palette[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 720, 720);
    const depth = (shape) =>
      ["sun", "moon", "star", "planet"].includes(shape)
        ? 0
        : shape === "cloud"
          ? 1
          : ["ridge", "wave"].includes(shape)
            ? 2
            : 3;
    const layers = scene.elements
      .filter(Boolean)
      .slice(0, 8)
      .sort((a, b) => depth(a.shape) - depth(b.shape));
    let horizon = 0;
    for (const [i, item] of layers.entries()) {
      if (!item) continue;
      const num = (v) => Math.min(100, Math.max(0, Number(v) || 0));
      const r = Math.max(38, num(item.size) * 3.6);
      let tone =
        palette[
          2 +
            Math.max(0, ["light", "bright", "deep", "soft"].indexOf(item.tone))
        ];
      const shift = Math.sin(t + i * 1.1);
      ctx.save();
      let x = 45 + 6.3 * num(item.x),
        y = 45 + 6.3 * num(item.y);
      if (depth(item.shape) === 0) {
        x = Math.max(r + 34, Math.min(686 - r, x));
        y = Math.max(r, Math.min(316, y));
      }
      if (item.shape === "cloud") {
        y = Math.min(120, y);
        ctx.globalAlpha = 0.65;
      }
      if (depth(item.shape) === 2) {
        y = Math.min(706, Math.max(458, Math.min(y, 540)) + horizon * 76);
        tone = palette[horizon++ % 2 ? 4 : 5];
      }
      if (item.shape === "tree") {
        tone = palette[4];
        y = Math.max(466, Math.min(582, y));
      }
      ctx.translate(x + shift * 10, y + Math.cos(t + i) * 9);
      ctx.scale(r, r);
      ctx.fillStyle = tone;
      ctx.strokeStyle = tone;
      ctx.lineWidth = 0.06;
      ctx.beginPath();
      switch (item.shape) {
        case "sun":
        case "planet":
        case "ring":
          ctx.arc(0, 0, 1, 0, Math.PI * 2);
          if (item.shape === "ring") {
            ctx.stroke();
            break;
          }
          ctx.fill();
          ctx.beginPath();
          ctx.lineWidth = 0.018;
          for (let j = 0; j < 5; j++) {
            ctx.beginPath();
            ctx.ellipse(
              0,
              0,
              1.1 + j * 0.085,
              item.shape === "planet" ? 0.38 + j * 0.05 : 1.1 + j * 0.085,
              -0.42 + shift * 0.07,
              0,
              Math.PI * 2,
            );
            ctx.stroke();
          }
          break;
        case "moon":
          ctx.arc(0, 0, 1, -1.45, 1.45, true);
          ctx.bezierCurveTo(-0.8, 0.6, -0.8, -0.6, 0.12, -0.99);
          ctx.fill();
          break;
        case "cloud":
          for (let j = -1; j <= 1; j++) {
            ctx.beginPath();
            ctx.arc(j * 0.58, j === 0 ? -0.18 : 0, j === 0 ? 0.66 : 0.5, 0, 7);
            ctx.fill();
          }
          break;
        case "wave":
        case "ridge":
          ctx.moveTo(-24, 24);
          ctx.lineTo(-24, 0);
          for (let j = -24; j <= 24; j += 2) {
            if (item.shape === "wave")
              ctx.bezierCurveTo(j + 0.7, -1, j + 1.3, 1, j + 2, 0);
            else {
              ctx.lineTo(j + 1, -1 + 0.28 * Math.sin(4 * j));
              ctx.lineTo(j + 2, 0);
            }
          }
          ctx.lineTo(24, 24);
          ctx.fill();
          break;
        case "arch":
        case "tower":
          ctx.arc(0, 0, 0.8, Math.PI, 2 * Math.PI);
          ctx.lineTo(0.8, 8);
          ctx.lineTo(-0.8, 8);
          ctx.fill();
          ctx.fillStyle = palette[0];
          for (let j = 0; j < 6; j++)
            ctx.fillRect(-0.4, 0.2 + j * 0.52, 0.8, 0.18);
          break;
        case "tree":
          ctx.fillRect(-0.045, 0, 0.09, 1.3);
          ctx.moveTo(0, -1.3);
          ctx.lineTo(0.75, 0.8);
          ctx.lineTo(-0.75, 0.8);
          ctx.fill();
          break;
        case "leaf":
        case "petal":
          ctx.rotate(0.45 + shift * 0.1);
          for (let j = 0; j < (item.shape === "leaf" ? 1 : 8); j++) {
            ctx.rotate(0.7854);
            ctx.beginPath();
            ctx.ellipse(0, -0.55, 0.27, 0.65, 0, 0, 7);
            ctx.fill();
          }
          break;
        default:
          ctx.rotate(t * 0.0 + shift * 0.15);
          for (let j = 0; j < 8; j++) {
            const a = (j * Math.PI) / 4,
              d = j % 2 === 0 ? 1 : 0.26;
            ctx.lineTo(d * Math.cos(a), d * Math.sin(a));
          }
          ctx.fill();
      }
      ctx.restore();
    }
  }
  function draw(t) {
    if (Array.isArray(scene?.elements) && scene.elements.length)
      return poster(t);
    ctx.fillStyle = "hsl(" + hue + " 36% 10%)";
    if (bakery) {
      const background = ctx.createRadialGradient(300, 260, 30, 360, 360, 540);
      background.addColorStop(0, "#ffeec8");
      background.addColorStop(1, "#cd8950");
      ctx.fillStyle = background;
    }
    ctx.fillRect(0, 0, 720, 720);
    if (bakery) {
      ctx.save();
      ctx.shadowBlur = 38;
      ctx.shadowColor = "#542713";
      ctx.fillStyle = "#5e27079e";
      ctx.beginPath();
      ctx.ellipse(375, 438, 270, 166, -0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      t = -0.29 + 0.28 * Math.sin(t);
    }
    const points = vertices.map(([x, y, z]) => {
      const a = x * Math.cos(t) - y * Math.sin(t),
        b = x * Math.sin(t) + y * Math.cos(t);
      return [
        360 + 205 * a,
        360 + 205 * (0.78 * b - 0.626 * z),
        0.626 * b + 0.78 * z,
      ];
    });
    const depth = (f) => f.reduce((s, i) => s + points[i][2], 0);
    for (const f of faces.sort((a, b) => depth(a) - depth(b))) {
      const [a, b, c] = f.map((i) => points[i]);
      const light = Math.abs(
        (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]),
      );
      ctx.fillStyle =
        "hsl(" +
        (hue + depth(f) * 9) +
        " 77% " +
        Math.min(93, 29 + light * 0.135 + depth(f) * 4) +
        "%)";
      if (bakery) {
        const [x, y, z] = vertices[f[0]];
        const slash = Math.pow(Math.max(0, Math.cos(8 * (x + 0.4 * y))), 4);
        const fleck = Math.sin(f[0] * 57.27) * 4;
        const l = Math.max(
          19,
          Math.min(91, 30 + z * 35 - y * 11 - x * 5 + fleck + slash * 24),
        );
        ctx.fillStyle = "hsl(" + (21 + z * 10 + slash * 7) + " 78% " + l + "%)";
      }
      ctx.strokeStyle = ctx.fillStyle;
      ctx.beginPath();
      for (const i of f) ctx.lineTo(points[i][0], points[i][1]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
  draw(0);
  const png = canvas.toDataURL().split(",")[1];
  const stream = canvas.captureStream(24);
  const recorder = new MediaRecorder(stream, {
    mimeType: "video/webm;codecs=vp8",
  });
  const chunks = [];
  recorder.ondataavailable = (e) => chunks.push(e.data);
  const done = new Promise((resolve) => {
    recorder.onstop = resolve;
  });
  recorder.start();
  const start = performance.now();
  while (performance.now() - start < 4000) {
    draw(((performance.now() - start) * Math.PI) / 2000);
    await new Promise((resolve) => setTimeout(resolve, 33));
  }
  recorder.stop();
  await done;
  stream.getTracks().forEach((track) => track.stop());
  const webm = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.readAsDataURL(new Blob(chunks));
  });
  return { png, webm };
}
