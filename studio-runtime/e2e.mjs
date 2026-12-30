import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { unzipSync } from "fflate";
import { DatabaseSync } from "node:sqlite";
import { fork, execFileSync } from "node:child_process";
import { once } from "node:events";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-gpu", "--disable-background-timer-throttling"],
});
let child;
try {
  const page = await browser.newPage();
  const base = process.env.TEST_ORIGIN || "http://127.0.0.1:3141";
  const errors = [];
  if (process.env.REPLAY_PLAN)
    await page.route("**/api/studio", (route) =>
      JSON.parse(route.request().postData()).current
        ? route.continue()
        : route.fulfill({
            contentType: "application/json",
            body: readFileSync("data/test-plan.json", "utf8"),
          }),
    );
  page.on("response", async (r) => {
    if (
      r.url().endsWith("/api/studio") &&
      r.ok() &&
      !JSON.parse(r.request().postData()).current
    )
      writeFileSync("data/test-plan.json", await r.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  page.setDefaultTimeout(60000);
  async function run(brief, action) {
    await page.getByLabel("Website brief").fill(brief);
    const report = page.waitForResponse(
      (r) =>
        r.url() === base + "/api/publish" ||
        (r.url() === base + "/api/studio" && !r.ok()),
      { timeout: 260000 },
    );
    await page.getByRole("button", { name: action }).click();
    const result = await (await report).json();
    console.log(JSON.stringify(result));
    assert(result.url);
    await page.getByText("Open website", { exact: false }).waitFor();
    return result;
  }
  let result;
  if (process.argv[2])
    result = JSON.parse(
      readFileSync("data/sites/" + process.argv[2] + "/report.json"),
    );
  else {
    await page.goto(base + "/builder?mode=studio");
    await page.waitForLoadState("networkidle");
    result = await run(
      "Build Nila Bakery in Mysuru. Include a FAQ, services and story. Use an editorial layout. Email hello@nila.example.\nProducts: Sourdough ₹120, Cake ₹500",
      "Generate website",
    );
    assert(result.names.includes("shop"));
    result = await run(
      "Hide about page; use grid layout; Products: Cake ₹550; Form: Event request | Name, Date",
      "Apply changes",
    );
    assert(!result.names.includes("about"));
    result = await run(
      "Change only the headline to exactly Fresh bread for Mysuru",
      "Apply changes",
    );
    assert(
      (await (await fetch(result.url + "/index.html")).text()).includes(
        "Fresh bread for Mysuru",
      ),
    );
  }
  const live = await browser.newPage();
  await live.goto(result.url + "/contact.html");
  await live.getByLabel("Email").fill("studio-test@example.com");
  await live.getByLabel("Message").fill("ScrollFlow QA");
  await live.getByText("Send message").click();
  await live.getByText(/Message received/).waitFor();
  await live.goto(result.url + "/request.html");
  await live.getByLabel("Email").fill("request@example.com");
  await live.getByLabel("Name").fill("Test");
  await live.getByLabel("Date").fill("2027-04-12");
  await live.getByText("Submit request").click();
  await live.getByText(/Request received/).waitFor();
  await live.close();
  const zip = await fetch(base + "/api/publish?id=" + result.id);
  assert(zip.ok);
  const files = unzipSync(new Uint8Array(await zip.arrayBuffer()));
  const folder = "data/sites/" + result.id + "/unpacked";
  for (const [name, bytes] of Object.entries(files)) {
    assert(
      /^[a-zA-Z0-9./-]+$/.test(name) &&
        !name.includes("..") &&
        !name.startsWith("/"),
    );
    mkdirSync(folder + "/public", { recursive: true });
    writeFileSync(folder + "/" + name, bytes);
  }
  assert(files["public/motion.webm"].length > 10000);
  assert(files["public/model.obj"].length > 10000);
  async function start() {
    child = fork(folder + "/server.mjs", [], {
      env: { PORT: "0", SystemRoot: process.env.SystemRoot },
    });
    return (await once(child, "message"))[0];
  }
  const url = await start();
  const visit = async (path) => page.goto(url + "/" + path + ".html");
  await visit("contact");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Message").fill("Local test");
  await page.getByText("Send message").click();
  await page.getByText(/Message received/).waitFor();
  await visit("shop");
  await page.getByRole("spinbutton").first().fill("2");
  await page.getByRole("spinbutton").last().fill("1");
  await page.getByLabel("Email").fill("test@example.com");
  console.log(await page.locator("#total").textContent());
  await page.getByText("Place order").click();
  await page.getByText(/Order received/).waitFor();
  for (const cart of [
    [-1, 2],
    [100, 1],
    [1.5, 1],
    [0, 0],
  ]) {
    const r = await fetch(url + "/order", {
      method: "POST",
      headers: { origin: url, "content-type": "application/json" },
      body: JSON.stringify({ cart, email: "test@example.com" }),
    });
    assert.equal(r.status, 400);
  }
  assert.equal((await fetch(url + "/records/site.sqlite")).status, 404);
  child.kill();
  await once(child, "exit");
  await start();
  const db = new DatabaseSync(folder + "/records/site.sqlite", {
    readOnly: true,
  });
  const saved = db
    .prepare("select kind,total from requests order by rowid")
    .all();
  console.log(saved);
  assert.equal(saved.length, 2);
  assert.equal(saved[1].total, 790);
  db.close();
  assert.equal(
    JSON.parse(
      execFileSync(process.execPath, [folder + "/records.mjs"], {
        encoding: "utf8",
      }),
    ).length,
    2,
  );
  assert(files["start.cmd"]);
  assert(files["public/faq.html"]);
  assert(!files["public/about.html"]);
  assert.deepEqual(errors, []);
  console.log("PASS", result.id);
} finally {
  child?.kill();
  await browser.close();
}
