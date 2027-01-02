const { spawn } = require("node:child_process"),
  assert = require("node:assert/strict"),
  http = require("node:http");
const origin = "http://127.0.0.1:3227",
  mock = http.createServer(async (req, res) => {
    let buf = "";
    for await (const part of req) buf += part;
    const schema = JSON.parse(buf).response_format.schema;
    const plan = Object.fromEntries(
      schema.required.map((k) => [
        k,
        k === "scene"
          ? { sky: "sand", elements: ["sun", "star", "ridge", "tree"] }
          : k === "headline"
            ? schema.required.includes("service1")
              ? "Fresh goods"
              : "Create a website for Main Street"
            : k === "name"
              ? "Main Street"
              : k.startsWith("detail")
                ? "Distinct " + k
                : "Test",
      ]),
    );
    if (plan.service2 === "Test") plan.service2 = "Studio";
    if (plan.service3 === "Test") plan.service3 = "Consulting";
    if (buf.includes("review-fixture")) {
      const retry = JSON.parse(buf).messages.some((m) =>
        m.content.includes("Correct the following fields"),
      );
      if (!retry) {
        plan.detail1 = "Guaranteed 95% growth";
        plan.detail3 = plan.detail2;
      }
    }
    res.end(
      JSON.stringify({
        choices: [{ message: { content: JSON.stringify(plan) } }],
      }),
    );
  });
mock.listen(18488, "127.0.0.1", async () => {
  const server = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-p",
      "3227",
      "-H",
      "127.0.0.1",
    ],
    {
      env: {
        ...process.env,
        STUDIO_MODEL_URL: "http://127.0.0.1:18488",
        SCROLLFLOW_AI_KEY: "test",
        STUDIO_ORIGIN: origin,
      },
    },
  );
  try {
    await new Promise((r) => setTimeout(r, 3500));
    async function build(params) {
      const r = await fetch(origin + "/api/studio", {
        method: "POST",
        headers: { origin, "content-type": "application/json" },
        body: JSON.stringify({ prompt: "Bakery", ...params }),
      });
      assert.equal(r.status, 200);
      return (await r.json()).plan;
    }
    for (const [scope, n] of [
      ["intro", 5],
      ["services", 7],
      ["closing", 1],
      ["all", 14],
    ])
      assert.equal(
        Object.keys(await build({ scope, copyOnly: true })).length,
        n,
      );
    const plan = await build({
      copyOnly: true,
      brand: "Hearth",
      headline: "Daily bread",
    });
    assert.equal(plan.name, "Hearth");
    assert.equal(plan.headline, "Daily bread");
    const bakery = await build({
      copyOnly: true,
      prompt: "A website for a bakery with bread, pastries and cakes.",
    });
    assert.deepEqual(
      [bakery.service1, bakery.service2, bakery.service3],
      ["Bread", "Pastries", "Cakes"],
    );
    for (const prompt of [
      "A website for a bakery with forms, images and videos.",
      "A website for a bakery with bread, pastries and cakes. Write in Hindi.",
    ]) {
      assert.equal((await build({ copyOnly: true, prompt })).service1, "Test");
    }
    const business = await build({
      prompt:
        "Create a website for Main Street, a bakery with bread, pastries and cakes. Invite customers to enquire.",
    });
    assert.equal(business.headline, "Bread & Pastries");
    assert.equal(business.name, "Main Street");
    assert.equal(business.answer1, "Bread, Pastries, Cakes.");
    assert.deepEqual(
      await build({
        current: {},
        prompt: "Change only the intro to exactly Hello there",
      }),
      { intro: "Hello there" },
    );
    const reviewed = await build({ prompt: "review-fixture", copyOnly: true });
    assert.equal(reviewed.detail1, "Distinct detail1");
    assert.notEqual(reviewed.detail3, reviewed.detail2);
    const { scene } = await build({});
    assert.equal(scene.elements.length, 4);
    assert.equal(scene.elements[2].shape, "ridge");
    assert.equal(scene.elements[2].size, 65);
    console.log("PASS all scopes, fixed text and scene expansion");
  } finally {
    server.kill();
    mock.close();
  }
});
