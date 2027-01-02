// Run after next build with the local reference pack in data/.
// No recording or reference frame is copied into the exported site.
const fs = require("node:fs"),
  assert = require("node:assert/strict"),
  sharp = require("sharp"),
  { chromium } = require("playwright-core");
const rows = JSON.parse(fs.readFileSync("data/scenes.json")),
  vendor = fs.readFileSync("public/vendor/three-160.min.js", "utf8");
const W = 80,
  H = 45,
  N = W * H,
  zero = () => Array(11).fill(0);
const clamp = (n, l, h) => Math.max(l, Math.min(n, h));
const round = (n) => Math.round(n * 10000) / 10000;
async function small(img) {
  return img.resize(W, H, { fit: "fill" }).removeAlpha().raw().toBuffer();
}
function loss(img, ref) {
  let d = 0;
  for (let i = 0; i < img.length; i++) {
    d += Math.abs(img[i] - ref[i]);
    if (i >= 3 && i % (3 * W) >= 3)
      d +=
        0.3 *
        Math.abs(Math.abs(img[i] - img[i - 3]) - Math.abs(ref[i] - ref[i - 3]));
  }
  return round(d / (3 * N));
}
function fit(img, ref, layer, rect) {
  // Search small film-plane moves. Estimate the uncovered background from
  // nearby colours. Only a separate real browser render can approve a pose.
  const [cx, cy, fw, fh] = rect;
  const best = zero();
  let score = Infinity;
  const points = [];
  for (let i = 0; i < N; i++) if (layer[i * 4 + 3] > 160) points.push(i);
  if (points.length > 35 && points.length < N * 0.8) {
    for (const dx of [0, -0.025, 0.025, -0.05, 0.05])
      for (const dy of [0, -0.04, 0.04])
        for (const z of [0, -0.06, 0.06]) {
          let cost = 0;
          for (const i of points) {
            const x = i % W,
              y = Math.floor(i / W);
            const u = Math.round(x + dx * fw + (x - cx) * z),
              v = Math.round(y + dy * fh + (y - cy) * z);
            if (u < 0 || u >= W || v < 0 || v >= H) {
              cost += 360;
              continue;
            }
            for (let k = 0; k < 3; k++)
              cost += Math.abs(layer[i * 4 + k] - ref[(u + v * W) * 3 + k]);
          }
          cost =
            cost / points.length +
            100 * (Math.abs(dx) + Math.abs(dy)) +
            40 * Math.abs(z);
          if (cost < score) {
            score = cost;
            best[0] = dx;
            best[1] = dy;
            best[2] = z;
          }
        }
  }
  for (const k of [3, 7]) {
    const start = k === 3 ? 0 : Math.floor(H / 2),
      end = k === 3 ? Math.floor(H / 2) : H;
    const bg = [];
    for (let i = start * W; i < end * W; i++)
      if (layer[i * 4 + 3] < 30) bg.push(i);
    if (bg.length < 100) continue;
    const mean = (buf, c) =>
      bg.reduce((s, i) => s + buf[i * 3 + c], 0) / bg.length;
    const a = [0, 1, 2].map((c) => mean(img, c)),
      b = [0, 1, 2].map((c) => mean(ref, c));
    const alpha = clamp(
      Math.max(...b.map((v, i) => Math.abs(v - a[i]))) / 125,
      0,
      0.48,
    );
    if (alpha < 0.045) continue;
    for (let c = 0; c < 3; c++)
      best[k + c] = Math.round(clamp(a[c] + (b[c] - a[c]) / alpha, 0, 255));
    best[k + 3] = round(alpha);
  }
  return best;
}
// Fit the two ends of the background gradient jointly. A median residual
// reduces the influence of foreground text and highlights on the colour fit.
function refineBackground(img, ref, layer, seed) {
  const sample = [];
  for (let i = 0; i < N; i += 3) {
    if (layer[i * 4 + 3] < 30) sample.push([3 * i, Math.floor(i / W) / (H - 1)]);
  }
  if (sample.length < 90) return seed;
  const result = seed.slice();
  for (const top of [true, false, true]) {
    const k = top ? 3 : 7, other = top ? 7 : 3;
    const points = sample.filter(([, t]) => top ? t < .5 : t >= .5);
    if (points.length < 40) continue;
    let min = Infinity;
    for (const opacity of [0, .12, .24, .36, .48]) {
      let score = opacity * points.length * 3;
      const color = [];
      for (let c = 0; c < 3; c++) {
        const diffs = points.map(([offset,t]) => {
          const a = top ? t : 1 - t;
          const bg = img[offset+c];
          const target = ref[offset+c] - bg - a*result[other+3]*(result[other+c]-bg);
          return target / (1-a) + opacity*bg;
        }).sort((a,b)=>a-b);
        const tone = opacity ? clamp(Math.round(diffs[diffs.length>>1]/opacity),0,255) : 0;
        color.push(tone);
        for (const d of diffs) score += Math.abs(d - tone * opacity);
      }
      if (score < min) {
        min = score;
        result.splice(k, 4, ...color, opacity);
      }
    }
  }
  return result;
}
// Estimate a bounded exposure change from the visible opaque subject. Leave
// lettering and the page background outside the exposure adjustment.
function exposure(layer, ref) {
  let gain = 0, cost = Infinity;
  for (const ratio of [0, -.08, .08, -.16, .16, -.24, .24]) {
    let sum = 0, count = 0;
    for (let i=0;i<N;i++) {
      if (layer[4*i+3]<230) continue;
      for (let c=0;c<3;c++) {
        sum+=Math.abs(Math.min(255,layer[4*i+c]*(1+ratio))-ref[3*i+c]);
        count++;
      }
    }
    if(count<180)return 0;
    const score=sum/count+Math.abs(ratio)*3;
    if(score<cost){gain=ratio;cost=score;}
  }
  return gain;
}
const out = "data/calibration";
fs.mkdirSync(out, { recursive: true });
async function calibrate(p, row) {
  const slug = row.slug,
    body = fs.readFileSync(
      ".next/server/app/templates/" + slug + ".html",
      "utf8",
    );
  let html = await p.evaluate(
    (s) =>
      new DOMParser()
        .parseFromString(s, "text/html")
        .querySelector('iframe[title="Editable website"]').srcdoc,
    body,
  );
  assert(html.includes("applyCorrection(q)"));
  html = html
    .replace(
      /<script crossorigin[^>]+><\/script>/,
      () => "<script>" + vendor + "</script>",
    )
    .replace("if (!reduce.matches) frame = requestAnimationFrame(draw);", "")
    .replace(
      "    draw(0);",
      "    window.pose=(q,keys)=>{target=q;reference.correction=keys;main.style.removeProperty('--scene-tint');lastPose=-1;visible=true;draw(0)};draw(0);",
    )
    .replace("alpha: true,", "alpha: true, preserveDrawingBuffer:true,");
  await p.goto("about:blank");
  await p.setContent(html);
  await p.addStyleTag({
    content: "*{transition:none!important;animation:none!important}",
  });
  await p.waitForFunction(() => !!window.pose);
  const webp = row.video
    ? null
    : Buffer.from(row.poster.split(",")[1], "base64");
  const count = webp ? (await sharp(webp).metadata()).pages : 0;
  const shot = async () => small(sharp(await p.screenshot({ type: "png" })));
  const report = [];
  for (let j = 0; j <= 12; j++) {
    const q = j / 12;
    const ref = await small(
      webp
        ? sharp(webp, { page: Math.round(q * (count - 1)) })
        : sharp("data/sceneSamples/" + slug + "-" + j + ".jpg"),
    );
    const info = await p.evaluate((q) => {
      window.pose(q, null);
      if (document.querySelector("main").style.getPropertyValue("--scene-tint"))
        throw Error("Baseline tint not cleared");
      const canvas = document.createElement("canvas"),
        g = canvas.getContext("2d"),
        mesh = document.querySelector("figure canvas"),
        r = mesh.getBoundingClientRect();
      canvas.width = 80;
      canvas.height = 45;
      const sx = 80 / innerWidth,
        sy = 45 / innerHeight;
      g.drawImage(mesh, r.left * sx, r.top * sy, r.width * sx, r.height * sy);
      return {
        data: canvas.toDataURL(),
        rect: [
          (r.left + r.width / 2) * sx,
          (r.top + r.height / 2) * sy,
          r.width * sx,
          r.height * sy,
        ],
      };
    }, q);
    const layer = await sharp(Buffer.from(info.data.split(",")[1], "base64"))
      .ensureAlpha()
      .raw()
      .toBuffer();
    const base = await shot(),
      before = loss(base, ref);
    let key = fit(base, ref, layer, info.rect);
    if (slug === "hissy" || slug === "rotunda") key.fill(0, 0, 3);
    let after = before,
      accepted = zero();
    for (const option of [
      key,
      key.slice(0, 3).concat(zero().slice(3)),
      [0, 0, 0, ...key.slice(3)],
    ]) {
      if (!option.some(Boolean)) continue;
      await p.evaluate(({ q, option }) => window.pose(q, [option, option]), {
        q,
        option,
      });
      const candidate = loss(await shot(), ref);
      if (candidate < after - 0.15) {
        accepted = option;
        after = candidate;
        break;
      }
      if (!key.slice(0, 3).some(Boolean) || !key.slice(3).some(Boolean)) break;
    }
    const gain=exposure(layer,ref);
    if(gain){
      const option=[...accepted,gain];
      await p.evaluate(({ q, option }) => window.pose(q, [option,option]),{q,option});
      const candidate=loss(await shot(),ref);
      if(candidate<after-.18){accepted=option;after=candidate;}
    }
    const refined = refineBackground(base, ref, layer, accepted);
    if (refined.some((value,i)=>value!==accepted[i])) {
      await p.evaluate(({q,option})=>window.pose(q,[option,option]),{q,option:refined});
      const candidate = loss(await shot(),ref);
      if (candidate < after - .18) {
        accepted = refined;
        after = candidate;
      }
    }
    report.push({ q: round(q), before, after, key: accepted });
  }
  fs.writeFileSync(out + "/" + slug + ".json", JSON.stringify(report));
  console.log(slug, report.filter((r) => r.before > r.after).length);
}
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const queue = rows.filter(
      (r) =>
        process.argv.length === 2 || process.argv.slice(2).includes(r.slug),
    );
    await Promise.all(
      Array.from({ length: process.env.SCENE_WORKERS === "1" ? 1 : 2 }, async () => {
        const p = await b.newPage({
          viewport: { width: 960, height: 540 },
          deviceScaleFactor: 1 / 3,
        });
        p.setDefaultTimeout(60000);
        p.on("pageerror", (e) => {
          process.exitCode = 1;
          console.error(e.message.slice(0, 100));
        });
        while (queue.length) {
          const r = queue.shift();
          try {
            await calibrate(p, r);
          } catch (e) {
            console.error("FAIL", r.slug, e.message.slice(0, 160));
            process.exitCode = 1;
          }
        }
      }),
    );
  } finally {
    await b.close();
  }
  if (!process.exitCode && process.argv.length === 2)
    require("./publish-calibration.cjs");
})();
