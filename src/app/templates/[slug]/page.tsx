import { readOriginal } from "@/lib/readOriginal";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/SiteShell";
import { PreviewArtwork } from "@/components/PreviewArtwork";
import { TemplateDetailActions } from "@/components/TemplateDetailActions";
import { TEMPLATES, getTemplateBySlug } from "@/data/catalog";
import { readWalkInPrompt } from "@/data/walkIn";
import { readCinematicPrompt } from "@/data/cinematicScroll";
import { readThreeDPrompt } from "@/data/threeDBuilder";

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getTemplateBySlug(slug);
  if (!item) return { title: "Template Not Found — ScrollFlow" };
  return {
    title: `${item.title} — ScrollFlow`,
    description: item.description,
  };
}

export default async function TemplateDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getTemplateBySlug(slug);
  if (!item) notFound();
  const source = await readOriginal(item);

  const verbatimPrompt = item.isWalkIn
    ? readWalkInPrompt(item.slug)
    : item.isCinematic
      ? readCinematicPrompt(item.slug)
      : item.is3DBuilder
        ? readThreeDPrompt(item.slug)
        : null;

  const related = TEMPLATES.filter(
    (t) => t.slug !== item.slug && t.category === item.category
  ).slice(0, 6);

  return (
    <SiteShell>
      <section style={{ padding: "56px 0 96px" }}>
        <div className="st-container">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontFamily: "var(--font-mono)",
              fontSize: 12,
              color: "var(--color-mist)",
              marginBottom: 24,
            }}
          >
            <Link href="/templates" style={{ color: "var(--color-foam)" }}>
              Templates
            </Link>
            <span>/</span>
            <span>{item.title}</span>
          </nav>

          {/* Header */}
          <div style={{ maxWidth: 820 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
              <span className="mono-tag">{item.category}</span>
              <span className={item.is3D ? "badge-3d" : "badge-open"}>
                {item.isWalkIn
                  ? "Walk-In Skill · MIT Open Source"
                  : item.isCinematic
                    ? "Cinematic Scroll · MIT Open Source"
                    : item.is3DBuilder
                      ? "3D Website Builder · MIT Open Source"
                      : item.is3D
                        ? "3D Collection · Open Access"
                        : "Open Access"}
              </span>
            </div>
            <h1 className="st-section-title">{item.title}</h1>
            <p className="st-lead" style={{ marginTop: 14 }}>{source ? "Original interactive design · Edit the text while keeping the original motion and assets." : "Adapted layout · Original animation source unavailable. The reference is not included in your website."}</p>
          </div>

          <details style={{marginTop:16}}>
           <summary style={{cursor:"pointer"}}>View original media reference</summary>
           <div style={{aspectRatio:"16 / 9",overflow:"hidden"}}><PreviewArtwork item={item} animate priority reference /></div>
          </details>
          <div id="edit" style={{scrollMarginTop:100}}/>
          {/* Prompt, Live Template Editor & Download Actions */}
          <TemplateDetailActions source={source} item={item} verbatimPrompt={verbatimPrompt} />

          {/* Stack Tags */}
          <div style={{ marginTop: 32 }}>
            <div className="st-eyebrow" style={{ marginBottom: 10 }}>
              Stack
            </div>
            <div className="tag-row">
              {item.tags.map((tag) => (
                <span key={tag} className="mono-tag">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* 3-Step Workflow Guide */}
          <div
            style={{
              marginTop: 56,
              paddingTop: 40,
              borderTop: "1px solid var(--color-line)",
            }}
          >
            <div className="st-eyebrow">From prompt to live site</div>
            <div className="workflow-grid" style={{ marginTop: 22 }}>
              {[
                {
                  num: "01",
                  title: "Copy the prompt",
                  body: "Use the button above to copy the engineered prompt or download the starter TSX component.",
                },
                {
                  num: "02",
                  title: "Paste into your AI",
                  body: "Drop it into Claude, Cursor, Codex, or v0 — or pull it automatically through /api/mcp.",
                },
                {
                  num: "03",
                  title: "Ship your version",
                  body: "Swap copy, palette tokens, and media assets, then deploy straight to your host.",
                },
              ].map((s) => (
                <div key={s.num} className="workflow-card">
                  <span className="workflow-watermark" aria-hidden="true">
                    {s.num}
                  </span>
                  <span className="workflow-step-num">{s.num}</span>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Related Templates */}
          {related.length > 0 && (
            <div
              style={{
                marginTop: 72,
                paddingTop: 48,
                borderTop: "1px solid var(--color-line)",
              }}
            >
              <div className="section-header-row">
                <div>
                  <div className="st-eyebrow">Keep exploring</div>
                  <h2 className="st-section-title" style={{ marginTop: 10, fontSize: "clamp(1.75rem, 3vw, 2.5rem)" }}>
                    More {item.category.toLowerCase()} templates
                  </h2>
                </div>
                <Link href="/templates" className="btn-secondary btn-sm">
                  All templates →
                </Link>
              </div>
              <div className="catalog-grid">
                {related.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/templates/${rel.slug}`}
                    prefetch={false}
                    className="st-card"
                  >
                    <span className="card-glow" aria-hidden="true" />
                    <div className="st-card-media">
                      <div className="st-card-media-inner">
                        <PreviewArtwork item={rel} />
                      </div>
                      <span className="st-card-preview-pill">Preview →</span>
                    </div>
                    <div className="st-card-body">
                      <div>
                        <h3 className="st-card-title">{rel.title}</h3>
                        <div className="st-card-category">{rel.category}</div>
                      </div>
                      <span className={rel.is3D ? "badge-3d" : "badge-open"}>
                        {rel.is3D ? "3D" : "Open"}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </SiteShell>
  );
}
