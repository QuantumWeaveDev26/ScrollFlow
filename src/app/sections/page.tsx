import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { CatalogSection } from "@/components/CatalogSection";
import { SECTIONS, CATEGORY_FILTERS, LIBRARY_COUNTS } from "@/data/catalog";

export const metadata: Metadata = {
  title: "Sections — Scrolltide",
  description:
    "41 modular page sections — editorial footers, atmospheric CTAs, feature grids, and studio contact bands.",
};

export default function SectionsPage() {
  return (
    <SiteShell>
      <CatalogSection
        eyebrow={`${LIBRARY_COUNTS.sections} Sections in the library`}
        title="Build a page a band at a time"
        description="Drop-in page bands engineered to keep your spacing, contrast, and typography cohesive from hero to footer."
        kind="sections"
        items={SECTIONS}
        categories={CATEGORY_FILTERS.sections}
        showSort
        showSearch
      />
    </SiteShell>
  );
}
