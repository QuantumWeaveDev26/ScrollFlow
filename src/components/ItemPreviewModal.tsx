"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { CatalogItem } from "@/data/catalog";
import { PreviewArtwork } from "./PreviewArtwork";
import { useAuth } from "./AuthProvider";

interface ItemPreviewModalProps {
  item: CatalogItem | null;
  onClose: () => void;
}

export function ItemPreviewModal({ item, onClose }: ItemPreviewModalProps) {
  const { favorites, toggleFavorite } = useAuth();
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    setCopied(false);
    setShared(false);
    setShowPrompt(false);
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [item, onClose]);

  if (!item) return null;

  const isFav = favorites.includes(item.id);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(item.prompt);
      setCopied(true);
      fetch("/api/copy-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id }),
      }).catch(() => {});
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setShowPrompt(true);
    }
  };

  const handleDownloadSource = () => {
    const blob = new Blob([item.sourceCode], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${item.slug}.tsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/${item.kind === "templates" ? `templates/${item.slug}` : `${item.kind}#${item.slug}`}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-item-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-media">
          <span className="modal-cat-badge">{item.category}</span>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close preview"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
          <PreviewArtwork item={item} animate priority />
          <div className="modal-media-fade" />
        </div>

        <div className="modal-body">
          <div className="modal-license-pill">Personal &amp; client use</div>
          <h2 id="modal-item-title" className="modal-title">
            {item.title}
          </h2>
          <p className="modal-desc">{item.description}</p>

          <div className="modal-actions">
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="btn-primary"
            >
              {copied ? "Prompt copied ✓" : "Copy the prompt →"}
            </button>
            <button
              type="button"
              onClick={handleDownloadSource}
              className="btn-secondary"
            >
              Download source
            </button>
            <Link
              href="/why-scrolltide"
              className="why-video-pill"
              onClick={onClose}
              style={{ padding: "5px 14px 5px 6px" }}
            >
              <span
                className="why-play-circle"
                style={{ width: 28, height: 28, background: "var(--color-bone)" }}
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
              <span className="why-video-meta">
                <span className="why-video-title" style={{ fontSize: 12.5 }}>
                  Why Scrolltide?
                </span>
                <span className="why-video-sub" style={{ fontSize: 10.5 }}>
                  3 min 35 sec watch
                </span>
              </span>
            </Link>
            <button
              type="button"
              onClick={() => toggleFavorite(item.id)}
              className={`btn-icon ${isFav ? "is-active" : ""}`}
              aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
              title={isFav ? "Saved" : "Save"}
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
              {shared ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-foam)" strokeWidth="2">
                  <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" strokeLinecap="round" />
                  <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" strokeLinecap="round" />
                </svg>
              )}
            </button>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <p style={{ fontSize: 12.5, color: "var(--color-dim)" }}>
              Open access — ready for Claude, Cursor, Codex, and v0.
            </p>
            <button
              type="button"
              onClick={() => setShowPrompt((v) => !v)}
              style={{
                fontSize: 12.5,
                color: "var(--color-foam)",
                fontFamily: "var(--font-mono)",
              }}
            >
              {showPrompt ? "Hide prompt ▲" : "Inspect full prompt ▼"}
            </button>
          </div>

          <div className="tag-row">
            {item.tags.map((tag) => (
              <span key={tag} className="mono-tag">
                {tag}
              </span>
            ))}
          </div>

          {showPrompt && (
            <div className="prompt-code-box">
              <div className="prompt-code-head">
                <span>REBUILD PROMPT — {item.slug}.prompt.txt</span>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  style={{ color: "var(--color-foam)" }}
                >
                  {copied ? "Copied ✓" : "Copy"}
                </button>
              </div>
              <pre className="prompt-code-pre">{item.prompt}</pre>
            </div>
          )}

          {/* 3-Step Mini Guide matching live modal */}
          <div
            style={{
              marginTop: 24,
              paddingTop: 20,
              borderTop: "1px solid var(--color-line)",
            }}
          >
            <div className="st-eyebrow" style={{ marginBottom: 12 }}>
              From prompt to live site
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: 12,
              }}
            >
              {[
                { n: "01", t: "Copy the prompt", d: "Grab the structured prompt or starter TSX source above." },
                { n: "02", t: "Paste into your AI", d: "Drop into Claude, Cursor, Codex, or v0 with your brand copy." },
                { n: "03", t: "Ship on your stack", d: "Deploy directly to Hostinger or any Next.js host." },
              ].map((step) => (
                <div
                  key={step.n}
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.025)",
                    border: "1px solid var(--color-line)",
                  }}
                >
                  <span className="font-mono" style={{ fontSize: 11, color: "var(--color-foam)" }}>
                    {step.n}
                  </span>
                  <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 4 }}>{step.t}</div>
                  <p style={{ fontSize: 12, color: "var(--color-mist)", marginTop: 4, lineHeight: 1.5 }}>
                    {step.d}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
