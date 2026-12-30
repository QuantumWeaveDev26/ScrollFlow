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
export async function render({ vertices, faces, hue, bakery }) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 720;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  function draw(t) {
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
