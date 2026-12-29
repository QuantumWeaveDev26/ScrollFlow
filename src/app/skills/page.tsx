import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { LIBRARY_COUNTS } from "@/data/catalog";

export const metadata = {
  title: "Skills Hub — ScrollFlow",
  description:
    "Explore all open-source MIT AI website builder skills bundled inside ScrollFlow: 3D Website Builder, Cinematic Scroll, and Walk-In Websites.",
};

const SKILLS = [
  {
    badge: "MIT · 8 3D Sites",
    title: "3D Website Builder",
    href: "/3d-builder",
    repo: "https://github.com/Motionsites-AI/3d-website-builder",
    description:
      "Products that open up as you scroll, refractive glass bottles, live particle labs, and a playable 3D ocean — includes SKILL.md, craft.md, models.md, and stage.js.",
    highlights: ["Big Wave Rider", "Hot Sauce", "Auvane Hearing Aids", "Blood Lab"],
  },
  {
    badge: "MIT · 10 Film Sites",
    title: "Cinematic Scroll",
    href: "/cinematic-scroll",
    repo: "https://github.com/Motionsites-AI/cinematic-scroll",
    description:
      "Scroll-driven film storytelling where every pixel tracks your scroll wheel forward and in reverse — includes SKILL.md, craft.md, media.md, and scrub.js.",
    highlights: ["Emberbun", "Ambrel", "Coffee Spiral", "Stride"],
  },
  {
    badge: "MIT · 7 Walk-In Sites",
    title: "Walk-In Websites",
    href: "/walk-in",
    repo: "https://github.com/Motionsites-AI/walk-in-skill",
    description:
      "Websites people walk straight into: Paris bakeries, climbing gyms, tea houses, barbershops, and alpine towers — with interactive switches, minimaps, and verbatim prompts.",
    highlights: ["Bakery Tour", "Climbing Gym", "Ghost Gallery", "Alpine Tower Ride"],
  },
];

export default function SkillsPage() {
  return (
    <SiteShell>
      <section style={{ padding: "64px 0 96px" }}>
        <div className="st-container">
          <div style={{ maxWidth: 780 }}>
            <div className="st-eyebrow">Open-Source MIT Skills</div>
            <h1 className="st-section-title" style={{ marginTop: 10 }}>
              Every ScrollFlow <span className="text-tide">AI Skill</span> in one place
            </h1>
            <p className="st-lead" style={{ marginTop: 14 }}>
              25 full MIT open-source designs with verbatim build prompts, animated
              previews, and production engines — usable directly in the{" "}
              <Link href="/builder" style={{ color: "var(--color-foam)" }}>
                Website Builder
              </Link>{" "}
              or via <Link href="/mcp" style={{ color: "var(--color-foam)" }}>MCP</Link>{" "}
              ({LIBRARY_COUNTS.total} total library items).
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: 20,
              marginTop: 40,
            }}
          >
            {SKILLS.map((skill) => (
              <div
                key={skill.href}
                className="form-card"
                style={{
                  padding: 28,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 20,
                }}
              >
                <div>
                  <span className="mono-tag">{skill.badge}</span>
                  <h2
                    className="font-display"
                    style={{ fontSize: 26, fontWeight: 800, marginTop: 14 }}
                  >
                    {skill.title}
                  </h2>
                  <p
                    style={{
                      fontSize: 14.5,
                      color: "var(--color-mist)",
                      lineHeight: 1.65,
                      marginTop: 10,
                    }}
                  >
                    {skill.description}
                  </p>
                  <div className="tag-row" style={{ marginTop: 16 }}>
                    {skill.highlights.map((h) => (
                      <span key={h} className="mono-tag" style={{ fontSize: 11 }}>
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Link href={skill.href} className="btn-primary btn-sm">
                    Open {skill.title} →
                  </Link>
                  <a
                    href={skill.repo}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary btn-sm"
                  >
                    GitHub ↗
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div
            className="form-card"
            style={{
              marginTop: 32,
              padding: 28,
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <div>
              <div className="st-eyebrow">No coding required</div>
              <h3 className="font-display" style={{ fontSize: 22, fontWeight: 700, marginTop: 6 }}>
                Build &amp; export directly inside ScrollFlow
              </h3>
              <p style={{ fontSize: 14, color: "var(--color-mist)", marginTop: 4 }}>
                Use the in-website Website Builder to customize sections, colors, and download ready-to-host HTML or TSX.
              </p>
            </div>
            <Link href="/builder" className="btn-primary">
              + Create a website →
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
