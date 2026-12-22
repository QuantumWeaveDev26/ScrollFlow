import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";

export default function NotFound() {
  return (
    <SiteShell>
      <section
        className="tide-glow grain"
        style={{
          minHeight: "68vh",
          display: "grid",
          placeItems: "center",
          padding: "88px 24px",
          textAlign: "center",
        }}
      >
        <div style={{ position: "relative", zIndex: 2, maxWidth: 560 }}>
          <div className="st-eyebrow" style={{ justifyContent: "center" }}>
            404 · Not Found
          </div>
          <h1 className="st-section-title" style={{ marginTop: 14 }}>
            This page drifted out to <span className="text-tide">sea.</span>
          </h1>
          <p className="st-lead" style={{ marginTop: 14, marginBottom: 28 }}>
            The template or link you&apos;re looking for isn&apos;t here. Jump
            back into the library or explore our Walk-In Skill sites.
          </p>
          <div className="hero-cta-row" style={{ marginBottom: 0 }}>
            <Link href="/templates" className="btn-primary">
              Browse Library →
            </Link>
            <Link href="/" className="btn-secondary">
              Back home
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
