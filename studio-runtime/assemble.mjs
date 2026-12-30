import { exercise } from "./interactions.mjs";
import { redesign } from "./redesign.mjs";
import { chromium } from "playwright-core";
import { zipSync } from "fflate";
import {
  mkdirSync,
  writeFileSync,
  copyFileSync,
  readFileSync,
  readdirSync,
  appendFileSync,
} from "node:fs";
import { fork } from "node:child_process";
import { randomUUID, createHash } from "node:crypto";
import { pages } from "./pages.mjs";
import { mesh, render } from "./art.mjs";
import { once } from "node:events";
const id = randomUUID();
const root = "data/sites/" + id,
  dir = root + "/public";
let input = "";
for await (const part of process.stdin) input += part;
const project = JSON.parse(input);
mkdirSync(dir, { recursive: true });
const names = pages(project, dir);
if (project.app)
  copyFileSync("studio-runtime/workspace.js", dir + "/workspace.js");
copyFileSync("studio-runtime/pay.mjs", root + "/pay.mjs");
copyFileSync("studio-runtime/server.mjs", root + "/server.mjs");
copyFileSync("studio-runtime/site.js", dir + "/site.js");
writeFileSync(
  root + "/products.json",
  JSON.stringify(
    project.hiddenPages?.includes("shop") ? [] : project.products || [],
  ),
);
writeFileSync(
  root + "/start.cmd",
  '@echo off\r\ncd /d "%~dp0"\r\nnode server.mjs\r\npause\r\n',
);
writeFileSync(
  root + "/records.mjs",
  `import { DatabaseSync } from 'node:sqlite';
import {fileURLToPath} from 'node:url';
const db = new DatabaseSync(fileURLToPath(new URL('./records/site.sqlite',import.meta.url)),{readOnly:true});
console.log(JSON.stringify(db.prepare('SELECT requests.*,payment_links.link_id FROM requests LEFT JOIN payment_links ON requests.id=payment_links.order_id ORDER BY requests.rowid DESC LIMIT 100').all(),null,2));
db.close();
`,
);

writeFileSync(
  root + "/Dockerfile",
  'FROM node:24-alpine\nWORKDIR /app\nCOPY --chown=node:node public ./public\nCOPY server.mjs pay.mjs products.json ./\nRUN mkdir records && chown node:node records\nUSER node\nEXPOSE 8080\nCMD ["node","server.mjs"]\n',
);
writeFileSync(
  root + "/compose.yaml",
  'services:\n  website:\n    build: .\n    environment:\n      PUBLIC_SITE: ${PUBLIC_SITE:-http://127.0.0.1:8080}\n    ports:\n      - "127.0.0.1:8080:8080"\n    volumes:\n      - records:/app/records\nvolumes:\n  records:\n',
);
writeFileSync(
  root + "/README.md",
  "Run node server.mjs with Node 22.14+ and open http://127.0.0.1:8080 or use docker compose up --build. Set PUBLIC_SITE to the canonical HTTPS origin behind a trusted reverse proxy. Run node records.mjs to review the last 100 requests privately. Back up records/site.sqlite. Orders are unpaid by default. To enable hosted checkout set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET on the server. Verify payment by order reference in your merchant dashboard before fulfillment. Never trust a redirect as proof of payment. Review content and add abuse protection before external use.",
);
const seed = createHash("sha256")
  .update(project.siteName + project.theme.accentColor)
  .digest()
  .readUInt32BE();
