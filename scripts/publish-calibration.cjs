// Apply only complete calibration runs. Keep the review measurements local.
const fs = require("node:fs"),
  assert = require("node:assert/strict");
const tracks = require("../src/lib/sceneTracks.json");
const keys = {},
  summary = [];
const average = (values) => values.reduce((a, b) => a + b, 0) / values.length;
for (const slug of Object.keys(tracks)) {
  if (slug === "sprig") continue;
  const data = JSON.parse(
    fs.readFileSync("data/calibration/" + slug + ".json"),
  );
  assert.equal(data.length, 13);
  for (const [i, row] of data.entries()) {
    assert(
      Math.abs(row.q - i / 12) < 0.0001 &&
        Number.isFinite(row.before) &&
        row.after >= 0 &&
        row.after <= row.before,
    );
    assert([11,12].includes(row.key.length) && row.key.every(Number.isFinite));
    assert(Math.abs(row.key[11] ?? 0) <= .24);
    assert(
      Math.abs(row.key[0]) <= 0.05 &&
        Math.abs(row.key[1]) <= 0.04 &&
        Math.abs(row.key[2]) <= 0.06,
    );
    for (const k of [3, 7]) {
      assert(row.key[k + 3] >= 0 && row.key[k + 3] <= 0.48);
      assert(row.key.slice(k, k + 3).every((n) => n >= 0 && n <= 255));
    }
  }
  keys[slug] = data.map((r) => r.key);
  summary.push({
    slug,
    before: average(data.map((r) => r.before)),
    after: average(data.map((r) => r.after)),
    changed: data.filter((r) => r.after < r.before).length,
    camera: data.filter((r) => r.key.slice(0, 3).some(Boolean)).length,
    frames: data.map(({ before, after }) => [before, after]),
  });
}
assert(summary.length > 0);
const target = "src/lib/sceneCorrections.json";
fs.writeFileSync(
  target + ".tmp",
  JSON.stringify(keys, null, 1).replace(
    /\[\s+(-?[.0-9]+,(?:\s+-?[.0-9]+,)*\s+-?[.0-9]+)\s+\]/g,
    (_, r) => "[" + r.replace(/\s+/g, "") + "]",
  ) + "\n",
);
fs.renameSync(target + ".tmp", target);
fs.writeFileSync("data/calibration-summary.json", JSON.stringify(summary));
const before = average(summary.map((r) => r.before)),
  after = average(summary.map((r) => r.after)),
  count = summary.reduce((n, r) => n + r.changed, 0);
console.log({
  before,
  after,
  change: 100 * (1 - after / before),
  count,
  camera: summary.reduce((n, r) => n + r.camera, 0),
  templates: summary.length,
});
