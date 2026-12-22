import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { CatalogSection } from "@/components/CatalogSection";
import { TEMPLATES, CATEGORY_FILTERS, LIBRARY_COUNTS } from "@/data/catalog";

export const metadata: Metadata = {
  title: "Templates — ScrollFlow",
  description:
    "Browse the full ScrollFlow library of scroll-driven website templates, 3D WebGL experiences, and hero sections.",
};

export default function TemplatesPage() {
  return (
    <SiteShell>
      <CatalogSection
        eyebrow={`${LIBRARY_COUNTS.templates} Templates in the library`}
        title="All website templates"
        description="Every template in the ScrollFlow library is open to preview, copy, and download with starter Next.js source code."
        kind="templates"
        items={TEMPLATES}
        categories={CATEGORY_FILTERS.templates}
        showSort
        showSearch
        showStudioCard
      />
    </SiteShell>
  );
}