const shape = mesh(
  seed,
  project.art === "loaf" ||
    /bakery|sourdough|bread|boulangerie/i.test(
      project.siteName + " " + project.tagline,
    ),
  project.art,
);
writeFileSync(
  dir + "/model.obj",
  shape.vertices
    .map((v) => "v " + v.join(" "))
    .concat(shape.faces.map((f) => "f " + f.map((i) => i + 1).join(" ")))
    .join("\n"),
);
const browser = await chromium.launch({
  ...(process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH }
    : { channel: "chrome" }),
  headless: true,
  args: ["--disable-gpu"],
});
let child;
try {
  const painter = await browser.newPage();
  const media = await painter.evaluate(render, {
    ...shape,
    hue: seed % 360,
    scene: project.scene,
  });
  if (project.scene)
    writeFileSync(dir + "/composition.json", JSON.stringify(project.scene));
  for (const [name, base64] of Object.entries(media))
    writeFileSync(
      dir + "/" + (name === "png" ? "cover.png" : "motion.webm"),
      Buffer.from(base64, "base64"),
    );
  await painter.close();
  const page = await browser.newPage({ reducedMotion: "reduce" });
  child = fork(root + "/server.mjs", [], {
    detached: true,
    stdio: ["ignore", "ignore", "ignore", "ipc"],
    env: { PORT: "0", PREVIEW: "1", SystemRoot: process.env.SystemRoot },
  });
  const [url] = await once(child, "message", {
    signal: AbortSignal.timeout(10000),
  });
  child.disconnect();
  child.unref();
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("response", (res) => {
    if (res.status() >= 400) errors.push(res.url());
  });
  const design = await redesign(
    page,
    url,
    project.layout || "center",
    project.redesign === true,
  );
  if (design.selected !== project.layout)
    pages({ ...project, layout: design.selected }, dir);
  if (design.compact)
    appendFileSync(
      dir + "/site.css",
      "\n.hero h1{font-size:clamp(36px,5vw,74px);overflow-wrap:anywhere} .hero{gap:24px}",
    );
  appendFileSync(
    dir + "/site.css",
    "\n#editor{margin-bottom:22px} #list .row{gap:8px;margin-top:18px} #list button{padding:10px 14px} #list h2{font-size:28px} select{font:inherit;padding:10px;border-radius:8px} #summary,#notice{margin:18px 0}",
  );
  const checks = [];
  let repaired = false;
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const name of names) {
      await page.goto(url + "/" + name + ".html");
      const audit = () =>
        page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth > innerWidth + 1,
          title: document.querySelectorAll("h1").length === 1,
          images: [...document.images].every((img) => img.naturalWidth > 0),
          links: [...document.links].map((a) => a.pathname.slice(1, -5)),
          video:
            !document.querySelector("video") ||
            document.querySelector("video").videoWidth > 0,
        }));
      let result = await audit();
      if (result.overflow && !repaired) {
        appendFileSync(
          dir + "/site.css",
          "\n*{min-width:0;overflow-wrap:anywhere} .hero{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)} button,.button{max-width:100%}",
        );
        repaired = true;
        await page.reload();
        result = await audit();
      }
      if (
        result.overflow ||
        !result.title ||
        !result.images ||
        !result.video ||
        result.links.some((key) => !names.includes(key))
      )
        throw Error(
          "Check failed: " + name + " " + width + JSON.stringify(result),
        );
      if (name === "index")
        await page
          .screenshot({
            timeout: 8000,
            path: root + "/preview-" + width + ".png",
            fullPage: true,
          })
          .catch(async () => {
            const session = await page.context().newCDPSession(page);
            const image = await session.send("Page.captureScreenshot", {
              format: "png",
              fromSurface: true,
            });
            writeFileSync(
              root + "/preview-" + width + ".png",
              Buffer.from(image.data, "base64"),
            );
            await session.detach();
          });
      checks.push(name + " " + width);
    }
  }
  const interactions = await exercise(page, url, names);
  if (errors.length) throw Error(errors.join(","));
  const files = {};
  for (const name of readdirSync(dir))
    files["public/" + name] = readFileSync(dir + "/" + name);
  for (const name of [
    "server.mjs",
    "pay.mjs",
    "products.json",
    "Dockerfile",
    "compose.yaml",
    "README.md",
    "start.cmd",
    "records.mjs",
  ])
    files[name] = readFileSync(root + "/" + name);
  files["quality.json"] = Buffer.from(
    JSON.stringify({ design, checks, repaired, interactions }, null, 2),
  );
  writeFileSync(root + "/site.zip", zipSync(files, { level: 1 }));
  const report = { id, url, names, checks, repaired, design, interactions };
  writeFileSync(root + "/report.json", JSON.stringify(report));
  if (process.env.STUDIO_ORIGIN) child.kill();
  console.log(JSON.stringify(report));
} catch (err) {
  child?.kill();
  throw err;
} finally {
  await browser.close();
}
