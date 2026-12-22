import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { CatalogSection } from "@/components/CatalogSection";
import { SHADERS, CATEGORY_FILTERS, LIBRARY_COUNTS } from "@/data/catalog";

export const metadata: Metadata = {
  title: "Shaders — Scrolltide",
  description:
    "277 GPU shader backgrounds — glass drops, smoke ribbons, ASCII raymarching, paper canyons, dawn rays, and particle galaxies.",
};

export default function ShadersPage() {
  return (
    <SiteShell>
      <CatalogSection
        eyebrow={`${LIBRARY_COUNTS.shaders} Shaders in the library`}
        title="Motion behind everything"
        description="Animated backgrounds that run on the GPU — glass, aurora, smoke, ASCII, paper, and particles. Click any shader to preview live motion and copy its rebuild prompt."
        kind="shaders"
        items={SHADERS}
        categories={CATEGORY_FILTERS.shaders}
        showSort
        showSearch
      />
    </SiteShell>
  );
}
