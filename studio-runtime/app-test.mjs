import { register, lifecycle } from "./release-flow.mjs";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { unzipSync } from "fflate";
import { writeFileSync, mkdirSync } from "node:fs";
const base = process.env.TEST_ORIGIN || "http://127.0.0.1:3141";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-gpu"],
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(60000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  if (process.env.TEST_RELEASES) await register(page, base);
  await page.goto(base + "/builder?mode=studio");
  await page.waitForLoadState("networkidle");
  await page
    .getByLabel("Website brief")
    .fill(
      "Build Field Notes, a project tracker app for a landscape design studio in Bengaluru. Show a sunrise over mountain ridges and trees. Use editorial typography.\nApp: Projects | Client, Deadline, Budget",
    );
  async function build(name) {
    const pending = page.waitForResponse(
      (r) =>
        r.url() === base + "/api/publish" ||
        (r.url() === base + "/api/studio" && !r.ok()),
      { timeout: 310000 },
    );
    await page.getByRole("button", { name }).click();
    const res = await pending;
    const data = await res.json();
    assert(res.ok(), JSON.stringify(data));
    assert(data.names.includes("app"));
    assert.equal(data.design.scores.length, 3);
    assert.equal(data.design.scores[0].metrics.length, 4);
    console.log(
      data.url,
      data.checks.length,
      data.design.requested,
      data.design.selected,
    );
    return data;
  }
  const google = await fetch(base + "/api/auth/google");
  const state = await google.json();
  assert.equal(typeof state.configured, "boolean");
  const denied = await fetch(base + "/api/auth/google", {
    method: "POST",
    headers: { Origin: base, "Content-Type": "application/json" },
    body: JSON.stringify({ email: "unverified@example.com" }),
  });
  assert([401, 403, 503].includes(denied.status));
  console.log(
    "Google client configured:",
    state.configured,
    "Unverified session rejected",
    denied.status,
  );
  const first = await build("Generate website");
  const result = await build("Auto redesign");
  assert.notEqual(result.design.requested, result.design.selected);
  const app = await browser.newPage();
  app.on("pageerror", (err) => errors.push(err.message));
  await app.goto(result.url + "/app.html");
  await app.getByLabel("Client").fill("Cedar");
  await app.getByLabel("Deadline").fill("2027-05-12");
  await app.getByLabel("Budget").fill("9000");
  await app.getByText("Add record", { exact: true }).click();
  await app.getByRole("heading", { name: "Cedar", exact: true }).waitFor();
  await app.reload();
  await app.getByText("Edit", { exact: true }).click();
  await app.getByLabel("Client").fill("Pine");
  await app.getByText("Save changes").click();
  await app.getByText("Complete", { exact: true }).click();
  await app.getByLabel("Status").selectOption("Open");
  assert.equal(await app.locator("#list article").count(), 0);
  await app.getByLabel("Status").selectOption("Done");
  await app.getByLabel("Search records").fill("pine");
  assert.equal(await app.locator("#list article").count(), 1);
  const download = app.waitForEvent("download");
  await app.getByText("Export JSON").click();
  assert.equal((await download).suggestedFilename(), "records.json");
  app.once("dialog", (d) => d.accept());
  await app.getByText("Delete", { exact: true }).click();
  await app.getByText(/0 shown · 0 total/).waitFor();
  await app.goto(result.url + "/index.html");
  assert(await app.locator("video").evaluate((v) => v.videoWidth > 0));
  const response = await fetch(base + "/api/publish?id=" + result.id);
  assert(response.ok);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const files = unzipSync(bytes);
  assert(files["public/workspace.js"]);
  assert(files["public/motion.webm"].length > 10000);
  const composition = JSON.parse(
    Buffer.from(files["public/composition.json"]).toString(),
  );
  assert(composition.elements.length >= 4);
  console.log(
    composition.sky,
    composition.elements.map((x) => x.shape),
  );
  assert(
    JSON.parse(
      Buffer.from(files["quality.json"]).toString(),
    ).interactions.includes("app persistence"),
  );
  if (process.env.TEST_RELEASES) await lifecycle(page, base, first, result);
  assert.deepEqual(errors, []);
  mkdirSync("data", { recursive: true });
  const name = base.startsWith("https") ? "live-app" : "local-app";
  writeFileSync("data/" + name + ".zip", bytes);
  writeFileSync("data/" + name + ".png", files["public/cover.png"]);
  console.log(
    "PASS app CRUD, persistence, filters, export, generated art, motion and redesign",
    first.url,
    result.url,
  );
} finally {
  await browser.close();
}
