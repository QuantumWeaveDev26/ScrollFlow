"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { PreviewArtwork } from "@/components/PreviewArtwork";
import { TEMPLATES } from "@/data/catalog";
import { MCP_TABS, MCP_GOOD_TO_KNOW } from "@/data/content";

const subscribeEmpty = () => () => {};

export default function McpPage() {
  const [activeTabId, setActiveTabId] = useState(MCP_TABS[0].id);
  const origin = useSyncExternalStore(
    subscribeEmpty,
    () => window.location.origin,
    () => "https://your-domain.com"
  );
  const [copied, setCopied] = useState(false);
  const [testQuery, setTestQuery] = useState("3D hero");
  const [testOutput, setTestOutput] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  const activeTab = MCP_TABS.find((t) => t.id === activeTabId) ?? MCP_TABS[0];
  const resolvedSnippet = activeTab.snippet.replaceAll("https://your-domain.com", origin);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(resolvedSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const runLiveMcpTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setTesting(true);
    try {
      const res = await fetch("/api/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "tools/call",
          params: {
            name: "search_library",
            arguments: { query: testQuery, limit: 4 },
          },
        }),
      });
      const data = await res.json();
      setTestOutput(JSON.stringify(data, null, 2));
    } catch {
      setTestOutput('{"error": "Could not reach /api/mcp"}');
    } finally {
      setTesting(false);
    }
  };

  const stripItems = [...TEMPLATES.slice(0, 10), ...TEMPLATES.slice(0, 10)];

  return (
    <SiteShell>
      {/* Hero */}
      <section className="subpage-hero tide-glow grain">
        <div className="st-container" style={{ position: "relative", zIndex: 2, textAlign: "center", maxWidth: 820 }}>
          <div className="st-eyebrow" style={{ justifyContent: "center" }}>
            ScrollFlow MCP
          </div>
          <h1 className="hero-h1" style={{ fontSize: "clamp(2.5rem, 6.2vw, 4.75rem)", marginTop: 14 }}>
            The design library your AI was{" "}
            <span className="text-tide">missing.</span>
          </h1>
          <p className="st-lead" style={{ maxWidth: 640, margin: "0 auto 30px" }}>
            Connect Claude, Cursor, Codex or VS Code to ScrollFlow. Ask for a
            hero, a section or a whole site, and your AI builds it from the real
            rebuild prompts — no copying and pasting.
          </p>
          <div className="hero-cta-row" style={{ marginBottom: 0 }}>
            <a href="#setup" className="btn-primary">
              Install MCP →
            </a>
            <Link href="/templates" className="btn-secondary">
              Browse library
            </Link>
          </div>
        </div>
      </section>

      {/* Auto-scrolling Template Strip */}
      <div
        style={{
          borderBottom: "1px solid var(--color-line)",
          padding: "28px 0",
          overflow: "hidden",
          background: "var(--color-ink-2)",
        }}
      >
        <div className="animate-marquee-slow editable-strip" style={{ gap: 16 }}>
          {stripItems.map((item, i) => (
            <Link
              key={`${item.id}-${i}`}
              aria-label={`Edit ${item.title} template`} href={`/templates/${item.slug}#edit`}
              style={{
                width: 240,
                height: 148,
                borderRadius: 14,
                overflow: "hidden",
                border: "1px solid var(--color-line)",
                flexShrink: 0,
                display: "block",
              }}
            >
              <PreviewArtwork item={item} />
            </Link>
          ))}
        </div>
      </div>

      {/* 4-Step Setup Wizard */}
      <section id="setup" style={{ padding: "88px 0", borderBottom: "1px solid var(--color-line)" }}>
        <div className="st-container" style={{ maxWidth: 920 }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <div className="st-eyebrow" style={{ justifyContent: "center" }}>
              Open access · Zero API key needed
            </div>
            <h2 className="st-section-title" style={{ marginTop: 12 }}>
              Set up in under a minute.
            </h2>
            <p className="st-lead" style={{ marginTop: 12 }}>
              One step per tool. No API key. Works with Claude, Cursor, Codex and
              VS Code.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Step 1 */}
            <div className="form-card">
              <div className="st-eyebrow">Step 01</div>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, marginTop: 6 }}>
                Pick your AI tool
              </h3>
              <p style={{ fontSize: 14.5, color: "var(--color-mist)", marginTop: 4, marginBottom: 18 }}>
                We&apos;ll give you the exact setup for it.
              </p>
              <div role="tablist" aria-label="AI client" className="filter-bar" style={{ marginBottom: 0 }}>
                {MCP_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTabId === tab.id}
                    onClick={() => {
                      setActiveTabId(tab.id);
                      setCopied(false);
                    }}
                    className={`filter-pill ${activeTabId === tab.id ? "is-active" : ""}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2 */}
            <div className="form-card">
              <div className="st-eyebrow">Step 02</div>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, marginTop: 6 }}>
                Add the ScrollFlow server
              </h3>
              <p style={{ fontSize: 14.5, color: "var(--color-mist)", marginTop: 6 }}>
                {activeTab.intro}
              </p>
              <div className="code-block">
                <div className="code-block-header">
                  <span>{activeTab.filename ?? activeTab.label}</span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    style={{ color: "var(--color-foam)", fontWeight: 700 }}
                  >
                    {copied ? "Copied ✓" : "Copy"}
                  </button>
                </div>
                <pre>{resolvedSnippet}</pre>
              </div>
              <p style={{ fontSize: 13.5, color: "var(--color-mist)", lineHeight: 1.6 }}>
                {activeTab.afterNote}
              </p>
            </div>

            {/* Step 3 */}
            <div className="form-card">
              <div className="st-eyebrow">Step 03</div>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, marginTop: 6 }}>
                Connect &amp; verify tools
              </h3>
              <p style={{ fontSize: 14.5, color: "var(--color-mist)", marginTop: 6, lineHeight: 1.65 }}>
                Your client negotiates capabilities automatically against{" "}
                <code className="font-mono" style={{ color: "var(--color-foam)" }}>
                  {origin}/api/mcp
                </code>{" "}
                — exposing <code className="font-mono">search_library</code>,{" "}
                <code className="font-mono">get_prompt</code>, and{" "}
                <code className="font-mono">list_categories</code>.
              </p>
            </div>

            {/* Step 4 + Interactive Tester */}
            <div className="form-card">
              <div className="st-eyebrow">Step 04</div>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, marginTop: 6 }}>
                You&apos;re set — test the live endpoint right here
              </h3>
              <p style={{ fontSize: 14.5, color: "var(--color-mist)", marginTop: 6, marginBottom: 16 }}>
                Ask for a hero, a shader, or a whole site. Try a live JSON-RPC
                call to <code className="font-mono">/api/mcp</code> below:
              </p>
              <form onSubmit={runLiveMcpTest} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <input
                  type="text"
                  value={testQuery}
                  onChange={(e) => setTestQuery(e.target.value)}
                  className="field-input"
                  style={{ flex: 1, minWidth: 220 }}
                  placeholder="Search query e.g. glass, 3D, footer..."
                />
                <button type="submit" disabled={testing} className="btn-primary btn-sm">
                  {testing ? "Querying..." : "Run search_library →"}
                </button>
              </form>
              {testOutput && (
                <div className="code-block" style={{ marginTop: 14 }}>
                  <div className="code-block-header">
                    <span>POST /api/mcp response</span>
                    <span>JSON-RPC 2.0</span>
                  </div>
                  <pre style={{ maxHeight: 260, overflowY: "auto" }}>{testOutput}</pre>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Good to know */}
      <section style={{ padding: "80px 0" }}>
        <div className="st-container" style={{ maxWidth: 960 }}>
          <div className="st-eyebrow" style={{ marginBottom: 10 }}>
            Good to know
          </div>
          <h2 className="st-section-title" style={{ fontSize: "clamp(1.85rem, 3.6vw, 2.75rem)", marginBottom: 28 }}>
            Built to stay fast and out of your way.
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            {MCP_GOOD_TO_KNOW.map((card) => (
              <div key={card.title} className="workflow-card" style={{ padding: 24 }}>
                <h3 style={{ fontSize: 18 }}>{card.title}</h3>
                <p style={{ fontSize: 14 }}>{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
