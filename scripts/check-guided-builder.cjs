// Run against a local test server on 3198 with SCROLLFLOW_AI_KEY set. Creates a test account and pauses its release.
const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  crypto = require("node:crypto");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const base = "http://127.0.0.1:3198";
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
    });
    p.setDefaultTimeout(20000);
    p.on("pageerror", (e) =>
      console.log("Browser error", e.message.slice(0, 160)),
    );
    const email = "sf-test-" + crypto.randomUUID() + "@example.invalid";
    await p.route("**/api/studio", (r) =>
      r.fulfill({ json: { plan: { name: "test", headline: "Fresh drinks" } } }),
    );
    await p.goto(base + "/builder");
    await p.getByLabel("Business name").fill("River Studio");
    await p
      .getByLabel("What do you offer?")
      .fill(
        "We are a design agency offering brand strategy for local businesses.",
      );
    await p.getByLabel("Customer contact email").fill(email);
    await p.getByText("Get enquiries", { exact: true }).click();
    await p.getByText("Create my preview", { exact: false }).first().click();
    await p.waitForURL("**/templates/**", { timeout: 180000 });
    const title = p.locator("#site-headline");
    await p.getByText("Try another design with your words").waitFor();
    await title.fill("Design for everyone");
    await p.reload();
    await p.waitForFunction(
      () =>
        document.querySelector("#site-headline")?.value ===
        "Design for everyone",
    );
    console.log("Autosave passed");
    const prev = p.url();
    await p
      .getByText("Try another design with your words")
      .locator("..")
      .locator("button:enabled")
      .first()
      .click();
    await p.waitForURL((url) => url.href !== prev);
    await p.waitForFunction(
      () =>
        document.querySelector("#site-headline")?.value ===
        "Design for everyone",
    );
    assert.equal(
      await p.locator("#site-brandTitle").inputValue(),
      "River Studio",
    );
    console.log("Design switch", p.url().split("?")[0]);
    await p.getByText("Sign in to continue publishing").click();
    await p.waitForURL("**/login?resume=*");
    await p.getByText("Create an account", { exact: true }).click();
    await p.getByPlaceholder("Jane Doe").fill("ScrollFlow QA");
    await p.locator("input[type=email]").fill(email);
    await p
      .locator("input[type=password]")
      .fill(crypto.randomBytes(24).toString("hex"));
    await p.locator("button[type=submit]").click();
    await p.waitForURL("**/templates/**#publish-step");
    await p.waitForFunction(
      () =>
        document.querySelector("#site-headline")?.value ===
        "Design for everyone",
    );
    console.log("Account handoff passed");
    const save = p.waitForResponse(
      (r) =>
        r.url().endsWith("/api/custom-templates") &&
        r.request().method() === "POST",
    );
    await p.getByText("Save draft", { exact: true }).click();
    assert((await save).ok());
    console.log("Save OK");
    const built = p.waitForResponse((r) =>
      r.url().endsWith("/api/template-build"),
    );
    await p.getByText("Next → Review & publish").click();
    const resp = await built;
    assert(resp.ok(), (await resp.text()).slice(0, 120));
    await p.getByText("Publish website", { exact: true }).first().waitFor();
    console.log("Review passed");
    let site;
    const post = async (data) => {
      const r = await p.request.post(base + "/api/releases", {
        headers: { origin: base },
        data,
      });
      assert(r.ok());
      return r.json();
    };
    try {
      site = (await post({ action: "publish", build: (await resp.json()).id }))
        .site;
      await p.goto(base + "/api/sites/" + site + "/index.html", {
        waitUntil: "domcontentloaded",
      });
      await p
        .locator("figure.ready canvas")
        .first()
        .waitFor({ state: "attached" });
      assert(
        (await p.locator("h1").first().textContent()).includes(
          "Design for everyone",
        ),
      );
      console.log("Published 3D page OK");
    } finally {
      if (site) {
        await post({ action: "pause", site });
        assert.equal(
          (
            await p.request.get(base + "/api/sites/" + site + "/index.html")
          ).status(),
          404,
        );
        console.log("Paused OK");
      }
    }
  } finally {
    await b.close();
  }
})();
