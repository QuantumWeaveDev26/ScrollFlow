import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { WalkInSkillClient } from "@/components/WalkInSkillClient";
import { WALK_IN_SITES, readWalkInPrompt, readWalkInDocs } from "@/data/walkIn";

export const metadata: Metadata = {
  title: "Walk-In Skill — ScrollFlow",
  description:
    "Make your AI agent build websites people walk into. Seven MIT open-source walk-in sites with full build prompts, animated previews, and live template editing.",
};

export default function WalkInPage() {
  const sites = WALK_IN_SITES.map((s) => {
    const fullPrompt = readWalkInPrompt(s.slug) || s.description;
    return {
      ...s,
      fullPrompt,
      promptLength: fullPrompt.length,
    };
  });
  const docs = readWalkInDocs();

  return (
    <SiteShell>
      <section className="subpage-hero tide-glow grain">
        <div
          className="st-container"
          style={{ position: "relative", zIndex: 2, textAlign: "center", maxWidth: 820 }}
        >
          <div className="st-eyebrow" style={{ justifyContent: "center" }}>
            Walk-In Skill · MIT Open Source
          </div>
          <h1
            className="hero-h1"
            style={{ fontSize: "clamp(2.5rem, 6.2vw, 4.75rem)", marginTop: 14 }}
          >
            Websites people <span className="text-tide">walk into.</span>
          </h1>
          <p className="st-lead" style={{ maxWidth: 640, margin: "0 auto" }}>
            Your customers stop scrolling past photos and start walking into your
            place: down the aisle, through the doors, up the tower. {sites.length} complete
            open-source sites with verbatim prompts, animated reels, and live
            template editing.
          </p>
        </div>
      </section>

      <WalkInSkillClient sites={sites} docs={docs} />
    </SiteShell>
  );
}
