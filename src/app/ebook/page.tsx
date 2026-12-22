"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { EBOOK_SPREADS, EBOOK_FAQS, type EbookSpread } from "@/data/content";

export default function EbookPage() {
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [selectedSpread, setSelectedSpread] = useState<EbookSpread | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const scrollSpreads = (dir: -1 | 1) => {
    carouselRef.current?.scrollBy({ left: dir * 360, behavior: "smooth" });
  };

  const handleDownloadGuide = () => {
    const content = `# Prompt to Motion — Edition 01 (29 August 2026)
Your step-by-step guide to websites that move.
374 pages · 31 chapters · 36 prompt sheets · 4 case studies

## Included Spreads & Key Takeaways
${EBOOK_SPREADS.map((s) => `### ${s.page} — ${s.title} (${s.chapter})\n${s.summary}`).join("\n\n")}
`;
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "prompt-to-motion-companion-guide.md";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="paper-field" style={{ minHeight: "100vh" }}>
      {/* Light Editorial Top Nav */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          background: "rgba(241, 241, 241, 0.86)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--color-hair)",
        }}
      >
        <div className="st-container st-header-inner">
          <Link href="/" className="brand-link">
            <span className="brand-mark">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.svg" alt="" width={32} height={32} />
            </span>
            <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.025em", color: "var(--color-graphite)" }}>
              scroll<span style={{ color: "var(--color-slate)" }}>tide</span>
            </span>
          </Link>

          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Link href="/templates" style={{ fontSize: 13.5, fontWeight: 500, color: "var(--color-slate)" }}>
              Library
            </Link>
            <Link href="/mcp" style={{ fontSize: 13.5, fontWeight: 500, color: "var(--color-slate)" }}>
              MCP
            </Link>
            <button
              type="button"
              onClick={handleDownloadGuide}
              style={{
                padding: "9px 18px",
                borderRadius: 9999,
                background: "var(--color-graphite)",
                color: "#ffffff",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              Download guide →
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section style={{ padding: "84px 0 64px" }}>
        <div className="st-container" style={{ maxWidth: 1080 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: 48,
              alignItems: "center",
            }}
          >
            <div>
              <span
                className="font-mono"
                style={{
                  display: "inline-block",
                  padding: "6px 12px",
                  borderRadius: 9999,
                  background: "var(--color-mint)",
                  color: "var(--color-graphite)",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  marginBottom: 20,
                }}
              >
                Edition 01 · 29 August 2026
              </span>
              <h1
                className="font-display"
                style={{
                  fontSize: "clamp(2.5rem, 5.8vw, 4.4rem)",
                  fontWeight: 800,
                  lineHeight: 0.95,
                  letterSpacing: "-0.035em",
                  color: "var(--color-graphite)",
                  marginBottom: 18,
                }}
              >
                Your step-by-step guide to websites that move
              </h1>
              <p style={{ fontSize: 17, lineHeight: 1.65, color: "var(--color-slate)", marginBottom: 28 }}>
                Design, generate and ship animated, 3D and shader-driven websites
                with AI. Open edition — complete with prompt sheets and build
                breakdowns.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <button
                  type="button"
                  onClick={handleDownloadGuide}
                  style={{
                    padding: "13px 26px",
                    borderRadius: 9999,
                    background: "var(--color-graphite)",
                    color: "#ffffff",
                    fontSize: 14.5,
                    fontWeight: 600,
                  }}
                >
                  Download companion guide →
                </button>
                <a
                  href="#look-inside"
                  style={{
                    padding: "13px 24px",
                    borderRadius: 9999,
                    background: "var(--color-card)",
                    border: "1px solid var(--color-hair)",
                    color: "var(--color-graphite)",
                    fontSize: 14.5,
                    fontWeight: 600,
                  }}
                >
                  Look inside
                </a>
              </div>
            </div>

            {/* Physical Book Cover Mockup */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div
                style={{
                  width: 310,
                  aspectRatio: "3 / 4",
                  borderRadius: 18,
                  background: "linear-gradient(155deg, #161616 0%, #07080a 100%)",
                  color: "#f3f5f8",
                  padding: 28,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  boxShadow: "24px 32px 60px -18px rgba(0,0,0,0.34), inset 6px 0 0 rgba(255,255,255,0.08)",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    right: -40,
                    top: 60,
                    width: 210,
                    height: 210,
                    borderRadius: "50%",
                    background: "radial-gradient(circle, rgba(192,224,60,0.45), rgba(70,183,255,0.22) 55%, transparent 72%)",
                  }}
                />
                <div style={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "space-between", fontFamily: "var(--font-mono)", fontSize: 10, color: "#9aa2ad" }}>
                  <span>SCROLLTIDE PRESS</span>
                  <span>ED. 01</span>
                </div>
                <div style={{ position: "relative", zIndex: 2 }}>
                  <div className="font-mono" style={{ fontSize: 11, color: "var(--color-lime)", marginBottom: 10 }}>
                    374 PAGES · 36 PROMPT SHEETS
                  </div>
                  <div className="font-display" style={{ fontSize: 42, fontWeight: 800, lineHeight: 0.94, letterSpacing: "-0.04em" }}>
                    Prompt to Motion
                  </div>
                  <p style={{ fontSize: 12.5, color: "#9aa2ad", marginTop: 14, lineHeight: 1.5 }}>
                    Animated, 3D &amp; shader-driven websites built with AI.
                  </p>
                </div>
                <div style={{ position: "relative", zIndex: 2, borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: 12, fontFamily: "var(--font-mono)", fontSize: 10, color: "#9aa2ad" }}>
                  OPEN DIGITAL EDITION · SCROLLTIDE
                </div>
              </div>
            </div>
          </div>

          {/* 4 Stats Row */}
          <div
            style={{
              marginTop: 56,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 14,
            }}
          >
            {[
              { n: "374", l: "pages" },
              { n: "31", l: "chapters" },
              { n: "36", l: "prompt sheets" },
              { n: "4", l: "case studies" },
            ].map((s) => (
              <div
                key={s.l}
                style={{
                  padding: "24px 22px",
                  borderRadius: 16,
                  background: "var(--color-card)",
                  border: "1px solid var(--color-hair)",
                }}
              >
                <div className="font-display" style={{ fontSize: 38, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.03em" }}>
                  {s.n}
                </div>
                <div style={{ fontSize: 14, color: "var(--color-slate)", marginTop: 6 }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12-Spread Interactive Look Inside Carousel */}
      <section id="look-inside" style={{ padding: "56px 0 80px", borderTop: "1px solid var(--color-hair)" }}>
        <div className="st-container">
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 16, marginBottom: 28 }}>
            <div>
              <div className="font-mono" style={{ fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--color-slate)" }}>
                12 Featured Spreads
              </div>
              <h2 className="font-display" style={{ fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 800, letterSpacing: "-0.03em", marginTop: 6 }}>
                Look inside the book
              </h2>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                onClick={() => scrollSpreads(-1)}
                style={{
                  padding: "9px 16px",
                  borderRadius: 9999,
                  background: "var(--color-card)",
                  border: "1px solid var(--color-hair)",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                ← Previous spreads
              </button>
              <button
                type="button"
                onClick={() => scrollSpreads(1)}
                style={{
                  padding: "9px 16px",
                  borderRadius: 9999,
                  background: "var(--color-graphite)",
                  color: "#ffffff",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                More spreads →
              </button>
            </div>
          </div>

          <div
            ref={carouselRef}
            style={{
              display: "flex",
              gap: 18,
              overflowX: "auto",
              paddingBottom: 14,
              scrollSnapType: "x mandatory",
            }}
          >
            {EBOOK_SPREADS.map((spread) => (
              <button
                key={spread.page}
                type="button"
                onClick={() => setSelectedSpread(spread)}
                className="ebook-spread-card"
                style={{ scrollSnapAlign: "start" }}
              >
                <div
                  style={{
                    height: 170,
                    padding: 20,
                    background: "#161616",
                    color: "#f3f5f8",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    position: "relative",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--font-mono)", fontSize: 11 }}>
                    <span style={{ color: spread.accent }}>{spread.page}</span>
                    <span style={{ color: "#9aa2ad" }}>{spread.chapter}</span>
                  </div>
                  <div className="font-display" style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.08 }}>
                    {spread.title}
                  </div>
                </div>
                <div style={{ padding: 18 }}>
                  <p style={{ fontSize: 13.5, lineHeight: 1.6, color: "var(--color-slate)" }}>
                    {spread.summary}
                  </p>
                  <span style={{ display: "inline-block", marginTop: 12, fontSize: 12.5, fontWeight: 700, color: "var(--color-graphite)" }}>
                    Read spread →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6 Numbered FAQs */}
      <section style={{ padding: "72px 0 96px", borderTop: "1px solid var(--color-hair)" }}>
        <div className="st-container" style={{ maxWidth: 820 }}>
          <h2 className="font-display" style={{ fontSize: "clamp(1.9rem, 3.6vw, 2.8rem)", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 24 }}>
            Questions about the book
          </h2>
          <div>
            {EBOOK_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.question} style={{ borderBottom: "1px solid var(--color-hair)" }}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    style={{
                      width: "100%",
                      padding: "20px 0",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      textAlign: "left",
                      fontSize: 16.5,
                      fontWeight: 700,
                      color: "var(--color-graphite)",
                    }}
                  >
                    <span>{item.question}</span>
                    <span>{isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen && (
                    <p style={{ paddingBottom: 20, fontSize: 15, lineHeight: 1.7, color: "var(--color-slate)" }}>
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 40 }}>
            <Link href="/" style={{ fontSize: 14, fontWeight: 600, color: "var(--color-graphite)" }}>
              ← Back to Scrolltide
            </Link>
          </div>
        </div>
      </section>

      {/* Spread Reader Modal */}
      {selectedSpread && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedSpread(null)}
        >
          <div
            className="modal-panel"
            style={{ background: "#ffffff", color: "var(--color-graphite)", borderColor: "var(--color-hair)", padding: 32 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <span className="font-mono" style={{ fontSize: 11.5, color: "var(--color-slate)" }}>
                {selectedSpread.page} · {selectedSpread.chapter}
              </span>
              <button
                type="button"
                onClick={() => setSelectedSpread(null)}
                style={{ fontSize: 18, fontWeight: 700, color: "var(--color-graphite)" }}
              >
                ×
              </button>
            </div>
            <h3 className="font-display" style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 14 }}>
              {selectedSpread.title}
            </h3>
            <p style={{ fontSize: 16, lineHeight: 1.75, color: "var(--color-slate)", marginBottom: 22 }}>
              {selectedSpread.summary}
            </p>
            <div style={{ padding: 20, borderRadius: 14, background: "var(--color-panel)", border: "1px solid var(--color-hair)" }}>
              <div className="font-mono" style={{ fontSize: 11, textTransform: "uppercase", color: "var(--color-slate)", marginBottom: 8 }}>
                Prompt Sheet Excerpt
              </div>
              <p style={{ fontSize: 14, lineHeight: 1.65 }}>
                Lock the surface tokens, viewport aspect ratio, and single-axis
                easing curve before prompting any component markup. Every
                element on the spread responds to one scroll timeline with zero
                competing animation libraries.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
