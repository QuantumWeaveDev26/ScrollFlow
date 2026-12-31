import { createServer } from "node:http";
import { chromium } from "playwright-core";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
const dir = ".next/server/app/templates/";
const pages = readdirSync(dir).filter(
  (n) =>
    n.endsWith(".html") &&
    !existsSync("public/originals/" + n.replace(".html", ".json")),
);
assert.equal(pages.length, 51);
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await browser.newPage({ viewport: { width: 880, height: 540 } });
p.setDefaultTimeout(30000);
const runtimePath = "/vendor/three-160.min.js";
const server = createServer((req, res) => {
  if (req.url === runtimePath) {
    res.writeHead(200, {
      "Access-Control-Allow-Origin": "*",
      "Content-Type": "application/javascript",
    });
    res.end(readFileSync("public" + runtimePath));
  } else {
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end('<link rel="icon" href="data:,"><body></body>');
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
server.unref();
p.on("requestfailed", (req) =>
  console.log(
    "request failed",
    req.url().slice(0, 110),
    req.failure()?.errorText,
  ),
);
await p.goto(
  process.env.TEST_ORIGIN
    ? process.env.TEST_ORIGIN + "/robots.txt"
    : "http://127.0.0.1:" + server.address().port,
);
p.on("console", (message) => {
  if (message.type() === "error")
    console.log(
      "Chrome error",
      message.location().url.slice(0, 140),
      message.text().slice(0, 300),
    );
});
const errors = [];
p.on("request", (request) => {
  if (request.url().includes("three@0.160.0/build/three.min.js"))
    errors.push("unexpected CDN fallback");
});
p.on("pageerror", (e) => {
  console.log("page error", e.message);
  errors.push(e.message);
});
try {
  for (const file of pages) {
    const slug = file.slice(0, -5);
    if (process.argv.length > 2 && !process.argv.slice(2).includes(slug))
      continue;
    const html = process.env.TEST_ORIGIN
      ? await (
          await p.request.get(process.env.TEST_ORIGIN + "/templates/" + slug)
        ).text()
      : readFileSync(dir + file, "utf8");
    const doc = await p.evaluate(
      (s) =>
        new DOMParser()
          .parseFromString(s, "text/html")
          .querySelector('iframe[title="Editable website"]').srcdoc,
      html,
    );
    assert(!doc.includes("<video"));
    await p.setContent(
      '<iframe sandbox="allow-scripts" style="position:fixed;inset:0;border:0;width:100%;height:100%"></iframe>',
    );
    await p.locator("iframe").evaluate((f, doc) => (f.srcdoc = doc), doc);
    const frame = p.frames()[1];
    try {
      await frame.locator("figure.ready canvas").waitFor();
      if (process.env.CAPTURE)
        await p.screenshot({
          path: "public/scene-previews/" + slug + ".jpg",
          quality: 82,
        });
      await frame.evaluate(() =>
        scrollTo({ top: innerHeight * 0.91, behavior: "instant" }),
      );
      await frame.waitForFunction(
        () => Number(document.querySelector("figure").dataset.progress) > 0.25,
      );
      assert(
        await frame.evaluate(() => {
          const rect = document.querySelector("canvas").getBoundingClientRect();
          return rect.top < innerHeight && rect.bottom > innerHeight * 0.35;
        }),
      );
      await frame.waitForFunction(
        () => !!document.querySelector("main[data-step]"),
      );
      if (
        [
          "sprig",
          "windrose",
          "rotunda",
          "burger-stack",
          "energy-fibres",
        ].includes(slug)
      )
        await p.screenshot({ path: "data/check-" + slug + ".jpg" });
      for (const position of [0.5, 0.99]) {
        await frame.evaluate((percent) => {
          const main = document.querySelector("main"),
            track = main.parentElement;
          scrollTo({
            top:
              track.offsetTop +
              percent * (track.offsetHeight - main.offsetHeight),
            behavior: "instant",
          });
        }, position);
        await frame.waitForFunction(
          (percent) =>
            Math.abs(
              Number(document.querySelector("figure").dataset.progress) -
                percent,
            ) < 0.04,
          position,
        );
        if (process.env.CAPTURE) {
          await p.waitForTimeout(330);
          await p.screenshot({
            path:
              "data/motion-" +
              slug +
              "-" +
              (position === 0.5 ? "mid" : "end") +
              ".jpg",
            quality: 77,
          });
        }
      }
      await p.locator("iframe").evaluate((f) => (f.style.width = "390px"));
      assert(
        await frame.evaluate(() => document.documentElement.scrollWidth <= 391),
      );
      console.log("PASS", slug);
    } catch (e) {
      console.log("FAIL", slug, e.message.slice(0, 120));
      errors.push(slug);
    }
  }
  assert.deepEqual(errors, []);
} finally {
  server.close();
  await browser.close();
}
