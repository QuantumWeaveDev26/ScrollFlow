import { readFile } from "node:fs/promises";
import path from "node:path";
import type { CatalogItem } from "@/data/catalog";
import type { Original } from "./original";
export async function readOriginal(
  item: CatalogItem,
): Promise<Original | undefined> {
  if (!item.githubUrl || item.isCinematic) return;
  return JSON.parse(
    await readFile(
      path.join(process.cwd(), "public", "originals", item.slug + ".json"),
      "utf8",
    ),
  );
}
