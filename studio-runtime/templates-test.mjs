import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { register } from "./release-flow.mjs";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-gpu"],
});
const base = process.env.TEST_ORIGIN || "http://127.0.0.1:3142";
const p = await browser.newPage();
p.setDefaultTimeout(50000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
const btn = (name) => p.getByRole("button", { name, exact: true });
const go = async (route) => {
  const response = await p.goto(base + route, {
    waitUntil: "domcontentloaded",
  });
  assert.equal(response.status(), 200);
};
let site;
try {
  await register(p, base);
  await go("/builder");
  const cards = p.locator('a.st-card[href*="/templates/"]');
  await cards.first().waitFor();
  console.log("templates", await cards.count());
  assert.equal(await cards.count(), 66);
  const sprig = p.locator('a.st-card[href*="/templates/sprig"]');
  await sprig.scrollIntoViewIfNeeded();
  const initial = await sprig.locator("iframe").getAttribute("srcdoc");
  await sprig.click();
  const frame = p.locator('iframe[title="Editable website"]');
  await frame.waitFor();
  assert.equal(initial, await frame.getAttribute("srcdoc"));
  assert(initial.includes("/previews/sprig.mp4"));
  const film = p.getByRole("checkbox", {name: /Include template video/});
  await film.uncheck();
  assert(!(await frame.getAttribute("srcdoc")).includes("<video"));
  await film.check();
  await p
    .getByLabel("Write with AI")
    .fill(
      "Write web copy for Willow, a family florist in Mysuru offering flowers for weddings and events.",
    );
  if (!process.env.SKIP_AI) {
    const response = p.waitForResponse((r) => r.url().endsWith("/api/studio"), {
      timeout: 230000,
    });
    await btn("Write website copy").click();
    const ai = await response;
    assert(ai.ok(), String(ai.status()));
    await p.getByText(/Copy updated/).waitFor();
    assert.notEqual(
      await p.getByLabel("Hero headline").inputValue(),
      "Rhubarb",
    );
    console.log("AI copy passed");
  }
  const title = "Bloom <fresh> & bright";
  await p.getByLabel("Hero headline").fill(title);
  await p.getByLabel("Contact email").fill("qa@example.invalid");
  await p.getByText("Highlights & closing text").click();
  await p.getByLabel("First description").fill("Custom bouquets");
  const html = await frame.getAttribute("srcdoc");
  assert(html.includes("Bloom &lt;fresh&gt; &amp; bright"));
  assert.equal(
    html.split("<style>")[1].split("</style>")[0],
    initial.split("<style>")[1].split("</style>")[0],
  );
  const dl = p.waitForEvent("download");
  await btn("Download HTML").click();
  assert.equal(readFileSync(await (await dl).path(), "utf8"), html);
  const save = p.waitForResponse((r) =>
    r.url().endsWith("/api/custom-templates"),
  );
  await btn("Save draft").click();
  const id = (await (await save).json()).edit.id;
  await go("/templates/sprig?edit=" + id);
  await p.waitForFunction(() =>
    document
      .querySelector('iframe[title="Editable website"]')
      ?.srcdoc.includes("Custom bouquets"),
  );
  assert.equal(await frame.getAttribute("srcdoc"), html);
  await btn("Prepare for publishing").click();
  await p.getByText(/Build saved/).waitFor();
  p.once("dialog", (d) => d.accept());
  const publish = p.waitForResponse(
    (r) => r.url().endsWith("/api/releases") && r.request().method() === "POST",
  );
  await btn("Publish website").first().click();
  site = (await (await publish).json()).site;
  const live = await browser.newPage();
  await live.goto(base + "/api/sites/" + site + "/index.html");
  assert.equal(await live.locator("h1").innerText(), title);
  await live.locator("#film video").scrollIntoViewIfNeeded();
  await live.waitForFunction(() => document.querySelector("video")?.currentTime > 0.2);
  console.log("Published template video plays");
  assert.equal(
    await live.locator("main").evaluate((el) => getComputedStyle(el).display),
    "grid",
  );
  assert.equal(
    await (
      await p.request.get(base + "/api/sites/" + site + "/index.html")
    ).text(),
    html,
  );
  for (const width of [390, 768, 1440]) {
    await live.setViewportSize({ width, height: 850 });
    assert(
      await live.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
  }
  await live.close();
  console.log(
    "PASS gallery/editor/export/draft/public HTML parity, mobile/tablet/desktop",
  );
  await go("/mcp");
  assert.equal(await p.locator("footer .newsletter-band").count(), 0);
  assert.equal(await p.locator(".editable-strip a").count(), 20);
  await go("/faq");
  assert.equal(
    await p.locator("footer .newsletter-band a").getAttribute("href"),
    "https://hybridai.in/",
  );
  await go("/contact");
  assert.equal(
    await p
      .locator('footer a[href="/terms"],footer a[href="/privacy"]')
      .count(),
    0,
  );
  assert.equal(
    await p.locator('a[href="mailto:team.brandmint@gmail.com"]').count(),
    2,
  );
  assert.equal(
    await p
      .locator("footer .social-row a")
      .evaluateAll((as) =>
        as.every((a) => a.href.toLowerCase().includes("brandmint")),
      ),
    true,
  );
  if (!base.startsWith("https")) {
    for (const [key, v] of Object.entries({
      name: "Test",
      email: "qa@example.invalid",
      type: "Studio",
      goal: "Design & layout",
    }))
      await p.fill("#c-" + key, v);
    await btn("Send request").click();
    const draft = await p.getByText(/Reopen email/).getAttribute("href");
    assert(
      draft.startsWith("mailto:team.brandmint@gmail.com?") &&
        decodeURIComponent(draft).includes("Design & layout"),
    );
  }
  console.log("PASS footer, AI Campus, BrandMint links and contact");
  for (const [route, names] of [
    ["ui", ["Tell", "Kopje", "Couloir"]],
    ["sections", ["Bento Capabilities", "Studio Brief Split"]],
  ]) {
    await go("/" + route);
    for (const name of names) {
      await p
        .locator("button.st-card")
        .filter({ hasText: name })
        .first()
        .click();
      const f = p.frameLocator('iframe[title="' + name + ' live demo"]');
      await f.locator("main").waitFor()
      await f.locator("body").evaluate(el=>el.ownerDocument.readyState==="complete"||new Promise(resolve=>el.ownerDocument.defaultView.addEventListener("load",()=>resolve(true),{once:true})))
      if (name === "Tell") {
        await f.locator("select").selectOption({ index: 1 });
        assert.equal(await f.locator("strong").first().innerText(), "$96,170");
      }
      if (name === "Kopje") {
        await f.getByRole("button", { name: "Alert" }).click();
        assert.equal(await f.locator(".node:visible").count(), 2);
      }
      if (name === "Couloir") {
        await f.locator("button").last().press("Enter");
        await f.getByRole("heading",{name:"New navigation"}).waitFor();
        assert.equal(await f.locator("h2").innerText(), "New navigation");
      }
      if (name === "Bento Capabilities") await f.locator("button").click();
      if (name === "Studio Brief Split") {
        await f.locator("input").fill("QA");
        await f.locator("textarea").fill("New site");
        await f.locator("button").click();
        assert((await f.locator("output").innerText()).includes("New site"));
      }
      await btn("Close preview").click();
      console.log("PASS", name);
    }
  }
  await go("/templates/hot-sauce");
  await btn("Edit original MotionSites design ↗").click();
  await p
    .getByLabel(/Headline ·/)
    .first()
    .fill("Nova");
  await btn("Update original preview").click();
  assert(
    (
      await p
        .locator('iframe[title="Original template preview"]')
        .getAttribute("srcdoc")
    ).includes("Nova"),
  );
  assert.deepEqual(errors, []);
  console.log("PASS original source edit");
  writeFileSync("data/template-sample.html", html);
} finally {
  if (site) {
    const off = await p.request.post(base + "/api/releases", {
      headers: { Origin: base },
      data: { action: "pause", site },
    });
    console.log("QA offline", off.status());
  }
  await browser.close();
}
