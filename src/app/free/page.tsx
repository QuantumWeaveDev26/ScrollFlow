import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { CatalogSection } from "@/components/CatalogSection";
import { TEMPLATES, LIBRARY_COUNTS } from "@/data/catalog";

export const metadata: Metadata = {
  title: "Starter Templates — ScrollFlow",
  description:
    "Explore the 11 signature ScrollFlow starter templates including Étale, Heliotrope, saanjh, Otis, SELENE, and NAÏADE.",
};

export default function FreeTemplatesPage() {
  const starterItems = TEMPLATES.filter((t) => t.isStarter);
  return (
    <SiteShell>
      <CatalogSection
        eyebrow={`${starterItems.length} Signature starter templates`}
        title="Start with our showcase builds"
        description="Hand-picked scroll-driven films, raw WebGL2 heroes, and interactive editorial experiments — open to copy and launch immediately."
        kind="templates"
        items={starterItems}
        categories={["All", "3D Website", "Hero Section", "Landing Page", "Portfolio", "Ecommerce", "Background"]}
        showSearch
        footerCtaLabel={`Browse all ${LIBRARY_COUNTS.templates} templates →`}
        footerCtaHref="/templates"
      />
    </SiteShell>
  );
}
