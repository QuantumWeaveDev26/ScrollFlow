import type { CatalogItem } from "@/data/catalog";
import { defaults, type Copy } from "./templateSite";
export type Original = { fields: [string, string][]; chunks: string[] };
const brand: Record<string, number> = {
  "barbershop-walk-in": 1,
  "alpine-tower-ride": -1,
  "auvane-hearing-aids": -1,
  "future-fashion": -1,
  "glass-ornaments": -1,
  "chaverse-tea-house": -1,
};
export function bindings(item: CatalogItem, source: Original) {
  const find = (tag: string) =>
    source.fields.findIndex(([name]) => name === tag);
  const slots: Record<string, number> = {
    brandTitle: brand[item.slug] ?? 0,
    headline: find("h1"),
    subtitle: find("p"),
  };
  if (item.slug === "hot-sauce") slots.primaryCta = 7;
  return source.fields.map(
    (_, i) => Object.keys(slots).find((k) => slots[k] === i) ?? "text" + i,
  );
}
export function originalCopy(item: CatalogItem, source?: Original) {
  const copy = defaults(item);
  if (source)
    bindings(item, source).forEach((k, i) => {
      copy[k] = source.fields[i][1];
    });
  return copy;
}
const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const literal = (s: string) =>
  JSON.stringify(s)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026");
export function renderOriginal(
  item: CatalogItem,
  source: Original,
  copy: Copy,
) {
  const keys = bindings(item, source);
  const values = keys.map((k, i) => copy[k] ?? source.fields[i][1]);
  const initial = originalCopy(item, source);
  const chunks = [...source.chunks];
  // This design also paints its headline onto a WebGL plane and a cylinder texture.
  if (item.slug === "hot-sauce") {
    const word = values[8].trim().toUpperCase() || "SOLAR";
    const words = values[9].trim().split(/\s+/);
    const mid = Math.ceil(words.length / 2);
    const lines = [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
    for (let i = 0; i < chunks.length; i++) {
      let s = chunks[i];
      if (word !== "SOLAR") {
        const start = s.indexOf("{ // FLARE label");
        const end = s.indexOf(
          "labelMat = new THREE.MeshStandardMaterial",
          start,
        );
        if (start >= 0 && end > start) {
          const draw = s
            .slice(start, end)
            .replaceAll("labelTex[1]", "labelTex[0]")
            .replace("labelTex[0] = lab;", "")
            .replaceAll("'FLARE'", () => literal(word));
          s =
            s.slice(0, end) +
            draw +
            s.slice(end).replace("alphaMap: lab,", "alphaMap: labelTex[0],");
        }
        s = s.replace("word:'SOLAR'", () => "word:" + literal(word));
      }
      if (word !== "SOLAR") {
        s = s.replace(
          "Solar is our signature",
          () =>
            values[8].trim().replace(/[^a-zA-Z0-9 -]/g, "") +
            " is our signature",
        );
      }
      if (values[9] !== source.fields[9][1])
        s = s.replace(
          /copy:\['Bright heat[^\n]+?\]/,
          () => "copy:[" + lines.map(literal).join(",") + "]",
        );
      chunks[i] = s;
    }
  }
  if (
    copy.brandTitle !== initial.brandTitle ||
    copy.headline !== initial.headline
  )
    chunks[0] = chunks[0].replace(
      /<title>[^<]*<\/title>/i,
      () =>
        "<title>" +
        escape(copy.brandTitle + " · " + copy.headline) +
        "</title>",
    );
  return chunks.map((s, i) => s + escape(values[i] ?? "")).join("");
}
