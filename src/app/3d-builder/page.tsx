import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { ThreeDBuilderClient } from "@/components/ThreeDBuilderClient";
import {
  THREE_D_BUILDER_SITES,
  readThreeDDocs,
  readThreeDPrompt,
} from "@/data/threeDBuilder";

export const metadata = {
  title: "3D Website Builder (MIT) — ScrollFlow",
  description:
    "Eight finished open-source Three.js 3D websites with animated previews, live demos, verbatim build prompts, and the stage.js engine.",
};

export default function ThreeDBuilderPage() {
  const sites = THREE_D_BUILDER_SITES.map((s) => {
    const promptText = readThreeDPrompt(s.slug) || "";
    const promptKb = (promptText.length / 1024).toFixed(1);
    return { ...s, promptText, promptKb };
  });
  const docs = readThreeDDocs();

  return (
    <SiteShell>
      <section style={{ padding: "56px 0 96px" }}>
        <div className="st-container">
          <div style={{ maxWidth: 820 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginBottom: 14 }}>
              <span className="mono-tag">MIT Open Source · Three.js</span>
              <Link href="/skills" style={{ fontSize: 12.5, color: "var(--color-foam)" }}>
                ← All Skills
              </Link>
            </div>
            <h1 className="st-section-title">
              3D Website <span className="text-tide">Builder</span>
            </h1>
            <p className="st-lead" style={{ marginTop: 14 }}>
              Products that open up as you scroll, glass bottles that bend the page
              behind them, and a live 3D ocean you can ride. All 8 finished MIT
              designs with animated previews, live demos, full verbatim prompts, and{" "}
              <code>assets/stage.js</code>.
            </p>
          </div>

          <ThreeDBuilderClient sites={sites} docs={docs} />
        </div>
      </section>
    </SiteShell>
  );
}
