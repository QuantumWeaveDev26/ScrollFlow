"use client";

import React, { useState } from "react";
import Link from "next/link";
import { WHY_CLAUDE_STEPS, WHY_FAQS } from "@/data/content";

export default function WhyScrollFlowPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [visibleSteps, setVisibleSteps] = useState(8);

  return (
    <div className="porcelain-field" style={{ minHeight: "100vh", paddingTop: 18, paddingBottom: 88 }}>
      {/* Floating Porcelain Pill Nav */}
      <div style={{ paddingInline: 16 }}>
        <nav className="porcelain-pill-nav" aria-label="Editorial navigation">
          <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 15 }}>
            <span className="brand-mark" style={{ width: 26, height: 26, borderRadius: 7 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.svg" alt="" width={26} height={26} />
            </span>
            <span>scrollflow</span>
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 13, color: "var(--color-ash)" }}>
            <a href="#the-gap">The gap</a>
            <a href="#the-library">The library</a>
            <a href="#faq">FAQ</a>
            <Link href="/login">Sign in</Link>
            <Link
              href="/templates"
              style={{
                padding: "8px 16px",
                borderRadius: 9999,
                background: "var(--color-onyx)",
                color: "#ffffff",
                fontWeight: 600,
              }}
            >
              Browse library →
            </Link>
          </div>
        </nav>
      </div>

      {/* Editorial Hero */}
      <section style={{ padding: "84px 0 64px" }}>
        <div className="st-container" style={{ maxWidth: 860, textAlign: "center" }}>
          <div className="font-mono" style={{ fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--color-ash)", marginBottom: 18 }}>
            01 · Read before you build
          </div>
          <h1
            className="font-serif-editorial"
            style={{
              fontSize: "clamp(2.5rem, 5.8vw, 4.4rem)",
              fontWeight: 400,
              fontStyle: "italic",
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
              color: "var(--color-onyx)",
              marginBottom: 22,
            }}
          >
            “Why use an engineered prompt when I can just ask Claude to build it
            myself?”
          </h1>
          <p style={{ fontSize: 17, lineHeight: 1.7, color: "var(--color-ash)", maxWidth: 640, margin: "0 auto 30px" }}>
            It is the right question to ask, and it deserves a real answer rather
            than a sales page. Here is the whole thing, start to finish — then
            judge for yourself.
          </p>
          <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 12 }}>
            <Link
              href="/templates"
              style={{
                padding: "13px 26px",
                borderRadius: 9999,
                background: "var(--color-onyx)",
                color: "#ffffff",
                fontSize: 14.5,
                fontWeight: 600,
              }}
            >
              Explore the library →
            </Link>
            <a
              href="#the-gap"
              style={{
                padding: "13px 24px",
                borderRadius: 9999,
                background: "var(--color-chalk)",
                border: "1px solid var(--color-rule)",
                color: "var(--color-onyx)",
                fontSize: 14.5,
                fontWeight: 600,
              }}
            >
              Read the comparison ↓
            </a>
          </div>
        </div>
      </section>

      {/* The Gap: 20-step Claude Chat vs ScrollFlow Prompt */}
      <section id="the-gap" style={{ padding: "48px 0 72px" }}>
        <div className="st-container" style={{ maxWidth: 1020 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))",
              gap: 24,
            }}
          >
            {/* Left: 20-Edit Loop Mockup */}
            <div
              style={{
                borderRadius: 20,
                background: "var(--color-chalk)",
                border: "1px solid var(--color-rule)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  padding: "14px 18px",
                  borderBottom: "1px solid var(--color-rule)",
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                  color: "var(--color-ash)",
                }}
              >
                <span>new chat — untitled</span>
                <span>{visibleSteps} edits · Context {Math.max(0, 100 - visibleSteps * 5)}%</span>
              </div>
              <div style={{ padding: 20 }}>
                <div
                  style={{
                    padding: "12px 14px",
                    borderRadius: 12,
                    background: "var(--color-shell)",
                    fontSize: 13.5,
                    fontWeight: 600,
                    marginBottom: 14,
                  }}
                >
                  “Build me a premium animated website like this one.”
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 7, maxHeight: 300, overflowY: "auto" }}>
                  {WHY_CLAUDE_STEPS.slice(0, visibleSteps).map((step) => (
                    <div
                      key={step}
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 12,
                        padding: "8px 10px",
                        borderRadius: 8,
                        background: "#faf9f6",
                        border: "1px solid var(--color-rule)",
                        color: "var(--color-ash)",
                      }}
                    >
                      {step}
                    </div>
                  ))}
                </div>
                {visibleSteps < WHY_CLAUDE_STEPS.length && (
                  <button
                    type="button"
                    onClick={() => setVisibleSteps(WHY_CLAUDE_STEPS.length)}
                    style={{
                      marginTop: 14,
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: "var(--color-onyx)",
                    }}
                  >
                    Show all 20 follow-up edits ↓
                  </button>
                )}
              </div>
            </div>

            {/* Right: ScrollFlow Structured Prompt */}
            <div
              id="the-library"
              style={{
                borderRadius: 20,
                background: "var(--color-onyx)",
                color: "#f3f5f8",
                padding: 28,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div className="st-eyebrow">With ScrollFlow</div>
                <h2 className="font-display" style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.05, marginTop: 10 }}>
                  One prompt. Exact choreography. Zero AI tells.
                </h2>
                <p style={{ fontSize: 15, lineHeight: 1.7, color: "#9aa2ad", marginTop: 14 }}>
                  Every ScrollFlow prompt specifies exact typography tracking,
                  dark surface tokens, scroll-scrub easing curves, shader uniforms,
                  and responsive breakpoints up front — so your AI lands on
                  studio-grade craft in the very first pass.
                </p>
                <ul style={{ marginTop: 20, listStyle: "none", display: "flex", flexDirection: "column", gap: 10, fontSize: 14, color: "#e2e8f0" }}>
                  <li>✓ 209 full templates &amp; 3D WebGL experiences</li>
                  <li>✓ 159 interactive micro-components</li>
                  <li>✓ 277 real-time GPU shaders</li>
                  <li>✓ 41 modular sections &amp; 30 UI app screens</li>
                  <li>✓ Live MCP server for Claude, Cursor, Codex &amp; VS Code</li>
                </ul>
              </div>
              <div style={{ marginTop: 28 }}>
                <Link href="/templates" className="btn-primary">
                  Open the library →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section id="faq" style={{ padding: "48px 0" }}>
        <div className="st-container" style={{ maxWidth: 780 }}>
          <h2 className="font-display" style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 20 }}>
            Common questions
          </h2>
          {WHY_FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div key={item.question} style={{ borderBottom: "1px solid var(--color-rule)" }}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  style={{
                    width: "100%",
                    padding: "20px 0",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    textAlign: "left",
                    fontSize: 16.5,
                    fontWeight: 700,
                    color: "var(--color-onyx)",
                  }}
                >
                  <span>{item.question}</span>
                  <span>{open ? "−" : "+"}</span>
                </button>
                {open && (
                  <p style={{ paddingBottom: 20, fontSize: 15, lineHeight: 1.7, color: "var(--color-ash)" }}>
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
