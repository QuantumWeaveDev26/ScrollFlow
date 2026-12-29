import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { HeroCanvas } from "@/components/HeroCanvas";
import { CatalogSection } from "@/components/CatalogSection";
import {
  TEMPLATES,
  COMPONENTS,
  SHADERS,
  SECTIONS,
  UI_SCREENS,
  LIBRARY_COUNTS,
} from "@/data/catalog";
import {
  MARQUEE_STACK,
  WORKFLOW_STEPS,
  WORKFLOW_STATS,
} from "@/data/content";

export default function HomePage() {
  const marqueeLoop = [...MARQUEE_STACK, ...MARQUEE_STACK, ...MARQUEE_STACK, ...MARQUEE_STACK];

  return (
    <SiteShell>
      {/* 1. Hero Section (#top) */}
      <section id="top" className="hero-section tide-glow">
        <div className="hero-canvas-wrap">
          <HeroCanvas />
        </div>
        <div className="hero-vignette" aria-hidden="true" />
        <div className="hero-bottom-fade" aria-hidden="true" />

        <div className="st-container hero-content">
          <a href="#library" className="hero-drop-pill">
            <span className="foam-dot animate-pulse-dot" />
            <span>Fresh drops every Friday →</span>
          </a>

          <h1 className="hero-h1">
            Ship websites that move with the{" "}
            <span className="text-tide">flow.</span>
          </h1>

          <p className="hero-subtitle">
            A curated library of scroll-driven templates and prompts. Copy one,
            paste it into your AI, and launch a site that doesn&apos;t look
            AI-made.
          </p>

          <div className="hero-cta-row">
            <Link href="/builder" className="btn-primary">
              + Create a website →
            </Link>
            <Link href="/templates" className="btn-secondary">
              Explore the library
            </Link>
          </div>

          <div className="social-proof">
            <div className="avatar-stack" aria-hidden="true">
              <span
                className="avatar-orb"
                style={{ background: "radial-gradient(circle at 30% 30%, #8bf3e6, #2e7dff)" }}
              />
              <span
                className="avatar-orb"
                style={{ background: "radial-gradient(circle at 30% 30%, #f5c28b, #b45309)" }}
              />
              <span
                className="avatar-orb"
                style={{ background: "radial-gradient(circle at 30% 30%, #a5f3fc, #0284c7)" }}
              />
              <span
                className="avatar-orb"
                style={{ background: "radial-gradient(circle at 30% 30%, #f9a8d4, #6366f1)" }}
              />
            </div>
            <span>26,000+ builders shipping faster</span>
          </div>

          <Link href="/why-scrollflow" className="why-video-pill">
            <span className="why-play-circle bg-tide">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            <span className="why-video-meta">
              <span className="why-video-title">Why ScrollFlow?</span>
              <span className="why-video-sub">3 min 35 sec watch</span>
            </span>
            <span style={{ color: "var(--color-mist)", fontSize: 14 }}>→</span>
          </Link>
        </div>
      </section>

      {/* 2. Tech Stack Marquee Band */}
      <div className="marquee-band" aria-label="Supported stack">
        <div className="animate-marquee">
          {marqueeLoop.map((tech, idx) => (
            <span key={`${tech}-${idx}`} className="marquee-item">
              <span>{tech}</span>
              <span className="marquee-star" aria-hidden="true">
                ✦
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* 3. Templates Library Section (#library) */}
      <CatalogSection
        id="library"
        eyebrow={`${LIBRARY_COUNTS.templates} Templates in the library`}
        title="The library, at a glance"
        kind="templates"
        items={TEMPLATES}
        maxItems={29}
        showSort
        showStudioCard
        crossLinks={[
          { label: "Cinematic Scroll →", href: "/cinematic-scroll" },
          { label: "Walk-In Skill →", href: "/walk-in" },
          { label: "Components →", href: "/components" },
          { label: "Sections →", href: "/sections" },
          { label: "UI →", href: "/ui" },
          { label: "Shaders →", href: "/shaders" },
        ]}
        categories={[
          "All",
          "Cinematic Scroll",
          "Walk-In",
          "Landing Page",
          "Hero Section",
          "Portfolio",
          "Ecommerce",
          "3D Website",
          "Background",
        ]}
        footerCtaLabel={`Browse all ${LIBRARY_COUNTS.templates} templates →`}
        footerCtaHref="/templates"
        secondaryCtaLabel="Starter showcase →"
        secondaryCtaHref="/free"
      />

      {/* 4. Components Section (#components) */}
      <CatalogSection
        id="components"
        eyebrow={`${LIBRARY_COUNTS.components} Components in the library`}
        title="One piece at a time"
        description="Not every build needs a whole page. A button that reacts properly, a globe that spins under the cursor — one prompt, one piece, dropped into what you are already building."
        kind="components"
        items={COMPONENTS}
        maxItems={30}
        categories={["All", "Button", "Navigation", "Card", "Input", "Loader"]}
        footerCtaLabel={`Browse all ${LIBRARY_COUNTS.components} components →`}
        footerCtaHref="/components"
      />

      {/* 5. Shaders Section (#shaders) */}
      <CatalogSection
        id="shaders"
        eyebrow={`${LIBRARY_COUNTS.shaders} Shaders in the library`}
        title="Motion behind everything"
        description="Animated backgrounds that run on the GPU — gradients, aurora, liquid metal, fire. Take the MP4, the still, or the component and drop it behind your hero."
        kind="shaders"
        items={SHADERS}
        maxItems={30}
        footerCtaLabel={`Browse all ${LIBRARY_COUNTS.shaders} shaders →`}
        footerCtaHref="/shaders"
      />

      {/* 6. Sections Library (#sections) */}
      <CatalogSection
        id="sections"
        eyebrow={`${LIBRARY_COUNTS.sections} Sections in the library`}
        title="Build a page a band at a time"
        description="Modular closing bands, editorial CTAs, feature grids, and studio footers — engineered to snap cleanly into any landing page without breaking visual rhythm."
        kind="sections"
        items={SECTIONS}
        maxItems={30}
        categories={["All", "CTA", "Footer"]}
        footerCtaLabel={`Browse all ${LIBRARY_COUNTS.sections} sections →`}
        footerCtaHref="/sections"
      />

      {/* 7. UI Screens Section (#ui) */}
      <CatalogSection
        id="ui"
        eyebrow={`${LIBRARY_COUNTS.ui} UI screens in the library`}
        title="The screen behind the landing page"
        description="Full application consoles, treasury wallets, health dashboards, and commerce hubs — built with the same typographic craft as your marketing site."
        kind="ui"
        items={UI_SCREENS}
        maxItems={30}
        categories={[
          "All",
          "Dashboard",
          "Finance",
          "Commerce",
          "Health",
          "People",
          "Projects",
          "Property",
          "Media",
        ]}
        footerCtaLabel={`Browse all ${LIBRARY_COUNTS.ui} UI screens →`}
        footerCtaHref="/ui"
      />

      {/* 8. The Workflow & Stats Section */}
      <section className="workflow-section">
        <div className="st-container">
          <div className="workflow-rule">
            <span className="foam-dot" />
            <span className="st-eyebrow">The workflow</span>
            <span className="workflow-hairline" />
            <span className="font-mono tabular-nums" style={{ fontSize: 11, color: "var(--color-mist)" }}>
              01 / 03
            </span>
          </div>

          <div className="section-header-split" style={{ marginBottom: 0 }}>
            <h2 className="st-section-title">
              Copy, paste, <span className="text-tide">launch.</span>
            </h2>
            <p className="st-lead">
              Three steps from a blank tab to a site that actually moves. No
              boilerplate, no AI tells.
            </p>
          </div>

          <div className="workflow-grid">
            {WORKFLOW_STEPS.map((step) => (
              <div key={step.num} className="workflow-card">
                <span className="workflow-watermark" aria-hidden="true">
                  {step.num}
                </span>
                <span className="workflow-step-num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            ))}
          </div>

          <div className="stats-strip">
            {WORKFLOW_STATS.map((stat) => (
              <div key={stat.label} className="stat-cell">
                <div className="stat-value tabular-nums">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
