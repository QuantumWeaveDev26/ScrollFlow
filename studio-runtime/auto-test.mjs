import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const origin = process.env.TEST_ORIGIN;
const production = "https://scrollflow.srv1871828.hstgr.cloud";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-gpu"],
});
try {
  const page = await browser.newPage();
  const read = async (path) => {
    const res = await page.request.get(origin + path);
    assert.equal(res.status(), 200);
    return res.text();
  };
  const robots = await read("/robots.txt");
  assert(
    robots.includes("Sitemap: " + production + "/sitemap.xml") &&
      !robots.includes("localhost"),
  );
  const urls = [
    ...(await read("/sitemap.xml")).matchAll(/<loc>(.*?)<\/loc>/g),
  ].map((m) => m[1]);
  assert(
    urls.length >= 86 && urls.every((u) => new URL(u).origin === production),
  );
  console.log("PASS robots and", urls.length, "sitemap URLs");
  await page.goto(origin + "/builder");
  await page.waitForLoadState("networkidle");
  await page
    .locator("[name=brief]")
    .fill(
      "A Bengaluru architecture studio offering residential design and renovations.",
    );
  await page.getByText(/Keep my exact wording/).click();
  await page.locator("[name=headline]").fill("Light & space");
  await page.locator("[name=brandTitle]").fill("Field Studio");
  await page.locator("[name=primaryCta]").fill("Book a visit");
  await page.locator("[name=contactEmail]").fill("qa@example.invalid");
  await page.getByRole("button", { name: /Build my website/ }).click();
  await page
    .waitForURL("**/templates/*?draft=*", { timeout: 220000 })
    .catch(async () => {
      if (!page.url().includes("?draft="))
        throw Error(
          await page.locator("form [role=status]").first().innerText(),
        );
    });
  await page.getByText(/after checking 3 layout/).waitFor();
  for (const [label, value] of [
    ["Hero headline", "Light & space"],
    ["Brand name", "Field Studio"],
    ["Primary button", "Book a visit"],
    ["Contact email", "qa@example.invalid"],
  ])
    assert.equal(
      await page.getByLabel(label, { exact: true }).inputValue(),
      value,
    );
  console.log(
    "PASS automated selection and locked wording",
    new URL(page.url()).pathname,
  );
} finally {
  await browser.close();
}
