import { SiteShell } from "@/components/SiteShell";
import { WebsiteBuilderClient } from "@/components/WebsiteBuilderClient";
import { TEMPLATES } from "@/data/catalog";

export const metadata = {
  title: "Website Builder — ScrollFlow",
  description:
    "Create, customize, preview, and export a complete responsive website directly inside ScrollFlow.",
};

export default function BuilderPage() {
  return (
    <SiteShell>
      <section style={{ padding: "52px 0 88px" }}>
        <div className="st-container" style={{ maxWidth: 1380 }}>
          <div style={{ maxWidth: 740, marginBottom: 28 }}>
            <div className="st-eyebrow">In-Website Studio</div>
            <h1 className="st-section-title" style={{ marginTop: 10 }}>
              Create a new website <span className="text-tide">right here.</span>
            </h1>
            <p className="st-lead" style={{ marginTop: 12 }}>
              Start from a preset, blank canvas, or any of the {TEMPLATES.length} ScrollFlow
              templates. Add sections, edit copy and colors live, save your
              project, and download a launch-ready <code>index.html</code> or{" "}
              <code>.tsx</code> file.
            </p>
          </div>

          <WebsiteBuilderClient />
        </div>
      </section>
    </SiteShell>
  );
}
