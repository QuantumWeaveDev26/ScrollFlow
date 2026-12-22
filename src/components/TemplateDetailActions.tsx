"use client";

import React, { useMemo, useState } from "react";
import type { CatalogItem } from "@/data/catalog";
import { useAuth } from "./AuthProvider";

interface TemplateDetailActionsProps {
  item: CatalogItem;
  verbatimPrompt?: string | null;
}

export function TemplateDetailActions({
  item,
  verbatimPrompt,
}: TemplateDetailActionsProps) {
  const { favorites, toggleFavorite } = useAuth();
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [shared, setShared] = useState(false);
  const [activeTab, setActiveTab] = useState<"editor" | "prompt" | "source">("editor");

  // Live Template Editor state
  const [brandTitle, setBrandTitle] = useState(item.title);
  const [eyebrow, setEyebrow] = useState(item.category.toUpperCase());
  const [headline, setHeadline] = useState(item.title);
  const [subtitle, setSubtitle] = useState(item.description);
  const [primaryCta, setPrimaryCta] = useState("Start experience →");
  const [secondaryCta, setSecondaryCta] = useState("Explore story");
  const [bgColor, setBgColor] = useState("#07080a");
  const [accentColor, setAccentColor] = useState(item.accent[2] || "#8bf3e6");
  const [accentSecondary, setAccentSecondary] = useState(item.accent[1] || "#46b7ff");
  const [customNotes, setCustomNotes] = useState("");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const isFav = favorites.includes(item.id);
  const basePrompt = verbatimPrompt || item.prompt;

  const customizedPrompt = useMemo(() => {
    const customBlock = `CUSTOMIZATION OVERRIDES (Applied from Scrolltide Live Editor)
- Brand / Site Title: ${brandTitle}
- Eyebrow Tag: ${eyebrow}
- Hero Headline: ${headline}
- Hero Subtitle: ${subtitle}
- Primary CTA: ${primaryCta}
- Secondary CTA: ${secondaryCta}
- Surface Background: ${bgColor}
- Primary Accent: ${accentColor}
- Secondary Accent: ${accentSecondary}${customNotes.trim() ? `\n- Extra Instructions: ${customNotes.trim()}` : ""}

---

`;
    return customBlock + basePrompt;
  }, [
    brandTitle,
    eyebrow,
    headline,
    subtitle,
    primaryCta,
    secondaryCta,
    bgColor,
    accentColor,
    accentSecondary,
    customNotes,
    basePrompt,
  ]);

  const customizedHtml = useMemo(() => {
    const safePoster = item.posterUrl || "";
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${brandTitle}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Inter:wght@400;500;600&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: ${bgColor}; color: #f3f5f8; font-family: Inter, system-ui, sans-serif; min-height: 100vh; overflow-x: hidden; }
    header { position: sticky; top: 0; z-index: 20; display: flex; align-items: center; justify-content: space-between; padding: 18px 32px; background: rgba(16,19,24,0.68); backdrop-filter: blur(14px); border-bottom: 1px solid rgba(255,255,255,0.08); }
    .brand { font-family: "Bricolage Grotesque", sans-serif; font-weight: 800; font-size: 18px; letter-spacing: -0.02em; }
    .hero { position: relative; min-height: 88vh; display: grid; place-items: center; padding: 80px 24px; text-align: center; background: radial-gradient(65% 55% at 50% 15%, ${accentSecondary}33, transparent 70%), ${bgColor}; overflow: hidden; }
    .hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.28; filter: saturate(1.1); }
    .hero-inner { position: relative; z-index: 2; max-width: 780px; }
    .eyebrow { font-family: "Space Mono", monospace; font-size: 11px; letter-spacing: 0.22em; text-transform: uppercase; color: ${accentColor}; margin-bottom: 18px; }
    h1 { font-family: "Bricolage Grotesque", sans-serif; font-size: clamp(2.6rem, 7vw, 5.2rem); font-weight: 800; line-height: 0.95; letter-spacing: -0.035em; margin-bottom: 20px; }
    p { font-size: 17px; line-height: 1.65; color: #b4bcc8; max-width: 600px; margin: 0 auto 32px; }
    .actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
    .btn-1 { padding: 13px 26px; border-radius: 9999px; background: linear-gradient(100deg, ${accentColor}, ${accentSecondary}); color: #05070a; font-weight: 700; text-decoration: none; font-size: 14px; }
    .btn-2 { padding: 13px 26px; border-radius: 9999px; border: 1px solid rgba(255,255,255,0.2); background: rgba(16,19,24,0.72); color: #f3f5f8; font-weight: 500; text-decoration: none; font-size: 14px; }
  </style>
</head>
<body>
  <header>
    <div class="brand">${brandTitle}</div>
    <a href="#action" class="btn-1" style="padding: 9px 18px; font-size: 13px;">${primaryCta}</a>
  </header>
  <section class="hero">
    ${safePoster ? `<img class="hero-bg" src="${safePoster}" alt="" />` : ""}
    <div class="hero-inner">
      <div class="eyebrow">${eyebrow}</div>
      <h1>${headline}</h1>
      <p>${subtitle}</p>
      <div id="action" class="actions">
        <a href="#action" class="btn-1">${primaryCta}</a>
        <a href="#action" class="btn-2">${secondaryCta}</a>
      </div>
    </div>
  </section>
</body>
</html>`;
  }, [brandTitle, eyebrow, headline, subtitle, primaryCta, secondaryCta, bgColor, accentColor, accentSecondary, item.posterUrl]);

  const customizedTsx = useMemo(() => {
    const cname =
      brandTitle
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9]+/g, " ")
        .trim()
        .split(/\s+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join("") || "CustomTemplate";
    return `"use client";

import React from "react";

export function ${cname}() {
  return (
    <section
      style={{
        position: "relative",
        minHeight: "82vh",
        display: "grid",
        placeItems: "center",
        padding: "72px 24px",
        background: "radial-gradient(60% 55% at 50% 15%, ${accentSecondary}33, ${bgColor} 72%)",
        color: "#f3f5f8",
        textAlign: "center",
      }}
    >
      <div style={{ maxWidth: 740 }}>
        <p style={{ fontFamily: "Space Mono, monospace", fontSize: 11, letterSpacing: "0.22em", color: "${accentColor}", textTransform: "uppercase" }}>
          ${eyebrow}
        </p>
        <h1 style={{ fontFamily: "Bricolage Grotesque, sans-serif", fontSize: "clamp(2.5rem, 6.5vw, 5rem)", fontWeight: 800, lineHeight: 0.95, letterSpacing: "-0.035em", margin: "16px 0" }}>
          ${headline}
        </h1>
        <p style={{ color: "#9aa2ad", fontSize: 17, lineHeight: 1.65, marginBottom: 30 }}>
          ${subtitle}
        </p>
        <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
          <a href="#start" style={{ padding: "12px 24px", borderRadius: 9999, background: "linear-gradient(100deg, ${accentColor}, ${accentSecondary})", color: "#05070a", fontWeight: 700, textDecoration: "none" }}>
            ${primaryCta}
          </a>
          <a href="#more" style={{ padding: "12px 24px", borderRadius: 9999, border: "1px solid rgba(255,255,255,0.2)", color: "#f3f5f8", textDecoration: "none" }}>
            ${secondaryCta}
          </a>
        </div>
      </div>
    </section>
  );
}
`;
  }, [brandTitle, eyebrow, headline, subtitle, primaryCta, secondaryCta, bgColor, accentColor, accentSecondary]);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(customizedPrompt);
      setCopiedPrompt(true);
      fetch("/api/copy-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id }),
      }).catch(() => {});
      setTimeout(() => setCopiedPrompt(false), 2400);
    } catch {
      // ignore
    }
  };

  const handleCopySource = async () => {
    try {
      await navigator.clipboard.writeText(customizedTsx);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2400);
    } catch {
      // ignore
    }
  };

  const triggerDownload = (content: string, filename: string, mime = "text/plain;charset=utf-8") => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleSaveCustomEdit = async () => {
    setSaveState("saving");
    try {
      const res = await fetch("/api/custom-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateSlug: item.slug,
          brandTitle,
          eyebrow,
          headline,
          subtitle,
          primaryCta,
          secondaryCta,
          bgColor,
          accentColor,
          accentSecondary,
          customNotes,
        }),
      });
      setSaveState(res.ok ? "saved" : "error");
      setTimeout(() => setSaveState("idle"), 2600);
    } catch {
      setSaveState("error");
      setTimeout(() => setSaveState("idle"), 2600);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div>
      {/* Action Bar */}
      <div className="modal-actions" style={{ marginTop: 24 }}>
        <button type="button" onClick={handleCopyPrompt} className="btn-primary">
          {copiedPrompt ? "Customized prompt copied ✓" : "Copy the prompt →"}
        </button>
        <button
          type="button"
          onClick={() => triggerDownload(customizedHtml, `${item.slug}-custom.html`, "text/html;charset=utf-8")}
          className="btn-secondary"
        >
          Download HTML
        </button>
        <button
          type="button"
          onClick={() => triggerDownload(customizedTsx, `${item.slug}.tsx`)}
          className="btn-secondary"
        >
          Download .tsx
        </button>
        {item.githubUrl && (
          <a
            href={item.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary"
          >
            GitHub Source ↗
          </a>
        )}
        <button
          type="button"
          onClick={() => toggleFavorite(item.id)}
          className={`btn-icon ${isFav ? "is-active" : ""}`}
          aria-label={isFav ? "Remove from favorites" : "Save to favorites"}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill={isFav ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.9"
          >
            <path d="M12 20.5s-7.5-4.7-9.4-9.2C1.2 8 3.2 4.5 6.8 4.5c2.1 0 3.7 1.1 5.2 2.8 1.5-1.7 3.1-2.8 5.2-2.8 3.6 0 5.6 3.5 4.2 6.8-1.9 4.5-9.4 9.2-9.4 9.2z" />
          </svg>
        </button>
        <button
          type="button"
          onClick={handleShare}
          className="btn-icon"
          aria-label="Copy link"
          title={shared ? "Link copied!" : "Copy link"}
        >
          {shared ? "✓" : "↗"}
        </button>
      </div>

      {/* Mode Switcher: Live Visual Editor | AI Rebuild Prompt | Starter Source */}
      <div className="prompt-code-box" style={{ marginTop: 22 }}>
        <div className="prompt-code-head" style={{ flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => setActiveTab("editor")}
              style={{
                padding: "5px 12px",
                borderRadius: 9999,
                background: activeTab === "editor" ? "rgba(139,243,230,0.18)" : "transparent",
                color: activeTab === "editor" ? "var(--color-foam)" : "var(--color-mist)",
                fontWeight: 700,
              }}
            >
              ✦ Live Template Editor
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("prompt")}
              style={{
                padding: "5px 12px",
                borderRadius: 9999,
                background: activeTab === "prompt" ? "rgba(139,243,230,0.18)" : "transparent",
                color: activeTab === "prompt" ? "var(--color-foam)" : "var(--color-mist)",
                fontWeight: 700,
              }}
            >
              {verbatimPrompt ? "Full Walk-In Prompt (Verbatim)" : "AI Rebuild Prompt"}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("source")}
              style={{
                padding: "5px 12px",
                borderRadius: 9999,
                background: activeTab === "source" ? "rgba(139,243,230,0.18)" : "transparent",
                color: activeTab === "source" ? "var(--color-foam)" : "var(--color-mist)",
                fontWeight: 700,
              }}
            >
              Edited Source ({item.slug}.tsx)
            </button>
          </div>
          {activeTab !== "editor" && (
            <button
              type="button"
              onClick={activeTab === "prompt" ? handleCopyPrompt : handleCopySource}
              style={{ color: "var(--color-foam)", fontWeight: 700 }}
            >
              {activeTab === "prompt"
                ? copiedPrompt
                  ? "Copied ✓"
                  : "Copy prompt"
                : copiedCode
                  ? "Copied ✓"
                  : "Copy source"}
            </button>
          )}
        </div>

        {activeTab === "editor" ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: 0,
            }}
          >
            {/* Left Controls */}
            <div style={{ padding: 20, borderRight: "1px solid var(--color-line)" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div className="field-group" style={{ marginBottom: 12 }}>
                  <label className="field-label">Brand Name</label>
                  <input
                    value={brandTitle}
                    onChange={(e) => setBrandTitle(e.target.value)}
                    className="field-input"
                  />
                </div>
                <div className="field-group" style={{ marginBottom: 12 }}>
                  <label className="field-label">Eyebrow Tag</label>
                  <input
                    value={eyebrow}
                    onChange={(e) => setEyebrow(e.target.value)}
                    className="field-input"
                  />
                </div>
              </div>

              <div className="field-group" style={{ marginBottom: 12 }}>
                <label className="field-label">Hero Headline</label>
                <input
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="field-input"
                />
              </div>

              <div className="field-group" style={{ marginBottom: 12 }}>
                <label className="field-label">Hero Subtitle</label>
                <textarea
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="field-textarea"
                  style={{ minHeight: 68 }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div className="field-group" style={{ marginBottom: 12 }}>
                  <label className="field-label">Primary Button</label>
                  <input
                    value={primaryCta}
                    onChange={(e) => setPrimaryCta(e.target.value)}
                    className="field-input"
                  />
                </div>
                <div className="field-group" style={{ marginBottom: 12 }}>
                  <label className="field-label">Secondary Button</label>
                  <input
                    value={secondaryCta}
                    onChange={(e) => setSecondaryCta(e.target.value)}
                    className="field-input"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 12 }}>
                <label className="field-group" style={{ marginBottom: 0 }}>
                  <span className="field-label">Background</span>
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    style={{ width: "100%", height: 36, borderRadius: 8, border: "1px solid var(--color-line-strong)", background: "transparent" }}
                  />
                </label>
                <label className="field-group" style={{ marginBottom: 0 }}>
                  <span className="field-label">Accent 1</span>
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    style={{ width: "100%", height: 36, borderRadius: 8, border: "1px solid var(--color-line-strong)", background: "transparent" }}
                  />
                </label>
                <label className="field-group" style={{ marginBottom: 0 }}>
                  <span className="field-label">Accent 2</span>
                  <input
                    type="color"
                    value={accentSecondary}
                    onChange={(e) => setAccentSecondary(e.target.value)}
                    style={{ width: "100%", height: 36, borderRadius: 8, border: "1px solid var(--color-line-strong)", background: "transparent" }}
                  />
                </label>
              </div>

              <div className="field-group" style={{ marginBottom: 14 }}>
                <label className="field-label">Extra AI Prompt Notes (optional)</label>
                <input
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="e.g. Swap footage for our Mumbai showroom, add WhatsApp CTA..."
                  className="field-input"
                />
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <button
                  type="button"
                  onClick={handleSaveCustomEdit}
                  disabled={saveState === "saving"}
                  className="btn-primary btn-sm"
                >
                  {saveState === "saving"
                    ? "Saving..."
                    : saveState === "saved"
                      ? "Saved to local DB ✓"
                      : "Save Custom Edit"}
                </button>
                <button
                  type="button"
                  onClick={() => triggerDownload(customizedHtml, `${item.slug}-custom.html`, "text/html;charset=utf-8")}
                  className="btn-secondary btn-sm"
                >
                  Export Standalone HTML
                </button>
              </div>
            </div>

            {/* Right Live Preview Stage */}
            <div style={{ padding: 20, background: "#050608", display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span className="font-mono" style={{ fontSize: 11, color: "var(--color-mist)" }}>
                  LIVE EDITED PREVIEW
                </span>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    onClick={() => setViewportMode("desktop")}
                    className={`filter-pill ${viewportMode === "desktop" ? "is-active" : ""}`}
                    style={{ padding: "4px 10px", fontSize: 11 }}
                  >
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewportMode("mobile")}
                    className={`filter-pill ${viewportMode === "mobile" ? "is-active" : ""}`}
                    style={{ padding: "4px 10px", fontSize: 11 }}
                  >
                    Mobile
                  </button>
                </div>
              </div>

              <div
                style={{
                  marginInline: "auto",
                  width: viewportMode === "mobile" ? 320 : "100%",
                  minHeight: 380,
                  borderRadius: 16,
                  overflow: "hidden",
                  border: "1px solid var(--color-line-strong)",
                  background: `radial-gradient(70% 60% at 50% 15%, ${accentSecondary}38, ${bgColor} 72%)`,
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  transition: "width 0.25s ease",
                }}
              >
                {item.posterUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.posterUrl}
                    alt=""
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      opacity: 0.28,
                      pointerEvents: "none",
                    }}
                  />
                )}
                <div
                  style={{
                    position: "relative",
                    zIndex: 2,
                    padding: "12px 18px",
                    borderBottom: "1px solid rgba(255,255,255,0.1)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: "rgba(7,8,10,0.45)",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 14 }}>
                    {brandTitle}
                  </span>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: 9999,
                      background: `linear-gradient(100deg, ${accentColor}, ${accentSecondary})`,
                      color: "#05070a",
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {primaryCta}
                  </span>
                </div>

                <div
                  style={{
                    position: "relative",
                    zIndex: 2,
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    padding: "32px 20px",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 10,
                      letterSpacing: "0.2em",
                      textTransform: "uppercase",
                      color: accentColor,
                      marginBottom: 10,
                    }}
                  >
                    {eyebrow}
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: viewportMode === "mobile" ? 28 : 40,
                      fontWeight: 800,
                      lineHeight: 0.96,
                      letterSpacing: "-0.03em",
                      color: "#f3f5f8",
                      marginBottom: 12,
                    }}
                  >
                    {headline}
                  </h3>
                  <p
                    style={{
                      fontSize: 13.5,
                      lineHeight: 1.6,
                      color: "#cbd5e1",
                      maxWidth: 440,
                      marginBottom: 22,
                    }}
                  >
                    {subtitle}
                  </p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
                    <span
                      style={{
                        padding: "9px 18px",
                        borderRadius: 9999,
                        background: `linear-gradient(100deg, ${accentColor}, ${accentSecondary})`,
                        color: "#05070a",
                        fontSize: 12.5,
                        fontWeight: 700,
                      }}
                    >
                      {primaryCta}
                    </span>
                    <span
                      style={{
                        padding: "9px 18px",
                        borderRadius: 9999,
                        border: "1px solid rgba(255,255,255,0.22)",
                        background: "rgba(16,19,24,0.65)",
                        color: "#f3f5f8",
                        fontSize: 12.5,
                      }}
                    >
                      {secondaryCta}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <pre className="prompt-code-pre" style={{ maxHeight: 380 }}>
            {activeTab === "prompt" ? customizedPrompt : customizedTsx}
          </pre>
        )}
      </div>
    </div>
  );
}
