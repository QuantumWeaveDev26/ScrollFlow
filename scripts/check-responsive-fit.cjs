const { chromium } = require("playwright-core"),
  fs = require("fs"),
  ts = require("typescript"),
  assert = require("assert");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    const code = fs
      .readFileSync("src/lib/siteTools.ts", "utf8")
      .split("const fit = `")[1]
      .split("`;")[0];
    assert(code.includes("sfFit"));
    await p.setContent(
      '<main><article><h1 style="width:300px">A difficult headline for small screens and narrow columns</h1></article></main><style>h1{font-size:78px}</style>' +
        code,
    );
    await p.waitForSelector("[data-sf-fit]");
    const size = await p
      .locator("h1")
      .evaluate((e) => getComputedStyle(e).fontSize);
    console.log(size);
    assert(parseFloat(size) < 78);
    await p.locator("h1").evaluate((e) => (e.textContent = "Hello"));
    await p.setViewportSize({ width: 1400, height: 850 });
    await p.waitForSelector("[data-sf-fit]", { state: "detached" });
    console.log("Reflow and reset passed");
  } finally {
    await b.close();
  }
})();
