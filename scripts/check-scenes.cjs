const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
const base = process.env.SCROLLFLOW_TEST_URL || "http://127.0.0.1:3198";
const slugs = Object.keys(require("../src/lib/sceneLighting.json"));
async function check(b, slug) {
  const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  try {
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message.slice(0, 120)));
    p.on("console", (m) => {
      if (m.text().includes("Shader Error"))
        errors.push(m.text().slice(0, 120));
    });
    const r = await p.goto(base + "/templates/" + slug, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    assert(r.ok());
    const iframe = p.locator('iframe[title="Editable website"]');
    await iframe.scrollIntoViewIfNeeded();
    const f = iframe.contentFrame();
    const figure = f.locator("figure.ready").first();
    await figure.locator("canvas").first().waitFor({ state: "attached" });
    assert.equal(await f.locator("video").count(), 0);
    assert(
      await figure.evaluate((e) =>
        e.ownerDocument.documentElement.innerHTML.includes(
          "function lightScene(",
        ),
      ),
    );
    const frame = await (await iframe.elementHandle()).contentFrame();
    for (const q of slug === "sprig" ? [1 / 3, 2 / 3] : [0.25, 0.65]) {
      await frame.evaluate((q) => {
        const m = document.querySelector("main"),
          t = m.parentElement;
        scrollTo({
          top: t.offsetTop + (t.offsetHeight - m.offsetHeight) * q,
          behavior: "instant",
        });
      }, q);
      await frame.waitForFunction(
        (q) =>
          Math.abs(
            Number(document.querySelector("figure").dataset.progress) - q,
          ) < 0.009,
        q,
        { timeout: 15000 },
      );
    }
    assert.deepEqual(errors, []);
    console.log("PASS", slug);
  } finally {
    await p.close();
  }
}
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const queue =
      process.argv.length > 2 ? process.argv.slice(2) : slugs.slice();
    for (const s of queue) {
      try {
        await check(b, s);
      } catch (e) {
        console.log("FAIL", s, e.message.slice(0, 160));
        process.exitCode = 1;
      }
    }
  } finally {
    await b.close();
  }
})();
