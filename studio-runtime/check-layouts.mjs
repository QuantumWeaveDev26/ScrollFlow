import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pages } from "./pages.mjs";
import { mesh } from "./art.mjs";
const shapes = mesh(808);
assert(shapes.faces.flat().every((i) => shapes.vertices[i]));
for (const layout of ["grid", "editorial", "center", "orbit"]) {
  const dir = mkdtempSync(join(tmpdir(), "sf-"));
  const site = {
    siteName: "<b>Brand</b>",
    theme: { bgColor: "#ffffff", accentColor: "#ffffff" },
    layout,
    sections: [{ type: "hero", heading: "<script>alert(1)</script>" }],
    products: [],
  };
  const keys = pages(site, dir);
  assert.deepEqual(keys, ["index", "about", "contact"]);
  const html = readFileSync(dir + "/index.html", "utf8");
  assert(!html.includes("<script>alert"));
  assert(html.includes('class="' + layout + '"'));
  assert(readFileSync(dir + "/site.css", "utf8").includes("--button:#000000"));
  assert.throws(() =>
    pages({ ...site, products: [{ name: "test", price: -1 }] }, dir),
  );
}
console.log(
  "PASS: four layout modes, escaped copy, color fallback, page selection, mesh indices and invalid prices",
);

import { linkForOrder } from "./pay.mjs";
process.env.RAZORPAY_KEY_ID = "fixture";
process.env.RAZORPAY_KEY_SECRET = "fixture";
const checkout = await linkForOrder(
  "fixture-order",
  790,
  async (url, options) => {
    assert.equal(JSON.parse(options.body).amount, 79000);
    assert.equal(JSON.parse(options.body).reference_id, "fixture-order");
    return Response.json({
      short_url: "https://example.test/checkout",
      id: "plink_fixture",
    });
  },
);
assert.equal(checkout.linkId, "plink_fixture");
await assert.rejects(
  linkForOrder(
    "fixture-order",
    790,
    async () => new Response(null, { status: 503 }),
  ),
);
console.log(
  "PASS: simulated Razorpay link creation, amount conversion and failure",
);
