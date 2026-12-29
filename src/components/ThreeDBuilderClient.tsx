"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { ThreeDBuilderMeta } from "@/data/threeDBuilder";

interface ThreeDBuilderClientProps {
  sites: Array<ThreeDBuilderMeta & { promptText: string; promptKb: string }>;
  docs: {
    skillMd: string;
    craftMd: string;
    modelsMd: string;
    stageJs: string;
  };
}

export function ThreeDBuilderClient({ sites, docs }: ThreeDBuilderClientProps) {
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [docTab, setDocTab] = useState<"skill" | "craft" | "models" | "stage">("skill");
  const [copiedDoc, setCopiedDoc] = useState(false);

  const copyPrompt = async (slug: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const activeDoc =
    docTab === "craft"
      ? docs.craftMd
      : docTab === "models"
        ? docs.modelsMd
        : docTab === "stage"
          ? docs.stageJs
          : docs.skillMd;

  const copyActiveDoc = async () => {
    try {
      await navigator.clipboard.writeText(activeDoc);
      setCopiedDoc(true);
      setTimeout(() => setCopiedDoc(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <>
      {/* 8-Card 3D Builder Grid */}
      <div className="catalog-grid" style={{ marginTop: 32 }}>
        {sites.map((site) => (
          <div key={site.slug} className="st-card" style={{ display: "flex", flexDirection: "column" }}>
            <Link
              href={`/templates/${site.slug}`}
              prefetch={false}
              className="st-card-media"
              data-kind="templates"
              style={{ display: "block" }}
            >
              <span className="card-glow" aria-hidden="true" />
              <div className="st-card-media-inner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={site.webpPath}
                  alt={`${site.title} animated 3D preview`}
                  loading="lazy"
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              </div>
              <span className="st-card-preview-pill">Edit Template →</span>
            </Link>
            <div className="st-card-body" style={{ flexDirection: "column", alignItems: "stretch", gap: 10, flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                <div>
                  <h3 className="st-card-title">{site.title}</h3>
                  <div className="st-card-category">{site.mechanic}</div>
                </div>
                <span className="badge-3d">3D MIT</span>
              </div>
              <p style={{ fontSize: 13, color: "var(--color-mist)", lineHeight: 1.55 }}>
                {site.description}
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: "auto", paddingTop: 6 }}>
                <Link
                  href={`/templates/${site.slug}`}
                  prefetch={false}
                  className="btn-primary btn-sm"
                >
                  Edit Template →
                </Link>
                <button
                  type="button"
                  onClick={() => copyPrompt(site.slug, site.promptText)}
                  className="btn-secondary btn-sm"
                >
                  {copiedSlug === site.slug ? "Copied ✓" : `Copy Prompt (${site.promptKb} KB)`}
                </button>
                <a
                  href={site.liveDemoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary btn-sm"
                >
                  Live Demo ↗
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bundled Skill References & Engine */}
      <div style={{ marginTop: 64 }}>
        <div className="st-eyebrow">Bundled Skill References &amp; Engine</div>
        <h2
          className="st-section-title"
          style={{ marginTop: 10, fontSize: "clamp(1.6rem, 2.8vw, 2.2rem)" }}
        >
          Inspect the 3D Website Builder engine
        </h2>
        <div className="prompt-code-box" style={{ marginTop: 20 }}>
          <div className="prompt-code-head" style={{ flexWrap: "wrap", gap: 10 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {(
                [
                  ["skill", "SKILL.md"],
                  ["craft", "craft.md"],
                  ["models", "models.md"],
                  ["stage", "assets/stage.js"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDocTab(id)}
                  style={{
                    padding: "5px 12px",
                    borderRadius: 9999,
                    background: docTab === id ? "rgba(139,243,230,0.18)" : "transparent",
                    color: docTab === id ? "var(--color-foam)" : "var(--color-mist)",
                    fontWeight: 700,
                    fontSize: 12,
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={copyActiveDoc}
              style={{ color: "var(--color-foam)", fontWeight: 700, fontSize: 12 }}
            >
              {copiedDoc ? "Copied ✓" : "Copy File"}
            </button>
          </div>
          <pre className="prompt-code-body" style={{ maxHeight: 480, overflow: "auto" }}>
            <code>{activeDoc}</code>
          </pre>
        </div>
      </div>
    </>
  );
}
