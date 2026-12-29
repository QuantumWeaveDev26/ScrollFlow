"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { WalkInSiteMeta } from "@/data/walkIn";

interface WalkInSkillClientProps {
  sites: Array<WalkInSiteMeta & { promptLength: number; fullPrompt: string }>;
  docs: { skillMd: string; scrubMd: string; mediaMd: string };
}

const INSTALL_TABS = [
  {
    id: "claude-code",
    label: "Claude Code",
    code: `/plugin marketplace add Motionsites-AI/walk-in-skill
/plugin install walk-in@walk-in-skill`,
    note: "No GitHub SSH key? Use /plugin marketplace add https://github.com/Motionsites-AI/walk-in-skill.git",
  },
  {
    id: "cursor",
    label: "Cursor / Codex",
    code: `Read https://github.com/Motionsites-AI/walk-in-skill/blob/main/plugins/walk-in/skills/walk-in/SKILL.md and follow it. Then build a walk-in website for my [place].`,
    note: "Works in Cursor, Codex, Windsurf, or any coding agent.",
  },
  {
    id: "manual",
    label: "Local Skill Folder",
    code: `git clone https://github.com/Motionsites-AI/walk-in-skill.git
cp -r walk-in-skill/plugins/walk-in/skills/walk-in ~/.claude/skills/`,
    note: "Copy directly into your local skills directory for offline agent runs.",
  },
];

export function WalkInSkillClient({ sites, docs }: WalkInSkillClientProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [installTab, setInstallTab] = useState(INSTALL_TABS[0].id);
  const [docTab, setDocTab] = useState<"skill" | "scrub" | "media">("skill");

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // ignore
    }
  };

  const activeInstall = INSTALL_TABS.find((t) => t.id === installTab) ?? INSTALL_TABS[0];
  const activeDocText =
    docTab === "skill" ? docs.skillMd : docTab === "scrub" ? docs.scrubMd : docs.mediaMd;

  return (
    <>
      {/* 6 Open-Source Walk-In Sites Grid */}
      <section className="catalog-section">
        <div className="st-container">
          <div className="section-header-split">
            <div>
              <div className="st-eyebrow">{sites.length} MIT Open-Source Walk-In Sites</div>
              <h2 className="st-section-title" style={{ marginTop: 10 }}>
                Take a walk-in site &amp; edit it live
              </h2>
            </div>
            <p className="st-lead">
              Integrated directly from{" "}
              <a
                href="https://github.com/Motionsites-AI/walk-in-skill"
                target="_blank"
                rel="noreferrer"
                style={{ color: "var(--color-foam)", textDecoration: "underline" }}
              >
                Motionsites-AI/walk-in-skill
              </a>
              . Every card below includes the animated walk-through reel, the
              complete verbatim 15KB–37KB build prompt, GitHub source, and our
              Live Template Editor.
            </p>
          </div>

          <div className="catalog-grid">
            {sites.map((site) => (
              <article key={site.slug} className="st-card">
                <span className="card-glow" aria-hidden="true" />
                <Link href={`/templates/${site.slug}`} prefetch={false} className="st-card-media" style={{ display: "block" }}>
                  <div className="st-card-media-inner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={site.webpPath}
                      alt={site.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  </div>
                  <span className="st-card-preview-pill">Open Live Editor →</span>
                </Link>

                <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <h3 className="st-card-title" style={{ fontSize: 17 }}>{site.title}</h3>
                    <span className="badge-3d">Walk-In</span>
                  </div>
                  <p style={{ fontSize: 13.5, color: "var(--color-mist)", lineHeight: 1.55 }}>
                    {site.description}
                  </p>
                  <p style={{ fontSize: 12, color: "var(--color-dim)", fontFamily: "var(--font-mono)" }}>
                    Best for: {site.bestFor}
                  </p>

                  <div style={{ marginTop: "auto", paddingTop: 10, display: "flex", flexWrap: "wrap", gap: 8 }}>
                    <Link href={`/templates/${site.slug}`} prefetch={false} className="btn-primary btn-sm">
                      Edit Template →
                    </Link>
                    <button
                      type="button"
                      onClick={() => copy(site.fullPrompt, `prompt-${site.slug}`)}
                      className="btn-secondary btn-sm"
                    >
                      {copiedKey === `prompt-${site.slug}`
                        ? "Full prompt copied ✓"
                        : `Copy Prompt (${Math.round(site.promptLength / 1024)}KB)`}
                    </button>
                    <a
                      href={site.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary btn-sm"
                    >
                      Code ↗
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Install the Walk-In Skill */}
      <section style={{ padding: "80px 0", borderBottom: "1px solid var(--color-line)" }}>
        <div className="st-container" style={{ maxWidth: 920 }}>
          <div className="st-eyebrow">Install the Agent Skill</div>
          <h2 className="st-section-title" style={{ marginTop: 10, marginBottom: 24 }}>
            Let your AI agent build your walk-in site
          </h2>

          <div className="form-card">
            <div className="filter-bar" style={{ marginBottom: 18 }}>
              {INSTALL_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setInstallTab(t.id)}
                  className={`filter-pill ${installTab === t.id ? "is-active" : ""}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="code-block">
              <div className="code-block-header">
                <span>{activeInstall.label}</span>
                <button
                  type="button"
                  onClick={() => copy(activeInstall.code, `install-${activeInstall.id}`)}
                  style={{ color: "var(--color-foam)", fontWeight: 700 }}
                >
                  {copiedKey === `install-${activeInstall.id}` ? "Copied ✓" : "Copy"}
                </button>
              </div>
              <pre>{activeInstall.code}</pre>
            </div>
            <p style={{ fontSize: 13.5, color: "var(--color-mist)" }}>{activeInstall.note}</p>
          </div>
        </div>
      </section>

      {/* Skill Reference Viewer (SKILL.md, scrub.md, media.md) */}
      <section style={{ padding: "80px 0" }}>
        <div className="st-container" style={{ maxWidth: 920 }}>
          <div className="st-eyebrow">Bundled Skill References</div>
          <h2 className="st-section-title" style={{ marginTop: 10, marginBottom: 20, fontSize: "clamp(1.85rem, 3.6vw, 2.75rem)" }}>
            Scroll-scrub engine &amp; media specs
          </h2>

          <div className="prompt-code-box">
            <div className="prompt-code-head">
              <div style={{ display: "flex", gap: 8 }}>
                {(
                  [
                    ["skill", "SKILL.md"],
                    ["scrub", "references/scrub.md"],
                    ["media", "references/media.md"],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setDocTab(k)}
                    style={{
                      padding: "4px 10px",
                      borderRadius: 9999,
                      background: docTab === k ? "rgba(139,243,230,0.18)" : "transparent",
                      color: docTab === k ? "var(--color-foam)" : "var(--color-mist)",
                      fontWeight: 700,
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => copy(activeDocText, `doc-${docTab}`)}
                style={{ color: "var(--color-foam)", fontWeight: 700 }}
              >
                {copiedKey === `doc-${docTab}` ? "Copied ✓" : "Copy file"}
              </button>
            </div>
            <pre className="prompt-code-pre" style={{ maxHeight: 420 }}>
              {activeDocText}
            </pre>
          </div>
        </div>
      </section>
    </>
  );
}
