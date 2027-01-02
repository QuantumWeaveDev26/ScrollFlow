// Run against the local studio on port 3215. --live creates a synthetic account,
// saves a project, briefly publishes a QA website, submits a booking and pauses it.
// Requires the configured AI service. No external message or payment is sent.
const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  crypto = require("node:crypto");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const base = process.argv.includes("--live")
      ? "https://scrollflow.srv1871828.hstgr.cloud"
      : "http://127.0.0.1:3215";
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
    });
    p.setDefaultTimeout(65000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
    const email = "sf-test-" + crypto.randomUUID() + "@example.invalid";
    const api = p.request;
    let generated = 0;
    p.on("request", (r) => {
      if (r.url().endsWith("/api/studio") && r.postDataJSON()?.prompt)
        generated++;
    });
    await p.goto(base + "/builder");
    await p.getByLabel("Business name").fill("River Studio");
    await p
      .getByLabel("What do you offer?")
      .fill(
        "We are a design agency offering brand strategy for local businesses.",
      );
    await p.getByLabel("Customer contact email").fill(email);
    await p.getByText("Book appointments", { exact: true }).click();
    await p.getByText("Create my preview", { exact: false }).first().click();
    await p.getByText(/refresh and resume/).waitFor();
    await p.reload();
    await p.getByText("Resume my preview", { exact: false }).first().click();
    await p.waitForURL("**/templates/**", { timeout: 180000 });
    const title = p.locator("#site-headline");
    await p.getByText("Try another design with your words").waitFor();
    assert.equal(generated, 1);
    console.log("Queue resume passed");
    await p.getByText("Click to edit text", { exact: true }).click();
    await p
      .getByRole("button", { name: "Edit Main headline", exact: true })
      .click();
    await p.waitForFunction(
      () => document.activeElement?.id === "site-headline",
    );
    await p.getByText("Finish selecting text", { exact: true }).click();
    const previous = await title.inputValue();
    await p
      .getByLabel("What would you like to change?")
      .fill("Change the headline to Design for everyone");
    await p.getByText("Apply changes", { exact: true }).click();
    assert.equal(await title.inputValue(), "Design for everyone");
    await p.getByRole("button", { name: "Undo", exact: true }).click();
    assert.equal(await title.inputValue(), previous);
    await p.getByRole("button", { name: "Redo", exact: true }).click();
    assert.equal(await title.inputValue(), "Design for everyone");
    console.log("Select, edit, undo and redo passed");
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
    await p.getByText("Photos, animation & section order").click();
    await p.getByLabel("Scroll length").selectOption("long");
    await p.getByLabel("Move highlight 1 down").click();
    await p
      .locator("input[type=file]")
      .setInputFiles("public/scene-previews/ora.jpg");
    await p
      .frameLocator('iframe[title="Editable website"]')
      .locator(".sf-product.lit canvas")
      .waitFor({ state: "attached" });
    console.log("Product viewer passed");
    await p.getByText("Customer enquiries & WhatsApp").click();
    await p.getByLabel("WhatsApp number").fill("12025550123");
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
      await p.locator(".sf-product.lit canvas").waitFor({ state: "attached" });
      assert.equal(
        await p.locator(".sf-message").getAttribute("href"),
        "https://wa.me/12025550123",
      );
      assert.equal(await p.locator('meta[property="og:title"]').count(), 1);
      assert.equal(
        await p.locator('script[type="application/ld+json"]').count(),
        1,
      );
      await p.getByText("Request an appointment", { exact: true }).click();
      await p.getByLabel("Your email").fill(email);
      await p
        .getByLabel("Preferred day")
        .fill(new Date(Date.now() + 86400000 * 5).toISOString().slice(0, 10));
      await p.getByLabel("Preferred time").fill("11 am IST");
      await p.getByLabel("How can we help?").fill("Test studio consultation");
      await p.getByRole("button", { name: "Request an appointment" }).click();
      await p.getByText("Request received").waitFor();
      const inbox = await (
        await api.get(base + "/api/releases?site=" + site)
      ).json();
      assert.equal(inbox.inbox[0].kind, "appointment");
      assert(inbox.activity.views > 0 && inbox.activity.leads === 1);
      console.log(
        "WhatsApp link, SEO, booking request, inbox and analytics passed",
      );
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
        assert.deepEqual(errors, []);
      }
    }
  } finally {
    await b.close();
  }
})();
