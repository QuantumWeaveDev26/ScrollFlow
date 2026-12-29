import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { CinematicScrollClient } from "@/components/CinematicScrollClient";
import {
  CINEMATIC_SCROLL_SITES,
  readCinematicPrompt,
  readCinematicDocs,
} from "@/data/cinematicScroll";

export const metadata: Metadata = {
  title: "Cinematic Scroll — ScrollFlow",
  description:
    "Ten MIT open-source cinematic scroll website designs with verbatim build prompts, animated previews, bundled scrub.js scroll engine, and live template editing.",
};

export default function CinematicScrollPage() {
  const sites = CINEMATIC_SCROLL_SITES.map((s) => {
    const fullPrompt = readCinematicPrompt(s.slug) || s.description;
    return {
      ...s,
      fullPrompt,
      promptLength: fullPrompt.length,
    };
  });
  const docs = readCinematicDocs();

  return (
    <SiteShell>
      <section className="subpage-hero tide-glow grain">
        <div
          className="st-container"
          style={{ position: "relative", zIndex: 2, textAlign: "center", maxWidth: 820 }}
        >
          <div className="st-eyebrow" style={{ justifyContent: "center" }}>
            Cinematic Scroll · MIT Open Source
          </div>
          <h1
            className="hero-h1"
            style={{ fontSize: "clamp(2.5rem, 6.2vw, 4.75rem)", marginTop: 14 }}
          >
            Websites that play as you{" "}
            <span className="text-tide">scroll.</span>
          </h1>
          <p className="st-lead" style={{ maxWidth: 650, margin: "0 auto" }}>
            A burger floats apart, strands of light morph into a dashboard, a
            camera dives into an espresso — scroll back and it plays in reverse.
            Ten complete open-source designs with verbatim prompts and the{" "}
            <code>scrub.js</code> scroll engine.
          </p>
        </div>
      </section>

      <CinematicScrollClient sites={sites} docs={docs} />
    </SiteShell>
  );
}
