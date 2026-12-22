import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";

export const metadata: Metadata = {
  title: "Terms & Conditions — Scrolltide",
};

const SECTIONS = [
  {
    title: "1. Who we are",
    body: "Scrolltide is a curated library of scroll-driven website templates, interactive components, GPU shaders, page sections, UI screens, and AI rebuild prompts designed for modern builders and agencies.",
  },
  {
    title: "2. What is included",
    body: "You receive access to engineered rebuild prompts, starter React/Next.js source code, the Prompt to Motion companion guide, and the Scrolltide MCP server endpoint.",
  },
  {
    title: "3. License — personal and client use",
    body: "You may use websites, components, shaders, and interfaces built from Scrolltide prompts and source files across unlimited personal and client projects. You may not repackage or redistribute the raw prompt library itself as a competing template or prompt directory.",
  },
  {
    title: "4. Accounts",
    body: "You are responsible for keeping your account credentials secure and for activity performed under your account.",
  },
  {
    title: "5. No warranty",
    body: "All prompts, starter code, and documentation are provided 'as is'. Always review and test generated code before shipping to production.",
  },
  {
    title: "6. Changes",
    body: "We may update these terms as the library evolves. Continued use of the site indicates acceptance of the updated terms.",
  },
  {
    title: "7. Contact",
    body: "Questions about licensing or terms can be sent anytime to support@scrolltide.co.",
  },
];

export default function TermsPage() {
  return (
    <SiteShell>
      <article style={{ padding: "76px 0 112px" }}>
        <div className="st-container" style={{ maxWidth: 760 }}>
          <div className="st-eyebrow">Legal · Updated October 4, 2026</div>
          <h1 className="st-section-title" style={{ marginTop: 12, marginBottom: 36 }}>
            Terms &amp; Conditions
          </h1>
          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            {SECTIONS.map((s) => (
              <section key={s.title}>
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: 21, fontWeight: 700, marginBottom: 8 }}>
                  {s.title}
                </h2>
                <p style={{ fontSize: 15.5, lineHeight: 1.75, color: "var(--color-mist)" }}>
                  {s.body}
                </p>
              </section>
            ))}
          </div>
        </div>
      </article>
    </SiteShell>
  );
}
