// Each build uses an isolated browser context. Intercept writes before they reach SQLite.
export async function exercise(page, url, names) {
  const checked = [];
  for (const name of ["contact", "request", "shop", "app"]) {
    if (!names.includes(name)) continue;
    await page.goto(url + "/" + name + ".html");
    const form = page.locator("form");
    if (await form.evaluate((f) => f.checkValidity()))
      throw Error("Required fields missing on " + name);
    await form.evaluate((f) => {
      for (const el of f.querySelectorAll("input, textarea")) {
        el.value =
          {
            date: "2030-05-12",
            time: "10:00",
            number: "1",
            email: "qa@example.invalid",
          }[el.type] || "Sample";
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });
    const submit = form.locator("button").first();
    if (name === "app") {
      await submit.click({ timeout: 3000 });
      await page.reload();
      await page.locator("#list article").waitFor({ timeout: 3000 });
      checked.push("app persistence");
      continue;
    }
    const endpoint = url + "/" + (name === "shop" ? "order" : "contact");
    let valid = false;
    await page.route(endpoint, async (route) => {
      const body = route.request().postDataJSON();
      valid =
        body.email === "qa@example.invalid" &&
        (name === "shop" ? body.cart.every((v) => v === 1) : !!body.details);
      await route.fulfill({ json: { id: "test-only" } });
    });
    await submit.click({ timeout: 3000 });
    await page
      .locator("output")
      .filter({ hasText: "test-onl" })
      .waitFor({ timeout: 3500 });
    await page.unroute(endpoint);
    if (!valid) throw Error("Invalid submission on " + name);
    checked.push(name + " form");
  }
  return checked;
}
