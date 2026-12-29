"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { CatalogItem } from "@/data/catalog";
import { useAuth } from "./AuthProvider";

interface TemplateDetailActionsProps {
  item: CatalogItem;
  verbatimPrompt?: string | null;
}

function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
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
  const [fullscreenPreview, setFullscreenPreview] = useState(false);

  // Live Full-Site Editor state
  const [brandTitle, setBrandTitle] = useState(item.title);
  const [eyebrow, setEyebrow] = useState(item.category.toUpperCase());
  const [headline, setHeadline] = useState(item.title);
  const [subtitle, setSubtitle] = useState(item.description);
  const [primaryCta, setPrimaryCta] = useState("Start experience →");
  const [secondaryCta, setSecondaryCta] = useState("Explore highlights");
  const [contactEmail, setContactEmail] = useState("hello@yourbrand.com");
  const [bgColor, setBgColor] = useState("#07080a");
  const [accentColor, setAccentColor] = useState(item.accent[2] || "#8bf3e6");
  const [accentSecondary, setAccentSecondary] = useState(item.accent[1] || "#46b7ff");
  const [customNotes, setCustomNotes] = useState("");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  // Rehydrate saved draft if ?edit=<id> is present
  useEffect(() => {
    if (typeof window === "undefined") return;
    const editId = new URLSearchParams(window.location.search).get("edit");
    if (!editId) return;
    fetch(`/api/custom-templates?id=${encodeURIComponent(editId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const e = data?.edit;
        if (!e) return;
        if (e.brandTitle) setBrandTitle(e.brandTitle);
        if (e.eyebrow) setEyebrow(e.eyebrow);
        if (e.headline) setHeadline(e.headline);
        if (e.subtitle) setSubtitle(e.subtitle);
        if (e.primaryCta) setPrimaryCta(e.primaryCta);
        if (e.secondaryCta) setSecondaryCta(e.secondaryCta);
        if (e.bgColor) setBgColor(e.bgColor);
        if (e.accentColor) setAccentColor(e.accentColor);
        if (e.accentSecondary) setAccentSecondary(e.accentSecondary);
        if (e.customNotes) setCustomNotes(e.customNotes);
      })
      .catch(() => {});
  }, []);

  const isFav = favorites.includes(item.id);
  const basePrompt = verbatimPrompt || item.prompt;

  const customizedPrompt = useMemo(() => {
    const customBlock = `CUSTOMIZATION OVERRIDES (Applied from ScrollFlow Live Editor)
- Brand / Site Title: ${brandTitle}
- Eyebrow Tag: ${eyebrow}
- Hero Headline: ${headline}
- Hero Subtitle: ${subtitle}
- Primary CTA: ${primaryCta}
- Secondary CTA: ${secondaryCta}
- Contact Email: ${contactEmail}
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
    contactEmail,
    bgColor,
    accentColor,
    accentSecondary,
    customNotes,
    basePrompt,
  ]);

  // Complete, multi-section, launch-ready standalone HTML website
  const customizedHtml = useMemo(() => {
    const b = escapeHtml(brandTitle);
    const ey = escapeHtml(eyebrow);
    const hl = escapeHtml(headline);
    const sub = escapeHtml(subtitle);
    const cta1 = escapeHtml(primaryCta);
    const cta2 = escapeHtml(secondaryCta);
    const mail = escapeHtml(contactEmail);
    const safePoster = item.posterUrl || "";
    const tagCards = item.tags.slice(0, 3);
    while (tagCards.length < 3) tagCards.push("Motion");

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${b}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Inter:wght@400;500;600&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body { background: ${bgColor}; color: #f3f5f8; font-family: Inter, system-ui, sans-serif; min-height: 100vh; overflow-x: hidden; line-height: 1.6; }
    .wrap { max-width: 1120px; margin: 0 auto; padding: 0 24px; }
    header { position: sticky; top: 0; z-index: 20; background: rgba(10,12,16,0.72); backdrop-filter: blur(14px); border-bottom: 1px solid rgba(255,255,255,0.08); }
    .nav { height: 64px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
    .brand { font-family: "Bricolage Grotesque", sans-serif; font-weight: 800; font-size: 18px; letter-spacing: -0.025em; }
    .nav-links { display: flex; gap: 20px; font-size: 13.5px; color: #9aa2ad; }
    .nav-links a { color: inherit; text-decoration: none; }
    .nav-links a:hover { color: #f3f5f8; }
    @media (max-width: 640px) { .nav-links { display: none; } }
    .btn-1 { display: inline-flex; align-items: center; padding: 11px 22px; border-radius: 9999px; background: linear-gradient(100deg, ${accentColor}, ${accentSecondary}); color: #05070a; font-weight: 700; text-decoration: none; font-size: 13.5px; transition: transform .2s ease; }
    .btn-1:hover { transform: translateY(-1px); }
    .btn-2 { display: inline-flex; align-items: center; padding: 11px 22px; border-radius: 9999px; border: 1px solid rgba(255,255,255,0.2); background: rgba(16,19,24,0.72); color: #f3f5f8; font-weight: 500; text-decoration: none; font-size: 13.5px; }
    .hero { position: relative; min-height: 82vh; display: grid; place-items: center; padding: 88px 24px; text-align: center; background: radial-gradient(65% 55% at 50% 15%, ${accentSecondary}36, transparent 72%), ${bgColor}; overflow: hidden; }
    .hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.28; }
    .hero-fade { position: absolute; inset-inline: 0; bottom: 0; height: 140px; background: linear-gradient(to bottom, transparent, ${bgColor}); }
    .hero-inner { position: relative; z-index: 2; max-width: 780px; }
    .eyebrow { font-family: "Space Mono", monospace; font-size: 11px; letter-spacing: 0.22em; text-transform: uppercase; color: ${accentColor}; margin-bottom: 16px; }
    h1 { font-family: "Bricolage Grotesque", sans-serif; font-size: clamp(2.5rem, 7vw, 5rem); font-weight: 800; line-height: 0.95; letter-spacing: -0.035em; margin-bottom: 18px; }
    .hero p { font-size: 16.5px; color: #b4bcc8; max-width: 600px; margin: 0 auto 30px; }
    .actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
    .band { padding: 76px 0; border-top: 1px solid rgba(255,255,255,0.08); }
    .band h2 { font-family: "Bricolage Grotesque", sans-serif; font-size: clamp(1.9rem, 4vw, 3rem); font-weight: 800; letter-spacing: -0.03em; margin-bottom: 12px; }
    .grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-top: 32px; }
    .card { padding: 26px; border-radius: 16px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.09); }
    .card .idx { font-family: "Space Mono", monospace; font-size: 11px; color: ${accentColor}; }
    .card h3 { font-family: "Bricolage Grotesque", sans-serif; font-size: 20px; margin: 10px 0 8px; text-transform: capitalize; }
    .card p { font-size: 14px; color: #9aa2ad; }
    .cta-box { padding: 56px 28px; border-radius: 24px; text-align: center; background: radial-gradient(70% 80% at 50% 0%, ${accentSecondary}30, rgba(255,255,255,0.025) 70%); border: 1px solid rgba(255,255,255,0.12); }
    footer { padding: 36px 0; border-top: 1px solid rgba(255,255,255,0.08); font-size: 13px; color: #64748b; }
    .foot-row { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; }
  </style>
</head>
<body>
  <header>
    <div class="wrap nav">
      <div class="brand">${b}</div>
      <nav class="nav-links">
        <a href="#highlights">Highlights</a>
        <a href="#contact">Contact</a>
      </nav>
      <a href="#contact" class="btn-1" style="padding: 8px 16px; font-size: 12.5px;">${cta1}</a>
    </div>
  </header>

  <section class="hero">
    ${safePoster ? `<img class="hero-bg" src="${safePoster}" alt="" />` : ""}
    <div class="hero-fade"></div>
    <div class="hero-inner">
      <div class="eyebrow">${ey}</div>
      <h1>${hl}</h1>
      <p>${sub}</p>
      <div class="actions">
        <a href="#contact" class="btn-1">${cta1}</a>
        <a href="#highlights" class="btn-2">${cta2}</a>
      </div>
    </div>
  </section>

  <section id="highlights" class="band">
    <div class="wrap">
      <div class="eyebrow">Built to move</div>
      <h2>Crafted around ${b}</h2>
      <div class="grid-3">
        ${tagCards
          .map(
            (t, idx) => `<div class="card">
          <div class="idx">0${idx + 1}</div>
          <h3>${escapeHtml(t)}</h3>
          <p>Precision typography, GPU-composited motion, and responsive balance tuned specifically for ${b}.</p>
        </div>`
          )
          .join("")}
      </div>
    </div>
  </section>

  <section id="contact" class="band">
    <div class="wrap">
      <div class="cta-box">
        <div class="eyebrow">Ready to launch</div>
        <h2>Start your next chapter with ${b}</h2>
        <p style="color:#9aa2ad; max-width:520px; margin: 0 auto 24px;">Reach out directly to customize copy, swap media, or launch on your domain.</p>
        <a href="mailto:${mail}" class="btn-1">${cta1}</a>
      </div>
    </div>
  </section>

  <footer>
    <div class="wrap foot-row">
      <span>© 2026 ${b}. All rights reserved.</span>
      <span>${mail}</span>
    </div>
  </footer>
</body>
</html>`;
  }, [
    brandTitle,
    eyebrow,
    headline,
    subtitle,
    primaryCta,
    secondaryCta,
    contactEmail,
    bgColor,
    accentColor,
    accentSecondary,
    item.posterUrl,
    item.tags,
  ]);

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
          <a href="mailto:${contactEmail}" style={{ padding: "12px 24px", borderRadius: 9999, background: "linear-gradient(100deg, ${accentColor}, ${accentSecondary})", color: "#05070a", fontWeight: 700, textDecoration: "none" }}>
            ${primaryCta}
          </a>
          <a href="#highlights" style={{ padding: "12px 24px", borderRadius: 9999, border: "1px solid rgba(255,255,255,0.2)", color: "#f3f5f8", textDecoration: "none" }}>
            ${secondaryCta}
          </a>
        </div>
      </div>
    </section>
  );
}
`;
  }, [
    brandTitle,
    eyebrow,
    headline,
    subtitle,
    primaryCta,
    secondaryCta,
    contactEmail,
    bgColor,
    accentColor,
    accentSecondary,
  ]);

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
          onClick={() => triggerDownload(customizedHtml, `${item.slug}-index.html`, "text/html;charset=utf-8")}
          className="btn-secondary"
        >
          Download Launch HTML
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

      {/* Mode Switcher */}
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
              ✦ Live Full-Site Editor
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
              {verbatimPrompt
                ? item.isCinematic
                  ? "Full Cinematic Prompt (Verbatim)"
                  : item.is3DBuilder
                    ? "Full 3D Prompt (Verbatim)"
                    : "Full Walk-In Prompt (Verbatim)"
                : "AI Rebuild Prompt"}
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
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: 0,
            }}
          >
            {/* Left Editor Controls */}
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

              <div className="field-group" style={{ marginBottom: 12 }}>
                <label className="field-label">Contact Email (CTA &amp; Footer)</label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="field-input"
                />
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
                      ? "Saved to Account ✓"
                      : "Save Draft"}
                </button>
                <button
                  type="button"
                  onClick={() => triggerDownload(customizedHtml, `${item.slug}-index.html`, "text/html;charset=utf-8")}
                  className="btn-secondary btn-sm"
                >
                  Export Launch HTML
                </button>
              </div>
            </div>

            {/* Right Live Multi-Section Iframe Preview */}
            <div style={{ padding: 20, background: "#050608", display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                <span className="font-mono" style={{ fontSize: 11, color: "var(--color-foam)" }}>
                  LIVE MULTI-SECTION PREVIEW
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
                  <button
                    type="button"
                    onClick={() => setFullscreenPreview(true)}
                    className="filter-pill"
                    style={{ padding: "4px 10px", fontSize: 11 }}
                  >
                    Fullscreen ⤢
                  </button>
                </div>
              </div>

              <iframe
                title={`Live preview of ${brandTitle}`}
                srcDoc={customizedHtml}
                sandbox="allow-scripts"
                style={{
                  marginInline: "auto",
                  width: viewportMode === "mobile" ? 340 : "100%",
                  height: 460,
                  borderRadius: 14,
                  border: "1px solid var(--color-line-strong)",
                  background: bgColor,
                  transition: "width 0.25s ease",
                }}
              />
            </div>
          </div>
        ) : (
          <pre className="prompt-code-pre" style={{ maxHeight: 380 }}>
            {activeTab === "prompt" ? customizedPrompt : customizedTsx}
          </pre>
        )}
      </div>

      {/* Fullscreen Preview Overlay */}
      {fullscreenPreview && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setFullscreenPreview(false)}
          style={{ padding: 12 }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 1280,
              height: "92vh",
              borderRadius: 20,
              overflow: "hidden",
              border: "1px solid var(--color-line-strong)",
              background: "#07080a",
              display: "flex",
              flexDirection: "column",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: "10px 16px",
                borderBottom: "1px solid var(--color-line)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "var(--color-ink-2)",
              }}
            >
              <span className="font-mono" style={{ fontSize: 12, color: "var(--color-foam)" }}>
                FULLSCREEN PREVIEW — {brandTitle}
              </span>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  onClick={() => triggerDownload(customizedHtml, `${item.slug}-index.html`, "text/html;charset=utf-8")}
                  className="btn-primary btn-sm"
                >
                  Download HTML
                </button>
                <button
                  type="button"
                  onClick={() => setFullscreenPreview(false)}
                  className="btn-secondary btn-sm"
                >
                  Close ✕
                </button>
              </div>
            </div>
            <iframe
              title={`Fullscreen preview of ${brandTitle}`}
              srcDoc={customizedHtml}
              sandbox="allow-scripts"
              style={{ flex: 1, width: "100%", border: "none", background: bgColor }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
