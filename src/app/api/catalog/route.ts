import { NextResponse } from "next/server";
import {
  ALL_CATALOG_ITEMS,
  getCatalogByKind,
  type CatalogKind,
} from "@/data/catalog";

const VALID_KINDS: CatalogKind[] = [
  "templates",
  "components",
  "shaders",
  "sections",
  "ui",
];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const kind = searchParams.get("kind") as CatalogKind | null;
  const category = searchParams.get("category")?.trim().toLowerCase();
  const q = searchParams.get("q")?.trim().toLowerCase();
  const limitParam = searchParams.get("limit");
  const limit = limitParam ? Number(limitParam) : null;

  let items =
    kind && VALID_KINDS.includes(kind)
      ? getCatalogByKind(kind)
      : ALL_CATALOG_ITEMS;

  if (category && category !== "all") {
    items = items.filter((i) => i.category.toLowerCase() === category);
  }
  if (q) {
    items = items.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  return NextResponse.json({
    total: items.length,
    items:
      limit && Number.isFinite(limit)
        ? items.slice(0, Math.min(Math.max(limit, 1), 500))
        : items,
  });
}
