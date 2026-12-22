import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { CatalogSection } from "@/components/CatalogSection";
import { UI_SCREENS, CATEGORY_FILTERS, LIBRARY_COUNTS } from "@/data/catalog";

export const metadata: Metadata = {
  title: "UI Screens — ScrollFlow",
  description:
    "30 production application screens across dashboards, finance, commerce, health, people, projects, property, and media.",
};

export default function UiScreensPage() {
  return (
    <SiteShell>
      <CatalogSection
        eyebrow={`${LIBRARY_COUNTS.ui} UI screens in the library`}
        title="The screen behind the landing page"
        description="Full app consoles, finance wallets, health trackers, and project roadmaps — ready to copy into your AI editor."
        kind="ui"
        items={UI_SCREENS}
        categories={CATEGORY_FILTERS.ui}
        showSort
        showSearch
      />
    </SiteShell>
  );
}
