const fs = require("fs"),
  sharp = require("sharp"),
  path = "src/lib/subjectMaterials.json",
  all = JSON.parse(fs.readFileSync(path));
(async () => {
  const h = all.heliotrope;
  const skins = [];
  for (const j of [3, 6, 11, 0]) {
    const pixels = await sharp("data/lighting/heliotrope-" + j + "-ref.png")
      .removeAlpha()
      .raw()
      .toBuffer();
    const buf = Buffer.alloc(113 * 162 * 3);
    const rows = h.parts[0][1];
    const silhouette =
      j === 11 || j === 0
        ? rows.map((r) => r.slice(1))
        : j === 6
          ? [
              [131, 167],
              [117, 189],
              [112, 195],
              [117, 204],
              [118, 209],
              [112, 215],
              [118, 219],
              [134, 222],
              [147, 226],
              [145, 220],
              [139, 202],
              [132, 180],
            ]
          : [
              [139, 166],
              [119, 184],
              [109, 198],
              [110, 205],
              [111, 207],
              [114, 210],
              [123, 215],
              [134, 219],
              [148, 229],
              [143, 221],
              [137, 205],
              [131, 177],
            ];
    for (let y = 0; y < 162; y++) {
      const i = rows.findIndex((r) => r[0] > y + 17),
        a = rows[i - 1],
        b = rows[i],
        t = (y + 17 - a[0]) / (b[0] - a[0]);
      const left = a[1] * (1 - t) + b[1] * t,
        right = a[2] * (1 - t) + b[2] * t;
      const l = silhouette[i - 1][0] * (1 - t) + silhouette[i][0] * t,
        r = silhouette[i - 1][1] * (1 - t) + silhouette[i][1] * t;
      for (let x = 0; x < 113; x++) {
        const u = Math.min(1, Math.max(0, (x + 105 - left) / (right - left)));
        const at = 3 * ((y + 17) * 320 + Math.round(l + 1 + (r - l - 2) * u));
        pixels.copy(buf, 3 * (y * 113 + x), at, at + 3);
      }
    }
    skins.push(
      (
        await sharp(buf, { raw: { width: 113, height: 162, channels: 3 } })
          .webp({ quality: 95 })
          .toBuffer()
      ).toString("base64"),
    );
  }
  h.marble = skins;
  fs.writeFileSync(path, JSON.stringify(all, null, 1) + "\n");
})();
