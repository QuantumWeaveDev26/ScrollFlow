const ts = require("typescript"),
  assert = require("node:assert/strict"),
  fs = require("fs"),
  sharp = require("sharp"),
  http = require("node:http");
const env = {};
let signedIn = false,
  allowed = true;
const service = http.createServer(async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = JSON.parse(Buffer.concat(chunks));
  assert.equal(req.headers.authorization, "Bearer local-test");
  assert.equal(body.model, "test-image");
  assert.equal(body.prompt.includes("private-notes"), false);
  const encoded = await sharp({
    create: { width: 650, height: 650, channels: 3, background: "#ffeedd" },
  })
    .png()
    .toBuffer();
  res.end(
    JSON.stringify({
      data: [
        {
          b64_json: body.prompt.endsWith("invalid")
            ? "bad"
            : encoded.toString("base64"),
        },
      ],
    }),
  );
});
const mod = {};
new Function(
  "exports",
  "require",
  "process",
  ts.transpile(fs.readFileSync("src/app/api/product-photo/route.ts", "utf8"), {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    esModuleInterop: true,
  }),
)(
  mod,
  (name) =>
    name === "sharp"
      ? sharp
      : {
          owner: async () => (signedIn ? "test" : null),
          studioAllowed: () => true,
          takeSlot: () => allowed,
        },
  { env },
);
const post = (description) =>
  mod.POST(
    new Request("http://localhost/api/product-photo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description, notes: "private-notes" }),
    }),
  );
service.listen(0, "127.0.0.1", async () => {
  try {
    assert.equal((await post("jar")).status, 503);
    Object.assign(env, {
      PRODUCT_PHOTO_URL: "http://127.0.0.1:" + service.address().port,
      PRODUCT_PHOTO_KEY: "local-test",
      PRODUCT_PHOTO_MODEL: "test-image",
    });
    assert.equal((await post("jar")).status, 401);
    signedIn = true;
    assert.equal((await post("")).status, 400);
    assert.equal((await post("invalid")).status, 502);
    const { photo } = await (await post("jar")).json();
    assert.match(photo, /^data:image\/webp;base64,/);
    assert(photo.length < 15501);
    assert.equal(
      (await sharp(Buffer.from(photo.split(",")[1], "base64")).metadata())
        .width,
      480,
    );
    allowed = false;
    assert.equal((await post("jar")).status, 429);
    console.log("Photo endpoint contract passed");
  } finally {
    service.close();
  }
});
