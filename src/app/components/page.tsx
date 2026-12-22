import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { CatalogSection } from "@/components/CatalogSection";
import { COMPONENTS, CATEGORY_FILTERS, LIBRARY_COUNTS } from "@/data/catalog";

export const metadata: Metadata = {
  title: "Components — Scrolltide",
  description:
    "159 interactive buttons, navbars, cards, inputs, loaders, and 3D micro-components ready to drop into your site.",
};

export default function ComponentsPage() {
  return (
    <SiteShell>
      <CatalogSection
        eyebrow={`${LIBRARY_COUNTS.components} Components in the library`}
        title="One piece at a time"
        description="Not every build needs a whole page. A button that reacts properly, a globe that spins under the cursor — one prompt, one piece, dropped into what you are already building."
        kind="components"
        items={COMPONENTS}
        categories={CATEGORY_FILTERS.components}
        showSort
        showSearch
      />
    </SiteShell>
  );
}
