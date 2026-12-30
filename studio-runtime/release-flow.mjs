import assert from "node:assert/strict";
export async function register(page, base) {
  const response = await page.request.post(base + "/api/auth/register", {
    data: {
      name: "ScrollFlow QA",
      email: crypto.randomUUID() + "@example.invalid",
      password: crypto.randomUUID(),
    },
  });
  assert(response.ok());
  assert.equal((await page.request.get(base + "/api/releases")).status(), 200);
}
export async function lifecycle(page, base, first, result) {
  const button = (name) =>
    page.getByRole("button", { name, exact: true }).first();
  const snapshot = async (site) =>
    (await page.request.get(base + "/api/releases?site=" + site)).json();
  const choose = async (name) => {
    page.once("dialog", (d) => d.accept());
    const wait = page.waitForResponse(
      (r) =>
        r.url().includes("/api/releases?site=") &&
        r.request().method() === "GET",
    );
    await button(name).click();
    assert((await wait).ok());
  };
  await page.getByText("Publish & manage websites", { exact: true }).click();
  await choose("Publish website");
  const site = await page.getByLabel("Publishing destination").inputValue();
  assert(site.startsWith("live-"));
  const url = base + "/api/sites/" + site;
  try {
    assert.equal((await snapshot(site)).sites[0].current, result.id);
    const visitor = await page.context().browser().newPage();
    const welcome = await visitor.goto(url + "/index.html");
    assert.equal(welcome.headers()["x-robots-tag"], "index, follow");
    assert.equal(
      await visitor.locator("body").getAttribute("class"),
      result.design.selected,
    );
    await visitor.goto(url + "/contact.html");
    await visitor.getByLabel("Email").fill("visitor@example.invalid");
    await visitor.getByLabel("Message").fill("Release QA sample");
    await visitor.getByRole("button", { name: "Send message" }).click();
    await visitor
      .locator("output")
      .filter({ hasText: "Message received" })
      .waitFor();
    assert.equal(
      (await visitor.request.get(base + "/api/releases?site=" + site)).status(),
      401,
    );
    if (!base.startsWith("https")) {
      await register(visitor, base);
      assert.equal(
        (
          await visitor.request.get(base + "/api/releases?site=" + site)
        ).status(),
        404,
      );
      for (const payload of [
        { action: "publish", build: first.id },
        { action: "pause", site },
      ])
        assert.equal(
          (
            await visitor.request.post(base + "/api/releases", {
              headers: { Origin: base },
              data: payload,
            })
          ).status(),
          404,
        );
    }
    await visitor.close();
    await button("Refresh inbox").click();
    await page.getByText(/visitor@example.invalid/).click();
    await page.getByText("Release QA sample").waitFor();
    await choose("Publish update");
    assert.equal((await snapshot(site)).sites[0].current, first.id);
    await choose("Restore version");
    const state = await snapshot(site);
    assert.equal(state.sites[0].current, result.id);
    assert.equal(state.inbox.length, 1);
    assert.equal(state.versions.length, 2);
    await choose("Take offline");
    assert.equal((await page.request.get(url + "/index.html")).status(), 404);
    console.log(
      "PASS publish, visitor form, private inbox, update, rollback, offline",
    );
  } finally {
    await page.request.post(base + "/api/releases", {
      headers: { Origin: base },
      data: { action: "pause", site },
    });
  }
}
