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
        description="Choose Original motion for templates with working animation source. Rebuilt 3D designs use new models inspired by the references."
        kind="templates"
        items={TEMPLATES}
        categories={["Original motion","Rebuilt 3D", ...CATEGORY_FILTERS.templates]}
        showSort
        showSearch
        showStudioCard
      />
    </SiteShell>
  );
}
