const fs = require("node:fs"),
  sharp = require("sharp"),
  { chromium } = require("playwright-core");
const rows = process.argv[2] && process.argv[2] !== "base"
    ? Object.keys(require("../src/lib/sceneLighting.json")).map(slug => ({slug}))
    : [{ slug: "sprig" }, ...require("../data/scenes.json")],
  vendor = fs.readFileSync("public/vendor/three-160.min.js", "utf8");
const dir = "data/lighting",
  mode = process.argv[2] || "base";
fs.mkdirSync(dir, { recursive: true });
async function run(p, { slug, video, poster }) {
  const sprig = slug === "sprig";
  const source = fs.readFileSync(
    ".next/server/app/templates/" + slug + ".html",
    "utf8",
  );
  let html = await p.evaluate(
    (s) =>
      new DOMParser()
        .parseFromString(s, "text/html")
        .querySelector('iframe[title="Editable website"]').srcdoc,
    source,
  );
  html = html.replace(
    /<script crossorigin[^>]+><\/script>/,
    () => "<script>" + vendor + "</script>",
  );
  if (sprig)
    html = html
      .replaceAll("requestAnimationFrame(frame);", "")
      .replace(
        "let last = -100;",
        "window.pose=q=>{window.fixed=q;draw(1.12+12*q)};let last=-100;",
      )
      .replace(
        "scrollY / (document.documentElement.scrollHeight - innerHeight),",
        "window.fixed,",
      );
  else
    html = html
      .replace("if (!reduce.matches) frame = requestAnimationFrame(draw);", "")
      .replace(
        "    draw(0);",
        "    window.pose=q=>{target=q;visible=true;draw(0)};draw(0);",
      );
  if (mode === "materialProbe" || mode === "materialBase") {
    const factor = mode === "materialProbe" ? .64 : 1;
    html = html.replace(/const balance=[^;]+;/, "const balance=Array(13).fill([" + [factor,factor,factor] + "]);");
    if (!html.includes("const balance=Array(13)")) throw Error("Missing material control");
  }
  if (mode === "shapeTrial") {
    if (!html.includes("const subjectKeys=")) throw Error("Missing subject controller");
    html = html.replace(/const subjectKeys=[^;]+;/, "const subjectKeys=window.trialKeys=[];");
  }
  await p.goto("about:blank");
  await p.setContent(html, { waitUntil: "domcontentloaded" });
  await p.addStyleTag({
    content: "*{transition:none!important;animation:none!important}",
  });
  await p.waitForFunction(() => !!window.pose);
  if (mode === "preview") {
    await p.evaluate(() => window.pose(0));
    await p.screenshot({
      path: "public/scene-previews/" + slug + ".jpg",
      quality: 89,
    });
    console.log("OK", slug);
    return;
  }
  const webp =
      mode !== "base" || sprig || video ? null : Buffer.from(poster.split(",")[1], "base64"),
    count = webp ? (await sharp(webp).metadata()).pages : 0;
  for (let j = 0; j <= 12; j++) {
    const file = dir + "/" + slug + "-" + j,
      q = j / 12;
    if (mode === "base")
      await (
        webp
          ? sharp(webp, { page: Math.round(q * (count - 1)) })
          : sharp(
              sprig
                ? "data/frame" + (4 + j * 4) + ".jpg"
                : "data/sceneSamples/" + slug + "-" + j + ".jpg",
            )
      )
        .resize(320, 180, { fit: "fill" })
        .png()
        .toFile(file + "-ref.png");
    const trials = mode === "shapeTrial"
      ? Object.entries(require("./shapeTrials.json"))
      : [[mode, null]];
    for (const [stage, values] of trials) {
      const got = await p.evaluate(({ q, values }) => {
        if (values) window.trialKeys.splice(0, 13, ...Array(13).fill(values));
        window.pose(q);
        return Number(document.querySelector("figure").dataset.progress);
      }, { q, values });
      if (!(Math.abs(got - q) < 0.002))
        throw Error("wrong position " + got + " expected " + q);
      await p.screenshot({ path: file + "-" + stage + ".png" });
    }
  }
  console.log("OK", slug);
}
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const queue = rows.filter(
      (r) => process.argv.length <= 3 || process.argv.slice(3).includes(r.slug),
    );
    await Promise.all(
      [0, 1].map(async () => {
        const p = await b.newPage({
          viewport: { width: 960, height: 540 },
          deviceScaleFactor: mode === "preview" ? 1 : 1 / 3,
        });
        p.setDefaultTimeout(60000);
        while (queue.length) {
          const r = queue.shift();
          try {
            await run(p, r);
          } catch (e) {
            console.error("FAIL", r.slug, e.message.slice(0, 150));
            process.exitCode = 1;
          }
        }
      }),
    );
  } finally {
    await b.close();
  }
})();
